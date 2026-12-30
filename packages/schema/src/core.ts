import { z } from 'zod'
import {
  ConfidenceSchema,
  CountryOrGlobalSchema,
  EvalSourceTypeSchema,
  EvidenceTierSchema,
  IsoDateSchema,
  IsoTimestampSchema,
  isPermissiveSnapshotLicense,
  ModalityClassSchema,
  ModalitySchema,
  NamespacedIdSchema,
  OpennessLevelSchema,
  Sha256Schema,
  SlugIdSchema,
  SourceStorageModeSchema,
  UrlSchema
} from './common.ts'

export const OrganizationSchema = z.object({
  id: SlugIdSchema,
  name: z.string().min(1),
  org_type: z.enum([
    'frontier_lab',
    'hyperscaler',
    'academic',
    'open_collective',
    'chipmaker',
    'robotics_oem',
    'industrial_supplier',
    'capital_investor',
    'sovereign',
    'eval_org',
    'data_provider',
    'software_vendor'
  ]),
  country_iso2: CountryOrGlobalSchema,
  sec_cik: z
    .string()
    .regex(/^\d{10}$/)
    .nullable()
    .default(null),
  founded_year: z.number().int().min(1000).max(2035).nullable().default(null),
  official_urls: z.array(UrlSchema).default([])
})

export const EraSchema = z.object({
  id: SlugIdSchema,
  order: z.number().int().min(0),
  name: z.string().min(1),
  start_year: z.number().int().min(2010).max(2050),
  end_year: z.number().int().min(2010).max(2050).nullable(),
  defining_paradigm: z.string().min(1),
  anchor_milestone: z.string().min(1),
  summary: z.string().min(1)
})

export const DataProviderSchema = z.object({
  id: SlugIdSchema,
  name: z.string().min(1),
  tier: z.enum(['A1', 'A2', 'A3', 'A4', 'B', 'C', 'D']),
  ring: z.enum(['1A', '1B', '2', '2B', '2C', '2D', '3', '3B', '3C', '3D', '4', 'X', 'M']),
  auth_mode: z.enum(['none', 'free_key_optional', 'env_key_required', 'manual_citation']),
  format: z.string().min(1),
  license_spdx: z.string().min(1),
  endpoint_or_url: UrlSchema,
  canonical_targets: z.array(z.string().min(1)).min(1),
  refresh_cadence: z.enum(['daily', 'weekly', 'monthly', 'quarterly', 'annual', 'on_release']),
  caveats: z.string().min(1)
})

export const ModelFamilySchema = z.object({
  id: SlugIdSchema,
  org_id: SlugIdSchema,
  name: z.string().min(1),
  architecture_lineage: z.enum([
    'decoder_dense',
    'decoder_moe',
    'encoder',
    'encoder_decoder',
    'hybrid_ssm',
    'omni_multimodal',
    'diffusion_flow',
    'vision_cnn_vit',
    'scientific_domain',
    'rl_search',
    'robotics_vla',
    'speech_audio'
  ]),
  first_release_date: IsoDateSchema
})

export const ModelReleaseSchema = z.object({
  id: NamespacedIdSchema,
  family_id: SlugIdSchema.nullable().default(null),
  org_id: SlugIdSchema,
  era_id: SlugIdSchema,
  tier: z.union([z.literal(1), z.literal(2)]),
  name: z.string().min(1),
  release_date: IsoDateSchema,
  parent_model_id: NamespacedIdSchema.nullable().default(null),
  modality_class: ModalityClassSchema,
  input_modalities: z.array(ModalitySchema).min(1),
  output_modalities: z.array(ModalitySchema).min(1),
  openness_level: OpennessLevelSchema,
  license_spdx: z.string().min(1),
  architecture_type: z
    .enum([
      'dense',
      'moe',
      'hybrid_ssm',
      'diffusion',
      'encoder_only',
      'encoder_decoder',
      'vision_cnn',
      'rl_policy',
      'other'
    ])
    .nullable()
    .default(null),
  is_standalone_release: z.boolean().default(false),
  params_total_b: z.number().positive().nullable().default(null),
  params_active_b: z.number().positive().nullable().default(null),
  context_window_tokens: z.number().int().positive().nullable().default(null),
  effective_context_95pct: z.number().int().positive().nullable().default(null),
  post_training_tags: z
    .array(z.enum(['pretrain_base', 'sft', 'rlhf', 'dpo', 'rlvr_grpo', 'ttc', 'computer_use', 'distilled']))
    .default([]),
  consumer_hw_runnable_date: IsoDateSchema.nullable().default(null),
  primary_source_ids: z.array(SlugIdSchema).default([]),
  summary: z.string().min(1).optional()
})

