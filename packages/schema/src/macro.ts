import { z } from 'zod'
import { CountryIso2Schema, CountryOrGlobalSchema, EvidenceTierSchema, IsoDateSchema, SlugIdSchema } from './common.ts'

export const CoolingTechnologySchema = z.enum([
  'air_cooled_chiller',
  'water_cooled_chiller',
  'cooling_tower_evaporative',
  'dry_cooling_condenser',
  'liquid_direct_to_chip'
])

export const OwnerConfidenceSchema = z.enum(['confident', 'likely', 'speculative', 'unreported'])

export const DataCenterFacilitySchema = z.object({
  facility_id: SlugIdSchema,
  name: z.string().min(1),
  owner_org_id: SlugIdSchema,
  operator_org_id: SlugIdSchema.nullable().default(null),
  owner_confidence: OwnerConfidenceSchema.default('unreported'),
  project_name: z.string().min(1).nullable().default(null),
  tenant_org_ids: z.array(SlugIdSchema).default([]),
  country_iso2: CountryIso2Schema,
  region_state: z.string().min(1),
  status: z.enum(['operational', 'under_construction', 'permitted', 'announced', 'delayed_or_cancelled']),
  current_it_power_mw: z.number().nonnegative().nullable().default(null),
  planned_it_power_mw: z.number().positive().nullable().default(null),
  current_power_capacity_mw: z.number().nonnegative().nullable().default(null),
  power_capacity_mw: z.number().positive().nullable().default(null),
  pue_est: z.number().min(1).max(3).nullable().default(null),
  current_h100_equivalents_est: z.number().nonnegative().nullable().default(null),
  h100_equivalents_est: z.number().nonnegative().nullable().default(null),
  current_capex_usd_b: z.number().nonnegative().nullable().default(null),
  capex_usd_b: z.number().nonnegative().nullable().default(null),
  chip_types: z.array(z.string().min(1)).default([]),
  cooling_technologies: z.array(CoolingTechnologySchema).default([]),
  cooling_notes: z.string().nullable().default(null),
  power_source_mix: z.array(z.enum(['grid', 'natural_gas', 'nuclear_ppa', 'nuclear_smr', 'renewables'])).default([]),
  water_usage_m_gal_yr: z.number().nonnegative().nullable().default(null),
  announced_date: IsoDateSchema.nullable().default(null),
  first_observed_construction_date: IsoDateSchema.nullable().default(null),
  target_online_date: IsoDateSchema.nullable().default(null),
  actual_online_date: IsoDateSchema.nullable().default(null),
  timeline_milestones_count: z.number().int().nonnegative().default(0),
  grid_queue_wait_years: z.number().nonnegative().nullable().default(null),
  zoning_friction_flag: z.boolean().default(false),
  snapshot_date: IsoDateSchema.nullable().default(null),
  source_id: SlugIdSchema
})

export const GlobalComputeSupplySchema = z.object({
  record_id: SlugIdSchema,
  period_quarter: z.string().regex(/^\d{4}-Q[1-4]$/, 'Must be YYYY-Q1..Q4'),
  vendor_org_id: SlugIdSchema,
  chip_generation: z.string().min(1),
  chip_type_linked: z.string().min(1).nullable().default(null),
  is_china_market: z.boolean().default(false),
  is_incomplete_quarter: z.boolean().default(false),
  shipped_units_est: z.number().int().nonnegative().nullable().default(null),
  shipped_units_p05: z.number().int().nonnegative().nullable().default(null),
  shipped_units_p95: z.number().int().nonnegative().nullable().default(null),
  cumulative_units_est: z.number().int().nonnegative().nullable().default(null),
  quarterly_h100_eq_millions: z.number().nonnegative().nullable().default(null),
  cumulative_h100_eq_millions: z.number().nonnegative().nullable().default(null),
  cumulative_h100_eq_p05_millions: z.number().nonnegative().nullable().default(null),
  cumulative_h100_eq_p95_millions: z.number().nonnegative().nullable().default(null),
  quarterly_power_gw: z.number().nonnegative().nullable().default(null),
  estimated_power_gw: z.number().nonnegative().nullable().default(null),
  chip_tdp_watts: z.number().positive().nullable().default(null),
  unit_h100e: z.number().positive().nullable().default(null),
  chip_cost_usd: z.number().positive().nullable().default(null),
  implied_hardware_capex_usd_b: z.number().nonnegative().nullable().default(null),
  cumulative_hardware_capex_usd_b: z.number().nonnegative().nullable().default(null),
  foundry_bottleneck_notes: z.string().nullable().default(null),
  snapshot_date: IsoDateSchema.nullable().default(null),
  source_id: SlugIdSchema
})

