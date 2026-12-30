import { z } from 'zod'
import { EvidenceTierSchema, NamespacedIdSchema, Score1To5Schema, SlugIdSchema } from './common.ts'
import { RingCodeSchema } from './synthesis.ts'

export const SoftwareSegmentSchema = z.enum([
  'b2b_web_saas',
  'desktop_creative_os_devtools',
  'games_drm_storefronts',
  'oss_local_first'
])

export const SoftwareEraClassSchema = z.enum(['pre_ai', 'ai_era', 'spanning'])

export const SoftwareDistributionModelSchema = z.enum([
  'mainframe_bundled',
  'physical_media_floppy_cd',
  'digital_download_perpetual',
  'desktop_subscription',
  'web_saas',
  'mobile_app_store',
  'digital_game_storefront',
  'open_source_package',
  'local_first_sovereign',
  'ai_native_agent'
])

export const SoftwareMonetizationModelSchema = z.enum([
  'perpetual_owned',
  'perpetual_plus_maintenance',
  'annual_license_key',
  'seat_subscription',
  'usage_or_credit_consumption',
  'outcome_based',
  'freemium_or_open_core',
  'ad_or_marketplace_take_rate',
  'free_oss_commons'
])

export const OwnershipRevocabilityTierSchema = z.enum(['offline_perpetual', 'drm_tethered', 'cloud_revocable'])

export const SoftwareLifecycleStatusSchema = z.enum(['active', 'acquired', 'sunset', 'failed_bankrupt', 'zombie'])

export const SoftwareRegistrySourceSchema = z.enum([
  'wikidata',
  'internet_archive',
  'steam',
  'github',
  'npm',
  'pypi',
  'cargo',
  'rubygems',
  'debian_oss',
  'apple_app_store',
  'google_play',
  'chrome_web_store',
  'product_hunt',
  'yc_directory',
  'other_open_registry'
])

const PeriodSchema = z.string().regex(/^\d{4}(?:-(?:Q[1-4]|\d{2}))?$/, 'Must match YYYY, YYYY-QN, or YYYY-MM')

/**
 * Append-only macro software release and ecosystem volume series (Ring 2C — Paper X).
 * Requires explicit sampling-frame and left-truncation caveats to prevent naive cross-era conflation.
 */
export const SoftwareSupplySeriesSchema = z
  .object({
    record_id: SlugIdSchema,
    registry_source: SoftwareRegistrySourceSchema,
    segment: SoftwareSegmentSchema,
    era_class: SoftwareEraClassSchema,
    period: PeriodSchema,
    metric_name: z.string().min(3),
    value: z.number().finite().nonnegative(),
    unit: z.string().min(1),
    sampling_frame_notes: z.string().min(10),
    left_truncation_caveat: z.string().min(10),
    evidence_tier: EvidenceTierSchema,
    source_id: SlugIdSchema
  })
  .strict()

/**
 * Curated longitudinal product survival, monetization, and ownership-revocability cohort
 * across surviving, acquired, zombie, and failed software products (Ring 2C — Paper X).
 */