export const EntityAliasSchema = z.object({
  canonical_id: z.string().min(1),
  entity_type: z.enum(['model', 'org', 'benchmark', 'field', 'source']),
  provider_id: SlugIdSchema,
  external_id: z.string().min(1)
})

export const EvalBenchmarkSchema = z.object({
  id: NamespacedIdSchema,
  name: z.string().min(1),
  domain: z.enum([
    'historical_saturated',
    'reasoning_math_science',
    'coding_swe_agentic',
    'computer_use_gui',
    'ai_rd_rsi',
    'fluid_contamination_resistant',
    'multimodal_long_context',
    'preference_composite',
    'safety_cyber_frontier'
  ]),
  field_ids: z.array(NamespacedIdSchema).min(1),
  blocker_ids: z.array(NamespacedIdSchema).default([]),
  introduced_date: IsoDateSchema,
  metric_unit: z.enum(['pct', 'elo', 'minutes', 'pass_at_1', 'fast_p', 'usd_per_task', 'score_0_100', 'score_1_10']),
  scale_min: z.number(),
  scale_max: z.number().nullable().default(null),
  human_baseline: z.number().nullable().default(null),
  saturation_status: z.enum(['active', 'approaching_ceiling', 'saturated', 'retired']),
  contamination_risk: ConfidenceSchema,
  construct_validity_notes: z.string().min(1),
  upstream_url: UrlSchema
})

export const ReasoningEffortSchema = z.enum(['none', 'low', 'medium', 'high', 'xhigh', 'max'])

/**
 * Strict schema (.strict()) acts as a mechanical anti-contamination guard:
 * raw benchmark prompts, test inputs, or answer keys are rejected at parse time.
 */
export const EvalObservationSchema = z
  .object({
    obs_id: SlugIdSchema,
    model_id: NamespacedIdSchema,
    benchmark_id: NamespacedIdSchema,
    benchmark_version: z.string().min(1),
    score: z.number(),
    ci_low: z.number().nullable().default(null),
    ci_high: z.number().nullable().default(null),
    harness_name: z.string().min(1),
    harness_version: z.string().nullable().default(null),
    elicitation_mode: z.enum([
      'zero_shot',
      'few_shot',
      'cot',
      'agent_scaffold',
      'ttc_low',
      'ttc_med',
      'ttc_high',
      'ttc_max'
    ]),
    reasoning_effort: ReasoningEffortSchema.nullable().default(null),
    inference_cost_usd_per_task: z.number().nonnegative().nullable().default(null),
    inference_cost_usd_total: z.number().nonnegative().nullable().default(null),
    inference_tokens_per_task: z.number().int().nonnegative().nullable().default(null),
    source_type: EvalSourceTypeSchema,
    observed_at: IsoDateSchema,
    source_id: SlugIdSchema
  })
  .strict()

export const PricingPerformancePointSchema = z.object({
  point_id: SlugIdSchema,
  pricing_kind: z.enum(['llm_api_token', 'gpu_cloud_rental', 'gpu_secondary_hardware']).default('llm_api_token'),
  model_id: NamespacedIdSchema.nullable().default(null),
  provider_host: z.string().min(1),
  observed_at: IsoDateSchema,
  price_input_per_m_usd: z.number().nonnegative().nullable().default(null),
  price_output_per_m_usd: z.number().nonnegative().nullable().default(null),
  price_cached_input_per_m_usd: z.number().nonnegative().nullable().default(null),
  blended_3to1_usd: z.number().nonnegative().nullable().default(null),
  throughput_tok_s: z.number().positive().nullable().default(null),
  ttft_ms: z.number().nonnegative().nullable().default(null),
  is_dynamic_sentinel: z.boolean().default(false),
  gpu_generation: z
    .enum(['A100', 'H100', 'H200', 'GH200', 'B200', 'GB200', 'B300', 'GB300', 'MI300X'])
    .nullable()
    .default(null),
  gpu_form_factor: z.string().min(1).nullable().default(null),
  gpu_count_per_unit: z.number().int().positive().nullable().default(null),
  vram_gb_per_gpu: z.number().int().positive().nullable().default(null),
  pricing_tier: z
    .enum([
      'on_demand',
      'spot_interruptible',
      'community_p2p',
      'reserved_1y',
      'reserved_cluster',
      'market_index_blended',
      'market_index_neocloud',
      'resale_secondary_card',
      'resale_secondary_server',
      'msrp_new_chip'
    ])
    .nullable()
    .default(null),
  gpu_hourly_usd: z.number().positive().nullable().default(null),
  gpu_hourly_p25_usd: z.number().positive().nullable().default(null),
  gpu_hourly_min_usd: z.number().positive().nullable().default(null),
  gpu_sample_size_n: z.number().int().positive().nullable().default(null),
  gpu_secondary_price_usd: z.number().positive().nullable().default(null),
  hardware_age_months: z.number().int().nonnegative().nullable().default(null),
  evidence_tier: EvidenceTierSchema.nullable().default(null),
  pricing_notes: z.string().min(1).nullable().default(null),
  source_id: SlugIdSchema
})

