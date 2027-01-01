import { z } from 'zod'
import { CountryIso2Schema, CountryOrGlobalSchema, EvidenceTierSchema, IsoDateSchema, SlugIdSchema } from './common.ts'

export const LongWaveCycleSchema = z.object({
  id: SlugIdSchema,
  wave_number: z.number().int().min(0).max(10),
  name: z.string().min(1),
  core_gpt_technology: z.string().min(1),
  installation_start_year: z.number().int().min(1400).max(2050),
  turning_point_year: z.number().int().min(1400).max(2050).nullable().default(null),
  deployment_end_year: z.number().int().min(1400).max(2060).nullable().default(null),
  dominant_hegemon: z.string().min(1),
  institutional_reforms_required: z.array(z.string().min(1)).min(1),
  epistemic_social_disruption_notes: z.string().min(1)
})

export const SovereignMacroFiscalSchema = z.object({
  record_id: SlugIdSchema,
  country_iso2: CountryIso2Schema,
  year: z.number().int().min(1800).max(2050),
  gdp_per_capita_ppp: z.number().positive().nullable().default(null),
  public_debt_pct_gdp: z.number().nonnegative().nullable().default(null),
  interest_payments_pct_gdp: z.number().nonnegative().nullable().default(null),
  real_long_rate_pct: z.number().nullable().default(null),
  financial_crisis_flag: z.boolean().default(false),
  source_id: SlugIdSchema,
  primary_balance_pct_gdp: z.number().nullable().default(null),
  net_interest_pct_gdp: z.number().nullable().default(null),
  real_gdp_growth_pct: z.number().nullable().default(null),
  observation_kind: z.enum(['historical_actual', 'preliminary_or_weo_estimate']).default('historical_actual'),
  gdp_ppp_basis: z.enum(['maddison_2011_int_usd']).nullable().default(null),
  debt_source_tag: z.enum(['jst_r6', 'imf_fpp', 'imf_gdd', 'imf_weo_oct2026']).nullable().default(null),
  interest_basis: z.enum(['gross_interest_paid_fpp']).nullable().default(null),
  real_rate_basis: z
    .enum(['imf_fpp_rltir', 'jst_fisher_ltrate_cpi', 'fred_oecd_10y_weo_cpi_fisher'])
    .nullable()
    .default(null),
  crisis_series_covered: z.boolean().default(false),
  secondary_source_ids: z.array(SlugIdSchema).default([])
})

export const DemographicTaxProfileSchema = z.object({
  record_id: SlugIdSchema,
  country_iso2: z.union([CountryOrGlobalSchema, z.literal('SSA'), z.literal('OECD')]),
  year: z.number().int().min(1950).max(2100),
  working_age_share_15_64_pct: z.number().min(0).max(100).nullable().default(null),
  old_age_dependency_ratio: z.number().nonnegative().nullable().default(null),
  labor_payroll_tax_share_of_total_rev_pct: z.number().min(0).max(100).nullable().default(null),
  source_id: SlugIdSchema,
  total_population_thousands: z.number().positive().nullable().default(null),
  working_age_pop_15_64_thousands: z.number().positive().nullable().default(null),
  pop_65_plus_thousands: z.number().nonnegative().nullable().default(null),
  total_fertility_rate: z.number().nonnegative().nullable().default(null),
  median_age_years: z.number().positive().nullable().default(null),
  pit_share_pct: z.number().min(0).max(100).nullable().default(null),
  ssc_share_pct: z.number().min(0).max(100).nullable().default(null),
  payroll_tax_share_pct: z.number().min(0).max(100).nullable().default(null),
  cit_share_pct: z.number().min(0).max(100).nullable().default(null),
  unallocable_income_tax_share_pct: z.number().min(0).max(100).nullable().default(null),
  goods_services_tax_share_pct: z.number().min(0).max(100).nullable().default(null),
  vat_share_pct: z.number().min(0).max(100).nullable().default(null),
  broad_household_tax_share_pct: z.number().min(0).max(100).nullable().default(null),
  tax_to_gdp_pct: z.number().min(0).max(100).nullable().default(null),
  region_group: z
    .enum([
      'oecd_advanced',
      'east_asia_aging',
      'eu_bloc',
      'global_south_emerging',
      'global_south_ssa',
      'global_aggregate'
    ])
    .default('oecd_advanced'),
  demographic_kind: z.enum(['historical_estimate', 'wpp2024_medium_projection']).nullable().default(null),
  tax_source_tag: z.enum(['oecd_rsoecd_v2_s13', 'oecd_rsglobal_v2_1_s13']).nullable().default(null),
  secondary_source_ids: z.array(SlugIdSchema).default([])
})