export const CorporateFinancialSnapshotSchema = z.object({
  snapshot_id: SlugIdSchema,
  org_id: SlugIdSchema,
  sec_cik: z
    .string()
    .regex(/^\d{10}$/)
    .nullable()
    .default(null),
  fiscal_period: z.string().min(4),
  filing_type: z.enum(['10-K', '10-Q', '20-F', '6-K', 'private_disclosed']),
  capex_usd_b: z.number().nonnegative().nullable().default(null),
  total_debt_usd_b: z.number().nonnegative().nullable().default(null),
  off_balance_sheet_leases_spv_usd_b: z.number().nonnegative().nullable().default(null),
  depreciation_amortization_usd_b: z.number().nonnegative().nullable().default(null),
  gpu_useful_life_years_accounting: z.number().positive().nullable().default(null),
  free_cash_flow_usd_b: z.number().nullable().default(null),
  total_revenue_usd_b: z.number().nonnegative().nullable().default(null),
  ai_attributed_revenue_usd_b: z.number().nonnegative().nullable().default(null),
  vendor_financing_exposure_usd_b: z.number().nonnegative().nullable().default(null),
  top_customers_count_disclosed: z.number().int().nonnegative().nullable().default(null),
  top_customers_revenue_share_pct: z.number().min(0).max(100).nullable().default(null),
  custom_asic_substitution_share_pct: z.number().min(0).max(100).nullable().default(null),
  source_id: SlugIdSchema,
  period_kind: z.enum(['annual', 'quarterly']).nullable().default(null),
  period_start_date: IsoDateSchema.nullable().default(null),
  period_end_date: IsoDateSchema.nullable().default(null),
  filing_date: IsoDateSchema.nullable().default(null),
  sec_accession_number: z
    .string()
    .regex(/^\d{10}-\d{2}-\d{6}$/)
    .nullable()
    .default(null),
  reporting_currency: z.enum(['USD', 'EUR', 'TWD']).default('USD'),
  fx_rate_to_usd: z.number().positive().nullable().default(null),
  operating_cash_flow_usd_b: z.number().nullable().default(null),
  operating_lease_liability_usd_b: z.number().nonnegative().nullable().default(null),
  finance_lease_liability_usd_b: z.number().nonnegative().nullable().default(null),
  uncommenced_lease_commitments_usd_b: z.number().nonnegative().nullable().default(null),
  unconsolidated_vie_rvg_exposure_usd_b: z.number().nonnegative().nullable().default(null),
  stock_based_compensation_usd_b: z.number().nonnegative().nullable().default(null),
  share_repurchases_usd_b: z.number().nonnegative().nullable().default(null),
  ai_revenue_scope_note: z.string().min(1).nullable().default(null),
  footnote_audit_notes: z.string().min(1).nullable().default(null)
})