export const TrainingComputeRecordSchema = z
  .object({
    record_id: SlugIdSchema,
    model_id: NamespacedIdSchema,
    training_flops_low: z.number().positive().nullable().default(null),
    training_flops_mid: z.number().positive().nullable().default(null),
    training_flops_high: z.number().positive().nullable().default(null),
    training_tokens_trillions: z.number().positive().nullable().default(null),
    hardware_type: z.string().nullable().default(null),
    chip_count_est: z.number().int().positive().nullable().default(null),
    training_power_mw: z.number().positive().nullable().default(null),
    training_cost_usd_est: z.number().positive().nullable().default(null),
    algo_efficiency_tags: z.array(z.string().min(1)).default([]),
    energy_joules_per_task_est: z.number().positive().nullable().default(null),
    estimation_method: z.enum(['disclosed_exact', 'hardware_x_time', 'chinchilla_model', 'epoch_estimate']),
    confidence: ConfidenceSchema,
    source_id: SlugIdSchema
  })
  .superRefine((val, ctx) => {
    if (
      val.training_flops_low !== null &&
      val.training_flops_mid !== null &&
      val.training_flops_low > val.training_flops_mid
    ) {
      ctx.addIssue({ code: 'custom', message: 'training_flops_low must be <= training_flops_mid' })
    }
    if (
      val.training_flops_mid !== null &&
      val.training_flops_high !== null &&
      val.training_flops_mid > val.training_flops_high
    ) {
      ctx.addIssue({ code: 'custom', message: 'training_flops_mid must be <= training_flops_high' })
    }
  })

export const CompositeIndexPointSchema = z.object({
  point_id: SlugIdSchema,
  model_id: NamespacedIdSchema,
  index_id: z.enum([
    'epoch_eci',
    'metr_horizon_50',
    'metr_horizon_80',
    'aa_intelligence',
    'lmarena_text',
    'lmarena_text_style_control',
    'lmarena_code',
    'lmarena_vision',
    'lmarena_webdev'
  ]),
  index_version: z.string().min(1),
  value: z.number(),
  ci_low: z.number().nullable().default(null),
  ci_high: z.number().nullable().default(null),
  vote_count: z.number().int().nonnegative().nullable().default(null),
  elicitation_mode: z
    .enum(['zero_shot', 'cot', 'agent_scaffold', 'ttc_low', 'ttc_med', 'ttc_high', 'ttc_max'])
    .nullable()
    .default(null),
  observed_at: IsoDateSchema,
  source_id: SlugIdSchema
})

export const InstitutionalRegimeSchema = z.enum([
  'us_wage_arbitrage',
  'eu_union_retraining_and_firm',
  'jp_kr_aging_shortage_pull',
  'cn_wage_demographic_transition',
  'enterprise_warehouse_fulfillment',
  'cross_country_multi_regime'
])

export const AnalysisUnitLevelSchema = z.enum([
  'local_labor_market',
  'firm_or_plant',
  'industry_or_country',
  'worker_panel',
  'enterprise_facility'
])

export const EmploymentEffectDirectionSchema = z.enum([
  'negative_displacement',
  'null_or_offset_reallocation',
  'positive_complementary_or_scale',
  'mixed_firm_gain_market_loss'
])