export const DefenseGeopoliticsRecordSchema = z.object({
  record_id: SlugIdSchema,
  country_iso2: CountryOrGlobalSchema,
  year: z.number().int().min(1949).max(2050),
  military_spend_usd_b: z.number().nonnegative().nullable().default(null),
  military_spend_pct_gdp: z.number().nonnegative().nullable().default(null),
  ai_autonomy_defense_budget_usd_b: z.number().nonnegative().nullable().default(null),
  sovereign_compute_fund_usd_b: z.number().nonnegative().nullable().default(null),
  source_id: SlugIdSchema,
  military_spend_const_2024_usd_b: z.number().nonnegative().nullable().default(null),
  military_spend_pct_govt: z.number().min(0).max(100).nullable().default(null),
  darpa_or_defense_rd_usd_b: z.number().nonnegative().nullable().default(null),
  sovereign_compute_pledge_total_usd_b: z.number().nonnegative().nullable().default(null),
  sovereign_compute_horizon_years: z.number().int().min(1).max(15).nullable().default(null),
  geopolitical_bloc: z
    .enum([
      'us_nato_allies',
      'eu_bloc',
      'china_russia_axis',
      'indo_pacific_democracies',
      'gulf_sovereign_capital',
      'middle_east_frontline',
      'global_south_major',
      'global_aggregate'
    ])
    .default('us_nato_allies'),
  spend_source_tag: z
    .enum(['sipri_v1_2_country', 'sipri_v1_2_world_regional', 'world_bank_sipri_agg', 'national_sovereign_budget_only'])
    .nullable()
    .default(null),
  ai_budget_evidence_tier: EvidenceTierSchema.nullable().default(null),
  budget_scope_notes: z.string().min(1).nullable().default(null),
  secondary_source_ids: z.array(SlugIdSchema).default([])
})

