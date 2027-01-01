import { describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  ActionHeadTypeSchema,
  BrainSubsystemSpecSchema,
  ClaimAuditDimensionSchema,
  type ClaimAuditRecordInput,
  ClaimAuditRecordSchema,
  CommonCrawlCrawlStatSchema,
  CorporateFinancialSnapshotSchema,
  CrossRingMechanismSchema,
  DATASET_MANIFEST,
  DataCenterFacilitySchema,
  DataProviderSchema,
  DefenseGeopoliticsRecordSchema,
  DemographicTaxProfileSchema,
  type EmbodiedAiModelInput,
  EmbodiedAiModelSchema,
  EmbodimentScopeSchema,
  EquityMarketSnapshotSchema,
  EvalObservationSchema,
  emitJsonSchemas,
  FieldTokenStockObservationSchema,
  FigureRelationshipSchema,
  FigureStanceShiftSchema,
  GlobalComputeSupplySchema,
  HistoricalTechBubbleSchema,
  HumanAiBandwidthBenchmarkSchema,
  KeyFigureSchema,
  MacroEconomicSeriesSchema,
  MetascienceTfpSeriesSchema,
  MethodologyDecisionSchema,
  MethodologyOpsSnapshotFileSchema,
  MethodologyOpsSnapshotSchema,
  MethodologyPhaseMetricSchema,
  MethodologyQualityAuditSchema,
  MethodologySessionSchema,
  NeuromodulatoryDriveSchema,
  NicheConstructionEquilibriumSchema,
  OccupationAutomationExposureSchema,
  OpenAlexFieldStatSchema,
  OrganizationSchema,
  PolicySocialEventSchema,
  PostAiProductArchetypeSchema,
  PricingPerformancePointSchema,
  PrimarySourceSchema,
  PrismaScreeningLogSchema,
  ProgressBlockerSchema,
  RealWorldImpactStudySchema,
  RegimeHypothesisSchema,
  RingCodeSchema,
  RoboticsDeploymentSeriesSchema,
  RobotPlatformSchema,
  SaasMarketPanelSchema,
  SecurityAsymmetryRoleSchema,
  type SecurityThreatAuditInput,
  SecurityThreatAuditSchema,
  SociologyIndicatorSchema,
  SoftwareProductCohortSchema,
  SoftwareSupplySeriesSchema,
  SovereignMacroFiscalSchema,
  SpecificPaperIdSchema,
  StructuredFinancingDealSchema,
  SubProviderRecordSchema,
  SupplyChainChokepointSchema,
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

    const defaultLinks = ProgressBlockerSchema.parse({
      id: 'blk/default-links',
      order: 1,
      name: 'Default Links Blocker',
      ring: '2',
      mechanism: 'Verifies additive default empty arrays for P4.11 provenance FKs.',
      tracking_indicators: ['metric-a'],
      current_severity_1_5: 4,
      bull_falsification_trigger: 'Valid bull trigger threshold.',
      bear_confirmation_trigger: 'Valid bear confirmation threshold.'
    })
    expect(defaultLinks.linked_chokepoint_ids).toEqual([])
    expect(defaultLinks.source_ids).toEqual([])

    const validLinks = ProgressBlockerSchema.safeParse({
      id: 'blk/valid-links',
      order: 2,
      name: 'Valid Links Blocker',
      ring: '3',
      mechanism: 'Verifies valid SlugId entries for chokepoint and source links.',
      tracking_indicators: ['metric-a'],
      current_severity_1_5: 4,
      bull_falsification_trigger: 'Valid bull trigger threshold.',
      bear_confirmation_trigger: 'Valid bear confirmation threshold.',
      linked_chokepoint_ids: ['tsmc-advanced-node'],
      source_ids: ['src-tsmc-20f-fy2025']
    })
    expect(validLinks.success).toBe(true)

    const badSlugLinks = ProgressBlockerSchema.safeParse({
      id: 'blk/bad-slug-links',
      order: 3,
      name: 'Bad Slug Links Blocker',
      ring: '3',
      mechanism: 'Verifies malformed SlugId entries are rejected cleanly.',
      tracking_indicators: ['metric-a'],
      current_severity_1_5: 4,
      bull_falsification_trigger: 'Valid bull trigger threshold.',
      bear_confirmation_trigger: 'Valid bear confirmation threshold.',
      linked_chokepoint_ids: ['INVALID SLUG!'],
      source_ids: ['src-tsmc-20f-fy2025']
    })
    expect(badSlugLinks.success).toBe(false)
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
      latitude: 42.444,
      longitude: -76.483,
      ror_id: 'https://ror.org/05bnh6r87',
      opendoar_id: 299,
      metadata_count: 2700000,
      fulltext_count: 2500000,
      doi_count: 1346793,
      captured_at: '2026-12-24T05:52:00Z'
    })
    const nullIsland = SubProviderRecordSchema.safeParse({
      record_id: 'core-null-island',
      directory_source: 'core_ac_uk',
      external_id: '999999',
      name: 'Null Island Repo',
      normalized_name: 'Null Island Repo',
      latitude: 0,
      longitude: 0,
      captured_at: '2026-12-24T05:52:00Z'
    })
    const unpairedGeo = SubProviderRecordSchema.safeParse({
      record_id: 'core-unpaired-geo',
      directory_source: 'core_ac_uk',
      external_id: '999998',
      name: 'Unpaired Geo Repo',
      normalized_name: 'Unpaired Geo Repo',
      latitude: 51.5,
      longitude: null,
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
      is_open_source: false,
      description: 'Registry and results database of publicly and privately supported clinical studies.',
      captured_at: '2026-12-24T06:05:00Z'
    })
    expect(coreRow.success).toBe(true)
    expect(scolaryRow.success).toBe(true)
    expect(nullIsland.success).toBe(false)
    expect(unpairedGeo.success).toBe(false)
  })

  test('OpenAlexFieldStat enforces arithmetic partitions and annual publication_year invariants', () => {
    const validAllTime = OpenAlexFieldStatSchema.safeParse({
      record_id: 'openalex-field-17-all-time',
      openalex_field_id: '17',
      openalex_field_uri: 'https://openalex.org/fields/17',
      field_name: 'Computer Science',
      domain_name: 'Physical Sciences',
      canonical_field_ids: ['field/computer-science', 'field/software-engineering', 'field/cybersecurity'],
      period_kind: 'all_time',
      publication_year: null,
      works_total: 12_490_250,
      works_oa: 4_860_834,
      works_closed: 7_629_416,
      oa_share_pct: 38.92,
      works_has_fulltext: 3_698_829,
      works_prose_total: 11_760_000,
      works_prose_oa: 4_500_000,
      works_prose_closed: 7_260_000,
      works_prose_permissive: 1_500_000,
      works_prose_restricted_oa: 3_000_000,
      works_prose_restricted_license: 1_200_000,
      works_prose_oa_unspecified: 1_800_000,
      works_oa_gold: 600_000,
      works_oa_diamond: 400_000,
      works_oa_green: 3_000_000,
      works_oa_hybrid: 400_000,
      works_oa_bronze: 460_834,
      source_id: 'src-openalex-field-supply-2026',
      captured_at: '2026-12-25T10:00:00Z'
    })
    const validAnnual = OpenAlexFieldStatSchema.safeParse({
      record_id: 'openalex-field-17-y2025',
      openalex_field_id: '17',
      openalex_field_uri: 'https://openalex.org/fields/17',
      field_name: 'Computer Science',
      domain_name: 'Physical Sciences',
      canonical_field_ids: ['field/computer-science', 'field/software-engineering', 'field/cybersecurity'],
      period_kind: 'annual',
      publication_year: 2025,
      works_total: 800_000,
      works_oa: 500_000,
      works_closed: 300_000,
      oa_share_pct: 62.5,
      works_prose_total: 750_000,
      works_prose_oa: 470_000,
      works_prose_closed: 280_000,
      works_prose_permissive: 220_000,
      works_prose_restricted_oa: 250_000,
      source_id: 'src-openalex-field-supply-2026',
      captured_at: '2026-12-25T10:00:00Z'
    })
    const badTotal = OpenAlexFieldStatSchema.safeParse({
      record_id: 'openalex-field-17-bad',
      openalex_field_id: '17',
      field_name: 'Computer Science',
      domain_name: 'Physical Sciences',
      canonical_field_ids: ['field/computer-science'],
      period_kind: 'all_time',
      publication_year: null,
      works_total: 100,
      works_oa: 60,
      works_closed: 30,
      oa_share_pct: 60,
      works_prose_total: 90,
      works_prose_oa: 50,
      works_prose_closed: 40,
      works_prose_permissive: 20,
      works_prose_restricted_oa: 30,
      source_id: 'src-openalex-field-supply-2026',
      captured_at: '2026-12-25T10:00:00Z'
    })
    const missingAnnualYear = OpenAlexFieldStatSchema.safeParse({
      record_id: 'openalex-field-17-missing-year',
      openalex_field_id: '17',
      field_name: 'Computer Science',
      domain_name: 'Physical Sciences',
      canonical_field_ids: ['field/computer-science'],
      period_kind: 'annual',
      publication_year: null,
      works_total: 100,
      works_oa: 60,
      works_closed: 40,
      oa_share_pct: 60,
      works_prose_total: 90,
      works_prose_oa: 50,
      works_prose_closed: 40,
      works_prose_permissive: 20,
      works_prose_restricted_oa: 30,
      source_id: 'src-openalex-field-supply-2026',
      captured_at: '2026-12-25T10:00:00Z'
    })
    expect(validAllTime.success).toBe(true)
    expect(validAnnual.success).toBe(true)
    expect(badTotal.success).toBe(false)
    expect(missingAnnualYear.success).toBe(false)
  })

  test('SociologyIndicator supports optional segment and raw Q&A / GitHub count metrics cleanly', () => {
    const soMonthly = SociologyIndicatorSchema.safeParse({
      record_id: 'soc-so-q-2026-11',
      country_iso2: 'GLOBAL',
      period: '2026-11',
      segment: 'stackoverflow',
      metric_name: 'human_qa_questions_count',
      value: 714,
      unit: 'questions_per_month',
      source_id: 'src-stack-exchange-qa-collapse-2026'
    })
    const legacyBot = SociologyIndicatorSchema.safeParse({
      record_id: 'soc-cf-bot-2026',
      country_iso2: 'GLOBAL',
      period: '2026',
      metric_name: 'bot_traffic_share_pct',
      value: 57.5,
      unit: 'pct',
      source_id: 'src-cloudflare-2026'
    })
    expect(soMonthly.success).toBe(true)
    expect(legacyBot.success).toBe(true)
    if (legacyBot.success) expect(legacyBot.data.segment).toBeNull()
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
    const legacyInput: SecurityThreatAuditInput = {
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
    }
    const valid = SecurityThreatAuditSchema.safeParse(legacyInput)
    expect(valid.success).toBe(true)
    if (valid.success) {
      expect(valid.data.asymmetry_role).toBeNull()
      expect(valid.data.baseline_metric_value).toBeNull()
      expect(valid.data.baseline_metric_unit).toBeNull()
      expect(valid.data.counter_evidence_summary).toBeNull()
      expect(valid.data.linked_blocker_ids).toEqual([])
      expect(valid.data.independent_source_id).toBeNull()
    }

    const fullRow = SecurityThreatAuditSchema.safeParse({
      ...legacyInput,
      audit_id: 'cyber-full-row-2026',
      security_domain: 'cyber_offense_defense',
      asymmetry_role: SecurityAsymmetryRoleSchema.parse('offense_capability'),
      baseline_metric_value: 17.5,
      baseline_metric_unit: 'pct',
      counter_evidence_summary: 'Sandbox CTF tasks omit enterprise lateral-movement defenses and SOC alerting.',
      linked_blocker_ids: ['blk/adversarial-agentic-security'],
      independent_source_id: 'src-epoch-benchmark-data-2026-12-24'
    })
    expect(fullRow.success).toBe(true)

    const badRole = SecurityThreatAuditSchema.safeParse({
      ...legacyInput,
      asymmetry_role: 'not_a_valid_role'
    })
    expect(badRole.success).toBe(false)

    const shortCounter = SecurityThreatAuditSchema.safeParse({
      ...legacyInput,
      counter_evidence_summary: 'Too short'
    })
    expect(shortCounter.success).toBe(false)

    for (const forbiddenKey of ['exploit_payload', 'jailbreak_prompt', 'cbrn_protocol'] as const) {
      const unsafePayload = SecurityThreatAuditSchema.safeParse({
        audit_id: `bad-${forbiddenKey}-row`,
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
        [forbiddenKey]: 'forbidden raw payload'
      })
      expect(unsafePayload.success).toBe(false)
    }

    const cyberLiabilityEvent = PolicySocialEventSchema.safeParse({
      event_id: 'pse-test-cyber-liability',
      date: '2022-08-16',
      country_iso2: 'GB',
      jurisdiction: 'UK (Lloyds Market)',
      category: 'liability_law',
      impact_direction: 'constraining',
      docket_or_statute_id: 'LLOYDS-Y5381',
      legal_posture: 'statutory_rule_or_guidance',
      content_modality: 'infrastructure_non_ip',
      friction_domain: 'cyber_insurability_liability',
      evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
      summary: 'Test cyber insurability liability event.',
      source_id: 'src-cyber-test'
    })
    const cyberRegEvent = PolicySocialEventSchema.safeParse({
      event_id: 'pse-test-cyber-reg',
      date: '2023-07-26',
      country_iso2: 'US',
      jurisdiction: 'US SEC',
      category: 'liability_law',
      impact_direction: 'mixed',
      docket_or_statute_id: '88-FR-51896',
      legal_posture: 'statutory_rule_or_guidance',
      content_modality: 'infrastructure_non_ip',
      friction_domain: 'cyber_regulation_critical_infra',
      evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
      summary: 'Test cyber regulation event.',
      source_id: 'src-cyber-test'
    })
    expect(cyberLiabilityEvent.success).toBe(true)
    expect(cyberRegEvent.success).toBe(true)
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

    const preP507Occ = OccupationAutomationExposureSchema.safeParse({
      occ_id: 'us-53-7065',
      soc_or_isco_code: '53-7065',
      title: 'Stockers and Order Fillers',
      sector_group: 'warehousing_logistics',
      country_iso2: 'US',
      employment_thousands: 2830,
      median_annual_wage_usd: 38000,
      cognitive_automation_exposure_0_1: 0.18,
      physical_repetitive_exposure_0_1: 0.62,
      moravec_dexterity_barrier_1_5: 3,
      notes: 'Pre-P5.07 empirical baseline with null replacement S-curve rates.',
      source_id: 'src-onet-31-1-db',
      secondary_source_ids: ['src-oews-may-2025-nat', 'src-eloundou-gpts-2024']
    })
    const partialNullOcc = OccupationAutomationExposureSchema.safeParse({
      occ_id: 'us-partial-null',
      soc_or_isco_code: '53-7065',
      title: 'Partial Null Replacement Rates',
      sector_group: 'warehousing_logistics',
      country_iso2: 'US',
      employment_thousands: 100,
      cognitive_automation_exposure_0_1: 0.1,
      physical_repetitive_exposure_0_1: 0.5,
      moravec_dexterity_barrier_1_5: 3,
      replacement_rate_2030_low_pct: 5,
      replacement_rate_2030_mid_pct: null,
      replacement_rate_2030_high_pct: 20,
      notes: 'Must reject partial null 2030 bounds.',
      source_id: 'src-onet-31-1-db'
    })
    const orphan2035Occ = OccupationAutomationExposureSchema.safeParse({
      occ_id: 'us-orphan-2035',
      soc_or_isco_code: '53-7065',
      title: 'Orphan 2035 Rate Without 2030 Mid',
      sector_group: 'warehousing_logistics',
      country_iso2: 'US',
      employment_thousands: 100,
      cognitive_automation_exposure_0_1: 0.1,
      physical_repetitive_exposure_0_1: 0.5,
      moravec_dexterity_barrier_1_5: 3,
      replacement_rate_2035_mid_pct: 25,
      notes: 'Must reject 2035 rate when 2030 mid is null.',
      source_id: 'src-onet-31-1-db'
    })
    const inverted2035Occ = OccupationAutomationExposureSchema.safeParse({
      occ_id: 'us-inverted-2035',
      soc_or_isco_code: '53-7065',
      title: 'Inverted 2035 Rate',
      sector_group: 'warehousing_logistics',
      country_iso2: 'US',
      employment_thousands: 100,
      cognitive_automation_exposure_0_1: 0.1,
      physical_repetitive_exposure_0_1: 0.5,
      moravec_dexterity_barrier_1_5: 3,
      replacement_rate_2030_low_pct: 10,
      replacement_rate_2030_mid_pct: 20,
      replacement_rate_2030_high_pct: 30,
      replacement_rate_2035_mid_pct: 15,
      notes: 'Must reject 2035_mid < 2030_mid.',
      source_id: 'src-onet-31-1-db'
    })
    const inverted2040Occ = OccupationAutomationExposureSchema.safeParse({
      occ_id: 'us-inverted-2040',
      soc_or_isco_code: '53-7065',
      title: 'Inverted 2040 Rate',
      sector_group: 'warehousing_logistics',
      country_iso2: 'US',
      employment_thousands: 100,
      cognitive_automation_exposure_0_1: 0.1,
      physical_repetitive_exposure_0_1: 0.5,
      moravec_dexterity_barrier_1_5: 3,
      replacement_rate_2030_low_pct: 10,
      replacement_rate_2030_mid_pct: 20,
      replacement_rate_2030_high_pct: 30,
      replacement_rate_2035_mid_pct: 35,
      replacement_rate_2040_mid_pct: 30,
      notes: 'Must reject 2040_mid < 2035_mid.',
      source_id: 'src-onet-31-1-db'
    })
    expect(preP507Occ.success).toBe(true)
    if (preP507Occ.success) {
      expect(preP507Occ.data.replacement_rate_2030_low_pct).toBeNull()
      expect(preP507Occ.data.replacement_rate_2030_mid_pct).toBeNull()
      expect(preP507Occ.data.replacement_rate_2030_high_pct).toBeNull()
      expect(preP507Occ.data.onet_soc_codes).toEqual([])
      expect(preP507Occ.data.secondary_source_ids).toEqual(['src-oews-may-2025-nat', 'src-eloundou-gpts-2024'])
    }
    expect(partialNullOcc.success).toBe(false)
    expect(orphan2035Occ.success).toBe(false)
    expect(inverted2035Occ.success).toBe(false)
    expect(inverted2040Occ.success).toBe(false)

    const fullP507Occ = OccupationAutomationExposureSchema.safeParse({
      occ_id: 'us-51-2090',
      soc_or_isco_code: '51-2090',
      title: 'Miscellaneous Assemblers and Fabricators',
      sector_group: 'automotive_assembly',
      country_iso2: 'US',
      employment_thousands: 1405.03,
      median_annual_wage_usd: 44650,
      cognitive_automation_exposure_0_1: 0.08,
      physical_repetitive_exposure_0_1: 0.4972,
      moravec_dexterity_barrier_1_5: 3,
      robot_fte_breakeven_capex_usd: 118500,
      replacement_rate_2030_low_pct: 4.5,
      replacement_rate_2030_mid_pct: 10.2,
      replacement_rate_2030_high_pct: 18.4,
      replacement_rate_2035_low_pct: 9.8,
      replacement_rate_2035_mid_pct: 19.6,
      replacement_rate_2035_high_pct: 31.0,
      replacement_rate_2040_low_pct: 15.2,
      replacement_rate_2040_mid_pct: 28.4,
      replacement_rate_2040_high_pct: 41.5,
      employer_benefit_multiplier: 1.529,
      fully_loaded_annual_wage_usd: 68270,
      robot_fte_annual_tco_mid_usd: 34200,
      tco_wage_ratio_2030_mid: 0.501,
      tco_model_evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
      tco_model_source_ids: ['src-p507-bls-ecec-2026-q3', 'src-oews-may-2025-nat'],
      tco_model_notes: 'P5.07 CRF TCO and 4-factor S-curve baseline.',
      notes: 'P5.05 empirical baseline.',
      source_id: 'src-onet-31-1-db'
    })
    const partial2035Occ = OccupationAutomationExposureSchema.safeParse({
      occ_id: 'us-partial-2035',
      soc_or_isco_code: '51-2090',
      title: 'Partial 2035 Bounds',
      sector_group: 'automotive_assembly',
      country_iso2: 'US',
      employment_thousands: 100,
      cognitive_automation_exposure_0_1: 0.1,
      physical_repetitive_exposure_0_1: 0.5,
      moravec_dexterity_barrier_1_5: 3,
      replacement_rate_2030_low_pct: 5,
      replacement_rate_2030_mid_pct: 10,
      replacement_rate_2030_high_pct: 15,
      replacement_rate_2035_low_pct: 8,
      replacement_rate_2035_mid_pct: 16,
      replacement_rate_2035_high_pct: null,
      notes: 'Must reject unpaired 2035 low/high.',
      source_id: 'src-onet-31-1-db'
    })
    const inverted2035HighOcc = OccupationAutomationExposureSchema.safeParse({
      occ_id: 'us-inv-2035-high',
      soc_or_isco_code: '51-2090',
      title: 'Inverted 2035 High',
      sector_group: 'automotive_assembly',
      country_iso2: 'US',
      employment_thousands: 100,
      cognitive_automation_exposure_0_1: 0.1,
      physical_repetitive_exposure_0_1: 0.5,
      moravec_dexterity_barrier_1_5: 3,
      replacement_rate_2030_low_pct: 5,
      replacement_rate_2030_mid_pct: 10,
      replacement_rate_2030_high_pct: 15,
      replacement_rate_2035_low_pct: 10,
      replacement_rate_2035_mid_pct: 20,
      replacement_rate_2035_high_pct: 18,
      notes: 'Must reject 2035_high < 2035_mid.',
      source_id: 'src-onet-31-1-db'
    })
    const inverted2040LowOcc = OccupationAutomationExposureSchema.safeParse({
      occ_id: 'us-inv-2040-low',
      soc_or_isco_code: '51-2090',
      title: 'Inverted 2040 Low',
      sector_group: 'automotive_assembly',
      country_iso2: 'US',
      employment_thousands: 100,
      cognitive_automation_exposure_0_1: 0.1,
      physical_repetitive_exposure_0_1: 0.5,
      moravec_dexterity_barrier_1_5: 3,
      replacement_rate_2030_low_pct: 5,
      replacement_rate_2030_mid_pct: 10,
      replacement_rate_2030_high_pct: 15,
      replacement_rate_2035_low_pct: 12,
      replacement_rate_2035_mid_pct: 20,
      replacement_rate_2035_high_pct: 30,
      replacement_rate_2040_low_pct: 10,
      replacement_rate_2040_mid_pct: 25,
      replacement_rate_2040_high_pct: 40,
      notes: 'Must reject 2040_low < 2035_low.',
      source_id: 'src-onet-31-1-db'
    })
    const lowBenefitOcc = OccupationAutomationExposureSchema.safeParse({
      occ_id: 'us-low-benefit',
      soc_or_isco_code: '51-2090',
      title: 'Below 1.0 Benefit Multiplier',
      sector_group: 'automotive_assembly',
      country_iso2: 'US',
      employment_thousands: 100,
      cognitive_automation_exposure_0_1: 0.1,
      physical_repetitive_exposure_0_1: 0.5,
      moravec_dexterity_barrier_1_5: 3,
      employer_benefit_multiplier: 0.95,
      notes: 'Must reject employer_benefit_multiplier < 1.0.',
      source_id: 'src-onet-31-1-db'
    })
    const highBenefitOcc = OccupationAutomationExposureSchema.safeParse({
      occ_id: 'us-high-benefit',
      soc_or_isco_code: '51-2090',
      title: 'Above 2.5 Benefit Multiplier',
      sector_group: 'automotive_assembly',
      country_iso2: 'US',
      employment_thousands: 100,
      cognitive_automation_exposure_0_1: 0.1,
      physical_repetitive_exposure_0_1: 0.5,
      moravec_dexterity_barrier_1_5: 3,
      employer_benefit_multiplier: 2.6,
      notes: 'Must reject employer_benefit_multiplier > 2.5.',
      source_id: 'src-onet-31-1-db'
    })
    expect(fullP507Occ.success).toBe(true)
    expect(partial2035Occ.success).toBe(false)
    expect(inverted2035HighOcc.success).toBe(false)
    expect(inverted2040LowOcc.success).toBe(false)
    expect(lowBenefitOcc.success).toBe(false)
    expect(highBenefitOcc.success).toBe(false)
    if (validPlatform.success) {
      expect(validPlatform.data.source_ids).toEqual([])
      expect(validPlatform.data.verified_shipments_period).toBeNull()
    }
    if (validDeploy.success) {
      expect(validDeploy.data.tracker_methodology).toBeNull()
      expect(validDeploy.data.observation_kind).toBe('actual_final')
      expect(validDeploy.data.methodology_break_flag).toBe(false)
    }

    const nbsBreakRow = RoboticsDeploymentSeriesSchema.safeParse({
      record_id: 'rob-ifr-ind-cn-all-2025',
      country_iso2: 'CN',
      sector: 'all_industries',
      robot_category: 'industrial_all',
      period: '2025',
      tracker_methodology: 'ifr_industrial_final',
      observation_kind: 'actual_final',
      annual_installations_units: 354000,
      robot_density_per_10k_workers: 193,
      market_share_pct: 59,
      methodology_break_flag: true,
      notes: 'NBS 5th National Economic Census denominator break.',
      source_id: 'src-rob-ifr-density-2026'
    })
    const amznAmrRow = RoboticsDeploymentSeriesSchema.safeParse({
      record_id: 'rob-oem-amr-global-warehousing-2025-amazon',
      country_iso2: 'GLOBAL',
      sector: 'warehousing_logistics',
      robot_category: 'warehouse_amr',
      period: '2025',
      tracker_methodology: 'oem_self_disclosed_amr',
      observation_kind: 'oem_disclosed',
      operational_stock_units: 1000000,
      linked_headcount_units: 1576000,
      robot_density_per_10k_workers: 6345.2,
      linked_org_id: 'amazon',
      source_id: 'src-rob-amzn-1m-2025'
    })
    const badShare = RoboticsDeploymentSeriesSchema.safeParse({
      record_id: 'rob-bad-share',
      country_iso2: 'CN',
      sector: 'all_industries',
      robot_category: 'industrial_all',
      period: '2025',
      market_share_pct: 120,
      source_id: 'src-rob-ifr-wr2026-global'
    })
    const badMethodology = RoboticsDeploymentSeriesSchema.safeParse({
      record_id: 'rob-bad-meth',
      country_iso2: 'GLOBAL',
      sector: 'all_industries',
      robot_category: 'humanoid_fullsize',
      period: '2025',
      tracker_methodology: 'pooled_magic_tracker',
      source_id: 'src-rob-ifr-service-2026'
    })
    const citedPlatform = RobotPlatformSchema.safeParse({
      id: 'ubtech-walker-s',
      org_id: 'ubtech-robotics',
      name: 'UBTECH Walker S / Walker S2',
      form_factor: 'humanoid_bipedal',
      status: 'commercial_pilot',
      verified_shipments_period: '2026-9M',
      source_ids: ['src-rob-cp-humanoid-q3-2026'],
      human_teleop_ratio_notes: 'Automotive and 3C pilots.',
      embodied_ai_stack: 'BrainNet 2.0 + Co-Agent',
      primary_use_cases: ['Automotive assembly'],
      notes: 'Q3 2026 #3 global humanoid vendor.'
    })
    expect(nbsBreakRow.success).toBe(true)
    expect(amznAmrRow.success).toBe(true)
    expect(badShare.success).toBe(false)
    expect(badMethodology.success).toBe(false)
    expect(citedPlatform.success).toBe(true)
    expect(DATASET_MANIFEST.length).toBe(67)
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

  test('Ring X Paper X synthesis schemas enforce cross-ring coupling, primary citations, and strict fields', () => {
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
      paper_ids: ['paper_1', 'paper_3', 'paper_10'],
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
      paper_ids: ['paper_10'],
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
      paper_ids: ['paper_10'],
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

  test('CommonCrawlCrawlStat enforces crawl_id pattern, cumul_pages >= pages, and fetch percentage ceiling', () => {
    const valid = CommonCrawlCrawlStatSchema.safeParse({
      record_id: 'cc-stat-2026-51',
      crawl_id: 'CC-MAIN-2026-51',
      crawl_date: '2026-12-01',
      crawl_end_date: '2026-12-14',
      is_pre_2022_cleanroom: false,
      pages: 2_362_232_526,
      unique_urls: 2_345_353_286,
      unique_digests: 2_329_783_496,
      new_urls: 1_000_074_538,
      cumul_pages: 346_573_154_272,
      cumul_urls: 106_073_418_452,
      cumul_digests: 324_473_262_148,
      domains: 35_559_924,
      hosts: 42_713_146,
      tlds: 4_690,
      fetch_total: 3_585_980_004,
      fetch_list: 3_335_564_098,
      fetch_success: 2_375_972_161,
      fetch_denied: 199_834_915,
      fetch_failed: 193_291_346,
      fetch_skipped: 496_774_753,
      fetch_redirect: 305_532_189,
      fetch_notmodified: 14_574_640,
      fetch_success_pct: 66.26,
      fetch_denied_pct: 5.57,
      fetch_failed_pct: 5.39,
      fetch_skipped_pct: 13.85,
      bytes_downloaded: 477_443_435_993_438,
      eng_share_pct: 42.1,
      zho_share_pct: 4.42,
      rus_share_pct: 5.2,
      deu_share_pct: 4.8,
      jpn_share_pct: 4.3,
      spa_share_pct: 4.1,
      fra_share_pct: 3.9,
      languages_detected_count: 160,
      source_id: 'src-common-crawl-statistics-2026',
      captured_at: '2026-12-25T20:15:00Z'
    })
    const valid2012 = CommonCrawlCrawlStatSchema.safeParse({
      record_id: 'cc-stat-2012',
      crawl_id: 'CC-MAIN-2012',
      crawl_date: '2012-01-27',
      is_pre_2022_cleanroom: true,
      pages: 3_828_539_877,
      unique_urls: 3_597_338_329,
      unique_digests: 3_472_132_880,
      cumul_pages: 8_490_193_179,
      cumul_urls: 6_700_436_803,
      cumul_digests: 7_847_769_263,
      domains: 41_205_862,
      hosts: 108_312_113,
      tlds: 4_533,
      source_id: 'src-common-crawl-statistics-2026',
      captured_at: '2026-12-25T20:15:00Z'
    })
    const badCumul = CommonCrawlCrawlStatSchema.safeParse({
      record_id: 'cc-stat-bad',
      crawl_id: 'CC-MAIN-2026-51',
      crawl_date: '2026-12-01',
      is_pre_2022_cleanroom: false,
      pages: 500,
      unique_urls: 400,
      unique_digests: 390,
      cumul_pages: 100,
      cumul_urls: 400,
      cumul_digests: 390,
      domains: 10,
      hosts: 20,
      tlds: 2,
      source_id: 'src-common-crawl-statistics-2026',
      captured_at: '2026-12-25T20:15:00Z'
    })
    const badFetchSum = CommonCrawlCrawlStatSchema.safeParse({
      record_id: 'cc-stat-bad-pct',
      crawl_id: 'CC-MAIN-2026-51',
      crawl_date: '2026-12-01',
      is_pre_2022_cleanroom: false,
      pages: 100,
      unique_urls: 100,
      unique_digests: 100,
      cumul_pages: 100,
      cumul_urls: 100,
      cumul_digests: 100,
      domains: 10,
      hosts: 20,
      tlds: 2,
      fetch_success_pct: 80,
      fetch_denied_pct: 15,
      fetch_failed_pct: 10,
      fetch_skipped_pct: 10,
      source_id: 'src-common-crawl-statistics-2026',
      captured_at: '2026-12-25T20:15:00Z'
    })
    const consentSoc = SociologyIndicatorSchema.safeParse({
      record_id: 'soc-dpi-robots-head-c4-2024',
      country_iso2: 'GLOBAL',
      period: '2024-04',
      segment: 'dpi-head-c4-all-ai',
      metric_name: 'robots_txt_restricted_pct',
      value: 28.0,
      unit: 'pct_tokens',
      source_id: 'src-dpi-consent-in-crisis-2024'
    })
    const botGrowthSoc = SociologyIndicatorSchema.safeParse({
      record_id: 'soc-cf-growth-bots-2026',
      country_iso2: 'GLOBAL',
      period: '2026',
      segment: 'cloudflare-radar-all-http-bots',
      metric_name: 'traffic_yoy_growth_pct',
      value: 93.84,
      unit: 'pct_change_vs_start_week',
      source_id: 'src-cloudflare-radar-yir-2026'
    })
    const c2paCountSoc = SociologyIndicatorSchema.safeParse({
      record_id: 'soc-c2pa-active-2026',
      country_iso2: 'GLOBAL',
      period: '2026-Q4',
      segment: 'c2pa-active-conformant-products',
      metric_name: 'c2pa_conformant_products_count',
      value: 442,
      unit: 'products',
      source_id: 'src-c2pa-conformance-list-2026'
    })
    expect(valid.success).toBe(true)
    expect(valid2012.success).toBe(true)
    expect(badCumul.success).toBe(false)
    expect(badFetchSum.success).toBe(false)
    expect(consentSoc.success).toBe(true)
    expect(botGrowthSoc.success).toBe(true)
    expect(c2paCountSoc.success).toBe(true)
  })

  test('DataCenterFacility enforces additive current/planned IT/facility power, PUE bounds, and owner confidence enums', () => {
    const validOperational = DataCenterFacilitySchema.safeParse({
      facility_id: 'dc-colossus-2',
      name: 'Colossus 2',
      owner_org_id: 'xai',
      operator_org_id: 'anthropic',
      owner_confidence: 'confident',
      project_name: null,
      tenant_org_ids: ['anthropic', 'cursor', 'reflection-ai', 'xai'],
      country_iso2: 'US',
      region_state: 'TN',
      status: 'operational',
      current_it_power_mw: 1246,
      planned_it_power_mw: 2000,
      current_power_capacity_mw: 1620,
      power_capacity_mw: 2600,
      pue_est: 1.3,
      current_h100_equivalents_est: 1475492.67,
      h100_equivalents_est: 2500000,
      current_capex_usd_b: 47.201,
      capex_usd_b: 82.5,
      chip_types: ['B200', 'B300'],
      cooling_technologies: ['air_cooled_chiller', 'dry_cooling_condenser'],
      cooling_notes: '121 air-cooled chillers and dry cooling air-cooled condensers.',
      power_source_mix: ['grid', 'natural_gas'],
      water_usage_m_gal_yr: null,
      announced_date: null,
      first_observed_construction_date: '2025-02-28',
      target_online_date: '2027-06-01',
      actual_online_date: '2026-01-15',
      timeline_milestones_count: 8,
      grid_queue_wait_years: null,
      zoning_friction_flag: false,
      snapshot_date: '2026-12-26',
      source_id: 'src-epoch-data-centers-2026-12-26'
    })
    const validGreenfield = DataCenterFacilitySchema.safeParse({
      facility_id: 'dc-stargate-nm',
      name: 'OpenAI Stargate New Mexico',
      owner_org_id: 'oracle',
      operator_org_id: 'openai',
      owner_confidence: 'confident',
      project_name: 'Stargate',
      tenant_org_ids: ['openai'],
      country_iso2: 'US',
      region_state: 'NM',
      status: 'under_construction',
      current_it_power_mw: 0,
      planned_it_power_mw: 1800,
      current_power_capacity_mw: 0,
      power_capacity_mw: 2340,
      pue_est: 1.3,
      current_h100_equivalents_est: 0,
      h100_equivalents_est: 1200000,
      current_capex_usd_b: 0.5,
      capex_usd_b: 55.2,
      chip_types: ['GB300'],
      cooling_technologies: [],
      cooling_notes: null,
      power_source_mix: ['natural_gas'],
      water_usage_m_gal_yr: 7.3,
      announced_date: null,
      first_observed_construction_date: '2025-11-01',
      target_online_date: '2028-01-01',
      actual_online_date: null,
      timeline_milestones_count: 4,
      grid_queue_wait_years: null,
      zoning_friction_flag: false,
      snapshot_date: '2026-12-26',
      source_id: 'src-epoch-data-centers-2026-12-26'
    })
    const badPue = DataCenterFacilitySchema.safeParse({
      facility_id: 'dc-bad-pue',
      name: 'Bad PUE',
      owner_org_id: 'xai',
      country_iso2: 'US',
      region_state: 'TX',
      status: 'operational',
      pue_est: 0.9,
      source_id: 'src-epoch-data-centers-2026-12-26'
    })
    const badConfidence = DataCenterFacilitySchema.safeParse({
      facility_id: 'dc-bad-conf',
      name: 'Bad Confidence',
      owner_org_id: 'xai',
      owner_confidence: 'rumored',
      country_iso2: 'US',
      region_state: 'TX',
      status: 'operational',
      source_id: 'src-epoch-data-centers-2026-12-26'
    })
    const badNegIt = DataCenterFacilitySchema.safeParse({
      facility_id: 'dc-neg-it',
      name: 'Negative IT',
      owner_org_id: 'xai',
      country_iso2: 'US',
      region_state: 'TX',
      status: 'operational',
      current_it_power_mw: -10,
      source_id: 'src-epoch-data-centers-2026-12-26'
    })
    expect(validOperational.success).toBe(true)
    expect(validGreenfield.success).toBe(true)
    expect(badPue.success).toBe(false)
    expect(badConfidence.success).toBe(false)
    expect(badNegIt.success).toBe(false)
  })

  test('GlobalComputeSupplySchema validates extended flow/stock fields, unpriced nulls, and bounds', () => {
    const validActive = GlobalComputeSupplySchema.safeParse({
      record_id: 'cs-epoch-nvidia-rubin-r200-2026-q4',
      period_quarter: '2026-Q4',
      vendor_org_id: 'nvidia',
      chip_generation: 'Rubin (R200)',
      chip_type_linked: 'R200',
      is_china_market: false,
      is_incomplete_quarter: true,
      shipped_units_est: 55484,
      shipped_units_p05: 40000,
      shipped_units_p95: 70000,
      cumulative_units_est: 201961,
      quarterly_h100_eq_millions: 0.490636,
      cumulative_h100_eq_millions: 1.785919,
      cumulative_h100_eq_p05_millions: 1.2,
      cumulative_h100_eq_p95_millions: 2.3,
      quarterly_power_gw: 0.127613,
      estimated_power_gw: 0.46451,
      chip_tdp_watts: 2300,
      unit_h100e: 8.84289,
      chip_cost_usd: 40000,
      implied_hardware_capex_usd_b: 2.21936,
      cumulative_hardware_capex_usd_b: 8.07844,
      foundry_bottleneck_notes: 'Incomplete quarter.',
      snapshot_date: '2026-12-26',
      source_id: 'src-epoch-ai-chip-sales-2026-12-26'
    })
    const validUnpricedCarry = GlobalComputeSupplySchema.safeParse({
      record_id: 'cs-epoch-amazon-trainium1-2025-q1',
      period_quarter: '2025-Q1',
      vendor_org_id: 'amazon',
      chip_generation: 'Trainium1',
      chip_type_linked: 'Trainium1',
      shipped_units_est: 0,
      cumulative_units_est: 445000,
      quarterly_h100_eq_millions: 0,
      cumulative_h100_eq_millions: 0.094442,
      quarterly_power_gw: 0,
      estimated_power_gw: 0.1335,
      chip_tdp_watts: 300,
      chip_cost_usd: null,
      implied_hardware_capex_usd_b: null,
      cumulative_hardware_capex_usd_b: null,
      source_id: 'src-epoch-ai-chip-sales-2026-12-26'
    })
    const badNegCapex = GlobalComputeSupplySchema.safeParse({
      record_id: 'cs-bad-capex',
      period_quarter: '2026-Q2',
      vendor_org_id: 'nvidia',
      chip_generation: 'B200',
      cumulative_hardware_capex_usd_b: -1,
      source_id: 'src-epoch-ai-chip-sales-2026-12-26'
    })
    const badZeroTdp = GlobalComputeSupplySchema.safeParse({
      record_id: 'cs-bad-tdp',
      period_quarter: '2026-Q2',
      vendor_org_id: 'alphabet',
      chip_generation: 'TPU v8i',
      chip_tdp_watts: 0,
      source_id: 'src-epoch-ai-chip-sales-2026-12-26'
    })
    const badQuarter = GlobalComputeSupplySchema.safeParse({
      record_id: 'cs-bad-q',
      period_quarter: '2026-Q5',
      vendor_org_id: 'amd',
      chip_generation: 'Instinct MI300X',
      source_id: 'src-epoch-ai-chip-sales-2026-12-26'
    })
    expect(validActive.success).toBe(true)
    expect(validUnpricedCarry.success).toBe(true)
    expect(badNegCapex.success).toBe(false)
    expect(badZeroTdp.success).toBe(false)
    expect(badQuarter.success).toBe(false)
  })

  test('SupplyChainChokepointSchema supports additive forensic audit fields, legacy defaults, and bounds', () => {
    const validAudited = SupplyChainChokepointSchema.safeParse({
      id: 'asml-euv-test',
      name: 'EUV Lithography Systems',
      category: 'lithography',
      country_iso2s: ['NL', 'DE', 'US'],
      dominant_geography: 'Veldhoven, NL',
      key_monopoly_companies: ['ASML'],
      upstream_dependency_ids: ['zeiss-euv-mirrors'],
      top_country_concentration_pct: 100,
      lead_time_to_diversify_years: 10,
      lead_time_years_low: 8,
      lead_time_years_high: 15,
      estimated_global_halt_months_if_failed: 48,
      halt_months_low: 24,
      halt_months_high: 60,
      kinetic_or_embargo_risk_level: 'critical',
      natural_hazard_and_climate_risk: 'Single-site fire and grid congestion exposure.',
      engineering_defense_and_resilience: '5,100 suppliers and remote lockout capability.',
      annual_capacity_ceiling: '48 EUV systems recognized in CY2025.',
      key_sites: ['Veldhoven, NL', 'Berlin, DE'],
      sub_tier_dependencies: ['Carl Zeiss SMT optical columns'],
      primary_source_ids: ['src-asml-20f-fy2025'],
      last_audited_at: '2026-12-26',
      notes: 'Audited European EUV node.'
    })
    const validLegacy = SupplyChainChokepointSchema.safeParse({
      id: 'legacy-node-test',
      name: 'Legacy Unaudited Node',
      category: 'critical_mineral',
      country_iso2s: ['US'],
      dominant_geography: 'Appalachia, US',
      key_monopoly_companies: ['Sibelco'],
      top_country_concentration_pct: 80,
      lead_time_to_diversify_years: 6,
      kinetic_or_embargo_risk_level: 'medium',
      natural_hazard_and_climate_risk: 'Flood exposure.',
      engineering_defense_and_resilience: 'Crucible stockpiles.',
      notes: 'Legacy node omitting all 9 additive fields.'
    })
    const badNegLeadLow = SupplyChainChokepointSchema.safeParse({
      id: 'bad-lead-low',
      name: 'Bad Lead Low',
      category: 'lithography',
      country_iso2s: ['NL'],
      dominant_geography: 'Veldhoven, NL',
      key_monopoly_companies: ['ASML'],
      top_country_concentration_pct: 100,
      lead_time_to_diversify_years: 10,
      lead_time_years_low: -1,
      kinetic_or_embargo_risk_level: 'critical',
      natural_hazard_and_climate_risk: 'Risk.',
      engineering_defense_and_resilience: 'Defense.',
      notes: 'Negative lead_time_years_low should fail.'
    })
    const badNegHaltHigh = SupplyChainChokepointSchema.safeParse({
      id: 'bad-halt-high',
      name: 'Bad Halt High',
      category: 'lithography',
      country_iso2s: ['NL'],
      dominant_geography: 'Veldhoven, NL',
      key_monopoly_companies: ['ASML'],
      top_country_concentration_pct: 100,
      lead_time_to_diversify_years: 10,
      halt_months_high: -5,
      kinetic_or_embargo_risk_level: 'critical',
      natural_hazard_and_climate_risk: 'Risk.',
      engineering_defense_and_resilience: 'Defense.',
      notes: 'Negative halt_months_high should fail.'
    })
    const badAuditDate = SupplyChainChokepointSchema.safeParse({
      id: 'bad-audit-date',
      name: 'Bad Audit Date',
      category: 'lithography',
      country_iso2s: ['NL'],
      dominant_geography: 'Veldhoven, NL',
      key_monopoly_companies: ['ASML'],
      top_country_concentration_pct: 100,
      lead_time_to_diversify_years: 10,
      last_audited_at: '2026/12/26',
      kinetic_or_embargo_risk_level: 'critical',
      natural_hazard_and_climate_risk: 'Risk.',
      engineering_defense_and_resilience: 'Defense.',
      notes: 'Non-ISO date should fail.'
    })
    expect(validAudited.success).toBe(true)
    expect(validLegacy.success).toBe(true)
    if (validLegacy.success) {
      expect(validLegacy.data.primary_source_ids).toEqual([])
      expect(validLegacy.data.key_sites).toEqual([])
      expect(validLegacy.data.sub_tier_dependencies).toEqual([])
      expect(validLegacy.data.annual_capacity_ceiling).toBeNull()
      expect(validLegacy.data.lead_time_years_low).toBeNull()
      expect(validLegacy.data.lead_time_years_high).toBeNull()
      expect(validLegacy.data.halt_months_low).toBeNull()
      expect(validLegacy.data.halt_months_high).toBeNull()
      expect(validLegacy.data.last_audited_at).toBeNull()
      expect(validLegacy.data.primary_transport_mode).toBeNull()
      expect(validLegacy.data.maritime_corridors).toEqual([])
      expect(validLegacy.data.key_ports_and_airports).toEqual([])
      expect(validLegacy.data.reshoring_programs).toEqual([])
    }
    expect(badNegLeadLow.success).toBe(false)
    expect(badNegHaltHigh.success).toBe(false)
    expect(badAuditDate.success).toBe(false)

    const validLogistics = SupplyChainChokepointSchema.safeParse({
      id: 'logistics-node-test',
      name: 'Logistics Enriched Node',
      category: 'critical_mineral',
      country_iso2s: ['CL', 'PE', 'CN'],
      dominant_geography: 'Andes / China',
      key_monopoly_companies: ['Codelco'],
      top_country_concentration_pct: 45,
      lead_time_to_diversify_years: 12,
      kinetic_or_embargo_risk_level: 'medium',
      natural_hazard_and_climate_risk: 'Seismicity and drought.',
      engineering_defense_and_resilience: 'Desalination.',
      primary_transport_mode: 'ocean_heavy_bulk',
      maritime_corridors: ['trans_pacific', 'panama_canal'],
      key_ports_and_airports: ['Port of Antofagasta (CL)', 'Port of Qingdao (CN)'],
      reshoring_programs: ['EU Critical Raw Materials Act (2024)'],
      notes: 'Valid logistics fields.'
    })
    const badTransportMode = SupplyChainChokepointSchema.safeParse({
      id: 'bad-transport-mode',
      name: 'Bad Transport Mode',
      category: 'critical_mineral',
      country_iso2s: ['CL'],
      dominant_geography: 'Chile',
      key_monopoly_companies: ['Codelco'],
      top_country_concentration_pct: 45,
      lead_time_to_diversify_years: 12,
      kinetic_or_embargo_risk_level: 'medium',
      natural_hazard_and_climate_risk: 'Risk.',
      engineering_defense_and_resilience: 'Defense.',
      primary_transport_mode: 'rail_only',
      notes: 'Invalid transport enum.'
    })
    const badCorridorSlug = SupplyChainChokepointSchema.safeParse({
      id: 'bad-corridor-slug',
      name: 'Bad Corridor Slug',
      category: 'critical_mineral',
      country_iso2s: ['CL'],
      dominant_geography: 'Chile',
      key_monopoly_companies: ['Codelco'],
      top_country_concentration_pct: 45,
      lead_time_to_diversify_years: 12,
      kinetic_or_embargo_risk_level: 'medium',
      natural_hazard_and_climate_risk: 'Risk.',
      engineering_defense_and_resilience: 'Defense.',
      maritime_corridors: ['strait_of_gibraltar'],
      notes: 'Invalid corridor slug.'
    })
    expect(validLogistics.success).toBe(true)
    expect(badTransportMode.success).toBe(false)
    expect(badCorridorSlug.success).toBe(false)
  })

  test('OrganizationSchema accepts industrial_supplier with populated or null sec_cik and rejects invalid CIK', () => {
    const validWithCik = OrganizationSchema.safeParse({
      id: 'ge-vernova',
      name: 'GE Vernova Inc.',
      org_type: 'industrial_supplier',
      country_iso2: 'US',
      sec_cik: '0001996810',
      founded_year: 2024,
      official_urls: ['https://www.gevernova.com']
    })
    const validNoCik = OrganizationSchema.safeParse({
      id: 'sibelco',
      name: 'SCR-Sibelco NV',
      org_type: 'industrial_supplier',
      country_iso2: 'BE',
      sec_cik: null,
      founded_year: 1872,
      official_urls: ['https://www.sibelco.com']
    })
    const validChipmaker = OrganizationSchema.safeParse({
      id: 'synopsys',
      name: 'Synopsys, Inc.',
      org_type: 'chipmaker',
      country_iso2: 'US',
      sec_cik: '0000883241',
      founded_year: 1986,
      official_urls: ['https://www.synopsys.com']
    })
    const badCik = OrganizationSchema.safeParse({
      id: 'bad-supplier',
      name: 'Bad CIK Supplier',
      org_type: 'industrial_supplier',
      country_iso2: 'US',
      sec_cik: '12345'
    })
    expect(validWithCik.success).toBe(true)
    expect(validNoCik.success).toBe(true)
    expect(validChipmaker.success).toBe(true)
    expect(badCik.success).toBe(false)

    const validPre1800 = OrganizationSchema.safeParse({
      id: 'harvard-university',
      name: 'Harvard University',
      org_type: 'academic',
      country_iso2: 'US',
      sec_cik: null,
      founded_year: 1636,
      official_urls: ['https://www.harvard.edu']
    })
    const badFoundedYear = OrganizationSchema.safeParse({
      id: 'bad-year',
      name: 'Invalid Year Org',
      org_type: 'academic',
      country_iso2: 'US',
      founded_year: 999
    })
    expect(validPre1800.success).toBe(true)
    expect(badFoundedYear.success).toBe(false)
  })

  test('PolicySocialEventSchema supports additive geopolitical fields with backward-compatible defaults', () => {
    const validEscalation = PolicySocialEventSchema.safeParse({
      event_id: 'pse-geo-test-2025',
      date: '2025-04-01',
      country_iso2: 'CN',
      jurisdiction: 'PLA Eastern Theater Command',
      category: 'geopolitical_escalation',
      impact_direction: 'constraining',
      content_modality: 'infrastructure_non_ip',
      linked_org_ids: ['tsmc'],
      bilateral_theater: 'china_taiwan',
      target_country_iso2s: ['TW'],
      linked_chokepoint_ids: ['tsmc-advanced-node'],
      summary: 'Simulated port and LNG strike drills.',
      source_id: 'src-eia-taiwan-energy-profile'
    })
    const validLegacy = PolicySocialEventSchema.safeParse({
      event_id: 'pse-legacy-test-2024',
      date: '2024-06-01',
      country_iso2: 'US',
      jurisdiction: 'S.D.N.Y.',
      category: 'copyright_ruling',
      impact_direction: 'mixed',
      docket_or_statute_id: '1:24-cv-00001',
      legal_posture: 'complaint_filed',
      content_modality: 'books',
      summary: 'Legacy row omitting geopolitical fields.',
      source_id: 'src-e3-bartz-v-anthropic-ndcal-2025-2026'
    })
    const badTheater = PolicySocialEventSchema.safeParse({
      event_id: 'pse-bad-theater',
      date: '2025-04-01',
      country_iso2: 'CN',
      jurisdiction: 'MOFCOM',
      category: 'export_control',
      impact_direction: 'constraining',
      bilateral_theater: 'us_eu_only',
      summary: 'Invalid theater enum.',
      source_id: 'src-eia-taiwan-energy-profile'
    })
    const badTargetCountry = PolicySocialEventSchema.safeParse({
      event_id: 'pse-bad-target-iso',
      date: '2025-04-01',
      country_iso2: 'CN',
      jurisdiction: 'MOFCOM',
      category: 'export_control',
      impact_direction: 'constraining',
      target_country_iso2s: ['cn'],
      summary: 'Invalid lowercase target country ISO2.',
      source_id: 'src-eia-taiwan-energy-profile'
    })
    expect(validEscalation.success).toBe(true)
    expect(validLegacy.success).toBe(true)
    if (validLegacy.success) {
      expect(validLegacy.data.bilateral_theater).toBeNull()
      expect(validLegacy.data.target_country_iso2s).toEqual([])
      expect(validLegacy.data.linked_chokepoint_ids).toEqual([])
    }
    expect(badTheater.success).toBe(false)
    expect(badTargetCountry.success).toBe(false)
  })

  test('PolicySocialEventSchema and SupplyChainChokepointSchema support additive natural hazard fields with backward-compatible defaults', () => {
    const validDisaster = PolicySocialEventSchema.safeParse({
      event_id: 'pse-disaster-test-2024',
      date: '2024-04-02',
      country_iso2: 'TW',
      jurisdiction: 'Hualien County, Taiwan',
      category: 'natural_disaster_climate',
      hazard_class: 'seismic_tsunami',
      impact_direction: 'constraining',
      content_modality: 'infrastructure_non_ip',
      linked_org_ids: ['tsmc'],
      bilateral_theater: null,
      linked_chokepoint_ids: ['tsmc-advanced-node'],
      summary: 'M7.4 Hualien earthquake seismic test.',
      source_id: 'src-tsmc-20f-fy2024'
    })
    const badHazardClass = PolicySocialEventSchema.safeParse({
      event_id: 'pse-bad-hazard-class',
      date: '2024-04-02',
      country_iso2: 'TW',
      jurisdiction: 'Hualien County, Taiwan',
      category: 'natural_disaster_climate',
      hazard_class: 'volcanic_ash',
      impact_direction: 'constraining',
      summary: 'Invalid hazard class enum.',
      source_id: 'src-tsmc-20f-fy2024'
    })
    const legacyEvent = PolicySocialEventSchema.safeParse({
      event_id: 'pse-legacy-no-hazard',
      date: '2024-06-01',
      country_iso2: 'US',
      jurisdiction: 'S.D.N.Y.',
      category: 'copyright_ruling',
      impact_direction: 'mixed',
      docket_or_statute_id: '1:24-cv-00002',
      legal_posture: 'complaint_filed',
      content_modality: 'books',
      summary: 'Legacy row omitting hazard_class.',
      source_id: 'src-e3-bartz-v-anthropic-ndcal-2025-2026'
    })
    const validChokepointHazard = SupplyChainChokepointSchema.safeParse({
      id: 'hazard-ok-node',
      name: 'Hazard Valid Node',
      category: 'water',
      country_iso2s: ['US', 'TW'],
      dominant_geography: 'Taiwan & US Southwest',
      key_monopoly_companies: ['Regional Utilities'],
      top_country_concentration_pct: 35,
      lead_time_to_diversify_years: 3,
      kinetic_or_embargo_risk_level: 'medium',
      natural_hazard_risk_level: 'high',
      primary_hazard_types: ['drought_water_stress', 'heatwave_wet_bulb'],
      natural_hazard_and_climate_risk: 'Drought and wet-bulb risk.',
      engineering_defense_and_resilience: 'Reclamation and DLC.',
      notes: 'Valid hazard metadata.'
    })
    const legacyChokepoint = SupplyChainChokepointSchema.safeParse({
      id: 'legacy-no-hazard',
      name: 'Legacy Node',
      category: 'water',
      country_iso2s: ['US'],
      dominant_geography: 'US',
      key_monopoly_companies: ['Regional Utilities'],
      top_country_concentration_pct: 35,
      lead_time_to_diversify_years: 3,
      kinetic_or_embargo_risk_level: 'medium',
      natural_hazard_and_climate_risk: 'Drought.',
      engineering_defense_and_resilience: 'Reclamation.',
      notes: 'Omits new hazard fields.'
    })
    const badHazardType = SupplyChainChokepointSchema.safeParse({
      id: 'bad-hazard-type',
      name: 'Bad Hazard Type',
      category: 'water',
      country_iso2s: ['US'],
      dominant_geography: 'US',
      key_monopoly_companies: ['Regional Utilities'],
      top_country_concentration_pct: 35,
      lead_time_to_diversify_years: 3,
      kinetic_or_embargo_risk_level: 'medium',
      natural_hazard_risk_level: 'high',
      primary_hazard_types: ['solar_flare'],
      natural_hazard_and_climate_risk: 'Test.',
      engineering_defense_and_resilience: 'Test.',
      notes: 'Invalid hazard type.'
    })
    const badHazardLevel = SupplyChainChokepointSchema.safeParse({
      id: 'bad-hazard-level',
      name: 'Bad Hazard Level',
      category: 'water',
      country_iso2s: ['US'],
      dominant_geography: 'US',
      key_monopoly_companies: ['Regional Utilities'],
      top_country_concentration_pct: 35,
      lead_time_to_diversify_years: 3,
      kinetic_or_embargo_risk_level: 'medium',
      natural_hazard_risk_level: 'extreme',
      natural_hazard_and_climate_risk: 'Test.',
      engineering_defense_and_resilience: 'Test.',
      notes: 'Invalid hazard level.'
    })
    expect(validDisaster.success).toBe(true)
    expect(badHazardClass.success).toBe(false)
    expect(legacyEvent.success).toBe(true)
    if (legacyEvent.success) expect(legacyEvent.data.hazard_class).toBeNull()
    expect(validChokepointHazard.success).toBe(true)
    expect(legacyChokepoint.success).toBe(true)
    if (legacyChokepoint.success) {
      expect(legacyChokepoint.data.natural_hazard_risk_level).toBeNull()
      expect(legacyChokepoint.data.primary_hazard_types).toEqual([])
    }
    expect(badHazardType.success).toBe(false)
    expect(badHazardLevel.success).toBe(false)
  })

  test('CorporateFinancialSnapshotSchema supports FPI 20-F/6-K and additive P4.12 fields', () => {
    const legacy = CorporateFinancialSnapshotSchema.safeParse({
      snapshot_id: 'cf-legacy-msft-fy2024',
      org_id: 'microsoft',
      sec_cik: '0000789019',
      fiscal_period: 'FY2024',
      filing_type: '10-K',
      source_id: 'src-msft-10k-fy2024'
    })
    const fpi = CorporateFinancialSnapshotSchema.safeParse({
      snapshot_id: 'cf-sec-tsmc-fy2025-20-f',
      org_id: 'tsmc',
      sec_cik: '0001046179',
      fiscal_period: 'FY2025',
      filing_type: '20-F',
      period_kind: 'annual',
      period_start_date: '2025-01-01',
      period_end_date: '2025-12-31',
      filing_date: '2026-04-16',
      sec_accession_number: '0001628280-26-025362',
      reporting_currency: 'TWD',
      fx_rate_to_usd: 31.37,
      total_revenue_usd_b: 121.423,
      capex_usd_b: 40.561,
      operating_cash_flow_usd_b: 72.521,
      free_cash_flow_usd_b: 31.96,
      operating_lease_liability_usd_b: 1.2,
      finance_lease_liability_usd_b: 0.05,
      uncommenced_lease_commitments_usd_b: 0,
      unconsolidated_vie_rvg_exposure_usd_b: 0,
      off_balance_sheet_leases_spv_usd_b: 0,
      stock_based_compensation_usd_b: 0,
      share_repurchases_usd_b: 0,
      ai_revenue_scope_note: null,
      footnote_audit_notes: 'Audited FY2025 Form 20-F IFRS facts translated at Fed H.10 NT$31.37/USD.',
      source_id: 'src-tsmc-20f-fy2025'
    })
    const badLease = CorporateFinancialSnapshotSchema.safeParse({
      snapshot_id: 'cf-bad-lease',
      org_id: 'microsoft',
      fiscal_period: 'FY2025',
      filing_type: '10-K',
      operating_lease_liability_usd_b: -1,
      source_id: 'src-msft-10k'
    })
    const badAcc = CorporateFinancialSnapshotSchema.safeParse({
      snapshot_id: 'cf-bad-acc',
      org_id: 'microsoft',
      fiscal_period: 'FY2025',
      filing_type: '10-K',
      sec_accession_number: '00007890192500001',
      source_id: 'src-msft-10k'
    })
    const badFx = CorporateFinancialSnapshotSchema.safeParse({
      snapshot_id: 'cf-bad-fx',
      org_id: 'asml',
      fiscal_period: 'FY2025',
      filing_type: '20-F',
      reporting_currency: 'EUR',
      fx_rate_to_usd: 0,
      source_id: 'src-asml-20f-fy2025'
    })
    expect(legacy.success).toBe(true)
    if (legacy.success) {
      expect(legacy.data.reporting_currency).toBe('USD')
      expect(legacy.data.period_kind).toBeNull()
      expect(legacy.data.operating_cash_flow_usd_b).toBeNull()
    }
    expect(fpi.success).toBe(true)
    expect(badLease.success).toBe(false)
    expect(badAcc.success).toBe(false)
    expect(badFx.success).toBe(false)
  })

  test('EquityMarketSnapshotSchema supports additive P4.13 fields and rejects malformed bounds', () => {
    const legacy = EquityMarketSnapshotSchema.safeParse({
      snapshot_id: 'eq-idx-sp500-1999-12',
      entity_scope: 'market_index',
      ticker_or_index: 'SP500',
      period: '1999-12',
      shiller_cape: 44.2,
      source_id: 'src-shiller-ie-data'
    })
    const extended = EquityMarketSnapshotSchema.safeParse({
      snapshot_id: 'eq-pub-nvda-2026-q3',
      entity_scope: 'public_company',
      org_id: 'nvidia',
      ticker_or_index: 'NVDA',
      period: '2026-Q3',
      as_of_date: '2026-11-19',
      fiscal_period: 'Q3-FY2027',
      sec_accession_number: '0001045810-26-000101',
      market_cap_or_valuation_usd_b: 3500.2,
      enterprise_value_usd_b: 3480.5,
      ttm_revenue_usd_b: 290.1,
      ttm_ebitda_usd_b: 195.4,
      ttm_net_income_usd_b: 162.8,
      trailing_pe: 21.5,
      forward_pe: null,
      ev_to_ebitda: 17.8,
      price_to_sales_or_arr: 12.1,
      shiller_tr_cape: 40.78,
      shiller_excess_cape_yield_pct: 0.96,
      shiller_real_price: 6000.1,
      shiller_real_earnings: 220.4,
      shiller_gs10_pct: 5.07,
      index_top10_concentration_pct: 40.56,
      index_top10_securities_pct: 39.05,
      ig_credit_spread_bps: 96,
      baa_10y_spread_bps: 158,
      earnings_release_date: '2026-11-18',
      post_earnings_reaction_pct: 2.34,
      post_earnings_5d_reaction_pct: 4.12,
      capex_guidance_direction: 'not_applicable',
      capex_guidance_notes: 'CapEx supplier — excluded from hyperscaler guidance direction.',
      source_id: 'src-nvidia-10q-q3-fy2027'
    })
    const badAcc = EquityMarketSnapshotSchema.safeParse({
      snapshot_id: 'eq-bad-acc',
      entity_scope: 'public_company',
      org_id: 'nvidia',
      ticker_or_index: 'NVDA',
      period: '2026-Q3',
      sec_accession_number: '000104581026000101',
      source_id: 'src-nvidia-10q-q3-fy2027'
    })
    const badIg = EquityMarketSnapshotSchema.safeParse({
      snapshot_id: 'eq-bad-ig',
      entity_scope: 'market_index',
      ticker_or_index: 'SP500',
      period: '2026-12',
      ig_credit_spread_bps: -5,
      source_id: 'src-fred-bamlc0a0cm'
    })
    const badConc = EquityMarketSnapshotSchema.safeParse({
      snapshot_id: 'eq-bad-conc',
      entity_scope: 'market_index',
      ticker_or_index: 'SP500',
      period: '2026-12',
      index_top10_securities_pct: 105,
      source_id: 'src-ssga-spy-holdings'
    })
    expect(legacy.success).toBe(true)
    if (legacy.success) {
      expect(legacy.data.shiller_tr_cape).toBeNull()
      expect(legacy.data.baa_10y_spread_bps).toBeNull()
      expect(legacy.data.capex_guidance_notes).toBeNull()
      expect(legacy.data.capex_guidance_direction).toBe('not_applicable')
    }
    expect(extended.success).toBe(true)
    expect(badAcc.success).toBe(false)
    expect(badIg.success).toBe(false)
    expect(badConc.success).toBe(false)
  })

  test('StructuredFinancingDealSchema supports additive P4.14 fields and rejects malformed enums/accessions', () => {
    const legacy = StructuredFinancingDealSchema.safeParse({
      deal_id: 'deal-legacy-test',
      deal_name: 'Legacy SPV Row',
      deal_type: 'off_balance_sheet_spv',
      sponsor_org_id: 'meta-ai',
      counterparty_orgs: ['Blue Owl Capital'],
      spv_or_vehicle_name: 'Beignet Investor LLC',
      announced_date: '2025-10-01',
      principal_or_commitment_usd_b: 27.294,
      sponsor_equity_share_pct: 20,
      gaap_accounting_mechanism: ['ASC_810_VIE_non_consolidation', 'residual_value_guarantee'],
      on_balance_sheet_recognized_usd_b: 1.826,
      off_balance_sheet_contingent_usd_b: 31.815,
      economic_risk_holder_notes: 'Legacy payload without additive P4.14 fields should parse with safe defaults.',
      source_id: 'src-meta-ai-10k-fy2025'
    })
    const extended = StructuredFinancingDealSchema.safeParse({
      deal_id: 'deal-extended-test',
      deal_name: 'Extended Credit Derivative & Reversal Test',
      deal_type: 'off_balance_sheet_spv',
      sponsor_org_id: 'nvidia',
      counterparty_orgs: ['SB Energy Corp.', 'OpenAI'],
      counterparty_org_ids: ['sb-energy', 'openai'],
      spv_or_vehicle_name: 'SB Energy PORTS-Pike VIEs',
      announced_date: '2026-08-01',
      as_of_date: '2026-10-25',
      sec_accession_number: '0001045810-26-000101',
      evidence_tier: 'E1_DISCLOSED_EXACT',
      deal_status: 'announced_uncommenced',
      circular_flow_direction: 'credit_guarantee_to_hardware_demand',
      principal_or_commitment_usd_b: 105.0,
      gaap_accounting_mechanism: [
        'ASC_810_VIE_non_consolidation',
        'ASC_815_credit_derivative_guarantee',
        'ASC_850_related_party_revenue',
        'ASC_842_uncommenced_lease_commitment',
        'useful_life_shortening_reversal'
      ],
      on_balance_sheet_recognized_usd_b: 0.0,
      off_balance_sheet_contingent_usd_b: 105.0,
      annual_earnings_or_da_impact_usd_b: -2.92,
      reconsolidation_overlap_group: 'nvda-sbe-vie',
      include_in_net_off_bs_sum: false,
      secondary_source_ids: ['src-bis-bulletin-140-2026'],
      economic_risk_holder_notes: 'Extended payload validating all additive P4.14 GAAP enums and overlap flags.',
      source_id: 'src-nvidia-10q-q3-fy2027'
    })
    const positiveImpact = StructuredFinancingDealSchema.safeParse({
      deal_id: 'deal-amzn-depr-reversal',
      deal_name: 'Amazon AI/ML Useful Life Shortening',
      deal_type: 'depreciation_life_extension',
      sponsor_org_id: 'amazon',
      counterparty_orgs: ['Amazon.com, Inc.'],
      counterparty_org_ids: ['amazon'],
      announced_date: '2025-01-01',
      as_of_date: '2025-12-31',
      principal_or_commitment_usd_b: 0,
      gaap_accounting_mechanism: ['useful_life_shortening_reversal'],
      annual_earnings_or_da_impact_usd_b: 1.4,
      include_in_net_off_bs_sum: false,
      economic_risk_holder_notes: 'Shortening AI/ML server useful lives from 6 to 5 years increased FY2025 D&A.',
      source_id: 'src-amazon-10k-fy2025'
    })
    const badAcc = StructuredFinancingDealSchema.safeParse({
      deal_id: 'deal-bad-acc',
      deal_name: 'Bad Accession',
      deal_type: 'off_balance_sheet_spv',
      sponsor_org_id: 'nvidia',
      counterparty_orgs: ['SB Energy'],
      announced_date: '2026-08-01',
      sec_accession_number: '000104581026000101',
      principal_or_commitment_usd_b: 10,
      gaap_accounting_mechanism: ['ASC_815_credit_derivative_guarantee'],
      economic_risk_holder_notes: 'Malformed SEC accession number must be rejected.',
      source_id: 'src-nvidia-10q-q3-fy2027'
    })
    const badStatus = StructuredFinancingDealSchema.safeParse({
      deal_id: 'deal-bad-status',
      deal_name: 'Bad Status',
      deal_type: 'off_balance_sheet_spv',
      sponsor_org_id: 'nvidia',
      counterparty_orgs: ['SB Energy'],
      announced_date: '2026-08-01',
      deal_status: 'speculative_rumor',
      principal_or_commitment_usd_b: 10,
      gaap_accounting_mechanism: ['ASC_815_credit_derivative_guarantee'],
      economic_risk_holder_notes: 'Unknown deal_status enum value must be rejected.',
      source_id: 'src-nvidia-10q-q3-fy2027'
    })
    const badDirection = StructuredFinancingDealSchema.safeParse({
      deal_id: 'deal-bad-dir',
      deal_name: 'Bad Flow Direction',
      deal_type: 'circular_equity_compute_loop',
      sponsor_org_id: 'microsoft',
      counterparty_orgs: ['OpenAI'],
      announced_date: '2026-01-01',
      circular_flow_direction: 'roundtrip_mystery',
      principal_or_commitment_usd_b: 10,
      gaap_accounting_mechanism: ['ASC_606_equity_cloud_commit'],
      economic_risk_holder_notes: 'Invalid circular_flow_direction enum value must be rejected.',
      source_id: 'src-microsoft-10q-q1-fy2027'
    })
    const badMechanism = StructuredFinancingDealSchema.safeParse({
      deal_id: 'deal-bad-mech',
      deal_name: 'Bad GAAP Mechanism',
      deal_type: 'off_balance_sheet_spv',
      sponsor_org_id: 'meta-ai',
      counterparty_orgs: ['Blue Owl'],
      announced_date: '2025-10-01',
      principal_or_commitment_usd_b: 27,
      gaap_accounting_mechanism: ['ASC_999_invented_rule'],
      economic_risk_holder_notes: 'Invalid gaap_accounting_mechanism enum value must be rejected.',
      source_id: 'src-meta-ai-10k-fy2025'
    })
    expect(legacy.success).toBe(true)
    if (legacy.success) {
      expect(legacy.data.counterparty_org_ids).toEqual([])
      expect(legacy.data.evidence_tier).toBe('E1_DISCLOSED_EXACT')
      expect(legacy.data.deal_status).toBe('active')
      expect(legacy.data.circular_flow_direction).toBe('not_applicable')
      expect(legacy.data.include_in_net_off_bs_sum).toBe(true)
      expect(legacy.data.secondary_source_ids).toEqual([])
    }
    expect(extended.success).toBe(true)
    expect(positiveImpact.success).toBe(true)
    expect(badAcc.success).toBe(false)
    expect(badStatus.success).toBe(false)
    expect(badDirection.success).toBe(false)
    expect(badMechanism.success).toBe(false)
  })

  test('StructuredFinancingDealSchema supports additive P4.16 credit-chain fields and rejects invalid enums', () => {
    expect(DATASET_MANIFEST.length).toBe(67)
    const legacy = StructuredFinancingDealSchema.safeParse({
      deal_id: 'deal-p416-legacy',
      deal_name: 'Legacy P4.14 Deal',
      deal_type: 'off_balance_sheet_spv',
      sponsor_org_id: 'meta-ai',
      counterparty_orgs: ['Blue Owl'],
      announced_date: '2025-10-01',
      principal_or_commitment_usd_b: 27.294,
      gaap_accounting_mechanism: ['ASC_810_VIE_non_consolidation'],
      economic_risk_holder_notes: 'Legacy row omitting P4.16 fields must parse with safe defaults.',
      source_id: 'src-meta-ai-10k-fy2025'
    })
    const dcDeal = StructuredFinancingDealSchema.safeParse({
      deal_id: 'deal-p416-dc',
      deal_name: 'Private Credit DC Deal',
      deal_type: 'private_credit_dc_financing',
      sponsor_org_id: 'blackstone',
      counterparty_orgs: ['Apollo', 'Broadcom'],
      counterparty_org_ids: ['apollo-global', 'broadcom'],
      announced_date: '2026-06-09',
      as_of_date: '2026-09-30',
      principal_or_commitment_usd_b: 35.0,
      gaap_accounting_mechanism: [
        'rule_144a_private_placement',
        'abs_cmbs_securitization',
        'private_letter_rating_naic_rbc',
        'bank_nbfi_credit_line_leverage'
      ],
      include_in_net_off_bs_sum: false,
      ultimate_risk_holder_classes: ['life_insurer_general_account', 'private_credit_fund'],
      credit_rating_or_naic_tier: 'IG PLR / NAIC 1',
      rating_regime: 'private_letter_rating',
      coupon_or_spread_bps_note: '140-170 bps pickup vs AA- hyperscaler bonds',
      maturity_year_or_range: '2026-2028 draw',
      covenant_and_redemption_notes: 'Closed-end institutional draw commitments; limited parent guarantee.',
      liquidity_mismatch_severity: 'moderate',
      bank_interlinkage_channel: 'Syndicated bank bridge and subscription lines',
      contagion_analog_classification: 'hybrid_bifurcated',
      economic_risk_holder_notes: 'P4.16 positive test covering all 4 new GAAP/reg enums and 9 credit-chain fields.',
      source_id: 'src-apollo-10q-q3-2026'
    })
    const channel = StructuredFinancingDealSchema.safeParse({
      deal_id: 'deal-p416-ch',
      deal_name: 'Insurer Channel',
      deal_type: 'insurer_pension_credit_channel',
      sponsor_org_id: 'apollo-global',
      counterparty_orgs: ['Apollo / Athene'],
      announced_date: '2026-09-30',
      principal_or_commitment_usd_b: 1073.599,
      gaap_accounting_mechanism: ['private_letter_rating_naic_rbc'],
      include_in_net_off_bs_sum: false,
      ultimate_risk_holder_classes: ['life_insurer_general_account', 'reinsurer_offshore_bermuda'],
      rating_regime: 'private_letter_rating',
      covenant_and_redemption_notes:
        '87% deferred annuities carry surrender charges; 36% net reserves non-surrenderable.',
      liquidity_mismatch_severity: 'moderate',
      contagion_analog_classification: 'hybrid_bifurcated',
      economic_risk_holder_notes: 'Insurer transmission channel control row.',
      source_id: 'src-apollo-10q-q3-2026'
    })
    const badHolder = StructuredFinancingDealSchema.safeParse({
      deal_id: 'deal-p416-bad-holder',
      deal_name: 'Bad Holder',
      deal_type: 'private_credit_dc_financing',
      sponsor_org_id: 'apollo-global',
      counterparty_orgs: ['Apollo'],
      announced_date: '2026-06-01',
      principal_or_commitment_usd_b: 10,
      gaap_accounting_mechanism: ['rule_144a_private_placement'],
      ultimate_risk_holder_classes: ['retail_meme_trader'],
      economic_risk_holder_notes: 'Unknown risk holder class must fail.',
      source_id: 'src-apollo-10q-q3-2026'
    })
    const badRating = StructuredFinancingDealSchema.safeParse({
      deal_id: 'deal-p416-bad-rating',
      deal_name: 'Bad Rating Regime',
      deal_type: 'private_credit_dc_financing',
      sponsor_org_id: 'apollo-global',
      counterparty_orgs: ['Apollo'],
      announced_date: '2026-06-01',
      principal_or_commitment_usd_b: 10,
      gaap_accounting_mechanism: ['rule_144a_private_placement'],
      rating_regime: 'self_certified_vibes',
      economic_risk_holder_notes: 'Invalid rating_regime enum must fail.',
      source_id: 'src-apollo-10q-q3-2026'
    })
    const badSeverity = StructuredFinancingDealSchema.safeParse({
      deal_id: 'deal-p416-bad-sev',
      deal_name: 'Bad Severity',
      deal_type: 'private_credit_dc_financing',
      sponsor_org_id: 'apollo-global',
      counterparty_orgs: ['Apollo'],
      announced_date: '2026-06-01',
      principal_or_commitment_usd_b: 10,
      gaap_accounting_mechanism: ['rule_144a_private_placement'],
      liquidity_mismatch_severity: 'catastrophic',
      economic_risk_holder_notes: 'Invalid liquidity_mismatch_severity enum must fail.',
      source_id: 'src-apollo-10q-q3-2026'
    })
    const badAnalog = StructuredFinancingDealSchema.safeParse({
      deal_id: 'deal-p416-bad-analog',
      deal_name: 'Bad Analog',
      deal_type: 'private_credit_dc_financing',
      sponsor_org_id: 'apollo-global',
      counterparty_orgs: ['Apollo'],
      announced_date: '2026-06-01',
      principal_or_commitment_usd_b: 10,
      gaap_accounting_mechanism: ['rule_144a_private_placement'],
      contagion_analog_classification: '1929_repeat',
      economic_risk_holder_notes: 'Invalid contagion_analog_classification enum must fail.',
      source_id: 'src-apollo-10q-q3-2026'
    })
    expect(legacy.success).toBe(true)
    if (legacy.success) {
      expect(legacy.data.ultimate_risk_holder_classes).toEqual([])
      expect(legacy.data.credit_rating_or_naic_tier).toBeNull()
      expect(legacy.data.rating_regime).toBe('not_applicable')
      expect(legacy.data.liquidity_mismatch_severity).toBe('not_applicable')
      expect(legacy.data.contagion_analog_classification).toBe('not_applicable')
    }
    expect(dcDeal.success).toBe(true)
    expect(channel.success).toBe(true)
    expect(badHolder.success).toBe(false)
    expect(badRating.success).toBe(false)
    expect(badSeverity.success).toBe(false)
    expect(badAnalog.success).toBe(false)
  })

  test('PricingPerformancePoint supports legacy LLM token rows, GPU cloud rentals, and secondary hardware pricing', () => {
    const legacyLlm = PricingPerformancePointSchema.safeParse({
      point_id: 'pt-llm-legacy',
      model_id: 'openai/gpt-4o',
      provider_host: 'openrouter',
      observed_at: '2026-12-24',
      price_input_per_m_usd: 2.5,
      price_output_per_m_usd: 10,
      blended_3to1_usd: 4.375,
      source_id: 'src-openrouter-api-2026-12-24'
    })
    const gpuRental = PricingPerformancePointSchema.safeParse({
      point_id: 'gpu-vast-ai-h100-sxm5-80gb-on-demand-2026-12-26',
      pricing_kind: 'gpu_cloud_rental',
      model_id: null,
      provider_host: 'vast-ai',
      observed_at: '2026-12-26',
      gpu_generation: 'H100',
      gpu_form_factor: 'SXM5-80GB',
      gpu_count_per_unit: 1,
      vram_gb_per_gpu: 80,
      pricing_tier: 'on_demand',
      gpu_hourly_usd: 3.12,
      gpu_hourly_p25_usd: 2.5,
      gpu_hourly_min_usd: 1.94,
      gpu_sample_size_n: 7,
      evidence_tier: 'E1_DISCLOSED_EXACT',
      pricing_notes: 'Sample verified offer bundle.',
      source_id: 'src-vast-ai-gpu-spot-2026'
    })
    const gpuSecondary = PricingPerformancePointSchema.safeParse({
      point_id: 'gpu-hashrateindex-h100-hgx-8x-resale-server-2026-04-08',
      pricing_kind: 'gpu_secondary_hardware',
      model_id: null,
      provider_host: 'hashrateindex',
      observed_at: '2026-04-08',
      gpu_generation: 'H100',
      gpu_form_factor: 'HGX-8x-80GB',
      gpu_count_per_unit: 8,
      vram_gb_per_gpu: 80,
      pricing_tier: 'resale_secondary_server',
      gpu_secondary_price_usd: 165000,
      hardware_age_months: 30,
      evidence_tier: 'E4_EMPIRICAL_FORENSIC',
      pricing_notes: 'Midpoint of $150k-$180k used 8-GPU HGX H100 server band.',
      source_id: 'src-hashrateindex-used-gpu-2026-04'
    })
    const badKind = PricingPerformancePointSchema.safeParse({
      point_id: 'gpu-bad-kind',
      pricing_kind: 'invalid_kind',
      provider_host: 'vast-ai',
      observed_at: '2026-12-26',
      source_id: 'src-vast-ai-gpu-spot-2026'
    })
    const badGen = PricingPerformancePointSchema.safeParse({
      point_id: 'gpu-bad-gen',
      pricing_kind: 'gpu_cloud_rental',
      provider_host: 'vast-ai',
      observed_at: '2026-12-26',
      gpu_generation: 'RTX4090',
      gpu_hourly_usd: 0.5,
      source_id: 'src-vast-ai-gpu-spot-2026'
    })
    const badTier = PricingPerformancePointSchema.safeParse({
      point_id: 'gpu-bad-tier',
      pricing_kind: 'gpu_cloud_rental',
      provider_host: 'vast-ai',
      observed_at: '2026-12-26',
      gpu_generation: 'H100',
      pricing_tier: 'auction_made_up',
      gpu_hourly_usd: 2.5,
      source_id: 'src-vast-ai-gpu-spot-2026'
    })
    const badHourly = PricingPerformancePointSchema.safeParse({
      point_id: 'gpu-bad-hourly',
      pricing_kind: 'gpu_cloud_rental',
      provider_host: 'vast-ai',
      observed_at: '2026-12-26',
      gpu_generation: 'H100',
      pricing_tier: 'on_demand',
      gpu_hourly_usd: 0,
      source_id: 'src-vast-ai-gpu-spot-2026'
    })
    const badSecondary = PricingPerformancePointSchema.safeParse({
      point_id: 'gpu-bad-secondary',
      pricing_kind: 'gpu_secondary_hardware',
      provider_host: 'hashrateindex',
      observed_at: '2026-04-08',
      gpu_generation: 'H100',
      pricing_tier: 'resale_secondary_card',
      gpu_secondary_price_usd: -5000,
      source_id: 'src-hashrateindex-used-gpu-2026-04'
    })
    expect(legacyLlm.success).toBe(true)
    if (legacyLlm.success) {
      expect(legacyLlm.data.pricing_kind).toBe('llm_api_token')
      expect(legacyLlm.data.gpu_generation).toBeNull()
      expect(legacyLlm.data.gpu_hourly_usd).toBeNull()
      expect(legacyLlm.data.gpu_secondary_price_usd).toBeNull()
      expect(legacyLlm.data.pricing_tier).toBeNull()
      expect(legacyLlm.data.evidence_tier).toBeNull()
    }
    expect(gpuRental.success).toBe(true)
    expect(gpuSecondary.success).toBe(true)
    expect(badKind.success).toBe(false)
    expect(badGen.success).toBe(false)
    expect(badTier.success).toBe(false)
    expect(badHourly.success).toBe(false)
    expect(badSecondary.success).toBe(false)
  })

  test('P4.17 PolicySocialEvent and StructuredFinancingDeal support antitrust rulings, reverse-acquihires, and insider liquidity with defaults', () => {
    const antitrustEvent = PolicySocialEventSchema.safeParse({
      event_id: 'pse-us-ftc-doj-test',
      date: '2026-12-17',
      country_iso2: 'US',
      jurisdiction: 'United States (FTC / DOJ)',
      category: 'antitrust_merger_ruling',
      impact_direction: 'constraining',
      docket_or_statute_id: 'FTC-DOJ-Reverse-Acquihire-Policy-2026',
      legal_posture: 'agency_inquiry_or_clearance',
      content_modality: 'infrastructure_non_ip',
      linked_org_ids: ['nvidia', 'groq'],
      summary: 'FTC and DOJ declare license-and-hire deals reportable asset acquisitions under HSR 7A.',
      source_id: 'src-nvidia-10k-fy2026'
    })
    const legacyDeal = StructuredFinancingDealSchema.safeParse({
      deal_id: 'deal-p417-legacy',
      deal_name: 'Legacy Deal Defaults',
      deal_type: 'off_balance_sheet_spv',
      sponsor_org_id: 'meta-ai',
      counterparty_orgs: ['Blue Owl'],
      announced_date: '2025-10-21',
      principal_or_commitment_usd_b: 27,
      gaap_accounting_mechanism: ['ASC_810_VIE_non_consolidation'],
      economic_risk_holder_notes: 'Legacy row omitting P4.17 fields must retain defaults.',
      source_id: 'src-meta-ai-10k-fy2025'
    })
    const revAcq = StructuredFinancingDealSchema.safeParse({
      deal_id: 'deal-p417-rev-acq',
      deal_name: 'NVIDIA Groq License and Hire',
      deal_type: 'reverse_acquihire_license_hire',
      sponsor_org_id: 'nvidia',
      counterparty_orgs: ['Groq, Inc.'],
      counterparty_org_ids: ['groq'],
      announced_date: '2025-12-24',
      as_of_date: '2026-01-25',
      principal_or_commitment_usd_b: 17,
      gaap_accounting_mechanism: ['ASC_805_goodwill_workforce_acquihire', 'HSR_7A_non_exclusive_license_carveout'],
      include_in_net_off_bs_sum: false,
      governance_workaround_type: 'ip_license_plus_hire',
      goodwill_recognized_usd_b: 14.4,
      hsr_notified_flag: 'no_unreported',
      regulatory_review_status: 'policy_statement_tightened',
      economic_risk_holder_notes: 'Non-exclusive license plus workforce hire recording ASC 805 goodwill.',
      source_id: 'src-nvidia-10k-fy2026'
    })
    const secLiq = StructuredFinancingDealSchema.safeParse({
      deal_id: 'deal-p417-f4',
      deal_name: 'Executive Rule 10b5-1 Sales',
      deal_type: 'secondary_tender_or_insider_liquidity',
      sponsor_org_id: 'nvidia',
      counterparty_orgs: ['Jensen Huang'],
      counterparty_org_ids: ['nvidia'],
      announced_date: '2024-06-14',
      as_of_date: '2026-12-26',
      principal_or_commitment_usd_b: 1.5,
      gaap_accounting_mechanism: [
        'ASC_321_non_voting_minority_stake',
        'ASC_718_sbc_tender_liquidity',
        'SEC_rule_10b5_1_insider_disposition'
      ],
      include_in_net_off_bs_sum: false,
      governance_workaround_type: 'form4_10b5_1_executive_sale',
      insider_retention_pct: 96.5,
      economic_risk_holder_notes: 'Scheduled Rule 10b5-1 dispositions paired with DEF 14A retention.',
      source_id: 'src-nvidia-10k-fy2026'
    })
    const badWorkaround = StructuredFinancingDealSchema.safeParse({
      deal_id: 'deal-p417-bad-wa',
      deal_name: 'Bad Workaround',
      deal_type: 'reverse_acquihire_license_hire',
      sponsor_org_id: 'nvidia',
      counterparty_orgs: ['Groq'],
      announced_date: '2025-12-24',
      principal_or_commitment_usd_b: 17,
      gaap_accounting_mechanism: ['ASC_805_goodwill_workforce_acquihire'],
      governance_workaround_type: 'secret_handshake',
      economic_risk_holder_notes: 'Invalid governance_workaround_type must fail.',
      source_id: 'src-nvidia-10k-fy2026'
    })
    const badGoodwill = StructuredFinancingDealSchema.safeParse({
      deal_id: 'deal-p417-bad-gw',
      deal_name: 'Bad Goodwill',
      deal_type: 'reverse_acquihire_license_hire',
      sponsor_org_id: 'nvidia',
      counterparty_orgs: ['Groq'],
      announced_date: '2025-12-24',
      principal_or_commitment_usd_b: 17,
      gaap_accounting_mechanism: ['ASC_805_goodwill_workforce_acquihire'],
      goodwill_recognized_usd_b: -1,
      economic_risk_holder_notes: 'Negative goodwill must fail.',
      source_id: 'src-nvidia-10k-fy2026'
    })
    const badRetention = StructuredFinancingDealSchema.safeParse({
      deal_id: 'deal-p417-bad-ret',
      deal_name: 'Bad Retention',
      deal_type: 'secondary_tender_or_insider_liquidity',
      sponsor_org_id: 'nvidia',
      counterparty_orgs: ['Exec'],
      announced_date: '2024-06-14',
      principal_or_commitment_usd_b: 1,
      gaap_accounting_mechanism: ['SEC_rule_10b5_1_insider_disposition'],
      insider_retention_pct: 105,
      economic_risk_holder_notes: 'Retention > 100% must fail.',
      source_id: 'src-nvidia-10k-fy2026'
    })
    const badHsr = StructuredFinancingDealSchema.safeParse({
      deal_id: 'deal-p417-bad-hsr',
      deal_name: 'Bad HSR',
      deal_type: 'reverse_acquihire_license_hire',
      sponsor_org_id: 'nvidia',
      counterparty_orgs: ['Groq'],
      announced_date: '2025-12-24',
      principal_or_commitment_usd_b: 17,
      gaap_accounting_mechanism: ['ASC_805_goodwill_workforce_acquihire'],
      hsr_notified_flag: 'maybe',
      economic_risk_holder_notes: 'Invalid hsr_notified_flag must fail.',
      source_id: 'src-nvidia-10k-fy2026'
    })
    const badRegStatus = StructuredFinancingDealSchema.safeParse({
      deal_id: 'deal-p417-bad-reg',
      deal_name: 'Bad Reg Status',
      deal_type: 'reverse_acquihire_license_hire',
      sponsor_org_id: 'nvidia',
      counterparty_orgs: ['Groq'],
      announced_date: '2025-12-24',
      principal_or_commitment_usd_b: 17,
      gaap_accounting_mechanism: ['ASC_805_goodwill_workforce_acquihire'],
      regulatory_review_status: 'dismissed_secretly',
      economic_risk_holder_notes: 'Invalid regulatory_review_status must fail.',
      source_id: 'src-nvidia-10k-fy2026'
    })
    expect(antitrustEvent.success).toBe(true)
    expect(legacyDeal.success).toBe(true)
    if (legacyDeal.success) {
      expect(legacyDeal.data.governance_workaround_type).toBe('not_applicable')
      expect(legacyDeal.data.goodwill_recognized_usd_b).toBeNull()
      expect(legacyDeal.data.hsr_notified_flag).toBe('not_applicable')
      expect(legacyDeal.data.insider_retention_pct).toBeNull()
      expect(legacyDeal.data.regulatory_review_status).toBe('not_applicable')
    }
    expect(revAcq.success).toBe(true)
    expect(secLiq.success).toBe(true)
    expect(badWorkaround.success).toBe(false)
    expect(badGoodwill.success).toBe(false)
    expect(badRetention.success).toBe(false)
    expect(badHsr.success).toBe(false)
    expect(badRegStatus.success).toBe(false)
  })

  test('MacroEconomicSeries supports GLOBAL aggregates, energy-grid metrics, and defaults metadata columns safely (P4.18)', () => {
    const legacyRow = MacroEconomicSeriesSchema.safeParse({
      obs_id: 'macro-legacy-test',
      series_id: 'fred-ict-capex',
      provider_id: 'fred-bls',
      country_iso2: 'US',
      metric_name: 'ict_capex_pct_gdp',
      period: '2025',
      value: 4.1,
      unit: 'percent',
      source_id: 'src-test'
    })
    expect(legacyRow.success).toBe(true)
    if (legacyRow.success) {
      expect(legacyRow.data.region_or_segment).toBeNull()
      expect(legacyRow.data.observation_kind).toBeNull()
      expect(legacyRow.data.period_granularity).toBeNull()
      expect(legacyRow.data.evidence_tier).toBeNull()
      expect(legacyRow.data.notes).toBeNull()
    }

    const globalMetrics = [
      'industrial_electricity_price',
      'commercial_electricity_price',
      'residential_electricity_price',
      'electricity_retail_sales_twh',
      'datacenter_electricity_twh',
      'datacenter_electricity_share_pct',
      'grid_interconnection_queue_years',
      'grid_queue_active_gw',
      'grid_queue_completion_rate_pct'
    ] as const
    for (const metric of globalMetrics) {
      const parsed = MacroEconomicSeriesSchema.safeParse({
        obs_id: `macro-global-${metric.replace(/_/g, '-')}`,
        series_id: 'iea-test',
        provider_id: 'iea-eia-energy',
        country_iso2: 'GLOBAL',
        metric_name: metric,
        period: '2030',
        value: 3.0,
        unit: 'percent',
        source_id: 'src-test',
        region_or_segment: 'global_base',
        observation_kind: 'projection_base',
        period_granularity: 'annual',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        notes: 'Test note'
      })
      expect(parsed.success).toBe(true)
    }

    const badKind = MacroEconomicSeriesSchema.safeParse({
      obs_id: 'macro-bad-kind',
      series_id: 'iea-test',
      provider_id: 'iea-eia-energy',
      country_iso2: 'GLOBAL',
      metric_name: 'datacenter_electricity_share_pct',
      period: '2030',
      value: 3.0,
      unit: 'percent',
      source_id: 'src-test',
      observation_kind: 'speculative_guess'
    })
    const badGranularity = MacroEconomicSeriesSchema.safeParse({
      obs_id: 'macro-bad-granularity',
      series_id: 'iea-test',
      provider_id: 'iea-eia-energy',
      country_iso2: 'US',
      metric_name: 'industrial_electricity_price',
      period: '2026-YTD10',
      value: 9.1,
      unit: 'cents_per_kwh',
      source_id: 'src-test',
      period_granularity: 'weekly'
    })
    expect(badKind.success).toBe(false)
    expect(badGranularity.success).toBe(false)
  })

  test('PolicySocialEvent supports P4.19 energy/zoning/sovereign fields, new postures, and legacy defaults', () => {
    const legacy = PolicySocialEventSchema.safeParse({
      event_id: 'pse-legacy-default-test',
      date: '2025-01-15',
      country_iso2: 'US',
      jurisdiction: 'Federal',
      category: 'copyright_ruling',
      impact_direction: 'mixed',
      summary: 'Legacy event omitting P4.19 fields must retain null defaults.',
      source_id: 'src-test'
    })
    expect(legacy.success).toBe(true)
    if (legacy.success) {
      expect(legacy.data.capacity_mw).toBeNull()
      expect(legacy.data.power_source_type).toBeNull()
      expect(legacy.data.friction_domain).toBeNull()
      expect(legacy.data.evidence_tier).toBeNull()
    }

    const ppa = PolicySocialEventSchema.safeParse({
      event_id: 'pse-p419-ppa-test',
      date: '2024-09-20',
      country_iso2: 'US',
      jurisdiction: 'Pennsylvania / PJM',
      category: 'energy_ppa_deal',
      impact_direction: 'accelerating',
      docket_or_statute_id: 'TMI-1-CCEC-PPA',
      legal_posture: 'commercial_agreement_or_mou',
      content_modality: 'infrastructure_non_ip',
      linked_org_ids: ['microsoft', 'constellation-energy'],
      capacity_mw: 835,
      power_source_type: 'nuclear_restart',
      friction_domain: 'energy_supply_ppa',
      evidence_tier: 'E1_DISCLOSED_EXACT',
      summary: '20-year Crane Clean Energy Center nuclear restart PPA.',
      source_id: 'src-test'
    })
    const eo = PolicySocialEventSchema.safeParse({
      event_id: 'pse-p419-eo-test',
      date: '2025-07-23',
      country_iso2: 'US',
      jurisdiction: 'United States Federal',
      category: 'sovereign_subsidy',
      impact_direction: 'accelerating',
      docket_or_statute_id: 'EO-14318',
      legal_posture: 'executive_order_or_strategy',
      content_modality: 'infrastructure_non_ip',
      friction_domain: 'sovereign_permitting_fast_track',
      evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
      summary: 'Federal permitting fast-track EO for >=100 MW AI data centers.',
      source_id: 'src-test'
    })
    const badCap = PolicySocialEventSchema.safeParse({
      event_id: 'pse-p419-bad-cap',
      date: '2025-01-01',
      country_iso2: 'US',
      jurisdiction: 'Test',
      category: 'energy_ppa_deal',
      impact_direction: 'accelerating',
      capacity_mw: -10,
      summary: 'Negative capacity_mw must fail validation.',
      source_id: 'src-test'
    })
    const badPower = PolicySocialEventSchema.safeParse({
      event_id: 'pse-p419-bad-power',
      date: '2025-01-01',
      country_iso2: 'US',
      jurisdiction: 'Test',
      category: 'energy_ppa_deal',
      impact_direction: 'accelerating',
      power_source_type: 'fusion_magic',
      summary: 'Invalid power_source_type must fail validation.',
      source_id: 'src-test'
    })
    const badFriction = PolicySocialEventSchema.safeParse({
      event_id: 'pse-p419-bad-friction',
      date: '2025-01-01',
      country_iso2: 'US',
      jurisdiction: 'Test',
      category: 'zoning_moratorium',
      impact_direction: 'constraining',
      friction_domain: 'vibes_only',
      summary: 'Invalid friction_domain must fail validation.',
      source_id: 'src-test'
    })
    const badTier = PolicySocialEventSchema.safeParse({
      event_id: 'pse-p419-bad-tier',
      date: '2025-01-01',
      country_iso2: 'US',
      jurisdiction: 'Test',
      category: 'sovereign_subsidy',
      impact_direction: 'accelerating',
      evidence_tier: 'E9_RUMOR',
      summary: 'Invalid evidence_tier must fail validation.',
      source_id: 'src-test'
    })
    expect(ppa.success).toBe(true)
    expect(eo.success).toBe(true)
    expect(badCap.success).toBe(false)
    expect(badPower.success).toBe(false)
    expect(badFriction.success).toBe(false)
    expect(badTier.success).toBe(false)
    expect(DATASET_MANIFEST.length).toBe(67)
  })

  test('MacroEconomicSeriesSchema supports quarterly granularity and all five P4.20 macro-labor metrics', () => {
    const newMetrics = [
      { metric: 'white_collar_employment_k', unit: 'thousands', value: 6500 },
      { metric: 'ict_capex_usd_b', unit: 'usd_billions_saar', value: 513.2 },
      { metric: 'job_postings_index', unit: 'index_feb2020_100', value: 82.4 },
      { metric: 'jolts_hires_rate_pct', unit: 'percent', value: 3.1 },
      { metric: 'recent_grad_underemployment_pct', unit: 'percent', value: 41.2 }
    ] as const
    for (const item of newMetrics) {
      const parsed = MacroEconomicSeriesSchema.safeParse({
        obs_id: `test-p420-${item.metric}`,
        series_id: `TEST_${item.metric}`,
        provider_id: 'fred-bls',
        country_iso2: 'US',
        region_or_segment: 'us_aggregate',
        metric_name: item.metric,
        period: '2026-Q3',
        period_granularity: 'quarterly',
        observation_kind: 'actual_final',
        value: item.value,
        unit: item.unit,
        evidence_tier: 'E1_DISCLOSED_EXACT',
        source_id: 'src-test'
      })
      expect(parsed.success).toBe(true)
    }
    const badGranularity = MacroEconomicSeriesSchema.safeParse({
      obs_id: 'test-p420-bad-gran',
      series_id: 'TEST_BAD',
      provider_id: 'fred-bls',
      country_iso2: 'US',
      metric_name: 'ict_capex_pct_gdp',
      period: '2026-W01',
      period_granularity: 'weekly',
      value: 1.5,
      unit: 'percent',
      source_id: 'src-test'
    })
    const badMetric = MacroEconomicSeriesSchema.safeParse({
      obs_id: 'test-p420-bad-metric',
      series_id: 'TEST_BAD_METRIC',
      provider_id: 'fred-bls',
      country_iso2: 'US',
      metric_name: 'made_up_metric',
      period: '2026-Q3',
      period_granularity: 'quarterly',
      value: 1.5,
      unit: 'percent',
      source_id: 'src-test'
    })
    expect(badGranularity.success).toBe(false)
    expect(badMetric.success).toBe(false)

    // P5.04 additive wage metrics
    const wageMetrics = [
      { metric: 'manufacturing_wage', unit: 'usd_per_hour', value: 34.5 },
      { metric: 'warehousing_wage', unit: 'usd_per_hour', value: 27.1 },
      { metric: 'economy_average_wage', unit: 'usd_annual_ppp', value: 65000 }
    ] as const
    for (const item of wageMetrics) {
      const ok = MacroEconomicSeriesSchema.safeParse({
        obs_id: `test-p504-${item.metric}`,
        series_id: `TEST_${item.metric}`,
        provider_id: 'labor-unemployment-comparative',
        country_iso2: 'US',
        region_or_segment: 'us_aggregate',
        metric_name: item.metric,
        period: '2025',
        period_granularity: 'annual',
        observation_kind: 'actual_final',
        value: item.value,
        unit: item.unit,
        evidence_tier: 'E1_DISCLOSED_EXACT',
        source_id: 'src-test'
      })
      expect(ok.success).toBe(true)
    }
    expect(DATASET_MANIFEST.length).toBe(67)
    const socSpec = DATASET_MANIFEST.find((m) => m.table === 'sociology_indicators')
    expect(socSpec?.searchFields?.title).toBe('record_id')
    expect(socSpec?.searchFields?.body).toEqual(['country_iso2', 'period', 'segment', 'metric_name', 'unit'])
    expect(DATASET_MANIFEST.length).toBe(67)
  })

  test('HistoricalTechBubbleSchema supports additive P4.22 cliometrics fields, backward-compatible defaults, and FK manifest wiring', () => {
    const minimal = HistoricalTechBubbleSchema.parse({
      id: 'test-minimal-bubble',
      name: 'Minimal Legacy Bubble Row',
      era_start_year: 1995,
      peak_year: 2000,
      trough_year: 2002,
      peak_capex_pct_gdp_low: 1.2,
      peak_capex_pct_gdp_high: 1.6,
      asset_useful_life_years: 25,
      buildout_to_productivity_lag_years: 12,
      equity_drawdown_pct: 85,
      debt_default_severity: 'severe',
      investor_patience_quarters: 18,
      red_flags_present: ['Vendor financing'],
      post_crash_infra_survival_notes: 'Fiber survived.'
    })
    expect(minimal.evidence_tier).toBe('E5_STRUCTURAL_ESTIMATE')
    expect(minimal.source_ids).toEqual([])
    expect(minimal.linked_long_wave_id).toBeNull()
    expect(minimal.peak_shiller_cape).toBeNull()
    expect(minimal.financing_regime).toBeNull()

    const badEnum = HistoricalTechBubbleSchema.safeParse({
      id: 'test-bad-enum-bubble',
      name: 'Bad Enum Bubble',
      era_start_year: 2022,
      debt_default_severity: 'ongoing',
      red_flags_present: ['Flag'],
      post_crash_infra_survival_notes: 'Ongoing test.',
      asset_survival_class: 'eternal_gpu'
    })
    expect(badEnum.success).toBe(false)

    const badFinancing = HistoricalTechBubbleSchema.safeParse({
      id: 'test-bad-financing-bubble',
      name: 'Bad Financing Bubble',
      era_start_year: 2022,
      debt_default_severity: 'ongoing',
      red_flags_present: ['Flag'],
      post_crash_infra_survival_notes: 'Ongoing test.',
      financing_regime: 'magic_leverage'
    })
    expect(badFinancing.success).toBe(false)

    const hbSpec = DATASET_MANIFEST.find((m) => m.table === 'historical_bubbles')
    expect(hbSpec?.fks).toEqual([
      { field: 'linked_long_wave_id', targetTable: 'long_waves', nullable: true },
      { field: 'source_ids', targetTable: 'sources', isArray: true }
    ])
    expect(hbSpec?.searchFields?.body).toContain('financing_regime')
    expect(hbSpec?.searchFields?.body).toContain('asset_survival_class')
    expect(DATASET_MANIFEST.length).toBe(67)
  })

  test('RealWorldImpactStudySchema supports legacy 12-field METR rows and additive 20-field ecological rows', () => {
    const legacy = RealWorldImpactStudySchema.parse({
      study_id: 'study-metr-early-2025-oss-dev-rct',
      title: 'METR Early-2025 OSS Dev RCT',
      study_type: 'rct_productivity',
      field_id: 'field/software-engineering',
      sample_size_n: 246,
      measured_effect_pct: -18.8,
      perceived_effect_pct: 20,
      ci_low: -39,
      ci_high: -1.6,
      published_at: '2025-07-10',
      source_id: 'src-metr-oss-dev-rct-early-2025',
      caveats: 'Legacy 12-field METR row.'
    })
    expect(legacy.study_design).toBeNull()
    expect(legacy.domain_pillar).toBeNull()
    expect(legacy.novelty_tier).toBeNull()
    expect(legacy.control_baseline).toBeNull()
    expect(legacy.outcome_metric).toBeNull()
    expect(legacy.tool_or_model_evaluated).toBeNull()
    expect(legacy.physical_or_clinical_verified).toBeNull()
    expect(legacy.evidence_tier).toBeNull()

    const types = [
      'rct_productivity',
      'clinical_trial',
      'legal_study',
      'verified_scientific_discovery',
      'enterprise_deployment'
    ] as const
    for (const studyType of types) {
      const full = RealWorldImpactStudySchema.safeParse({
        study_id: `study-test-${studyType}`,
        title: `Test ${studyType}`,
        study_type: studyType,
        field_id: 'field/computer-science',
        sample_size_n: 100,
        measured_effect_pct: studyType === 'verified_scientific_discovery' ? null : 12.5,
        perceived_effect_pct: null,
        ci_low: null,
        ci_high: null,
        published_at: '2025-05-01',
        source_id: 'src-metr-oss-dev-rct-early-2025',
        caveats: 'Full 20-field row test.',
        study_design:
          studyType === 'verified_scientific_discovery' ? 'scientific_discovery_experimental' : 'rct_field_experiment',
        domain_pillar:
          studyType === 'clinical_trial'
            ? 'clinical_medicine'
            : studyType === 'legal_study'
              ? 'legal_governance'
              : studyType === 'verified_scientific_discovery'
                ? 'scientific_discovery'
                : studyType === 'enterprise_deployment'
                  ? 'enterprise_knowledge_work'
                  : 'developer_software',
        novelty_tier:
          studyType === 'verified_scientific_discovery'
            ? 'tier3_wetlab_or_clinical_validated_artifact'
            : 'not_applicable',
        control_baseline:
          studyType === 'verified_scientific_discovery' ? 'prior_sota_algorithm' : 'human_standard_tools',
        outcome_metric: 'test metric',
        tool_or_model_evaluated: 'test model',
        physical_or_clinical_verified:
          studyType === 'verified_scientific_discovery' ? 'verified_independent' : 'not_applicable',
        evidence_tier: 'E1_DISCLOSED_EXACT'
      })
      expect(full.success).toBe(true)
    }

    const badPillar = RealWorldImpactStudySchema.safeParse({
      study_id: 'study-bad-pillar',
      title: 'Bad Pillar',
      study_type: 'rct_productivity',
      field_id: 'field/software-engineering',
      published_at: '2025-01-01',
      source_id: 'src-metr-oss-dev-rct-early-2025',
      caveats: 'Invalid enum test.',
      domain_pillar: 'astrology'
    })
    expect(badPillar.success).toBe(false)

    const badNovelty = RealWorldImpactStudySchema.safeParse({
      study_id: 'study-bad-novelty',
      title: 'Bad Novelty',
      study_type: 'verified_scientific_discovery',
      field_id: 'field/chemistry',
      published_at: '2025-01-01',
      source_id: 'src-metr-oss-dev-rct-early-2025',
      caveats: 'Invalid novelty test.',
      novelty_tier: 'tier5_magic_agi'
    })
    expect(badNovelty.success).toBe(false)

    const badVerified = RealWorldImpactStudySchema.safeParse({
      study_id: 'study-bad-verified',
      title: 'Bad Verified',
      study_type: 'verified_scientific_discovery',
      field_id: 'field/chemistry',
      published_at: '2025-01-01',
      source_id: 'src-metr-oss-dev-rct-early-2025',
      caveats: 'Invalid verification test.',
      physical_or_clinical_verified: 'twitter_confirmed'
    })
    expect(badVerified.success).toBe(false)

    const badDesign = RealWorldImpactStudySchema.safeParse({
      study_id: 'study-bad-design',
      title: 'Bad Design',
      study_type: 'rct_productivity',
      field_id: 'field/software-engineering',
      published_at: '2025-01-01',
      source_id: 'src-metr-oss-dev-rct-early-2025',
      caveats: 'Invalid study design.',
      study_design: 'vibes_survey'
    })
    expect(badDesign.success).toBe(false)

    const badControl = RealWorldImpactStudySchema.safeParse({
      study_id: 'study-bad-control',
      title: 'Bad Control',
      study_type: 'rct_productivity',
      field_id: 'field/software-engineering',
      published_at: '2025-01-01',
      source_id: 'src-metr-oss-dev-rct-early-2025',
      caveats: 'Invalid control baseline.',
      control_baseline: 'crystal_ball'
    })
    expect(badControl.success).toBe(false)

    const rctSpec = DATASET_MANIFEST.find((m) => m.table === 'real_world_rcts')
    expect(rctSpec?.searchFields?.body).toContain('domain_pillar')
    expect(rctSpec?.searchFields?.body).toContain('study_design')
    expect(rctSpec?.searchFields?.body).toContain('novelty_tier')
    expect(rctSpec?.searchFields?.body).toContain('outcome_metric')
    expect(rctSpec?.searchFields?.body).toContain('tool_or_model_evaluated')
    expect(rctSpec?.searchFields?.body).toContain('institutional_regime')
    expect(rctSpec?.searchFields?.body).toContain('employment_effect_direction')
    expect(rctSpec?.fks.some((fk) => fk.field === 'secondary_source_ids' && fk.isArray === true)).toBe(true)
    expect(DATASET_MANIFEST.length).toBe(67)

    // P5.06 additive causal econometrics fields keep legacy defaults and reject invalid enums
    const legacyDefaults = RealWorldImpactStudySchema.parse({
      study_id: 'study-legacy-p506-check',
      title: 'Legacy Study Backward Compatibility',
      study_type: 'rct_productivity',
      field_id: 'field/software-engineering',
      published_at: '2025-01-01',
      source_id: 'src-metr-oss-dev-rct-early-2025',
      caveats: 'Legacy check.'
    })
    expect(legacyDefaults.country_or_region).toBeNull()
    expect(legacyDefaults.institutional_regime).toBeNull()
    expect(legacyDefaults.analysis_unit_level).toBeNull()
    expect(legacyDefaults.identification_strategy).toBeNull()
    expect(legacyDefaults.sample_period).toBeNull()
    expect(legacyDefaults.employment_effect_direction).toBeNull()
    expect(legacyDefaults.wage_effect_summary).toBeNull()
    expect(legacyDefaults.secondary_source_ids).toEqual([])

    const causalOk = RealWorldImpactStudySchema.parse({
      study_id: 'study-causal-p506-ok',
      title: 'Causal Shift-Share IV Study',
      study_type: 'causal_econometric_study',
      field_id: 'field/economics-finance',
      published_at: '2020-06-01',
      source_id: 'src-p506-acemoglu-restrepo-2020-jpe',
      caveats: 'Shift-share IV caveats.',
      study_design: 'quasi_experimental_iv_shift_share',
      domain_pillar: 'physical_robotics',
      novelty_tier: 'not_applicable',
      control_baseline: 'quasi_experimental_counterfactual',
      outcome_metric: 'Employment-to-population ratio change per robot per 1,000 workers',
      tool_or_model_evaluated: 'Industrial robots (IFR)',
      physical_or_clinical_verified: 'not_applicable',
      evidence_tier: 'E1_DISCLOSED_EXACT',
      country_or_region: 'United States',
      institutional_regime: 'us_wage_arbitrage',
      analysis_unit_level: 'local_labor_market',
      identification_strategy: 'Bartik shift-share IV using European robot penetration',
      sample_period: '1990-2007',
      employment_effect_direction: 'negative_displacement',
      wage_effect_summary: 'Negative wage effect on local labor markets.',
      secondary_source_ids: ['src-p506-faber-2020-jie']
    })
    expect(causalOk.institutional_regime).toBe('us_wage_arbitrage')
    expect(causalOk.secondary_source_ids).toEqual(['src-p506-faber-2020-jie'])

    for (const badPatch of [
      { institutional_regime: 'mars_colony' },
      { analysis_unit_level: 'galaxy' },
      { employment_effect_direction: 'ambiguous_guess' }
    ]) {
      const bad = RealWorldImpactStudySchema.safeParse({
        ...causalOk,
        study_id: 'study-causal-p506-bad',
        ...badPatch
      })
      expect(bad.success).toBe(false)
    }
  })

  test('ClaimAuditRecordSchema supports additive P4.25 fields, legacy 13-field rows, FKs, FTS5, and strict enum/counter-evidence checks', () => {
    const legacy = ClaimAuditRecordSchema.parse({
      claim_id: 'claim-tesla-optimus-20k-week',
      issuer_org_id: 'tesla',
      issuer_role: 'OEM Leadership / Optimus Production Target',
      published_at: '2026-12-24',
      claim_type: 'timeline_forecast',
      claim_summary: 'Tesla targets scaling Optimus humanoid robot manufacturing to 20,000 units per week.',
      target_date: '2028-12-31',
      self_reported_value: 1040000,
      independent_value: 38000,
      hype_delta: null,
      verification_status: 'pending',
      methodology_caveats: ['Compares annualized target against global shipments.'],
      source_id: 'src-tesla-optimus-20k-week-2026'
    })
    expect(legacy.audit_dimension).toBeNull()
    expect(legacy.metric_unit).toBeNull()
    expect(legacy.linked_model_id).toBeNull()
    expect(legacy.linked_benchmark_id).toBeNull()
    expect(legacy.independent_source_id).toBeNull()
    expect(legacy.evidence_tier).toBeNull()
    expect(legacy.resolution_evaluated_at).toBeNull()
    expect(legacy.counter_evidence_summary).toBeNull()

    const statuses = [
      'verified',
      'partially_verified',
      'inflated_or_cherrypicked',
      'unverifiable',
      'falsified',
      'pending'
    ] as const
    for (const status of statuses) {
      const fullInput: ClaimAuditRecordInput = {
        claim_id: `claim-test-${status.replaceAll('_', '-')}`,
        issuer_org_id: 'openai',
        issuer_role: 'Frontier Lab System Card',
        published_at: '2025-04-16',
        claim_type: 'benchmark',
        claim_summary: `Full 21-field claim audit parsing test for status ${status}.`,
        target_date: status === 'pending' ? '2028-01-01' : null,
        self_reported_value: 60.0,
        independent_value: 50.0,
        hype_delta: 10.0,
        verification_status: status,
        methodology_caveats: ['Version-matched evaluation caveat for unit test.'],
        source_id: 'src-system-card-openai-o3-2025',
        audit_dimension: 'delta_hype_benchmark',
        metric_unit: 'pct_pp',
        linked_model_id: 'openai/o3',
        linked_benchmark_id: 'bench/arc-agi-1',
        independent_source_id: 'src-arc-prize-v1-2026-12-21',
        evidence_tier: 'E1_DISCLOSED_EXACT',
        resolution_evaluated_at: '2026-12-21',
        counter_evidence_summary: 'Legitimate scaffold and test-time compute variation can explain part of the spread.'
      }
      const parsedFull = ClaimAuditRecordSchema.parse(fullInput)
      expect(parsedFull.audit_dimension).toBe('delta_hype_benchmark')
      expect(parsedFull.evidence_tier).toBe('E1_DISCLOSED_EXACT')
    }

    expect(ClaimAuditDimensionSchema.safeParse('partisan_spin').success).toBe(false)
    const shortCounter = ClaimAuditRecordSchema.safeParse({
      claim_id: 'claim-bad-counter',
      issuer_org_id: 'openai',
      issuer_role: 'Lab Blog',
      published_at: '2025-01-01',
      claim_type: 'benchmark',
      claim_summary: 'Test claim with too-short counter evidence string.',
      verification_status: 'verified',
      source_id: 'src-system-card-openai-o3-2025',
      counter_evidence_summary: 'Too short'
    })
    expect(shortCounter.success).toBe(false)

    const spec = DATASET_MANIFEST.find((m) => m.table === 'claim_audits')
    expect(
      spec?.fks.some((fk) => fk.field === 'linked_benchmark_id' && fk.targetTable === 'benchmarks' && fk.nullable)
    ).toBe(true)
    expect(
      spec?.fks.some((fk) => fk.field === 'independent_source_id' && fk.targetTable === 'sources' && fk.nullable)
    ).toBe(true)
    expect(spec?.searchFields?.title).toBe('claim_summary')
    expect(spec?.searchFields?.body).toContain('audit_dimension')
    expect(spec?.searchFields?.body).toContain('counter_evidence_summary')
    expect(DATASET_MANIFEST.length).toBe(67)
  })

  test('EmbodiedAiModelSchema validates additive P5.02 dual-system fields, defaults, FK metadata, and bounds', () => {
    const minimal = EmbodiedAiModelSchema.parse({
      id: 'tesla-optimus-e2e-vla',
      org_id: 'tesla',
      name: 'Tesla Optimus End-to-End VLA',
      release_date: '2026-10-22',
      architecture_type: 'vla_end_to_end',
      openness_level: 'L0_closed_api',
      zero_shot_eval_notes: 'Proprietary telemetry withheld; SEC Form 10-Q cites pilot factory work.',
      source_id: 'src-vla-tesla-10q-q3-2026'
    })
    expect(minimal.param_count_billions).toBeNull()
    expect(minimal.action_head_type).toBeNull()
    expect(minimal.target_embodiment_scope).toBe('cross_embodiment')
    expect(minimal.semantic_loop_frequency_hz).toBeNull()
    expect(minimal.human_intervention_rate_pct).toBeNull()
    expect(minimal.human_intervention_notes).toBeNull()
    expect(minimal.data_scale_evidence_tier).toBe('E4_EMPIRICAL_FORENSIC')
    expect(minimal.sim_engine_or_dataset_notes).toBeNull()
    expect(minimal.linked_platform_ids).toEqual([])
    expect(minimal.secondary_source_ids).toEqual([])

    const fullInput: EmbodiedAiModelInput = {
      id: 'figure-helix',
      org_id: 'figure-ai',
      name: 'Figure Helix',
      release_date: '2025-02-20',
      architecture_type: 'hierarchical_vlm_policy',
      openness_level: 'L0_closed_api',
      real_world_teleop_hours_est: 500,
      sim_hours_est: null,
      control_frequency_hz: 200,
      zero_shot_eval_notes: 'Dual-system System-2 VLM (7-9 Hz) + System-1 visuomotor policy (200 Hz).',
      source_id: 'src-vla-figure-helix',
      param_count_billions: 7.08,
      action_head_type: 'end_to_end_neural_policy',
      target_embodiment_scope: 'humanoid_upper_body',
      semantic_loop_frequency_hz: 8,
      human_intervention_rate_pct: null,
      human_intervention_notes: 'No independent continuous intervention rate published.',
      data_scale_evidence_tier: 'E2_DISCLOSED_QUALITATIVE',
      sim_engine_or_dataset_notes: null,
      linked_platform_ids: ['figure-02'],
      secondary_source_ids: []
    }
    const parsedFull = EmbodiedAiModelSchema.parse(fullInput)
    expect(parsedFull.param_count_billions).toBe(7.08)
    expect(parsedFull.semantic_loop_frequency_hz).toBe(8)
    expect(parsedFull.linked_platform_ids).toEqual(['figure-02'])

    expect(ActionHeadTypeSchema.safeParse('magic_mlp').success).toBe(false)
    expect(EmbodimentScopeSchema.safeParse('spaceship').success).toBe(false)
    expect(
      EmbodiedAiModelSchema.safeParse({
        ...fullInput,
        human_intervention_rate_pct: 101
      }).success
    ).toBe(false)
    expect(
      EmbodiedAiModelSchema.safeParse({
        ...fullInput,
        semantic_loop_frequency_hz: 0
      }).success
    ).toBe(false)

    const spec = DATASET_MANIFEST.find((m) => m.table === 'embodied_models')
    expect(
      spec?.fks.some(
        (fk) => fk.field === 'linked_platform_ids' && fk.targetTable === 'robot_platforms' && fk.isArray === true
      )
    ).toBe(true)
    expect(
      spec?.fks.some((fk) => fk.field === 'secondary_source_ids' && fk.targetTable === 'sources' && fk.isArray === true)
    ).toBe(true)
    expect(spec?.searchFields?.body).toContain('action_head_type')
    expect(spec?.searchFields?.body).toContain('human_intervention_notes')
    expect(DATASET_MANIFEST.length).toBe(67)
  })

  test('emitJsonSchemas generates valid JSON Schema for every registered dataset table', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-schemas-'))
    try {
      const files = emitJsonSchemas(tmp)
      expect(files.length).toBe(DATASET_MANIFEST.length)
      expect(DATASET_MANIFEST.length).toBe(67)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('Ring 3C cognition & Ring 3D evolutionary schemas enforce strict fields, bounds, and citations', () => {
    const validSubsystem = BrainSubsystemSpecSchema.safeParse({
      id: 'subsys-vwfa-reading',
      name: 'Visual Word Form Area (VWFA)',
      neuroanatomical_region: 'Left ventral occipitotemporal cortex',
      modality_domain: 'written_text_recycled_vwfa',
      evolutionary_origin_bucket: 'cultural_self_evolution_lt10kyr',
      evolutionary_onset_years_ago_low: 5000,
      evolutionary_onset_years_ago_mid: 5300,
      evolutionary_onset_years_ago_high: 6000,
      genomic_prior_vs_lifetime_learning: 'cultural_neuronal_recycling',
      processing_latency_ms_low: 150,
      processing_latency_ms_high: 250,
      effective_bandwidth_bits_per_sec_est: 39,
      metabolic_power_share_pct_est: 2.5,
      closest_ai_architectural_analog: 'Subword tokenizer + transformer embedding encoder',
      moravec_advantage_polarity: 'silicon_dominant',
      plasticity_and_counter_evidence_notes:
        'Cross-modal plasticity and rapid literacy acquisition show recycled cortex retains substantial flexibility.',
      source_ids: ['src-test']
    })
    const badOnsetOrder = BrainSubsystemSpecSchema.safeParse({
      id: 'subsys-bad-onset',
      name: 'Bad Onset Bounds',
      neuroanatomical_region: 'Occipital lobe',
      modality_domain: 'vision_object_face',
      evolutionary_origin_bucket: 'ancient_vertebrate_500myr',
      evolutionary_onset_years_ago_low: 600000000,
      evolutionary_onset_years_ago_mid: 500000000,
      evolutionary_onset_years_ago_high: 550000000,
      genomic_prior_vs_lifetime_learning: 'predominantly_genomic_wiring',
      closest_ai_architectural_analog: 'Hierarchical vision encoder',
      moravec_advantage_polarity: 'human_dominant',
      plasticity_and_counter_evidence_notes: 'Placeholder counter-evidence string meeting minimum length.',
      source_ids: ['src-test']
    })
    const extraSubsystemKey = BrainSubsystemSpecSchema.safeParse({
      id: 'subsys-extra',
      name: 'Extra Key Test',
      neuroanatomical_region: 'Temporal lobe',
      modality_domain: 'auditory_spatial_acoustic',
      evolutionary_origin_bucket: 'mammalian_200myr',
      evolutionary_onset_years_ago_low: 100000000,
      evolutionary_onset_years_ago_mid: 150000000,
      evolutionary_onset_years_ago_high: 200000000,
      genomic_prior_vs_lifetime_learning: 'genomic_scaffold_rapid_calibration',
      closest_ai_architectural_analog: 'Audio spectrogram encoder',
      moravec_advantage_polarity: 'mixed_transitional',
      plasticity_and_counter_evidence_notes: 'Placeholder counter-evidence string meeting minimum length.',
      source_ids: ['src-test'],
      pop_neuro_claim: 'forbidden'
    })
    const emptySubsystemSrc = BrainSubsystemSpecSchema.safeParse({
      id: 'subsys-no-src',
      name: 'No Source Test',
      neuroanatomical_region: 'Vestibular apparatus',
      modality_domain: 'vestibular_balance',
      evolutionary_origin_bucket: 'ancient_vertebrate_500myr',
      evolutionary_onset_years_ago_low: 400000000,
      evolutionary_onset_years_ago_mid: 500000000,
      evolutionary_onset_years_ago_high: 530000000,
      genomic_prior_vs_lifetime_learning: 'predominantly_genomic_wiring',
      closest_ai_architectural_analog: 'MEMS 6-axis IMU gyroscope',
      moravec_advantage_polarity: 'human_dominant',
      plasticity_and_counter_evidence_notes: 'Placeholder counter-evidence string meeting minimum length.',
      source_ids: []
    })
    const validBandwidth = HumanAiBandwidthBenchmarkSchema.safeParse({
      obs_id: 'bw-test-reading',
      subsystem_id: 'subsys-vwfa-reading',
      task_or_channel_name: 'English silent reading throughput',
      channel_category: 'silent_reading',
      human_metric_value: 238,
      human_metric_unit: 'wpm',
      human_ci_or_range_low: 175,
      human_ci_or_range_high: 300,
      evidence_tier: 'E4_EMPIRICAL_FORENSIC',
      population_or_phenomenon_notes: 'Meta-analytic mean adult non-fiction silent reading speed.',
      counter_evidence_and_limits: 'Comprehension-speed tradeoffs and skimming inflate apparent raw WPM.',
      source_id: 'src-test'
    })
    const badBandwidthRange = HumanAiBandwidthBenchmarkSchema.safeParse({
      obs_id: 'bw-bad-range',
      task_or_channel_name: 'Inverted bandwidth range',
      channel_category: 'speech_production',
      human_metric_value: 150,
      human_metric_unit: 'wpm',
      human_ci_or_range_low: 200,
      human_ci_or_range_high: 100,
      evidence_tier: 'E4_EMPIRICAL_FORENSIC',
      population_or_phenomenon_notes: 'Should reject inverted human range bounds cleanly.',
      counter_evidence_and_limits: 'Counter-evidence string meeting minimum schema length.',
      source_id: 'src-test'
    })
    const validDrive = NeuromodulatoryDriveSchema.safeParse({
      id: 'drive-dopamine-rpe',
      system_name: 'Mesolimbic Dopamine RPE & Salience',
      primary_neuromodulator_class: 'dopamine_rpe_seeking',
      evolutionary_conservation_level: 'vertebrate_conserved',
      core_computational_role: 'Encodes reward prediction error and incentive salience guiding policy updates.',
      problem_solving_and_possession_loop_role:
        'Drives exploratory foraging and goal-directed problem solving under uncertainty.',
      economic_and_tech_incentive_mapping: 'Sustains R&D iteration loops toward measurable benchmark breakthroughs.',
      popular_myth_corrected:
        'Dopamine encodes reward prediction error and wanting/seeking, not raw hedonic pleasure itself.',
      prosocial_or_balancing_counter_mechanism:
        'Prefrontal inhibitory control and oxytocin-mediated social norms bound pure self-regarding seeking.',
      source_ids: ['src-test']
    })
    const extraDriveKey = NeuromodulatoryDriveSchema.safeParse({
      id: 'drive-extra',
      system_name: 'Extra Key Test',
      primary_neuromodulator_class: 'serotonin_status_calibration',
      evolutionary_conservation_level: 'mammalian_conserved',
      core_computational_role: 'Modulates patience, behavioral inhibition, and social rank calibration.',
      problem_solving_and_possession_loop_role: 'Stabilizes post-achievement status and threat appraisal loops.',
      economic_and_tech_incentive_mapping: 'Links institutional prestige signals to durable capital retention.',
      popular_myth_corrected: 'Serotonin is not a simple happiness molecule; its effects are circuit-specific.',
      prosocial_or_balancing_counter_mechanism: 'Cooperative coalition stability rewards prosocial reciprocity.',
      source_ids: ['src-test'],
      armchair_diagnosis: 'forbidden'
    })
    const validEquilibrium = NicheConstructionEquilibriumSchema.safeParse({
      case_id: 'eq-test-open-weights',
      title: 'Open-Weight Commons vs Closed API Rents',
      domain_scale: 'open_source_commons',
      equilibrium_polarity: 'contested_mixed_regime',
      performative_feedback_mechanism:
        'Frontier releases reshape enterprise procurement norms and benchmark standards recursively.',
      intergenerational_imitation_channel:
        'New labs adopt published recipes, eval suites, and reward-hacking mitigations from incumbents.',
      dominant_strategy_description:
        'Mix of closed frontier moats and strategic permissive open-weight commoditization.',
      empirical_indicator_summary: 'Lag 1 closed-to-open gap fluctuates between 4.3 and 8.0 months.',
      linked_ring_codes: ['3D', '1A', '2'],
      linked_org_ids: ['deepseek'],
      linked_mechanism_ids: ['mech-deflation-capex-margin-squeeze'],
      evidence_tier: 'E4_EMPIRICAL_FORENSIC',
      steelmanned_counter_explanation:
        'Open-weight releases can be purely commercial margin-compression strategies rather than altruism.',
      falsification_condition:
        'Permissive frontier-class open weights cease appearing within 24 months of closed milestones.',
      source_ids: ['src-test']
    })
    const uncitedEquilibrium = NicheConstructionEquilibriumSchema.safeParse({
      case_id: 'eq-no-src',
      title: 'Uncited Equilibrium Case',
      domain_scale: 'corporate_capital_markets',
      equilibrium_polarity: 'power_ess_lock_in',
      performative_feedback_mechanism: 'Capital scale shapes evaluation standards and distribution bottlenecks.',
      intergenerational_imitation_channel: 'Founders imitate prior hyper-scale equity-retention playbooks.',
      dominant_strategy_description: 'Aggressive compute accumulation paired with dual-class governance control.',
      empirical_indicator_summary: 'Zero sources attached here.',
      linked_ring_codes: ['3D'],
      evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
      steelmanned_counter_explanation: 'Regulatory antitrust limits may break lock-in equilibria over time.',
      falsification_condition: 'Compute HHI drops below 0.15 without state intervention by 2035.',
      source_ids: []
    })
    const step12ValidFinding = SynthesisFindingSchema.safeParse({
      finding_id: 'find-step-12-valid',
      recorded_at: '2026-12-30',
      step_id: 'P12.23',
      finding_kind: 'cross_ring_paradox',
      title: 'Step 12.23 Cross-Ring Acceptance Test',
      rings: ['2C', '2D', 'X'],
      paper_ids: ['paper_10', 'paper_11', 'paper_12'],
      evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
      confidence_level: 'preliminary',
      headline_claim: 'Paper XII synthesis schema accepts P12.23 and P13.17 step identifiers.',
      quantitative_effect_summary: 'Valid regex test for Phases 0-13.',
      counter_evidence_and_limits: 'Placeholder counter-evidence string meeting minimum length.',
      falsification_trigger: 'Schema regex rejects valid P12 or P13 step IDs.',
      source_ids: ['src-test']
    })
    const step13ValidFinding = SynthesisFindingSchema.safeParse({
      finding_id: 'find-step-13-valid',
      recorded_at: '2026-12-30',
      step_id: 'P13.17',
      finding_kind: 'empirical_law',
      title: 'Step 13.17 Cross-Ring Acceptance Test',
      rings: ['X'],
      paper_ids: ['paper_12'],
      evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
      confidence_level: 'preliminary',
      headline_claim: 'Paper XII synthesis schema accepts final audit step P13.17.',
      quantitative_effect_summary: 'Valid regex test for Phase 13.',
      counter_evidence_and_limits: 'Placeholder counter-evidence string meeting minimum length.',
      falsification_trigger: 'Schema regex rejects P13.17.',
      source_ids: ['src-test']
    })
    const step14Finding = SynthesisFindingSchema.safeParse({
      finding_id: 'find-step-14-invalid',
      recorded_at: '2026-12-30',
      step_id: 'P14.01',
      finding_kind: 'empirical_law',
      title: 'Step 14.01 Rejection Test',
      rings: ['X'],
      paper_ids: ['paper_12'],
      evidence_tier: 'E5_STRUCTURAL_ESTIMATE',
      confidence_level: 'preliminary',
      headline_claim: 'Out-of-range P14.01 step ID must fail schema validation.',
      quantitative_effect_summary: 'Regex ceiling check.',
      counter_evidence_and_limits: 'Placeholder counter-evidence string meeting minimum length.',
      falsification_trigger: 'Schema accepts P14.01.',
      source_ids: ['src-test']
    })
    expect(validSubsystem.success).toBe(true)
    expect(badOnsetOrder.success).toBe(false)
    expect(extraSubsystemKey.success).toBe(false)
    expect(emptySubsystemSrc.success).toBe(false)
    expect(validBandwidth.success).toBe(true)
    expect(badBandwidthRange.success).toBe(false)
    expect(validDrive.success).toBe(true)
    expect(extraDriveKey.success).toBe(false)
    expect(validEquilibrium.success).toBe(true)
    expect(uncitedEquilibrium.success).toBe(false)
    expect(step12ValidFinding.success).toBe(true)
    expect(step13ValidFinding.success).toBe(true)
    expect(step14Finding.success).toBe(false)
  })

  test('SovereignMacroFiscalSchema preserves 9-field backward compatibility and validates P7.01 basis/signed fields', () => {
    expect(DATASET_MANIFEST.length).toBe(67)
    const minimal = SovereignMacroFiscalSchema.safeParse({
      record_id: 'sov-us-1999',
      country_iso2: 'US',
      year: 1999,
      public_debt_pct_gdp: 59.1,
      interest_payments_pct_gdp: 3.6,
      real_long_rate_pct: 3.4,
      financial_crisis_flag: false,
      source_id: 'src-p701-jst-macrohistory-r6'
    })
    expect(minimal.success).toBe(true)
    if (minimal.success) {
      expect(minimal.data.primary_balance_pct_gdp).toBeNull()
      expect(minimal.data.net_interest_pct_gdp).toBeNull()
      expect(minimal.data.real_gdp_growth_pct).toBeNull()
      expect(minimal.data.observation_kind).toBe('historical_actual')
      expect(minimal.data.gdp_ppp_basis).toBeNull()
      expect(minimal.data.debt_source_tag).toBeNull()
      expect(minimal.data.interest_basis).toBeNull()
      expect(minimal.data.real_rate_basis).toBeNull()
      expect(minimal.data.crisis_series_covered).toBe(false)
      expect(minimal.data.secondary_source_ids).toEqual([])
    }

    const norwayNetCreditor = SovereignMacroFiscalSchema.safeParse({
      record_id: 'sov-no-2025',
      country_iso2: 'NO',
      year: 2025,
      public_debt_pct_gdp: 42.1,
      interest_payments_pct_gdp: null,
      net_interest_pct_gdp: -4.941,
      primary_balance_pct_gdp: 12.1,
      real_gdp_growth_pct: 1.8,
      real_long_rate_pct: 1.5,
      observation_kind: 'preliminary_or_weo_estimate',
      debt_source_tag: 'imf_weo_oct2026',
      real_rate_basis: 'fred_oecd_10y_weo_cpi_fisher',
      crisis_series_covered: false,
      financial_crisis_flag: false,
      source_id: 'src-p701-imf-weo-oct2026',
      secondary_source_ids: ['src-p701-imf-fm-oct2026', 'src-p701-fred-oecd-india-10y-yields']
    })
    expect(norwayNetCreditor.success).toBe(true)

    const negGrossInterest = SovereignMacroFiscalSchema.safeParse({
      record_id: 'sov-bad-gi',
      country_iso2: 'NO',
      year: 2024,
      interest_payments_pct_gdp: -1.2,
      source_id: 'src-p701-imf-fpp-dec2025'
    })
    const badDebtTag = SovereignMacroFiscalSchema.safeParse({
      record_id: 'sov-bad-tag',
      country_iso2: 'US',
      year: 2024,
      debt_source_tag: 'unknown_vintage',
      source_id: 'src-p701-imf-fpp-dec2025'
    })
    const badObsKind = SovereignMacroFiscalSchema.safeParse({
      record_id: 'sov-bad-kind',
      country_iso2: 'US',
      year: 2026,
      observation_kind: 'forecast_2030',
      source_id: 'src-p701-imf-weo-oct2026'
    })
    expect(negGrossInterest.success).toBe(false)
    expect(badDebtTag.success).toBe(false)
    expect(badObsKind.success).toBe(false)
  })

  test('DemographicTaxProfileSchema preserves 7-field backward compatibility, macro-blocs, OADR > 100, and bounds', () => {
    expect(DATASET_MANIFEST.length).toBe(67)
    const minimal = DemographicTaxProfileSchema.safeParse({
      record_id: 'demo-de-2024',
      country_iso2: 'DE',
      year: 2024,
      working_age_share_15_64_pct: 63.2,
      old_age_dependency_ratio: 36.4,
      labor_payroll_tax_share_of_total_rev_pct: 66.0,
      source_id: 'src-p702-un-wpp2024-age5-medium'
    })
    expect(minimal.success).toBe(true)
    if (minimal.success) {
      expect(minimal.data.total_population_thousands).toBeNull()
      expect(minimal.data.pit_share_pct).toBeNull()
      expect(minimal.data.broad_household_tax_share_pct).toBeNull()
      expect(minimal.data.region_group).toBe('oecd_advanced')
      expect(minimal.data.demographic_kind).toBeNull()
      expect(minimal.data.tax_source_tag).toBeNull()
      expect(minimal.data.secondary_source_ids).toEqual([])
    }

    for (const bloc of ['EU', 'GLOBAL', 'SSA', 'OECD'] as const) {
      const parsedBloc = DemographicTaxProfileSchema.safeParse({
        record_id: `demo-${bloc.toLowerCase()}-2025`,
        country_iso2: bloc,
        year: 2025,
        source_id: bloc === 'OECD' ? 'src-p702-oecd-rsoecd-v2-s13' : 'src-p702-un-wpp2024-age5-medium'
      })
      expect(parsedBloc.success).toBe(true)
    }

    const kor2083 = DemographicTaxProfileSchema.safeParse({
      record_id: 'demo-kr-2083',
      country_iso2: 'KR',
      year: 2083,
      working_age_share_15_64_pct: 42.88,
      old_age_dependency_ratio: 113.71,
      region_group: 'east_asia_aging',
      demographic_kind: 'wpp2024_medium_projection',
      source_id: 'src-p702-un-wpp2024-age5-medium',
      secondary_source_ids: ['src-p702-un-wpp2024-demo-indicators-medium']
    })
    expect(kor2083.success).toBe(true)

    const badRegion = DemographicTaxProfileSchema.safeParse({
      record_id: 'demo-bad-region',
      country_iso2: 'US',
      year: 2025,
      region_group: 'unknown_region',
      source_id: 'src-p702-un-wpp2024-age5-medium'
    })
    const badTaxTag = DemographicTaxProfileSchema.safeParse({
      record_id: 'demo-bad-tax-tag',
      country_iso2: 'US',
      year: 2025,
      tax_source_tag: 'oecd_v1',
      source_id: 'src-p702-oecd-rsoecd-v2-s13'
    })
    const negShare = DemographicTaxProfileSchema.safeParse({
      record_id: 'demo-neg-share',
      country_iso2: 'US',
      year: 2025,
      pit_share_pct: -2.0,
      source_id: 'src-p702-oecd-rsoecd-v2-s13'
    })
    const over100 = DemographicTaxProfileSchema.safeParse({
      record_id: 'demo-over-100',
      country_iso2: 'US',
      year: 2025,
      broad_household_tax_share_pct: 105.0,
      source_id: 'src-p702-oecd-rsoecd-v2-s13'
    })
    expect(badRegion.success).toBe(false)
    expect(badTaxTag.success).toBe(false)
    expect(negShare.success).toBe(false)
    expect(over100.success).toBe(false)
  })

  test('DefenseGeopoliticsRecordSchema preserves 8-field backward compatibility, macro-blocs, and additive P7.03 bounds', () => {
    expect(DATASET_MANIFEST.length).toBe(67)
    const minimal = DefenseGeopoliticsRecordSchema.safeParse({
      record_id: 'def-us-2025',
      country_iso2: 'US',
      year: 2025,
      military_spend_usd_b: 954.387,
      military_spend_pct_gdp: 3.1173,
      ai_autonomy_defense_budget_usd_b: null,
      sovereign_compute_fund_usd_b: null,
      source_id: 'src-p703-sipri-milex-v1-2-xlsx'
    })
    expect(minimal.success).toBe(true)
    if (minimal.success) {
      expect(minimal.data.military_spend_const_2024_usd_b).toBeNull()
      expect(minimal.data.military_spend_pct_govt).toBeNull()
      expect(minimal.data.darpa_or_defense_rd_usd_b).toBeNull()
      expect(minimal.data.sovereign_compute_pledge_total_usd_b).toBeNull()
      expect(minimal.data.sovereign_compute_horizon_years).toBeNull()
      expect(minimal.data.geopolitical_bloc).toBe('us_nato_allies')
      expect(minimal.data.spend_source_tag).toBeNull()
      expect(minimal.data.ai_budget_evidence_tier).toBeNull()
      expect(minimal.data.budget_scope_notes).toBeNull()
      expect(minimal.data.secondary_source_ids).toEqual([])
    }

    for (const bloc of ['EU', 'GLOBAL'] as const) {
      const parsedBloc = DefenseGeopoliticsRecordSchema.safeParse({
        record_id: `def-${bloc.toLowerCase()}-2025`,
        country_iso2: bloc,
        year: 2025,
        source_id: 'src-p703-sipri-milex-v1-2-xlsx',
        geopolitical_bloc: bloc === 'EU' ? 'eu_bloc' : 'global_aggregate'
      })
      expect(parsedBloc.success).toBe(true)
    }

    const badBloc = DefenseGeopoliticsRecordSchema.safeParse({
      record_id: 'def-bad-bloc',
      country_iso2: 'US',
      year: 2025,
      geopolitical_bloc: 'unknown_bloc',
      source_id: 'src-p703-sipri-milex-v1-2-xlsx'
    })
    const badTag = DefenseGeopoliticsRecordSchema.safeParse({
      record_id: 'def-bad-tag',
      country_iso2: 'US',
      year: 2025,
      spend_source_tag: 'sipri_legacy',
      source_id: 'src-p703-sipri-milex-v1-2-xlsx'
    })
    const badHorizonLow = DefenseGeopoliticsRecordSchema.safeParse({
      record_id: 'def-bad-horizon-low',
      country_iso2: 'EU',
      year: 2025,
      sovereign_compute_horizon_years: 0,
      source_id: 'src-p703-sipri-milex-v1-2-xlsx'
    })
    const badHorizonHigh = DefenseGeopoliticsRecordSchema.safeParse({
      record_id: 'def-bad-horizon-high',
      country_iso2: 'EU',
      year: 2025,
      sovereign_compute_horizon_years: 16,
      source_id: 'src-p703-sipri-milex-v1-2-xlsx'
    })
    const govtOver100 = DefenseGeopoliticsRecordSchema.safeParse({
      record_id: 'def-bad-govt',
      country_iso2: 'UA',
      year: 2025,
      military_spend_pct_govt: 105,
      source_id: 'src-p703-sipri-milex-v1-2-xlsx'
    })
    const negUsd = DefenseGeopoliticsRecordSchema.safeParse({
      record_id: 'def-bad-neg-usd',
      country_iso2: 'US',
      year: 2025,
      darpa_or_defense_rd_usd_b: -1.5,
      source_id: 'src-p703-sipri-milex-v1-2-xlsx'
    })
    expect(badBloc.success).toBe(false)
    expect(badTag.success).toBe(false)
    expect(badHorizonLow.success).toBe(false)
    expect(badHorizonHigh.success).toBe(false)
    expect(govtOver100.success).toBe(false)
    expect(negUsd.success).toBe(false)
  })

  test('SupplyChainChokepointSchema accepts backward-compat defaults and validates all 6 china_parallel_status enums (P7.04)', () => {
    expect(DATASET_MANIFEST.length).toBe(67)
    const base = {
      id: 'test-spof-node',
      name: 'Test SPOF Node',
      category: 'lithography' as const,
      country_iso2s: ['NL' as const],
      dominant_geography: 'Netherlands',
      key_monopoly_companies: ['ASML'],
      top_country_concentration_pct: 100,
      lead_time_to_diversify_years: 10,
      kinetic_or_embargo_risk_level: 'critical' as const,
      natural_hazard_and_climate_risk: 'Low seismicity.',
      engineering_defense_and_resilience: 'Cleanroom controls.',
      notes: 'Baseline test node.'
    }
    const minimal = SupplyChainChokepointSchema.safeParse(base)
    expect(minimal.success).toBe(true)
    if (minimal.success) {
      expect(minimal.data.china_parallel_status).toBeNull()
      expect(minimal.data.china_domestic_champions).toEqual([])
      expect(minimal.data.china_gap_vs_frontier_years_low).toBeNull()
      expect(minimal.data.china_gap_vs_frontier_years_high).toBeNull()
      expect(minimal.data.china_parallel_assessment).toBeNull()
      expect(minimal.data.china_parallel_source_ids).toEqual([])
    }

    for (const status of [
      'china_dominant_exporter',
      'commercial_parity_or_cost_leader',
      'lagging_1_to_3_gen',
      'pilot_or_prototype_only',
      'zero_domestic_hvm_chokepoint',
      'not_applicable'
    ] as const) {
      const res = SupplyChainChokepointSchema.safeParse({
        ...base,
        china_parallel_status: status,
        china_domestic_champions: status === 'not_applicable' ? [] : ['SMIC'],
        china_gap_vs_frontier_years_low: status === 'not_applicable' ? null : 0,
        china_gap_vs_frontier_years_high: status === 'not_applicable' ? null : 5,
        china_parallel_assessment: 'Verified test assessment.',
        china_parallel_source_ids: ['src-p704-uscc-2026-ch8-silicon-sovereignty']
      })
      expect(res.success).toBe(true)
    }

    const badStatus = SupplyChainChokepointSchema.safeParse({
      ...base,
      china_parallel_status: 'full_autarky'
    })
    const negGapLow = SupplyChainChokepointSchema.safeParse({
      ...base,
      china_gap_vs_frontier_years_low: -1
    })
    const negGapHigh = SupplyChainChokepointSchema.safeParse({
      ...base,
      china_gap_vs_frontier_years_high: -0.5
    })
    expect(badStatus.success).toBe(false)
    expect(negGapLow.success).toBe(false)
    expect(negGapHigh.success).toBe(false)
  })

  test('MetascienceTfpSeriesSchema and SupplyChainChokepointSchema support backward-compat P7.05 additive fields', () => {
    expect(DATASET_MANIFEST.length).toBe(67)
    const legacyEpochRow = {
      record_id: 'epoch-acad-share-global-2025',
      country_iso2: 'GLOBAL' as const,
      year: 2025,
      tfp_index: null,
      rd_spend_pct_gdp: null,
      researchers_per_million: null,
      novel_fda_nme_approvals: null,
      patent_cd_disruptiveness_index: null,
      academic_share_of_frontier_ai_pct: 1.82,
      industry_academic_collab_share_pct: 4.55,
      source_id: 'src-epoch-notable-ai-models-2026-12-24'
    }
    const parsedLegacy = MetascienceTfpSeriesSchema.safeParse(legacyEpochRow)
    expect(parsedLegacy.success).toBe(true)
    if (parsedLegacy.success) {
      expect(parsedLegacy.data.tfp_level_vs_us).toBeNull()
      expect(parsedLegacy.data.tfp_basis).toBeNull()
      expect(parsedLegacy.data.bls_us_nonfarm_tfp_index_2017_100).toBeNull()
      expect(parsedLegacy.data.fda_cder_nda_approvals).toBeNull()
      expect(parsedLegacy.data.fda_cder_bla_approvals).toBeNull()
      expect(parsedLegacy.data.resident_patent_applications).toBeNull()
      expect(parsedLegacy.data.nonresident_patent_applications).toBeNull()
      expect(parsedLegacy.data.uspto_utility_patents_granted).toBeNull()
      expect(parsedLegacy.data.paper_cd_disruptiveness_index).toBeNull()
      expect(parsedLegacy.data.cd_index_basis).toBeNull()
      expect(parsedLegacy.data.rd_source_tag).toBeNull()
      expect(parsedLegacy.data.series_scope_notes).toBeNull()
      expect(parsedLegacy.data.secondary_source_ids).toEqual([])
    }

    const fullMeta = MetascienceTfpSeriesSchema.safeParse({
      ...legacyEpochRow,
      record_id: 'meta-us-2025',
      country_iso2: 'US',
      bls_us_nonfarm_tfp_index_2017_100: 108.854,
      novel_fda_nme_approvals: 46,
      fda_cder_nda_approvals: 34,
      fda_cder_bla_approvals: 12,
      rd_source_tag: 'wb_wdi_uis',
      cd_index_basis: 'park_2023_raw_table3_uspto_col5_uncorrected',
      series_scope_notes: 'Zero-splice basis check.',
      secondary_source_ids: ['src-p705-fda-cder-1985-2025-xlsx']
    })
    expect(fullMeta.success).toBe(true)

    const badCdBasis = MetascienceTfpSeriesSchema.safeParse({
      ...legacyEpochRow,
      cd_index_basis: 'untagged_cd5'
    })
    const negPatents = MetascienceTfpSeriesSchema.safeParse({
      ...legacyEpochRow,
      resident_patent_applications: -1
    })
    const negFdaNda = MetascienceTfpSeriesSchema.safeParse({
      ...legacyEpochRow,
      fda_cder_nda_approvals: -2
    })
    expect(badCdBasis.success).toBe(false)
    expect(negPatents.success).toBe(false)
    expect(negFdaNda.success).toBe(false)

    const baseSpof = {
      id: 'test-mineral-spof',
      name: 'Test Mineral SPOF',
      category: 'critical_mineral' as const,
      country_iso2s: ['CN' as const],
      dominant_geography: 'China',
      key_monopoly_companies: ['Refiner'],
      top_country_concentration_pct: 85,
      lead_time_to_diversify_years: 5,
      kinetic_or_embargo_risk_level: 'high' as const,
      natural_hazard_and_climate_risk: 'Water stress.',
      engineering_defense_and_resilience: 'Recycling.',
      notes: 'Mineral test node.'
    }
    const minSpof = SupplyChainChokepointSchema.safeParse(baseSpof)
    expect(minSpof.success).toBe(true)
    if (minSpof.success) {
      expect(minSpof.data.usgs_mineral_audit_edition).toBeNull()
      expect(minSpof.data.usgs_mine_top_share_pct).toBeNull()
      expect(minSpof.data.usgs_mine_hhi_0_to_10000).toBeNull()
      expect(minSpof.data.usgs_mineral_source_ids).toEqual([])
    }
    const badShare = SupplyChainChokepointSchema.safeParse({
      ...baseSpof,
      usgs_mine_top_share_pct: 101.2
    })
    const badHhi = SupplyChainChokepointSchema.safeParse({
      ...baseSpof,
      usgs_mine_hhi_0_to_10000: 10001
    })
    expect(badShare.success).toBe(false)
    expect(badHhi.success).toBe(false)
  })

  test('Ring 3C/3D DataProviderSchema rings and BrainSubsystemSpecSchema strict invariants (P8.01)', () => {
    expect(DATASET_MANIFEST.length).toBe(67)
    const baseProvider = {
      id: 'cognition-subsystems-sources',
      name: 'Ring 3C OpenAlex CC0 Neuroscience Corpus',
      tier: 'A4' as const,
      auth_mode: 'none' as const,
      format: 'OpenAlex CC0 Work JSON',
      license_spdx: 'CC0-1.0',
      endpoint_or_url: 'https://api.openalex.org/works',
      canonical_targets: ['brain_subsystems', 'sources'],
      refresh_cadence: 'annual' as const,
      caveats: 'Metadata-only peer-reviewed records.'
    }
    expect(DataProviderSchema.safeParse({ ...baseProvider, ring: '3C' }).success).toBe(true)
    expect(DataProviderSchema.safeParse({ ...baseProvider, ring: '3D' }).success).toBe(true)
    expect(DataProviderSchema.safeParse({ ...baseProvider, ring: '9Z' }).success).toBe(false)

    const validSub = {
      id: 'sub-test-vwfa',
      name: 'Visual Word Form Area (Reading)',
      neuroanatomical_region: 'Left ventral occipitotemporal cortex',
      modality_domain: 'written_text_recycled_vwfa' as const,
      evolutionary_origin_bucket: 'cultural_self_evolution_lt10kyr' as const,
      evolutionary_onset_years_ago_low: 5000,
      evolutionary_onset_years_ago_mid: 5300,
      evolutionary_onset_years_ago_high: 5600,
      genomic_prior_vs_lifetime_learning: 'cultural_neuronal_recycling' as const,
      processing_latency_ms_low: 170,
      processing_latency_ms_high: 250,
      effective_bandwidth_bits_per_sec_est: 40,
      metabolic_power_share_pct_est: null,
      closest_ai_architectural_analog: 'Subword BPE tokenizer + Transformer',
      moravec_advantage_polarity: 'silicon_dominant' as const,
      plasticity_and_counter_evidence_notes:
        'Rapidly acquired across diverse writing systems via cortical recycling of object-recognition cortex (Dehaene 2010; Bedny 2011).',
      source_ids: ['src-p801-dehaene-cohen-2007']
    }
    expect(BrainSubsystemSpecSchema.safeParse(validSub).success).toBe(true)
    expect(
      BrainSubsystemSpecSchema.safeParse({
        ...validSub,
        evolutionary_onset_years_ago_low: 6000
      }).success
    ).toBe(false)
    expect(
      BrainSubsystemSpecSchema.safeParse({
        ...validSub,
        processing_latency_ms_low: 300,
        processing_latency_ms_high: 200
      }).success
    ).toBe(false)
    expect(
      BrainSubsystemSpecSchema.safeParse({
        ...validSub,
        unexpected_field: true
      }).success
    ).toBe(false)
  })

  test('HumanAiBandwidthBenchmarkSchema strict invariants (P8.02)', () => {
    const humanOnly = {
      obs_id: 'bw-test-human-only',
      subsystem_id: 'sub-vision-ventral-object-face',
      task_or_channel_name: 'Visual RSVP scene detection baseline',
      channel_category: 'visual_classification' as const,
      human_metric_value: 13,
      human_metric_unit: 'ms' as const,
      human_ci_or_range_low: 13,
      human_ci_or_range_high: 80,
      ai_comparator_model_id: null,
      ai_metric_value: null,
      ai_metric_unit: null,
      silicon_to_human_ratio: null,
      evidence_tier: 'E4_EMPIRICAL_FORENSIC' as const,
      population_or_phenomenon_notes: 'Adults detect scene gist in 13 ms RSVP streams.',
      counter_evidence_and_limits: 'Minimal exposure duration differs from behavioral RT.',
      source_id: 'src-p802-potter-2014',
      independent_source_id: 'src-p801-thorpe-1996'
    }
    expect(HumanAiBandwidthBenchmarkSchema.safeParse(humanOnly).success).toBe(true)
    expect(
      HumanAiBandwidthBenchmarkSchema.safeParse({
        ...humanOnly,
        obs_id: 'bw-test-paired-ms',
        ai_comparator_model_id: 'deepseek/deepseek-r1',
        ai_metric_value: 1500,
        ai_metric_unit: 'ms' as const,
        silicon_to_human_ratio: 0.2
      }).success
    ).toBe(true)
    expect(
      HumanAiBandwidthBenchmarkSchema.safeParse({
        ...humanOnly,
        human_ci_or_range_low: 100,
        human_ci_or_range_high: 50
      }).success
    ).toBe(false)
    expect(
      HumanAiBandwidthBenchmarkSchema.safeParse({
        ...humanOnly,
        unexpected_field: true
      }).success
    ).toBe(false)
  })

  test('NeuromodulatoryDriveSchema strict invariants (P9.01)', () => {
    const validLoop = {
      id: 'loop-dopamine-mesolimbic-rpe-seeking',
      system_name: 'Mesolimbic Dopamine RPE & Incentive-Salience Seeking Circuit',
      primary_neuromodulator_class: 'dopamine_rpe_seeking' as const,
      evolutionary_conservation_level: 'pan_bilaterian' as const,
      core_computational_role:
        'Encodes temporal-difference reward prediction errors (TD-RPE) and incentive salience energizing foraging and hypothesis search.',
      problem_solving_and_possession_loop_role:
        'Drives iterative curiosity, option-value exploration, and pursuit of predictive instruments and resources before consummation.',
      economic_and_tech_incentive_mapping:
        'Maps onto venture capital search, compute-cluster racing, and benchmark-leader pursuit where expected upside surprises dominate realized cash yield.',
      popular_myth_corrected:
        'Refutes the myth that dopamine is a pure pleasure molecule; Berridge & Robinson (1998) dissociate dopaminergic wanting from opioid hedonic liking.',
      prosocial_or_balancing_counter_mechanism:
        'Balanced by opioid hedonic consummation, aversive RPE resets, and institutional oversight; structural explanation never excuses legal or fiduciary accountability.',
      source_ids: ['src-p901-schultz-1997']
    }
    expect(NeuromodulatoryDriveSchema.safeParse(validLoop).success).toBe(true)
    expect(
      NeuromodulatoryDriveSchema.safeParse({
        ...validLoop,
        popular_myth_corrected: 'Too short'
      }).success
    ).toBe(false)
    expect(
      NeuromodulatoryDriveSchema.safeParse({
        ...validLoop,
        source_ids: []
      }).success
    ).toBe(false)
    expect(
      NeuromodulatoryDriveSchema.safeParse({
        ...validLoop,
        primary_neuromodulator_class: 'invalid_modulator'
      }).success
    ).toBe(false)
    expect(
      NeuromodulatoryDriveSchema.safeParse({
        ...validLoop,
        evolutionary_conservation_level: 'mammalian_only'
      }).success
    ).toBe(false)
    expect(
      NeuromodulatoryDriveSchema.safeParse({
        ...validLoop,
        unexpected_field: true
      }).success
    ).toBe(false)
  })

  test('NicheConstructionEquilibriumSchema strict invariants and 63-table manifest lock (P9.01)', () => {
    expect(DATASET_MANIFEST.length).toBe(67)
    const validEq = {
      case_id: 'eq-test-ostrom-commons',
      title: 'Ostrom Self-Governing Irrigation Commons Equilibrium',
      domain_scale: 'cultural_intergenerational' as const,
      equilibrium_polarity: 'cooperative_or_commons_equilibrium' as const,
      performative_feedback_mechanism:
        'Graduated monitoring and sanction rules alter payoffs so cooperative maintenance reinforces institutional trust.',
      intergenerational_imitation_channel:
        'Junior appropriators inherit documented water-rotation schedules and peer norms rather than re-deriving treaties.',
      dominant_strategy_description:
        'Conditional compliance paired with low-cost graduated sanctions deters free-riding without central privatization.',
      empirical_indicator_summary: 'Long-lived multi-century commons stability across audited field sites.',
      linked_ring_codes: ['3D' as const],
      linked_org_ids: [],
      linked_mechanism_ids: ['mech-performative-niche-construction-power-ess'],
      evidence_tier: 'E4_EMPIRICAL_FORENSIC' as const,
      steelmanned_counter_explanation:
        'Small homogeneous user groups and stable hydrology lower monitoring costs compared with global frontier compute races.',
      falsification_condition:
        'Refuted if sustained open-boundary digital or resource commons achieve comparable stability without monitoring or exit limits.',
      source_ids: ['src-p901-fehr-camerer-2007']
    }
    expect(NicheConstructionEquilibriumSchema.safeParse(validEq).success).toBe(true)
    expect(
      NicheConstructionEquilibriumSchema.safeParse({
        ...validEq,
        linked_ring_codes: []
      }).success
    ).toBe(false)
    expect(
      NicheConstructionEquilibriumSchema.safeParse({
        ...validEq,
        unexpected_field: true
      }).success
    ).toBe(false)
  })

  test('Ring 2C-2D software, ownership, SaaS panel, and post-AI archetype schemas enforce strict invariants and temporal guards', () => {
    const validSupply = {
      record_id: 'sw-sup-steam-2024',
      registry_source: 'steam' as const,
      segment: 'games_drm_storefronts' as const,
      era_class: 'ai_era' as const,
      period: '2024',
      metric_name: 'annual_new_releases',
      value: 18994,
      unit: 'titles',
      sampling_frame_notes: 'Steam catalog releases indexed by release year excluding DLC and soundtracks.',
      left_truncation_caveat: 'Pre-2012 storefront curation excluded indie titles later admitted via Steam Direct.',
      evidence_tier: 'E4_EMPIRICAL_FORENSIC' as const,
      source_id: 'src-test'
    }
    expect(SoftwareSupplySeriesSchema.safeParse(validSupply).success).toBe(true)
    expect(SoftwareSupplySeriesSchema.safeParse({ ...validSupply, value: -1 }).success).toBe(false)
    expect(SoftwareSupplySeriesSchema.safeParse({ ...validSupply, extra_col: 1 }).success).toBe(false)

    const validProduct = {
      product_id: 'sw-adobe-photoshop',
      name: 'Adobe Photoshop',
      vendor_org_id: null,
      segment: 'desktop_creative_os_devtools' as const,
      business_category: 'raster_graphics_editor',
      release_year: 1990,
      era_class: 'spanning' as const,
      initial_distribution_model: 'physical_media_floppy_cd' as const,
      current_distribution_model: 'desktop_subscription' as const,
      initial_monetization_model: 'perpetual_owned' as const,
      current_monetization_model: 'seat_subscription' as const,
      ownership_revocability_tier: 'cloud_revocable' as const,
      pricing_shift_year: 2013,
      pricing_shift_summary: 'Transitioned Creative Suite perpetual boxes to Creative Cloud subscriptions.',
      lifecycle_status: 'active' as const,
      failure_or_exit_year: null,
      failure_mechanism: null,
      evidence_tier: 'E1_DISCLOSED_EXACT' as const,
      source_ids: ['src-test']
    }
    expect(SoftwareProductCohortSchema.safeParse(validProduct).success).toBe(true)
    expect(SoftwareProductCohortSchema.safeParse({ ...validProduct, pricing_shift_year: 1989 }).success).toBe(false)
    expect(
      SoftwareProductCohortSchema.safeParse({
        ...validProduct,
        lifecycle_status: 'sunset',
        failure_or_exit_year: 2024,
        failure_mechanism: null
      }).success
    ).toBe(false)
    expect(
      SoftwareProductCohortSchema.safeParse({
        ...validProduct,
        lifecycle_status: 'sunset',
        failure_or_exit_year: 1985,
        failure_mechanism: 'Discontinued platform support and server shutdown.'
      }).success
    ).toBe(false)
    expect(SoftwareProductCohortSchema.safeParse({ ...validProduct, extra: true }).success).toBe(false)

    const validSaas = {
      snapshot_id: 'saas-crm-2026-q2',
      org_id: null,
      ticker_or_cohort: 'CRM',
      period: '2026-Q2',
      era_class: 'ai_era' as const,
      segment: 'b2b_web_saas' as const,
      revenue_usd_m: 9830,
      yoy_growth_pct: 8.4,
      gross_margin_pct: 77.2,
      net_dollar_retention_pct: 105.0,
      rule_of_40_pct: 41.2,
      sm_pct_revenue: 33.4,
      cac_payback_months: 19.5,
      ev_ntm_revenue_multiple: 6.1,
      pricing_model_type: 'hybrid_seat_usage' as const,
      ai_pricing_shift_notes: 'Paired per-seat core CRM with usage-based Agentforce credits.',
      evidence_tier: 'E1_DISCLOSED_EXACT' as const,
      source_id: 'src-test'
    }
    const parsedSaas = SaasMarketPanelSchema.safeParse(validSaas)
    expect(parsedSaas.success).toBe(true)
    if (parsedSaas.success) {
      expect(parsedSaas.data.ndr_disclosure_status).toBeNull()
      expect(parsedSaas.data.cac_payback_method).toBeNull()
      expect(parsedSaas.data.ev_multiple_basis).toBeNull()
    }
    expect(
      SaasMarketPanelSchema.safeParse({
        ...validSaas,
        ndr_disclosure_status: 'exact_disclosed',
        cac_payback_method: 'gaap_implied_gm_adjusted',
        ev_multiple_basis: 'bvp_consensus_ntm'
      }).success
    ).toBe(true)
    expect(SaasMarketPanelSchema.safeParse({ ...validSaas, ndr_disclosure_status: 'guessed' }).success).toBe(false)
    expect(SaasMarketPanelSchema.safeParse({ ...validSaas, cac_payback_method: 'magic' }).success).toBe(false)
    expect(SaasMarketPanelSchema.safeParse({ ...validSaas, ev_multiple_basis: 'target_pt' }).success).toBe(false)
    expect(SaasMarketPanelSchema.safeParse({ ...validSaas, period: '2026-Q5' }).success).toBe(false)
    expect(SaasMarketPanelSchema.safeParse({ ...validSaas, extra: 'x' }).success).toBe(false)

    const validArchetype = {
      id: 'arch-local-first-sovereign',
      name: 'Local-First Sovereign Owned Software',
      archetype_class: 'local_first_sovereign_owned' as const,
      is_negative_control: false,
      distribution_channel: 'Direct desktop download, package manager, and open-source word of mouth.',
      monetization_and_ownership_model: 'One-time perpetual license key with optional paid sync or support.',
      code_commoditization_exposure_1_5: 3,
      non_code_moat_strength_1_5: 4,
      ownership_backlash_resilience_1_5: 5,
      distribution_cac_defensibility_1_5: 4,
      target_horizon_window: '2028_2031' as const,
      linked_rings: ['2C' as const, '2D' as const, '3C' as const],
      linked_blocker_ids: ['blk/liability-insurability-trust'],
      empirical_analog_product_ids: ['sw-adobe-photoshop'],
      steelmanned_failure_mode: 'Weak recurring ARR slows R&D funding and enterprise multi-seat sync adoption.',
      bull_confirmation_trigger:
        'Open-weight local runtimes handle >80% of target workflows on consumer hardware by 2029.',
      bear_falsification_trigger:
        'Perpetual/local-first tools lose share below 5% in target creator and dev niches by 2030.',
      evidence_tier: 'E5_STRUCTURAL_ESTIMATE' as const,
      source_ids: ['src-test']
    }
    expect(PostAiProductArchetypeSchema.safeParse(validArchetype).success).toBe(true)
    expect(PostAiProductArchetypeSchema.safeParse({ ...validArchetype, non_code_moat_strength_1_5: 6 }).success).toBe(
      false
    )
    expect(PostAiProductArchetypeSchema.safeParse({ ...validArchetype, unexpected: true }).success).toBe(false)
  })
})

describe('Ring M (Paper XIII) zero-PII methodology schemas', () => {
  const validSession = {
    session_id: 'sess-0123456789abcdef',
    track_type: 'autonomous_implement' as const,
    phase_number: 9,
    step_or_round_id: 'P9.05',
    started_at: '2026-12-30T01:00:00Z',
    ended_at: '2026-12-30T01:30:00Z',
    wall_clock_seconds: 1800,
    active_agentic_seconds: 900,
    active_sensitivity_60s_seconds: 720,
    active_sensitivity_300s_seconds: 1080,
    llm_inference_seconds: 540,
    tool_execution_seconds: 360,
    idle_excluded_seconds: 900,
    turn_count: 14,
    tool_call_count: 42,
    subagent_spawn_count: 0,
    models_used: ['gemini-4-neon-xhigh'],
    input_tokens: 120000,
    cache_read_tokens: 90000,
    output_tokens: 18000,
    cache_hit_ratio_0_to_1: 0.75,
    api_cost_proxy_usd_low: 1.2,
    api_cost_proxy_usd_mid: 1.8,
    api_cost_proxy_usd_high: 2.6,
    git_commits_produced: 1,
    outcome_status: 'completed' as const,
    telemetry_origin: 'brain_transcript_plus_git' as const,
    notes: 'Sanitized autonomous implementation tick.'
  }

  const validPhaseMetric = {
    snapshot_id: 'pm-p9-phase12-initial',
    freeze_tag: 'phase12_initial' as const,
    phase_number: 9,
    ring_codes: ['3D' as const, 'M' as const],
    steps_planned: 6,
    steps_completed: 6,
    calendar_start_at: '2026-12-29T00:00:00Z',
    calendar_end_at: '2026-12-30T02:00:00Z',
    interactive_active_hours: 0.5,
    autonomous_plan_hours: 1.1,
    autonomous_implement_hours: 2.4,
    convergence_active_hours: 0.8,
    redteam_active_hours: 0.6,
    subagent_active_hours: 0.2,
    total_active_agentic_hours: 5.6,
    total_wall_clock_hours: 26.0,
    total_idle_excluded_hours: 20.4,
    session_count_interactive: 1,
    session_count_autonomous: 12,
    session_count_subagent: 2,
    total_input_tokens: 1500000,
    total_cache_read_tokens: 1100000,
    total_output_tokens: 210000,
    api_cost_proxy_usd_mid: 14.5,
    redteam_rounds_executed: 4,
    defects_found_total: 8,
    defects_fixed_total: 8,
    convergence_cells_audited: 1200,
    convergence_unfilled_gaps: 0,
    cumulative_canonical_rows: 82845,
    cumulative_registered_tables: 67,
    cumulative_sources: 2891,
    cumulative_sources_sha_verified: 2800,
    cumulative_tests_passing: 571,
    cumulative_dossier_words: 15000,
    notes: 'Phase 9 rollup snapshot.'
  }

  const validDecision = {
    decision_id: 'dec-add-paper-xiii-methodology',
    recorded_at: '2026-12-30',
    spec_version: 'v1.10.0-spec',
    category: 'vision_expansion' as const,
    initiator: 'human_steering' as const,
    title: 'Add Paper XIII methodological appendix and zero-PII telemetry',
    trigger_context: 'Need reproducible active-time, provenance, and QA accounting prior to public launch.',
    decision_taken: 'Register Ring M tables, Paper XIII, Lens 15, and pre-squash freeze inside P13.18.',
    alternatives_rejected: 'Embedding an informal summary chapter inside Paper XII without canonical schemas.',
    measurable_impact: 'Program expanded from 12 papers / 14 lenses / 63 tables / 157 steps to 13 / 15 / 67 / 161.',
    linked_paper_ids: ['paper_12' as const, 'paper_13' as const],
    linked_phase_numbers: [12, 13],
    git_anchor_short: '7bb9cdf'
  }

  const validQualityAudit = {
    audit_id: 'qa-phase9-redteam-r1',
    phase_number: 9,
    audit_kind: 'redteam_round' as const,
    round_or_wave_number: 1,
    executed_at: '2026-12-30T03:00:00Z',
    checks_or_cells_evaluated: 18,
    defects_found_total: 3,
    defects_critical_high: 1,
    defects_medium_low: 2,
    defects_fixed: 3,
    remaining_unfilled_gaps: 0,
    root_cause_categories: ['prose_or_citation_drift' as const, 'test_or_ci_guard' as const],
    ci_tests_passing: 571,
    ci_assertions_passing: 102186,
    notes: 'Hostile red-team round 1 verification.'
  }

  test('accepts valid Ring M records, RingCode M, paper_13, and PRISMA paper_11..paper_13', () => {
    expect(MethodologySessionSchema.safeParse(validSession).success).toBe(true)
    expect(MethodologyPhaseMetricSchema.safeParse(validPhaseMetric).success).toBe(true)
    expect(MethodologyDecisionSchema.safeParse(validDecision).success).toBe(true)
    expect(MethodologyQualityAuditSchema.safeParse(validQualityAudit).success).toBe(true)
    expect(RingCodeSchema.safeParse('M').success).toBe(true)
    expect(SpecificPaperIdSchema.safeParse('paper_13').success).toBe(true)
    for (const paperId of ['paper_11', 'paper_12', 'paper_13'] as const) {
      expect(
        PrismaScreeningLogSchema.safeParse({
          sweep_id: `sweep-${paperId}`,
          paper_id: paperId,
          executed_at: '2026-12-30T03:00:00Z',
          databases_queried: ['internal-telemetry'],
          search_query_exact: 'ring-m-test',
          n_identified: 10,
          n_deduplicated: 10,
          n_screened: 10,
          n_excluded_by_reason: {},
          n_included: 10,
          git_sha: '7bb9cdf'
        }).success
      ).toBe(true)
    }
  })

  test('rejects unknown .strict() fields and unhashed UUID session_id', () => {
    expect(MethodologySessionSchema.safeParse({ ...validSession, extra_field: true }).success).toBe(false)
    expect(MethodologyPhaseMetricSchema.safeParse({ ...validPhaseMetric, extra_field: true }).success).toBe(false)
    expect(MethodologyDecisionSchema.safeParse({ ...validDecision, extra_field: true }).success).toBe(false)
    expect(MethodologyQualityAuditSchema.safeParse({ ...validQualityAudit, extra_field: true }).success).toBe(false)
    expect(
      MethodologySessionSchema.safeParse({
        ...validSession,
        session_id: 'f2b4f32f-4bbf-4efc-a6ba-43f2f6c1746c'
      }).success
    ).toBe(false)
  })

  test('mechanically rejects PII, local workstation paths, emails, raw prompt markers, and secrets', () => {
    const forbidden = [
      'Path /Users/alice/repo leaked',
      'Path /home/bob/project leaked',
      'URI file:///Users/alice/notes.md leaked',
      'Contact person@example.com leaked',
      'Raw <USER_REQUEST> tag leaked',
      'Env ANTIGRAVITY_CSRF_TOKEN leaked'
    ]
    for (const bad of forbidden) {
      expect(MethodologySessionSchema.safeParse({ ...validSession, notes: bad }).success).toBe(false)
      expect(MethodologyPhaseMetricSchema.safeParse({ ...validPhaseMetric, notes: bad }).success).toBe(false)
      expect(MethodologyDecisionSchema.safeParse({ ...validDecision, trigger_context: bad }).success).toBe(false)
      expect(MethodologyQualityAuditSchema.safeParse({ ...validQualityAudit, notes: bad }).success).toBe(false)
    }
  })

  test('enforces monotonic time/cost bounds and algebraic audit/phase invariants', () => {
    expect(
      MethodologySessionSchema.safeParse({
        ...validSession,
        ended_at: '2026-12-30T00:59:59Z'
      }).success
    ).toBe(false)
    expect(
      MethodologySessionSchema.safeParse({
        ...validSession,
        active_sensitivity_60s_seconds: 950
      }).success
    ).toBe(false)
    expect(
      MethodologySessionSchema.safeParse({
        ...validSession,
        active_sensitivity_300s_seconds: 2000
      }).success
    ).toBe(false)
    expect(
      MethodologySessionSchema.safeParse({
        ...validSession,
        api_cost_proxy_usd_low: 2.0
      }).success
    ).toBe(false)
    expect(
      MethodologyPhaseMetricSchema.safeParse({
        ...validPhaseMetric,
        steps_completed: 7
      }).success
    ).toBe(false)
    expect(
      MethodologyQualityAuditSchema.safeParse({
        ...validQualityAudit,
        defects_fixed: 4
      }).success
    ).toBe(false)
    expect(
      MethodologyQualityAuditSchema.safeParse({
        ...validQualityAudit,
        defects_critical_high: 2
      }).success
    ).toBe(false)
    expect(
      MethodologySessionSchema.safeParse({
        ...validSession,
        tick_role: 'tick_a_plan',
        standardized_2min_idle_seconds: 60,
        standardized_2min_idle_min_seconds: 0,
        standardized_2min_idle_max_seconds: 120,
        standardized_2min_wall_seconds: 960
      }).success
    ).toBe(true)
    expect(
      MethodologySessionSchema.safeParse({
        ...validSession,
        standardized_2min_idle_min_seconds: 90,
        standardized_2min_idle_seconds: 60
      }).success
    ).toBe(false)
    expect(
      MethodologySessionSchema.safeParse({
        ...validSession,
        standardized_2min_idle_seconds: 150,
        standardized_2min_idle_max_seconds: 120
      }).success
    ).toBe(false)
    expect(
      MethodologyPhaseMetricSchema.safeParse({
        ...validPhaseMetric,
        freeze_tag: 'phase0_to_9_baseline',
        tick_a_count: 6,
        tick_b_count: 6,
        tick_a_active_hours: 1.5,
        tick_b_active_hours: 4.1,
        overhead_and_retry_hours: 0.3,
        gross_active_agentic_hours: 5.9,
        standardized_2min_idle_hours: 0.2,
        standardized_2min_idle_min_hours: 0,
        standardized_2min_idle_max_hours: 0.4,
        standardized_2min_total_wall_hours: 5.8
      }).success
    ).toBe(true)
    expect(
      MethodologySessionSchema.safeParse({
        ...validSession,
        weekly_quota_pct_used: 0.85,
        weekly_quota_pct_low: 0.85,
        weekly_quota_pct_high: 0.85,
        weekly_quota_measurement_basis: 'observed_gate_delta',
        quota_weekly_remaining_at_start: 0.76,
        quota_5h_remaining_at_start: 0.78
      }).success
    ).toBe(true)
    expect(
      MethodologySessionSchema.safeParse({
        ...validSession,
        weekly_quota_pct_used: 0.5,
        weekly_quota_pct_low: 0.6,
        weekly_quota_pct_high: 0.8,
        weekly_quota_measurement_basis: 'calibrated_2factor_estimate'
      }).success
    ).toBe(false)
    expect(
      MethodologySessionSchema.safeParse({
        ...validSession,
        weekly_quota_pct_used: null,
        weekly_quota_measurement_basis: 'observed_gate_delta'
      }).success
    ).toBe(false)
    expect(
      MethodologyPhaseMetricSchema.safeParse({
        ...validPhaseMetric,
        weekly_quota_pct_observed: 5,
        weekly_quota_pct_estimated: 10,
        weekly_quota_pct_total: 15,
        weekly_quota_pct_low: 13,
        weekly_quota_pct_high: 17,
        sessions_with_observed_quota: 4
      }).success
    ).toBe(true)
    expect(
      MethodologyPhaseMetricSchema.safeParse({
        ...validPhaseMetric,
        weekly_quota_pct_total: 15,
        weekly_quota_pct_low: 16,
        weekly_quota_pct_high: 17
      }).success
    ).toBe(false)
    expect(
      MethodologyPhaseMetricSchema.safeParse({
        ...validPhaseMetric,
        sessions_with_observed_quota: 999
      }).success
    ).toBe(false)
  })

  test('DataProviderSchema accepts rings 2C, 2D, and M while SoftwareSupplySeriesSchema enforces strict invariants (P10.01)', () => {
    expect(DATASET_MANIFEST.length).toBe(67)
    for (const ring of ['2C', '2D', 'M'] as const) {
      expect(
        DataProviderSchema.safeParse({
          id: `provider-ring-${ring.toLowerCase()}`,
          name: `Ring ${ring} Provider`,
          tier: 'A4',
          ring,
          auth_mode: 'none',
          format: 'JSON',
          license_spdx: 'CC0-1.0',
          endpoint_or_url: 'https://api.openalex.org/works',
          canonical_targets: ['software_supply_series'],
          refresh_cadence: 'annual',
          caveats: 'Unit test provider fixture.'
        }).success
      ).toBe(true)
    }

    const validSupplyRow = {
      record_id: 'sws-wikidata-q7397-sw-2025',
      registry_source: 'wikidata' as const,
      segment: 'desktop_creative_os_devtools' as const,
      era_class: 'ai_era' as const,
      period: '2025',
      metric_name: 'wikidata_q7397_software_releases',
      value: 168,
      unit: 'wikidata_items',
      sampling_frame_notes: 'Wikidata CC0 items typed P31=Q7397 assigned to MIN(YEAR(P577|P571)); excludes Q21198342.',
      left_truncation_caveat:
        'Pre-1990 software is left-truncated; 2025-2026 reflects self-entered AI-SaaS listings and cataloging lag.',
      evidence_tier: 'E4_EMPIRICAL_FORENSIC' as const,
      source_id: 'src-p1001-wd-q7397-software'
    }
    expect(SoftwareSupplySeriesSchema.safeParse(validSupplyRow).success).toBe(true)
    expect(SoftwareSupplySeriesSchema.safeParse({ ...validSupplyRow, unexpected_field: true }).success).toBe(false)
    expect(SoftwareSupplySeriesSchema.safeParse({ ...validSupplyRow, period: '2025/01' }).success).toBe(false)
    expect(SoftwareSupplySeriesSchema.safeParse({ ...validSupplyRow, value: -1 }).success).toBe(false)
    expect(SoftwareSupplySeriesSchema.safeParse({ ...validSupplyRow, sampling_frame_notes: 'too short' }).success).toBe(
      false
    )
    expect(SoftwareSupplySeriesSchema.safeParse({ ...validSupplyRow, left_truncation_caveat: 'short' }).success).toBe(
      false
    )
  })

  test('OrganizationSchema accepts additive software_vendor org_type with optional 10-digit sec_cik (P10.03)', () => {
    expect(
      OrganizationSchema.safeParse({
        id: 'adobe',
        name: 'Adobe Inc.',
        org_type: 'software_vendor',
        country_iso2: 'US',
        sec_cik: '0000796343',
        founded_year: 1982,
        official_urls: ['https://www.adobe.com/']
      }).success
    ).toBe(true)
    expect(
      OrganizationSchema.safeParse({
        id: 'visicorp',
        name: 'VisiCorp',
        org_type: 'software_vendor',
        country_iso2: 'US',
        sec_cik: null,
        founded_year: 1976,
        official_urls: []
      }).success
    ).toBe(true)
    expect(
      OrganizationSchema.safeParse({
        id: 'bad-cik-vendor',
        name: 'Bad CIK Vendor',
        org_type: 'software_vendor',
        country_iso2: 'US',
        sec_cik: '796343',
        founded_year: 1982,
        official_urls: []
      }).success
    ).toBe(false)
  })

  test('PolicySocialEventSchema supports additive digital_ownership_consumer_law category and friction domains', () => {
    const base = {
      event_id: 'pse-test-digital-ownership-eula',
      date: '2024-10-15',
      country_iso2: 'US',
      jurisdiction: 'United States',
      category: 'digital_ownership_consumer_law',
      hazard_class: null,
      impact_direction: 'mixed',
      docket_or_statute_id: 'Valve-Steam-SSA-License-Disclosure-2024',
      legal_posture: 'statutory_rule_or_guidance',
      content_modality: 'infrastructure_non_ip',
      linked_org_ids: ['valve'],
      bilateral_theater: null,
      target_country_iso2s: [],
      linked_chokepoint_ids: [],
      monetary_impact_usd_m: null,
      capacity_mw: null,
      power_source_type: null,
      evidence_tier: 'E3_LEGAL_REGULATORY_RECORD',
      summary: 'Test digital ownership EULA revocation event.',
      linked_facility_ids: [],
      source_id: 'src-p1007-steam-ssa-oct2024-wb'
    }
    expect(
      PolicySocialEventSchema.safeParse({
        ...base,
        friction_domain: 'digital_ownership_eula_revocation'
      }).success
    ).toBe(true)
    expect(
      PolicySocialEventSchema.safeParse({
        ...base,
        event_id: 'pse-test-digital-ownership-statute',
        friction_domain: 'digital_ownership_statutory_law'
      }).success
    ).toBe(true)
    expect(
      PolicySocialEventSchema.safeParse({
        ...base,
        category: 'unknown_ownership_category',
        friction_domain: 'digital_ownership_statutory_law'
      }).success
    ).toBe(false)
    expect(
      PolicySocialEventSchema.safeParse({
        ...base,
        friction_domain: 'unknown_ownership_domain'
      }).success
    ).toBe(false)
  })

  test('MethodologyOpsSnapshotSchema enforces .strict(), zero-PII, domain-only aggregates, and pillar arithmetic', () => {
    const validOps = {
      snapshot_id: 'ops-phase12-initial',
      freeze_tag: 'phase12_initial' as const,
      captured_at: '2027-01-01T16:55:00.000Z',
      pillar_1_crawl_cache: {
        provider_count: 179,
        raw_files_total: 10386,
        raw_bytes_total: 2023997452,
        extension_counts: [
          { ext: '.json', count: 7772 },
          { ext: '.html', count: 1437 }
        ],
        adapters_total: 91,
        adapters_zero_auth: 90,
        adapters_optional_env: 1
      },
      pillar_2_web_sources: {
        total_sources: 4177,
        unique_domains: 624,
        top_domains: [{ domain: 'api.openalex.org', count: 1056 }],
        other_domains_count: 3121,
        sha_verified_count: 4107,
        sha_null_count: 70,
        wayback_count: 144,
        open_cards_count: 282,
        digests_count: 3895,
        local_md_count: 4177,
        local_md_bytes: 11860725,
        citation_indexed_count: 1468,
        cumulative_citations: 4810848,
        citation_velocity_count: 1468
      },
      pillar_3_prisma_yield: {
        prisma_sweeps: 210,
        unique_databases: 386,
        records_identified: 358404,
        records_deduplicated: 1800,
        records_screened: 356604,
        records_included: 192599,
        canonical_rows: 87105,
        registered_tables: 67,
        populated_tables: 67,
        fts_indexed_rows: 33462,
        sql_views: 87,
        json_views: 88,
        dist_sqlite_bytes: 50216960,
        dist_views_files: 118,
        dist_views_bytes: 67674112,
        dist_parquet_files: 67,
        dist_parquet_bytes: 6090748,
        content_non_sources_files: 270,
        content_non_sources_md_files: 247,
        content_non_sources_json_files: 23,
        content_non_sources_bytes: 9995766,
        content_dossier_words: 892492
      },
      pillar_4_planning_governance: {
        run_folders: 211,
        run_files: 460,
        run_bytes: 10200000,
        decisions_logged_total: 620,
        recommended_concordance_count: 607,
        option0_concordance_count: 617,
        user_overrides_count: 3,
        schema_breaking_count: 0,
        curated_spec_decisions_count: 16
      },
      pillar_5_qa_convergence: {
        inventories_count: 10,
        cells_audited: 55578,
        populated_cells: 42394,
        not_applicable_cells: 6712,
        undisclosed_proprietary_cells: 2445,
        unreported_cells: 4027,
        unfilled_gaps: 0,
        redteam_rounds: 46,
        redteam_checks_run: 762,
        defects_found: 174,
        defects_fixed: 174,
        defects_critical_high: 58,
        defects_medium_low: 116,
        unitemized_historical_defects: 5,
        ci_tests_passing: 810,
        ci_assertions_passing: 150000
      },
      pillar_6_runner_velocity: {
        total_sessions: 450,
        productive_sessions: 410,
        overhead_sessions: 40,
        local_git_commits: 353,
        outbox_html_count: 124,
        lock_or_overlap_skips: 12,
        quota_skips: 0
      },
      pillar_7_compute_quota: {
        net_active_hours_60s: 70,
        net_active_hours_180s: 83.36,
        net_active_hours_300s: 86,
        gross_active_hours_180s: 88.07,
        standardized_2min_idle_hours: 2.55,
        standardized_2min_wall_hours: 90.62,
        total_input_tokens: 301012315,
        total_cache_read_tokens: 3692543426,
        total_output_tokens: 35526511,
        cache_hit_ratio: 0.9246,
        api_cost_proxy_usd_low: 650,
        api_cost_proxy_usd_mid: 1264.63,
        api_cost_proxy_usd_high: 2400,
        weekly_quota_pct_observed: 64.69,
        weekly_quota_pct_estimated: 181.03,
        weekly_quota_pct_total: 245.72,
        weekly_quota_pct_low: 216.49,
        weekly_quota_pct_high: 280.61,
        sessions_with_observed_quota: 109,
        live_gate_open_ticks: 123,
        live_gate_skip_quota_ticks: 0,
        rem_weekly_start: 0.7573,
        rem_weekly_latest: 0.047,
        quota_window_start: '2026-12-30T03:07:00.000Z',
        quota_window_end: '2027-01-01T16:52:00.000Z'
      },
      notes: 'Clean-room zero-PII 7-pillar operational snapshot.'
    }

    expect(MethodologyOpsSnapshotSchema.safeParse(validOps).success).toBe(true)
    expect(MethodologyOpsSnapshotFileSchema.safeParse([validOps]).success).toBe(true)
    expect(MethodologyOpsSnapshotFileSchema.safeParse([validOps, validOps]).success).toBe(false)
    expect(MethodologyOpsSnapshotSchema.safeParse({ ...validOps, extra: true }).success).toBe(false)
    expect(MethodologyOpsSnapshotSchema.safeParse({ ...validOps, notes: '/Users/secret/path' }).success).toBe(false)
    expect(MethodologyOpsSnapshotSchema.safeParse({ ...validOps, notes: 'leak@example.com' }).success).toBe(false)
    expect(
      MethodologyOpsSnapshotSchema.safeParse({
        ...validOps,
        pillar_2_web_sources: {
          ...validOps.pillar_2_web_sources,
          top_domains: [{ domain: 'https://api.openalex.org/works', count: 1056 }]
        }
      }).success
    ).toBe(false)
    expect(
      MethodologyOpsSnapshotSchema.safeParse({
        ...validOps,
        pillar_2_web_sources: { ...validOps.pillar_2_web_sources, sha_null_count: 69 }
      }).success
    ).toBe(false)
    expect(
      MethodologyOpsSnapshotSchema.safeParse({
        ...validOps,
        pillar_5_qa_convergence: { ...validOps.pillar_5_qa_convergence, defects_fixed: 175 }
      }).success
    ).toBe(false)
  })
})