export const PolicySocialEventSchema = z.object({
  event_id: SlugIdSchema,
  date: IsoDateSchema,
  country_iso2: CountryIso2Schema,
  jurisdiction: z.string().min(1),
  category: z.enum([
    'zoning_moratorium',
    'grid_tariff_ruling',
    'community_opposition',
    'energy_ppa_deal',
    'sovereign_subsidy',
    'export_control',
    'geopolitical_escalation',
    'copyright_ruling',
    'labor_agreement',
    'liability_law',
    'natural_disaster_climate',
    'antitrust_merger_ruling',
    'digital_ownership_consumer_law'
  ]),
  hazard_class: z
    .enum([
      'seismic_tsunami',
      'extreme_weather_flood',
      'drought_water_stress',
      'heatwave_grid_stress',
      'industrial_fire_accident'
    ])
    .nullable()
    .default(null),
  impact_direction: z.enum(['accelerating', 'constraining', 'mixed']),
  docket_or_statute_id: z.string().min(1).nullable().default(null),
  legal_posture: z
    .enum([
      'complaint_filed',
      'preliminary_motion',
      'discovery_order',
      'summary_judgment',
      'trial_verdict',
      'appellate_ruling',
      'settlement_or_license',
      'statutory_rule_or_guidance',
      'enforcement_or_moratorium',
      'agency_inquiry_or_clearance',
      'commercial_agreement_or_mou',
      'executive_order_or_strategy'
    ])
    .nullable()
    .default(null),
  content_modality: z
    .enum([
      'books',
      'news_journalism',
      'legal_database',
      'code',
      'music_audio',
      'visual_film',
      'cross_modal',
      'infrastructure_non_ip'
    ])
    .nullable()
    .default(null),
  linked_org_ids: z.array(SlugIdSchema).default([]),
  bilateral_theater: z
    .enum(['us_china', 'china_taiwan', 'us_allies_nl_jp_de', 'korean_peninsula', 'multilateral_global'])
    .nullable()
    .default(null),
  target_country_iso2s: z.array(CountryIso2Schema).default([]),
  linked_chokepoint_ids: z.array(SlugIdSchema).default([]),
  monetary_impact_usd_m: z.number().nonnegative().nullable().default(null),
  capacity_mw: z.number().nonnegative().nullable().default(null),
  power_source_type: z
    .enum([
      'grid_utility',
      'nuclear_restart',
      'nuclear_existing_uprate',
      'nuclear_smr',
      'natural_gas_grid',
      'natural_gas_btm',
      'renewables_storage',
      'mixed_all_of_above',
      'not_applicable'
    ])
    .nullable()
    .default(null),
  friction_domain: z
    .enum([
      'zoning_land_use',
      'water_aquifer',
      'air_emissions_noise',
      'residential_ratepayer_tariff',
      'grid_capacity_moratorium',
      'co_location_interconnection',
      'sovereign_permitting_fast_track',
      'sovereign_compute_subsidy',
      'energy_supply_ppa',
      'cyber_insurability_liability',
      'cyber_regulation_critical_infra',
      'biosecurity_dna_screening',
      'frontier_ai_safety_governance',
      'identity_deepfake_provenance',
      'autonomous_military_governance',
      'digital_ownership_eula_revocation',
      'digital_ownership_statutory_law',
      'not_applicable'
    ])
    .nullable()
    .default(null),
  evidence_tier: EvidenceTierSchema.nullable().default(null),
  summary: z.string().min(1),
  linked_facility_ids: z.array(SlugIdSchema).default([]),
  source_id: SlugIdSchema
})

export const HistoricalTechBubbleSchema = z.object({
  id: SlugIdSchema,
  name: z.string().min(1),
  era_start_year: z.number().int().min(1600).max(2050),
  peak_year: z.number().int().min(1600).max(2050).nullable().default(null),
  trough_year: z.number().int().min(1600).max(2050).nullable().default(null),
  peak_capex_pct_gdp_low: z.number().nonnegative().nullable().default(null),
  peak_capex_pct_gdp_high: z.number().nonnegative().nullable().default(null),
  asset_useful_life_years: z.number().positive().nullable().default(null),
  buildout_to_productivity_lag_years: z.number().nonnegative().nullable().default(null),
  equity_drawdown_pct: z.number().min(0).max(100).nullable().default(null),
  debt_default_severity: z.enum(['low', 'moderate', 'severe', 'ongoing']),
  investor_patience_quarters: z.number().int().positive().nullable().default(null),
  red_flags_present: z.array(z.string().min(1)).min(1),
  post_crash_infra_survival_notes: z.string().min(1),
  peak_shiller_cape: z.number().positive().nullable().default(null),
  trough_shiller_cape: z.number().positive().nullable().default(null),
  peak_excess_cape_yield_pct: z.number().nullable().default(null),
  peak_index_top10_concentration_pct: z.number().min(0).max(100).nullable().default(null),
  peak_real_10y_yield_pct: z.number().nullable().default(null),
  peak_credit_spread_bps: z.number().nonnegative().nullable().default(null),
  trough_credit_spread_bps: z.number().nonnegative().nullable().default(null),
  credit_spread_metric_note: z.string().min(1).nullable().default(null),
  capex_gdp_scope_note: z.string().min(1).nullable().default(null),
  asset_useful_life_years_low: z.number().positive().nullable().default(null),
  asset_useful_life_years_high: z.number().positive().nullable().default(null),
  asset_survival_class: z
    .enum(['multi_decade_physical', 'medium_decade_hybrid', 'short_obsolescence_silicon', 'ip_protocol_intangible'])
    .nullable()
    .default(null),
  broad_market_drawdown_pct: z.number().min(0).max(100).nullable().default(null),
  equity_drawdown_scope: z.string().min(1).nullable().default(null),
  financing_regime: z
    .enum([
      'equity_calls_and_debentures',
      'pyramided_holding_debt_and_margin',
      'retail_margin_equity',
      'vendor_financing_and_hy_telecom_debt',
      'vc_and_public_biotech_equity',
      'vc_subsidy_and_manufacturing_debt',
      'corporate_rd_and_spac_equity',
      'hyperscaler_ocf_spv_leases_and_private_credit'
    ])
    .nullable()
    .default(null),
  vendor_or_shadow_financing_intensity: z.enum(['low', 'moderate', 'high', 'extreme']).nullable().default(null),
  financing_structure_notes: z.string().min(1).nullable().default(null),
  linked_long_wave_id: SlugIdSchema.nullable().default(null),
  perez_phase_classification: z
    .enum([
      'installation_frenzy_to_crash',
      'deployment_boom_crash',
      'sector_subcycle_within_wave',
      'ongoing_installation_test'
    ])
    .nullable()
    .default(null),
  evidence_tier: EvidenceTierSchema.default('E5_STRUCTURAL_ESTIMATE'),
  source_ids: z.array(SlugIdSchema).default([])
})