export const SupplyChainChokepointSchema = z.object({
  id: SlugIdSchema,
  name: z.string().min(1),
  category: z.enum([
    'semiconductor_fab',
    'lithography',
    'optical_mirrors',
    'lasers_inspection',
    'wafers_photoresists',
    'packaging_substrate',
    'eda_software',
    'memory',
    'accelerator_interconnect',
    'grid_hardware',
    'power_cooling_equipment',
    'quartz_crucibles',
    'critical_mineral',
    'water',
    'robotics_actuators',
    'rare_earth_magnets',
    'tactile_end_effectors'
  ]),
  country_iso2s: z.array(CountryIso2Schema).min(1),
  dominant_geography: z.string().min(1),
  key_monopoly_companies: z.array(z.string().min(1)).min(1),
  upstream_dependency_ids: z.array(SlugIdSchema).default([]),
  top_country_concentration_pct: z.number().min(0).max(100),
  lead_time_to_diversify_years: z.number().nonnegative(),
  estimated_global_halt_months_if_failed: z.number().nonnegative().nullable().default(null),
  kinetic_or_embargo_risk_level: z.enum(['low', 'medium', 'high', 'critical']),
  natural_hazard_risk_level: z.enum(['low', 'medium', 'high', 'critical']).nullable().default(null),
  primary_hazard_types: z
    .array(
      z.enum([
        'seismic_tsunami',
        'extreme_weather_flood',
        'drought_water_stress',
        'heatwave_wet_bulb',
        'coastal_flood_sea_level',
        'industrial_fire_grid'
      ])
    )
    .default([]),
  natural_hazard_and_climate_risk: z.string().min(1),
  engineering_defense_and_resilience: z.string().min(1),
  notes: z.string().min(1),
  primary_source_ids: z.array(SlugIdSchema).default([]),
  key_sites: z.array(z.string().min(1)).default([]),
  annual_capacity_ceiling: z.string().min(1).nullable().default(null),
  lead_time_years_low: z.number().nonnegative().nullable().default(null),
  lead_time_years_high: z.number().nonnegative().nullable().default(null),
  halt_months_low: z.number().nonnegative().nullable().default(null),
  halt_months_high: z.number().nonnegative().nullable().default(null),
  sub_tier_dependencies: z.array(z.string().min(1)).default([]),
  last_audited_at: IsoDateSchema.nullable().default(null),
  primary_transport_mode: z
    .enum(['air_freight_dominant', 'hybrid_air_sea', 'ocean_heavy_bulk', 'digital_ip', 'local_utility'])
    .nullable()
    .default(null),
  maritime_corridors: z
    .array(
      z.enum([
        'taiwan_strait',
        'south_china_sea',
        'malacca_strait',
        'suez_red_sea',
        'panama_canal',
        'trans_pacific',
        'trans_atlantic',
        'east_china_sea_korea_strait',
        'hormuz_arabian_sea',
        'black_sea_bosphorus',
        'north_sea_english_channel'
      ])
    )
    .default([]),
  key_ports_and_airports: z.array(z.string().min(1)).default([]),
  reshoring_programs: z.array(z.string().min(1)).default([]),
  china_parallel_status: z
    .enum([
      'china_dominant_exporter',
      'commercial_parity_or_cost_leader',
      'lagging_1_to_3_gen',
      'pilot_or_prototype_only',
      'zero_domestic_hvm_chokepoint',
      'not_applicable'
    ])
    .nullable()
    .default(null),
  china_domestic_champions: z.array(z.string().min(1)).default([]),
  china_gap_vs_frontier_years_low: z.number().nonnegative().nullable().default(null),
  china_gap_vs_frontier_years_high: z.number().nonnegative().nullable().default(null),
  china_parallel_assessment: z.string().min(1).nullable().default(null),
  china_parallel_source_ids: z.array(SlugIdSchema).default([]),
  usgs_mineral_audit_edition: z.string().min(1).nullable().default(null),
  usgs_mine_top_country_iso2: CountryIso2Schema.nullable().default(null),
  usgs_mine_top_share_pct: z.number().min(0).max(100).nullable().default(null),
  usgs_mine_hhi_0_to_10000: z.number().min(0).max(10000).nullable().default(null),
  usgs_refining_top_country_iso2: CountryIso2Schema.nullable().default(null),
  usgs_refining_top_share_pct: z.number().min(0).max(100).nullable().default(null),
  usgs_refining_hhi_0_to_10000: z.number().min(0).max(10000).nullable().default(null),
  usgs_us_net_import_reliance_label: z.string().min(1).nullable().default(null),
  usgs_mineral_audit_summary: z.string().min(1).nullable().default(null),
  usgs_mineral_source_ids: z.array(SlugIdSchema).default([])
})