export const RealWorldImpactStudySchema = z.object({
  study_id: SlugIdSchema,
  title: z.string().min(1),
  study_type: z.enum([
    'rct_productivity',
    'clinical_trial',
    'legal_study',
    'verified_scientific_discovery',
    'enterprise_deployment',
    'causal_econometric_study'
  ]),
  field_id: NamespacedIdSchema,
  sample_size_n: z.number().int().positive().nullable().default(null),
  measured_effect_pct: z.number().nullable().default(null),
  perceived_effect_pct: z.number().nullable().default(null),
  ci_low: z.number().nullable().default(null),
  ci_high: z.number().nullable().default(null),
  published_at: IsoDateSchema,
  source_id: SlugIdSchema,
  caveats: z.string().min(1),
  study_design: z
    .enum([
      'rct_lab_controlled',
      'rct_field_experiment',
      'prospective_clinical_trial',
      'quasi_experimental_di_d',
      'quasi_experimental_iv_shift_share',
      'quasi_experimental_event_study',
      'observational_enterprise_audit',
      'scientific_discovery_benchmark',
      'scientific_discovery_experimental'
    ])
    .nullable()
    .default(null),
  domain_pillar: z
    .enum([
      'developer_software',
      'clinical_medicine',
      'legal_governance',
      'enterprise_knowledge_work',
      'scientific_discovery',
      'cybersecurity',
      'physical_robotics'
    ])
    .nullable()
    .default(null),
  novelty_tier: z
    .enum([
      'not_applicable',
      'tier0_literature_reproduction',
      'tier1_in_silico_screening',
      'tier2_formal_algorithmic_improvement',
      'tier3_wetlab_or_clinical_validated_artifact',
      'tier4_paradigm_new_theory'
    ])
    .nullable()
    .default(null),
  control_baseline: z
    .enum([
      'human_unassisted',
      'human_standard_tools',
      'prior_sota_algorithm',
      'prior_model_generation',
      'quasi_experimental_counterfactual',
      'observational_no_control'
    ])
    .nullable()
    .default(null),
  outcome_metric: z.string().min(1).nullable().default(null),
  tool_or_model_evaluated: z.string().min(1).nullable().default(null),
  physical_or_clinical_verified: z
    .enum(['verified_independent', 'verified_author_lab', 'in_silico_only', 'disputed_or_partial', 'not_applicable'])
    .nullable()
    .default(null),
  evidence_tier: EvidenceTierSchema.nullable().default(null),
  country_or_region: z.string().min(2).nullable().default(null),
  institutional_regime: InstitutionalRegimeSchema.nullable().default(null),
  analysis_unit_level: AnalysisUnitLevelSchema.nullable().default(null),
  identification_strategy: z.string().min(5).nullable().default(null),
  sample_period: z.string().min(4).nullable().default(null),
  employment_effect_direction: EmploymentEffectDirectionSchema.nullable().default(null),
  wage_effect_summary: z.string().min(5).nullable().default(null),
  secondary_source_ids: z.array(SlugIdSchema).default([])
})

export const PrimarySourceSchema = z
  .object({
    source_id: SlugIdSchema,
    source_kind: z.enum([
      'paper',
      'model_card',
      'system_card',
      'lab_blog',
      'dataset',
      'sec_filing',
      'court_docket',
      'policy_doc',
      'rct_study',
      'media_interview',
      'earnings_call',
      'book_biography'
    ]),
    title: z.string().min(1),
    authors_or_org: z.string().min(1),
    published_at: IsoDateSchema,
    captured_at: IsoTimestampSchema,
    canonical_url: UrlSchema,
    wayback_url: UrlSchema.nullable().default(null),
    license_spdx: z.string().min(1),
    storage_mode: SourceStorageModeSchema,
    content_sha256: Sha256Schema.nullable().default(null),
    local_path: z.string().nullable().default(null),
    citation_count: z.number().int().nonnegative().nullable().default(null),
    citation_velocity_per_yr: z.number().nonnegative().nullable().default(null)
  })
  .superRefine((val, ctx) => {
    if (val.storage_mode === 'full_markdown_snapshot' && !isPermissiveSnapshotLicense(val.license_spdx)) {
      ctx.addIssue({
        code: 'custom',
        path: ['license_spdx'],
        message: `storage_mode "full_markdown_snapshot" requires a permissive SPDX license; got "${val.license_spdx}". Use "structured_digest_only" or "metadata_only" instead.`
      })
    }
  })

export const MilestoneEventSchema = z.object({
  event_id: SlugIdSchema,
  date: IsoDateSchema,
  epoch_id: SlugIdSchema,
  category: z.enum(['architecture', 'model_launch', 'scaling_law', 'policy_legal', 'data_wave', 'infrastructure']),
  title: z.string().min(1),
  summary: z.string().min(1),
  linked_entity_ids: z.array(z.string().min(1)).default([]),
  source_id: SlugIdSchema
})

export type Organization = z.infer<typeof OrganizationSchema>
export type Era = z.infer<typeof EraSchema>
export type DataProvider = z.infer<typeof DataProviderSchema>
export type ModelFamily = z.infer<typeof ModelFamilySchema>
export type ModelRelease = z.infer<typeof ModelReleaseSchema>
export type EntityAlias = z.infer<typeof EntityAliasSchema>
export type EvalBenchmark = z.infer<typeof EvalBenchmarkSchema>
export type EvalObservation = z.infer<typeof EvalObservationSchema>
export type PricingPerformancePoint = z.infer<typeof PricingPerformancePointSchema>
export type PricingPerformancePointInput = z.input<typeof PricingPerformancePointSchema>
export type TrainingComputeRecord = z.infer<typeof TrainingComputeRecordSchema>
export type CompositeIndexPoint = z.infer<typeof CompositeIndexPointSchema>
export type RealWorldImpactStudy = z.infer<typeof RealWorldImpactStudySchema>
export type RealWorldImpactStudyInput = z.input<typeof RealWorldImpactStudySchema>
export type PrimarySource = z.infer<typeof PrimarySourceSchema>
export type MilestoneEvent = z.infer<typeof MilestoneEventSchema>