export const MacroEconomicSeriesSchema = z.object({
  obs_id: SlugIdSchema,
  series_id: z.string().min(1),
  provider_id: SlugIdSchema,
  country_iso2: CountryOrGlobalSchema,
  metric_name: z.enum([
    'ict_capex_pct_gdp',
    'ict_capex_usd_b',
    'labor_share_gdp',
    'entry_level_hiring_share',
    'industrial_electricity_price',
    'commercial_electricity_price',
    'residential_electricity_price',
    'electricity_retail_sales_twh',
    'datacenter_electricity_twh',
    'datacenter_electricity_share_pct',
    'white_collar_employment_k',
    'white_collar_wage_index',
    'job_postings_index',
    'jolts_hires_rate_pct',
    'recent_grad_underemployment_pct',
    'grid_interconnection_queue_years',
    'grid_queue_active_gw',
    'grid_queue_completion_rate_pct',
    'hy_credit_spread_bps',
    'real_10y_yield_pct',
    'unemployment_rate_u3_pct',
    'unemployment_rate_u6_pct',
    'prime_age_epop_pct',
    'manufacturing_employment_k',
    'warehousing_employment_k',
    'industrial_robot_density_per_10k',
    'repetitive_job_replacement_rate_pct',
    'manufacturing_wage',
    'warehousing_wage',
    'economy_average_wage'
  ]),
  period: z.string().min(4),
  value: z.number(),
  unit: z.string().min(1),
  source_id: SlugIdSchema,
  region_or_segment: z.string().min(1).nullable().default(null),
  observation_kind: z
    .enum(['actual_final', 'actual_preliminary', 'estimate', 'projection_base', 'projection_low', 'projection_high'])
    .nullable()
    .default(null),
  period_granularity: z.enum(['annual', 'quarterly', 'monthly', 'ytd', 'multi_year_cohort']).nullable().default(null),
  evidence_tier: EvidenceTierSchema.nullable().default(null),
  notes: z.string().min(1).nullable().default(null)
})