export const MetascienceTfpSeriesSchema = z.object({
  record_id: SlugIdSchema,
  country_iso2: CountryOrGlobalSchema,
  year: z.number().int().min(1950).max(2050),
  tfp_index: z.number().positive().nullable().default(null),
  rd_spend_pct_gdp: z.number().nonnegative().nullable().default(null),
  researchers_per_million: z.number().nonnegative().nullable().default(null),
  novel_fda_nme_approvals: z.number().int().nonnegative().nullable().default(null),
  patent_cd_disruptiveness_index: z.number().nullable().default(null),
  academic_share_of_frontier_ai_pct: z.number().min(0).max(100).nullable().default(null),
  industry_academic_collab_share_pct: z.number().min(0).max(100).nullable().default(null),
  source_id: SlugIdSchema,
  tfp_level_vs_us: z.number().positive().nullable().default(null),
  tfp_basis: z.enum(['pwt_11_0_rtfpna_2021_1']).nullable().default(null),
  bls_us_nonfarm_tfp_index_2017_100: z.number().positive().nullable().default(null),
  fda_cder_nda_approvals: z.number().int().nonnegative().nullable().default(null),
  fda_cder_bla_approvals: z.number().int().nonnegative().nullable().default(null),
  resident_patent_applications: z.number().int().nonnegative().nullable().default(null),
  nonresident_patent_applications: z.number().int().nonnegative().nullable().default(null),
  uspto_utility_patents_granted: z.number().int().nonnegative().nullable().default(null),
  paper_cd_disruptiveness_index: z.number().nullable().default(null),
  cd_index_basis: z
    .enum([
      'park_2023_raw_table3_wos_col1',
      'park_2023_raw_table3_uspto_col5_uncorrected',
      'park_2023_raw_table3_combined_uncorrected'
    ])
    .nullable()
    .default(null),
  rd_source_tag: z.enum(['wb_wdi_uis', 'oecd_msti_v1_3', 'wb_wdi_uis_and_oecd_msti']).nullable().default(null),
  series_scope_notes: z.string().min(1).nullable().default(null),
  secondary_source_ids: z.array(SlugIdSchema).default([])
})

export const SociologyIndicatorSchema = z.object({
  record_id: SlugIdSchema,
  country_iso2: CountryOrGlobalSchema,
  period: z.string().min(4),
  segment: z.string().min(1).nullable().default(null),
  metric_name: z.enum([
    'bot_traffic_share_pct',
    'bad_bot_traffic_share_pct',
    'ai_crawler_share_pct',
    'traffic_yoy_growth_pct',
    'web_protocol_adoption_pct',
    'c2pa_conformant_products_count',
    'synthetic_web_content_pct',
    'search_referral_ctr_pct',
    'robots_txt_restricted_pct',
    'tos_restricted_pct',
    'cc_fetch_denied_pct',
    'cc_fetch_skipped_pct',
    'dpi_dataset_license_share_pct',
    'human_qa_influx_index',
    'human_qa_questions_count',
    'human_qa_answers_count',
    'public_code_repos_created',
    'entry_level_white_collar_hiring_share_pct',
    'tertiary_stem_grad_ratio',
    'deepfake_fraud_incident_share_pct',
    'kyc_biometric_bypass_rate_pct',
    'spear_phishing_click_rate_pct',
    'autonomous_uav_annual_production_count'
  ]),
  value: z.number(),
  unit: z.string().min(1),
  source_id: SlugIdSchema
})

export type LongWaveCycle = z.infer<typeof LongWaveCycleSchema>
export type SovereignMacroFiscal = z.infer<typeof SovereignMacroFiscalSchema>
export type SovereignMacroFiscalInput = z.input<typeof SovereignMacroFiscalSchema>
export type DemographicTaxProfile = z.infer<typeof DemographicTaxProfileSchema>
export type DemographicTaxProfileInput = z.input<typeof DemographicTaxProfileSchema>
export type DefenseGeopoliticsRecord = z.infer<typeof DefenseGeopoliticsRecordSchema>
export type DefenseGeopoliticsRecordInput = z.input<typeof DefenseGeopoliticsRecordSchema>
export type SupplyChainChokepoint = z.infer<typeof SupplyChainChokepointSchema>
export type SupplyChainChokepointInput = z.input<typeof SupplyChainChokepointSchema>
export type MetascienceTfpSeries = z.infer<typeof MetascienceTfpSeriesSchema>
export type MetascienceTfpSeriesInput = z.input<typeof MetascienceTfpSeriesSchema>
export type SociologyIndicator = z.infer<typeof SociologyIndicatorSchema>
