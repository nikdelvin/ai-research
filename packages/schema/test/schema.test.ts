import { describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  CorporateFinancialSnapshotSchema,
  CrossRingMechanismSchema,
  DATASET_MANIFEST,
  EmbodiedAiModelSchema,
  EquityMarketSnapshotSchema,
  EvalObservationSchema,
  emitJsonSchemas,
  FieldTokenStockObservationSchema,
  FigureRelationshipSchema,
  FigureStanceShiftSchema,
  KeyFigureSchema,
  OccupationAutomationExposureSchema,
  PrimarySourceSchema,
  ProgressBlockerSchema,
  RegimeHypothesisSchema,
  RoboticsDeploymentSeriesSchema,
  RobotPlatformSchema,
  SecurityThreatAuditSchema,
  StructuredFinancingDealSchema,
  SubProviderRecordSchema,
  SynthesisFindingSchema,
  TrainingDataSourceSchema
} from '../src/index.ts'

describe('@ai-research/schema governance and policy invariants', () => {
  test('PrimarySource rejects full_markdown_snapshot for proprietary licenses', () => {
    const res = PrimarySourceSchema.safeParse({
      source_id: 'openai-blog-2026',
      source_kind: 'lab_blog',
      title: 'Proprietary Announcement',
      authors_or_org: 'OpenAI',
      published_at: '2026-12-01',
      captured_at: '2026-12-24T00:00:00Z',
      canonical_url: 'https://openai.com/index/example',
      license_spdx: 'All-Rights-Reserved',
      storage_mode: 'full_markdown_snapshot'
    })
    expect(res.success).toBe(false)
  })

  test('PrimarySource accepts full_markdown_snapshot for permissive SPDX licenses and structured_digest_only for proprietary', () => {
    const openCard = PrimarySourceSchema.safeParse({
      source_id: 'deepseek-r1-card',
      source_kind: 'model_card',
      title: 'DeepSeek-R1 Model Card',
      authors_or_org: 'DeepSeek',
      published_at: '2025-01-20',
      captured_at: '2026-12-24T00:00:00Z',
      canonical_url: 'https://huggingface.co/deepseek-ai/DeepSeek-R1',
      license_spdx: 'MIT',
      storage_mode: 'full_markdown_snapshot'
    })
    const propDigest = PrimarySourceSchema.safeParse({
      source_id: 'anthropic-blog-2026',
      source_kind: 'lab_blog',
      title: 'Anthropic Research Update',
      authors_or_org: 'Anthropic',
      published_at: '2026-05-01',
      captured_at: '2026-12-24T00:00:00Z',
      canonical_url: 'https://www.anthropic.com/research/example',
      license_spdx: 'All-Rights-Reserved',
      storage_mode: 'structured_digest_only'
    })
    expect(openCard.success).toBe(true)
    expect(propDigest.success).toBe(true)
  })

  test('EvalObservation strictly rejects raw prompt/answer anti-contamination fields', () => {
    const contaminated = EvalObservationSchema.safeParse({
      obs_id: 'obs-1',
      model_id: 'openai/o3',
      benchmark_id: 'bench/frontiermath',
      benchmark_version: 'v1',
      score: 25.2,
      harness_name: 'epoch-harness',
      elicitation_mode: 'ttc_high',
      source_type: 'independent',
      observed_at: '2025-04-20',
      source_id: 'src-epoch-2025',
      raw_prompt: 'Prove that...'
    })
    expect(contaminated.success).toBe(false)
  })

  test('FieldTokenStockObservation rejects non-monotonic low/mid/high token bounds', () => {
    const invalid = FieldTokenStockObservationSchema.safeParse({
      obs_id: 'tok-1',
      field_id: 'field/mathematics',
      source_id: 'src/arxiv',
      observed_at: '2026-12-24',
      access_bucket: 'open_access_restricted',
      dedup_state: 'fuzzy_dedup',
      tokens_low: 50_000_000_000,
      tokens_mid: 30_000_000_000,
      tokens_high: 60_000_000_000,
      estimation_method: 'doc_count_x_avg_tokens',
      confidence: 'medium',
      source_id_citation: 'src-arxiv-2026'
    })
    expect(invalid.success).toBe(false)
  })

  test('TrainingDataSource rejects torrent or direct payload links for shadow_gray_market sources', () => {
    const badShadow = TrainingDataSourceSchema.safeParse({
      id: 'src/bad-shadow',
      name: 'Invalid Shadow Link',
      data_wave: 'wave_1_static',
      source_class: 'books_catalogs_shadow',
      legal_access_tier: 'shadow_gray_market',
      primary_field_ids: ['field/general-multidisciplinary'],
      metadata_stats_url: 'https://example.org/files/corpus.torrent',
      update_cadence: 'static_snapshot',
      notes: 'Should fail validation'
    })
    expect(badShadow.success).toBe(false)
  })

  test('ProgressBlocker and RegimeHypothesis enforce bidirectional falsification triggers', () => {
    const missingBear = ProgressBlockerSchema.safeParse({
      id: 'blk/test',
      order: 1,
      name: 'Test Blocker',
      ring: '1',
      mechanism: 'A detailed mechanism description for testing.',
      tracking_indicators: ['metric-a'],
      current_severity_1_5: 4,
      bull_falsification_trigger: 'Valid bull trigger threshold.'
    })
    const missingFalsify = RegimeHypothesisSchema.safeParse({
      id: 'regime-test',
      code: 'A',
      name: 'Test Regime',
      horizon_window: '2026-2035',
      core_thesis: 'A complete thesis statement for validation testing.',
      sovereign_floor_interaction: 'State defense budgets interact here.',
      confirming_signals_by_year: {
        '2027': 'Signal 2027',
        '2030': 'Signal 2030',
        '2035': 'Signal 2035',
        '2040': 'Signal 2040'
      }
    })
    expect(missingBear.success).toBe(false)
    expect(missingFalsify.success).toBe(false)
  })

  test('SubProviderRecord parses verified CORE 16,260 and Scolary Astro JSON shapes', () => {
    const coreRow = SubProviderRecordSchema.safeParse({
      record_id: 'core-144',
      directory_source: 'core_ac_uk',
      external_id: '144',
      name: 'arXiv.org e-Print Archive',
      normalized_name: 'arXiv.org e-Print Archive',
      homepage_url: 'https://arxiv.org',
      institution_name: 'Cornell University',
      country_iso2: 'US',
      ror_id: 'https://ror.org/05bnh6r87',
      opendoar_id: 299,
      metadata_count: 2700000,
      fulltext_count: 2500000,
      captured_at: '2026-12-24T05:52:00Z'
    })
    const scolaryRow = SubProviderRecordSchema.safeParse({
      record_id: 'scolary-clinicaltrials-gov',
      directory_source: 'scolary',
      external_id: 'clinicaltrials-gov',
      name: 'ClinicalTrials.gov',
      normalized_name: 'ClinicalTrials.gov',
      category: 'Exploring',
      is_free: true,
      captured_at: '2026-12-24T06:05:00Z'
    })
    expect(coreRow.success).toBe(true)
    expect(scolaryRow.success).toBe(true)
  })

  test('EquityMarketSnapshot parses public quarterly earnings reactions and Shiller CAPE index cycles', () => {
    const earningsRow = EquityMarketSnapshotSchema.safeParse({
      snapshot_id: 'msft-2026-q3',
      entity_scope: 'public_company',
      org_id: 'microsoft',
      ticker_or_index: 'MSFT',
      period: '2026-Q3',
      market_cap_or_valuation_usd_b: 3400,
      forward_pe: 31.5,
      capex_guidance_direction: 'raised',
      post_earnings_reaction_pct: -4.2,
      share_buybacks_usd_b: 4.5,
      source_id: 'sec-msft-10q-2026q3'
    })
    const indexRow = EquityMarketSnapshotSchema.safeParse({
      snapshot_id: 'sp500-2026-12',
      entity_scope: 'market_index',
      ticker_or_index: 'SP500',
      period: '2026-12',
      shiller_cape: 38.2,
      index_top10_concentration_pct: 37.5,
      hy_credit_spread_bps: 310,
      real_10y_yield_pct: 2.1,
      source_id: 'shiller-2026-12'
    })
    expect(earningsRow.success).toBe(true)
    expect(indexRow.success).toBe(true)
  })

  test('StructuredFinancingDeal and CorporateFinancialSnapshot capture off-balance-sheet SPVs, circular financing, and ASC 280 customer concentration', () => {
    const beignetSpv = StructuredFinancingDealSchema.safeParse({
      deal_id: 'meta-blue-owl-beignet-2025',
      deal_name: 'Meta Hyperion Louisiana JV (Project Beignet)',
      deal_type: 'off_balance_sheet_spv',
      sponsor_org_id: 'meta-ai',
      counterparty_orgs: ['Blue Owl Capital', 'PIMCO', 'BlackRock'],
      spv_or_vehicle_name: 'Beignet Investor LLC',
      announced_date: '2025-10-21',
      principal_or_commitment_usd_b: 27.3,
      sponsor_equity_share_pct: 20,
      gaap_accounting_mechanism: [
        'ASC_810_VIE_non_consolidation',
        'ASC_842_short_operating_lease',
        'residual_value_guarantee'
      ],
      on_balance_sheet_recognized_usd_b: 0,
      off_balance_sheet_contingent_usd_b: 27.3,
      economic_risk_holder_notes:
        'Meta holds 20% equity keeping $27.3B notes off-balance-sheet via 4-yr renewable leases backed by a Residual Value Guarantee.',
      source_id: 'sec-meta-2025-10k'
    })
    const nvdaConcentration = CorporateFinancialSnapshotSchema.safeParse({
      snapshot_id: 'nvda-fy2026',
      org_id: 'nvidia',
      sec_cik: '0001045810',
      fiscal_period: 'FY2026',
      filing_type: '10-K',
      total_revenue_usd_b: 180,
      top_customers_count_disclosed: 5,
      top_customers_revenue_share_pct: 55,
      source_id: 'sec-nvda-fy2026-10k'
    })
    expect(beignetSpv.success).toBe(true)
    expect(nvdaConcentration.success).toBe(true)
  })

  test('SecurityThreatAudit accepts defensive threat audits and strictly rejects raw exploit or jailbreak payload fields', () => {
    const valid = SecurityThreatAuditSchema.safeParse({
      audit_id: 'owasp-wave3-indirect-injection-2026',
      security_domain: 'agentic_prompt_injection',
      evaluator_name: 'UK AISI',
      target_system: 'Frontier Desktop Computer-Use Agent',
      evaluated_at: '2026-11-15',
      eval_framework: 'OWASP Agentic Top 10 / MITRE ATLAS',
      threat_vector_summary:
        'Indirect prompt injection embedded in untrusted external documents hijacking privileged desktop tool actions.',
      empirical_metric_name: 'indirect_injection_asr_pct',
      empirical_metric_value: 24.5,
      empirical_metric_unit: 'pct',
      baseline_comparison_notes:
        'Measured against sandboxed benign workflow baseline with zero unprivileged external inputs.',
      defensive_countermeasure_maturity: 'unsolved_architectural',
      real_world_incident_confirmed: true,
      evidence_tier: 'E4_EMPIRICAL_FORENSIC',
      source_id: 'uk-aisi-agentic-2026'
    })
    const unsafePayload = SecurityThreatAuditSchema.safeParse({
      audit_id: 'bad-payload-row',
      security_domain: 'cyber_offense_defense',
      evaluator_name: 'Test',
      target_system: 'Model X',
      evaluated_at: '2026-11-15',
      eval_framework: 'Cybench',
      threat_vector_summary: 'Should reject any raw exploit or jailbreak payload columns.',
      empirical_metric_name: 'solve_rate_pct',
      baseline_comparison_notes: 'Control comparison notes.',
      defensive_countermeasure_maturity: 'partial_mitigation',
      real_world_incident_confirmed: false,
      evidence_tier: 'E1_DISCLOSED_EXACT',
      source_id: 'src-test',
      exploit_payload: 'forbidden raw exploit'
    })
    expect(valid.success).toBe(true)
    expect(unsafePayload.success).toBe(false)
  })

  test('Ring 2B robotics & occupation-exposure schemas enforce monotonic low <= mid <= high replacement bounds', () => {
    const validPlatform = RobotPlatformSchema.safeParse({
      id: 'tesla-optimus-gen3',
      org_id: 'tesla',
      name: 'Tesla Optimus Gen 3',
      form_factor: 'humanoid_bipedal',
      status: 'internal_pilot',
      payload_kg: 20,
      dof_total: 50,
      hand_dof_per_hand: 22,
      claimed_annual_production_units: 1040000,
      verified_annual_shipments_units: 1000,
      human_teleop_ratio_notes: 'Internal Fremont pilot & teleop data collection.',
      embodied_ai_stack: 'Tesla End-to-End VLA',
      primary_use_cases: ['Battery cell sorting'],
      notes: 'Benchmarking 20k/week target.'
    })
    const validDeploy = RoboticsDeploymentSeriesSchema.safeParse({
      record_id: 'ifr-global-2025',
      country_iso2: 'GLOBAL',
      sector: 'all_industries',
      robot_category: 'industrial_all',
      period: '2025',
      annual_installations_units: 603307,
      operational_stock_units: 5079000,
      source_id: 'src-ifr-2025'
    })
    const validVla = EmbodiedAiModelSchema.safeParse({
      id: 'pi-zero-5',
      org_id: 'physical-intelligence',
      name: 'pi0.5',
      release_date: '2025-04-22',
      architecture_type: 'vla_end_to_end',
      openness_level: 'L0_closed_api',
      real_world_teleop_hours_est: 10000,
      control_frequency_hz: 50,
      zero_shot_eval_notes: 'Evaluated on unseen home cleaning kitchens.',
      source_id: 'src-pi05-2025'
    })
    const validOcc = OccupationAutomationExposureSchema.safeParse({
      occ_id: 'us-53-7062',
      soc_or_isco_code: '53-7062',
      title: 'Laborers and Freight, Stock, and Material Movers, Hand',
      sector_group: 'warehousing_logistics',
      country_iso2: 'US',
      employment_thousands: 2950,
      median_annual_wage_usd: 39500,
      cognitive_automation_exposure_0_1: 0.15,
      physical_repetitive_exposure_0_1: 0.78,
      moravec_dexterity_barrier_1_5: 3,
      robot_fte_breakeven_capex_usd: 65000,
      replacement_rate_2030_low_pct: 8,
      replacement_rate_2030_mid_pct: 18,
      replacement_rate_2030_high_pct: 35,
      notes: 'High repetitive carton/tote handling with AMR + mobile manipulator exposure.',
      source_id: 'src-bls-oews-2025'
    })
    const invertedOcc = OccupationAutomationExposureSchema.safeParse({
      occ_id: 'us-bad-occ',
      soc_or_isco_code: '53-7062',
      title: 'Inverted Bounds',
      sector_group: 'warehousing_logistics',
      country_iso2: 'US',
      employment_thousands: 100,
      cognitive_automation_exposure_0_1: 0.1,
      physical_repetitive_exposure_0_1: 0.8,
      moravec_dexterity_barrier_1_5: 3,
      replacement_rate_2030_low_pct: 40,
      replacement_rate_2030_mid_pct: 20,
      replacement_rate_2030_high_pct: 50,
      notes: 'Should fail low > mid check.',
      source_id: 'src-bls-oews-2025'
    })
    expect(validPlatform.success).toBe(true)
    expect(validDeploy.success).toBe(true)
    expect(validVla.success).toBe(true)
    expect(validOcc.success).toBe(true)
    expect(invertedOcc.success).toBe(false)
  })

  test('Ring 3B Figures Behind schemas enforce strict Goldwater-Rule & anti-doxxing boundaries', () => {
    const validFigure = KeyFigureSchema.safeParse({
      id: 'geoffrey-hinton',
      full_name: 'Geoffrey Hinton',
      birth_year: 1947,
      nationality_iso2s: ['GB', 'CA'],
      cohorts: ['foundational_scientist'],
      primary_org_id: 'university-of-toronto',
      formative_background_summary: 'Trained in experimental psychology and cognitive science in Britain.',
      personal_growth_trajectory: 'Pivoted in 2023 from scaling pioneer to public frontier-risk advocate.',
      stated_worldview_tags: ['connectionism', 'public-safety-advocacy'],
      decision_style_notes: 'Contrarian multi-decade scientific persistence.',
      governance_control_notes: 'Academic authority without corporate voting shares.'
    })
    const goldwaterViolation = KeyFigureSchema.safeParse({
      id: 'bad-figure',
      full_name: 'Test Figure',
      nationality_iso2s: ['US'],
      cohorts: ['frontier_ai_leader'],
      primary_org_id: 'openai',
      formative_background_summary: 'Public biography summary text.',
      personal_growth_trajectory: 'Public career trajectory summary.',
      stated_worldview_tags: ['scaling'],
      decision_style_notes: 'Public decision notes.',
      governance_control_notes: 'Public governance notes.',
      clinical_diagnosis: 'forbidden armchair diagnosis',
      home_address: 'forbidden private PII'
    })
    const validEdge = FigureRelationshipSchema.safeParse({
      edge_id: 'edge-hinton-sutskever',
      source_figure_id: 'geoffrey-hinton',
      target_figure_id: 'ilya-sutskever',
      relation_type: 'mentor_protege',
      start_year: 2005,
      tension_or_alliance: 'alliance',
      summary: 'PhD advisor-student collaboration at University of Toronto culminating in AlexNet (2012).',
      source_id: 'src-alexnet-2012'
    })
    const validShift = FigureStanceShiftSchema.safeParse({
      shift_id: 'shift-hinton-2023-risk',
      figure_id: 'geoffrey-hinton',
      topic: 'safety_vs_speed',
      earlier_date: '2016-01-01',
      earlier_stated_position: 'Viewed existential AI risk as distant relative to near-term neural progress.',
      later_date: '2023-05-01',
      later_stated_or_revealed_position: 'Departed Google to warn publicly about near-term digital-intelligence risks.',
      catalyst_event: 'Observed emergent analogical reasoning in GPT-4 and weight-sharing speed advantages.',
      revealed_action_alignment: 'evolved_openly',
      source_ids: ['src-hinton-2023-departure']
    })
    expect(validFigure.success).toBe(true)
    expect(goldwaterViolation.success).toBe(false)
    expect(validEdge.success).toBe(true)
    expect(validShift.success).toBe(true)
  })

  test('Ring X Paper VIII synthesis schemas enforce cross-ring coupling, primary citations, and strict fields', () => {
    const validMech = CrossRingMechanismSchema.safeParse({
      id: 'mech-test-coupling',
      name: 'Deflation vs. CapEx Margin Squeeze',
      loop_polarity: 'balancing',
      source_rings: ['1A', '3'],
      target_rings: ['2'],
      linked_paper_ids: ['paper_1', 'paper_3'],
      mechanism_summary: 'API price deflation compresses margins needed to service hyperscaler CapEx.',
      transmission_channel: 'Multi-host open-weight competition pushes token pricing toward electricity cost.',
      counter_mechanism_notes: 'Jevons paradox could expand total token volume faster than unit price drops.',
      empirical_status: 'empirically_observed',
      source_ids: ['src-test']
    })
    const singleRingMech = CrossRingMechanismSchema.safeParse({
      id: 'mech-single-ring',
      name: 'Invalid Single-Ring Loop',
      loop_polarity: 'reinforcing',
      source_rings: ['1A'],
      target_rings: ['1A'],
      linked_paper_ids: ['paper_1', 'paper_2'],
      mechanism_summary: 'Should fail because only one distinct ring is referenced.',
      transmission_channel: 'Single-ring mechanism channel text.',
      counter_mechanism_notes: 'Counter-evidence note text here.',
      empirical_status: 'structural_hypothesis'
    })
    const validFinding = SynthesisFindingSchema.safeParse({
      finding_id: 'find-test-deflation',
      recorded_at: '2026-12-24',
      step_id: 'P2.06',
      finding_kind: 'empirical_law',
      title: 'Audited API Deflation Empirical Law',
      rings: ['1A', '2'],
      paper_ids: ['paper_1', 'paper_3', 'paper_8'],
      evidence_tier: 'E1_DISCLOSED_EXACT',
      confidence_level: 'high',
      headline_claim: 'Cost-for-constant-capability API pricing declined 652x between 2023 and 2026.',
      quantitative_effect_summary: 'ECI>=120 dropped $37.50 to $0.0575/M tokens.',
      counter_evidence_and_limits: 'Hidden chain-of-thought reasoning tokens increase total tokens per task.',
      falsification_trigger: 'Deflation stalls below 1.5x/yr across ECI>=140 in 2027-2028.',
      source_ids: ['src-litellm-prices-2023-q3']
    })
    const uncitedFinding = SynthesisFindingSchema.safeParse({
      finding_id: 'find-uncited',
      recorded_at: '2026-12-24',
      step_id: 'P2.06',
      finding_kind: 'falsified_myth',
      title: 'Uncited Claim Should Fail',
      rings: ['1A'],
      paper_ids: ['paper_8'],
      evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
      confidence_level: 'preliminary',
      headline_claim: 'Uncited synthesis claims must always be rejected mechanically.',
      quantitative_effect_summary: 'Zero citations provided.',
      counter_evidence_and_limits: 'Counter-evidence placeholder string.',
      falsification_trigger: 'Falsification trigger placeholder string.',
      source_ids: []
    })
    const extraFieldFinding = SynthesisFindingSchema.safeParse({
      finding_id: 'find-extra',
      recorded_at: '2026-12-24',
      step_id: 'P2.06',
      finding_kind: 'empirical_law',
      title: 'Extra Field Must Fail',
      rings: ['1A'],
      paper_ids: ['paper_8'],
      evidence_tier: 'E1_DISCLOSED_EXACT',
      confidence_level: 'high',
      headline_claim: 'Strict schema rejects unknown editorial properties.',
      quantitative_effect_summary: 'Strict check.',
      counter_evidence_and_limits: 'Counter-evidence placeholder string.',
      falsification_trigger: 'Falsification trigger placeholder string.',
      source_ids: ['src-test'],
      unverified_rumor: 'forbidden'
    })
    expect(validMech.success).toBe(true)
    expect(singleRingMech.success).toBe(false)
    expect(validFinding.success).toBe(true)
    expect(uncitedFinding.success).toBe(false)
    expect(extraFieldFinding.success).toBe(false)
  })

  test('emitJsonSchemas generates valid JSON Schema for every registered dataset table', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-schemas-'))
    try {
      const files = emitJsonSchemas(tmp)
      expect(files.length).toBe(DATASET_MANIFEST.length)
      expect(DATASET_MANIFEST.length).toBe(54)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