export const EquityMarketSnapshotSchema = z.object({
  snapshot_id: SlugIdSchema,
  entity_scope: z.enum(['public_company', 'market_index', 'private_lab']),
  org_id: SlugIdSchema.nullable().default(null),
  ticker_or_index: z.string().min(1),
  period: z.string().min(4),
  market_cap_or_valuation_usd_b: z.number().nonnegative().nullable().default(null),
  forward_pe: z.number().positive().nullable().default(null),
  ev_to_ebitda: z.number().positive().nullable().default(null),
  price_to_sales_or_arr: z.number().positive().nullable().default(null),
  shiller_cape: z.number().positive().nullable().default(null),
  index_top10_concentration_pct: z.number().min(0).max(100).nullable().default(null),
  hy_credit_spread_bps: z.number().nonnegative().nullable().default(null),
  real_10y_yield_pct: z.number().nullable().default(null),
  capex_guidance_direction: z.enum(['raised', 'maintained', 'cut', 'not_applicable']).default('not_applicable'),
  post_earnings_reaction_pct: z.number().nullable().default(null),
  share_buybacks_usd_b: z.number().nonnegative().nullable().default(null),
  notes: z.string().nullable().default(null),
  source_id: SlugIdSchema,
  as_of_date: IsoDateSchema.nullable().default(null),
  fiscal_period: z.string().min(4).nullable().default(null),
  sec_accession_number: z
    .string()
    .regex(/^\d{10}-\d{2}-\d{6}$/)
    .nullable()
    .default(null),
  shiller_tr_cape: z.number().positive().nullable().default(null),
  shiller_excess_cape_yield_pct: z.number().nullable().default(null),
  shiller_real_price: z.number().positive().nullable().default(null),
  shiller_real_earnings: z.number().nullable().default(null),
  shiller_gs10_pct: z.number().nullable().default(null),
  index_top10_securities_pct: z.number().min(0).max(100).nullable().default(null),
  ig_credit_spread_bps: z.number().nonnegative().nullable().default(null),
  baa_10y_spread_bps: z.number().nonnegative().nullable().default(null),
  trailing_pe: z.number().positive().nullable().default(null),
  enterprise_value_usd_b: z.number().positive().nullable().default(null),
  ttm_revenue_usd_b: z.number().nonnegative().nullable().default(null),
  ttm_ebitda_usd_b: z.number().nullable().default(null),
  ttm_net_income_usd_b: z.number().nullable().default(null),
  earnings_release_date: IsoDateSchema.nullable().default(null),
  post_earnings_5d_reaction_pct: z.number().nullable().default(null),
  capex_guidance_notes: z.string().min(1).nullable().default(null)
})

