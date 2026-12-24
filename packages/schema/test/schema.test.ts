import { describe, expect, test } from 'bun:test'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  CorporateFinancialSnapshotSchema,
  DATASET_MANIFEST,
  EquityMarketSnapshotSchema,
  EvalObservationSchema,
  emitJsonSchemas,
  FieldTokenStockObservationSchema,
  PrimarySourceSchema,
  ProgressBlockerSchema,
  RegimeHypothesisSchema,
  SecurityThreatAuditSchema,
  StructuredFinancingDealSchema,
  SubProviderRecordSchema,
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

  test('emitJsonSchemas generates valid JSON Schema for every registered dataset table', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-schemas-'))
    try {
      const files = emitJsonSchemas(tmp)
      expect(files.length).toBe(DATASET_MANIFEST.length)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