export const SoftwareProductCohortSchema = z
  .object({
    product_id: SlugIdSchema,
    name: z.string().min(1),
    vendor_org_id: SlugIdSchema.nullable().default(null),
    segment: SoftwareSegmentSchema,
    business_category: z.string().min(2),
    release_year: z.number().int().min(1948).max(2030),
    era_class: SoftwareEraClassSchema,
    initial_distribution_model: SoftwareDistributionModelSchema,
    current_distribution_model: SoftwareDistributionModelSchema,
    initial_monetization_model: SoftwareMonetizationModelSchema,
    current_monetization_model: SoftwareMonetizationModelSchema,
    ownership_revocability_tier: OwnershipRevocabilityTierSchema,
    pricing_shift_year: z.number().int().min(1948).max(2030).nullable().default(null),
    pricing_shift_summary: z.string().min(10).nullable().default(null),
    lifecycle_status: SoftwareLifecycleStatusSchema,
    failure_or_exit_year: z.number().int().min(1948).max(2030).nullable().default(null),
    failure_mechanism: z.string().min(10).nullable().default(null),
    evidence_tier: EvidenceTierSchema,
    source_ids: z.array(SlugIdSchema).min(1)
  })
  .strict()
  .superRefine((val, ctx) => {
    if (val.failure_or_exit_year !== null && val.failure_or_exit_year < val.release_year) {
      ctx.addIssue({
        code: 'custom',
        message: 'failure_or_exit_year must be greater than or equal to release_year',
        path: ['failure_or_exit_year']
      })
    }
    if (val.pricing_shift_year !== null && val.pricing_shift_year < val.release_year) {
      ctx.addIssue({
        code: 'custom',
        message: 'pricing_shift_year must be greater than or equal to release_year',
        path: ['pricing_shift_year']
      })
    }
    if (
      (val.lifecycle_status === 'failed_bankrupt' || val.lifecycle_status === 'sunset') &&
      val.failure_mechanism === null
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'failure_mechanism is required when lifecycle_status is failed_bankrupt or sunset',
        path: ['failure_mechanism']
      })
    }
  })

export const SaasPanelPeriodKindSchema = z.enum(['annual', 'quarterly', 'benchmark_cohort'])

export const SaasPanelFilingTypeSchema = z.enum(['10-K', '10-Q', '20-F', '40-F', 'earnings_or_benchmark'])

export const SaasPricingModelTypeSchema = z.enum([
  'per_seat',
  'hybrid_seat_usage',
  'usage_consumption',
  'outcome_based',
  'perpetual_or_oss'
])

export const SaasNdrDisclosureStatusSchema = z.enum([
  'exact_disclosed',
  'qualitative_or_threshold',
  'retired_from_10k',
  'never_disclosed',
  'cohort_survey_median'
])

export const SaasCacPaybackMethodSchema = z.enum([
  'gaap_implied_gm_adjusted',
  'survey_new_arr_median',
  'company_disclosed'
])

export const SaasEvMultipleBasisSchema = z.enum([
  'bvp_consensus_ntm',
  'realized_forward_ntm',
  'trailing_ltm',
  'cohort_survey_median'
])

/**
 * Append-only audited public SaaS financial, retention, valuation, and pricing-pivot panel
 * (Ring 2D — Paper XI). Academic economic research only; not investment advice.
 */
export const SaasMarketPanelSchema = z
  .object({
    snapshot_id: SlugIdSchema,
    org_id: SlugIdSchema.nullable().default(null),
    ticker_or_cohort: z.string().min(1),
    period: PeriodSchema,
    period_kind: SaasPanelPeriodKindSchema.nullable().default(null),
    filing_type: SaasPanelFilingTypeSchema.nullable().default(null),
    period_end_date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .nullable()
      .default(null),
    era_class: SoftwareEraClassSchema,
    segment: SoftwareSegmentSchema,
    revenue_usd_m: z.number().finite().nonnegative().nullable().default(null),
    yoy_growth_pct: z.number().finite().nullable().default(null),
    gross_margin_pct: z.number().finite().min(-100).max(100).nullable().default(null),
    operating_margin_pct: z.number().finite().min(-500).max(100).nullable().default(null),
    fcf_margin_pct: z.number().finite().min(-500).max(300).nullable().default(null),
    rd_pct_revenue: z.number().finite().min(0).max(500).nullable().default(null),
    sbc_pct_revenue: z.number().finite().min(0).max(500).nullable().default(null),
    net_dollar_retention_pct: z.number().finite().min(0).max(300).nullable().default(null),
    ndr_disclosure_status: SaasNdrDisclosureStatusSchema.nullable().default(null),
    rule_of_40_pct: z.number().finite().nullable().default(null),
    sm_pct_revenue: z.number().finite().min(0).max(500).nullable().default(null),
    cac_payback_months: z.number().finite().nonnegative().nullable().default(null),
    cac_payback_method: SaasCacPaybackMethodSchema.nullable().default(null),
    ev_ntm_revenue_multiple: z.number().finite().nonnegative().nullable().default(null),
    ev_multiple_basis: SaasEvMultipleBasisSchema.nullable().default(null),
    pricing_model_type: SaasPricingModelTypeSchema,
    ai_pricing_shift_notes: z.string().min(10).nullable().default(null),
    evidence_tier: EvidenceTierSchema,
    source_id: SlugIdSchema
  })
  .strict()