export const StructuredFinancingDealSchema = z.object({
  deal_id: SlugIdSchema,
  deal_name: z.string().min(1),
  deal_type: z.enum([
    'off_balance_sheet_spv',
    'circular_equity_compute_loop',
    'vendor_lease_backstop',
    'gpu_collateralized_debt',
    'depreciation_life_extension',
    'private_credit_dc_financing',
    'insurer_pension_credit_channel',
    'reverse_acquihire_license_hire',
    'secondary_tender_or_insider_liquidity'
  ]),
  sponsor_org_id: SlugIdSchema,
  counterparty_orgs: z.array(z.string().min(1)).min(1),
  spv_or_vehicle_name: z.string().nullable().default(null),
  announced_date: IsoDateSchema,
  principal_or_commitment_usd_b: z.number().nonnegative(),
  sponsor_equity_share_pct: z.number().min(0).max(100).nullable().default(null),
  gaap_accounting_mechanism: z
    .array(
      z.enum([
        'ASC_810_VIE_non_consolidation',
        'ASC_842_short_operating_lease',
        'ASC_606_equity_cloud_commit',
        'residual_value_guarantee',
        'useful_life_extension',
        'non_recourse_gpu_debt',
        'ASC_815_credit_derivative_guarantee',
        'ASC_850_related_party_revenue',
        'ASC_842_uncommenced_lease_commitment',
        'useful_life_shortening_reversal',
        'rule_144a_private_placement',
        'abs_cmbs_securitization',
        'private_letter_rating_naic_rbc',
        'bank_nbfi_credit_line_leverage',
        'ASC_805_goodwill_workforce_acquihire',
        'ASC_321_non_voting_minority_stake',
        'HSR_7A_non_exclusive_license_carveout',
        'ASC_718_sbc_tender_liquidity',
        'SEC_rule_10b5_1_insider_disposition'
      ])
    )
    .min(1),
  on_balance_sheet_recognized_usd_b: z.number().nonnegative().nullable().default(null),
  off_balance_sheet_contingent_usd_b: z.number().nonnegative().nullable().default(null),
  economic_risk_holder_notes: z.string().min(10),
  source_id: SlugIdSchema,
  counterparty_org_ids: z.array(SlugIdSchema).default([]),
  as_of_date: IsoDateSchema.nullable().default(null),
  sec_accession_number: z
    .string()
    .regex(/^\d{10}-\d{2}-\d{6}$/)
    .nullable()
    .default(null),
  evidence_tier: EvidenceTierSchema.default('E1_DISCLOSED_EXACT'),
  deal_status: z
    .enum(['active', 'announced_uncommenced', 'partially_drawn', 'amended_expanded', 'historical_benchmark'])
    .default('active'),
  circular_flow_direction: z
    .enum([
      'equity_to_cloud_commit',
      'credit_guarantee_to_hardware_demand',
      'vendor_backstop_to_neocloud_gpu_purchase',
      'jv_support_to_related_party_backlog',
      'debt_collateralized_by_gpus',
      'not_applicable'
    ])
    .default('not_applicable'),
  annual_earnings_or_da_impact_usd_b: z.number().nullable().default(null),
  reconsolidation_overlap_group: z.string().min(1).nullable().default(null),
  include_in_net_off_bs_sum: z.boolean().default(true),
  secondary_source_ids: z.array(SlugIdSchema).default([]),
  ultimate_risk_holder_classes: z
    .array(
      z.enum([
        'hyperscaler_balance_sheet',
        'bank_syndicate',
        'private_credit_fund',
        'semi_liquid_bdc_interval',
        'life_insurer_general_account',
        'reinsurer_offshore_bermuda',
        'public_pension_sovereign',
        'bond_mutual_fund_etf',
        'hedge_fund_opportunistic',
        'untraced_opaque'
      ])
    )
    .default([]),
  credit_rating_or_naic_tier: z.string().min(1).nullable().default(null),
  rating_regime: z
    .enum(['public_nrsro', 'private_letter_rating', 'unrated_bilateral', 'internal_model', 'not_applicable'])
    .default('not_applicable'),
  coupon_or_spread_bps_note: z.string().min(1).nullable().default(null),
  maturity_year_or_range: z.string().min(1).nullable().default(null),
  covenant_and_redemption_notes: z.string().min(1).nullable().default(null),
  liquidity_mismatch_severity: z.enum(['low', 'moderate', 'high', 'acute', 'not_applicable']).default('not_applicable'),
  bank_interlinkage_channel: z.string().min(1).nullable().default(null),
  contagion_analog_classification: z
    .enum([
      '2001_equity_contained',
      'hybrid_bifurcated',
      '2008_credit_contagion_risk',
      'historical_2008_benchmark',
      'not_applicable'
    ])
    .default('not_applicable'),
  governance_workaround_type: z
    .enum([
      'ip_license_plus_hire',
      'minority_non_voting_stake_plus_hire',
      'private_employee_tender_offer',
      'ipo_selling_stockholder_secondary',
      'form4_10b5_1_executive_sale',
      'not_applicable'
    ])
    .default('not_applicable'),
  goodwill_recognized_usd_b: z.number().nonnegative().nullable().default(null),
  hsr_notified_flag: z
    .enum(['yes', 'no_unreported', 'exempt_statutory', 'under_review', 'not_applicable'])
    .default('not_applicable'),
  insider_retention_pct: z.number().min(0).max(100).nullable().default(null),
  regulatory_review_status: z
    .enum([
      'cleared_no_jurisdiction',
      'cleared_phase_1',
      'inquiry_or_investigation',
      'policy_statement_tightened',
      'unreviewed',
      'not_applicable'
    ])
    .default('not_applicable')
})

export type DataCenterFacility = z.infer<typeof DataCenterFacilitySchema>
export type GlobalComputeSupply = z.infer<typeof GlobalComputeSupplySchema>
export type CorporateFinancialSnapshot = z.infer<typeof CorporateFinancialSnapshotSchema>
export type PolicySocialEvent = z.infer<typeof PolicySocialEventSchema>
export type HistoricalTechBubble = z.infer<typeof HistoricalTechBubbleSchema>
export type MacroEconomicSeries = z.infer<typeof MacroEconomicSeriesSchema>
export type MacroEconomicSeriesInput = z.input<typeof MacroEconomicSeriesSchema>
export type EquityMarketSnapshot = z.infer<typeof EquityMarketSnapshotSchema>
export type StructuredFinancingDeal = z.infer<typeof StructuredFinancingDealSchema>