export const PostAiArchetypeClassSchema = z.enum([
  'outcome_priced_vertical_agent',
  'local_first_sovereign_owned',
  'proprietary_data_system_of_record',
  'regulated_liability_verification',
  'physical_hardware_coupled',
  'open_core_protocol_runtime',
  'human_trust_curated_network',
  'embedded_transaction_rail',
  'thin_ai_wrapper_crud_control'
])

/**
 * Scored 2026-2031 post-AI digital product, distribution, and business-model archetype matrix
 * with bidirectional falsification triggers and mandatory steelmanned failure modes (Ring 2D — Paper XI).
 */
export const PostAiProductArchetypeSchema = z
  .object({
    id: SlugIdSchema,
    name: z.string().min(5),
    archetype_class: PostAiArchetypeClassSchema,
    is_negative_control: z.boolean().default(false),
    distribution_channel: z.string().min(10),
    monetization_and_ownership_model: z.string().min(10),
    code_commoditization_exposure_1_5: Score1To5Schema,
    non_code_moat_strength_1_5: Score1To5Schema,
    ownership_backlash_resilience_1_5: Score1To5Schema,
    distribution_cac_defensibility_1_5: Score1To5Schema,
    target_horizon_window: z.enum(['2026_2028', '2028_2031', '2030_2035']),
    linked_rings: z.array(RingCodeSchema).min(1),
    linked_blocker_ids: z.array(NamespacedIdSchema).default([]),
    empirical_analog_product_ids: z.array(SlugIdSchema).default([]),
    steelmanned_failure_mode: z.string().min(15),
    bull_confirmation_trigger: z.string().min(15),
    bear_falsification_trigger: z.string().min(15),
    evidence_tier: EvidenceTierSchema,
    source_ids: z.array(SlugIdSchema).min(1)
  })
  .strict()

export type SoftwareSegment = z.infer<typeof SoftwareSegmentSchema>
export type SoftwareEraClass = z.infer<typeof SoftwareEraClassSchema>
export type SoftwareDistributionModel = z.infer<typeof SoftwareDistributionModelSchema>
export type SoftwareMonetizationModel = z.infer<typeof SoftwareMonetizationModelSchema>
export type OwnershipRevocabilityTier = z.infer<typeof OwnershipRevocabilityTierSchema>
export type SoftwareLifecycleStatus = z.infer<typeof SoftwareLifecycleStatusSchema>
export type SoftwareRegistrySource = z.infer<typeof SoftwareRegistrySourceSchema>
export type SoftwareSupplySeries = z.infer<typeof SoftwareSupplySeriesSchema>
export type SoftwareProductCohort = z.infer<typeof SoftwareProductCohortSchema>
export type SaasPanelPeriodKind = z.infer<typeof SaasPanelPeriodKindSchema>
export type SaasPanelFilingType = z.infer<typeof SaasPanelFilingTypeSchema>
export type SaasPricingModelType = z.infer<typeof SaasPricingModelTypeSchema>
export type SaasNdrDisclosureStatus = z.infer<typeof SaasNdrDisclosureStatusSchema>
export type SaasCacPaybackMethod = z.infer<typeof SaasCacPaybackMethodSchema>
export type SaasEvMultipleBasis = z.infer<typeof SaasEvMultipleBasisSchema>
export type SaasMarketPanel = z.infer<typeof SaasMarketPanelSchema>
export type PostAiArchetypeClass = z.infer<typeof PostAiArchetypeClassSchema>
export type PostAiProductArchetype = z.infer<typeof PostAiProductArchetypeSchema>
