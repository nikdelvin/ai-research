import { z } from 'zod'
import {
  ConfidenceSchema,
  CountryIso2Schema,
  DataWaveSchema,
  EvidenceTierSchema,
  IsoDateSchema,
  IsoTimestampSchema,
  LegalAccessTierSchema,
  NamespacedIdSchema,
  Score1To5Schema,
  SlugIdSchema,
  UrlSchema
} from './common.ts'

export const ScientificFieldSchema = z.object({
  id: NamespacedIdSchema,
  name: z.string().min(1),
  openalex_field_id: z.string().nullable().default(null),
  oecd_fos_code: z.string().nullable().default(null),
  parent_group: z.enum([
    'stem_formal',
    'stem_physical_bio',
    'engineering_applied',
    'medicine_health',
    'social_econ_law',
    'humanities'
  ]),
  formalization_score_1_5: Score1To5Schema,
  rlvr_verifiability_score_1_5: Score1To5Schema,
  wet_lab_physical_dependency_1_5: Score1To5Schema,
  notes: z.string().min(1)
})

const FORBIDDEN_SHADOW_PAYLOAD_PATTERN = /(magnet:\?|\.torrent($|\?)|\/md5\/|\/download\/|\/book\/)/i

export const TrainingDataSourceSchema = z
  .object({
    id: NamespacedIdSchema,
    name: z.string().min(1),
    data_wave: DataWaveSchema,
    source_class: z.enum([
      'open_scholarly',
      'code_security',
      'web_crawl_forums',
      'books_catalogs_shadow',
      'patents_legal_finance',
      'first_party_platform_silo',
      'commercial_licensed_human',
      'synthetic_rlvr',
      'wave3_behavioral_telemetry'
    ]),
    legal_access_tier: LegalAccessTierSchema,
    doc_count_est: z.number().nonnegative().nullable().default(null),
    raw_bytes_est: z.number().nonnegative().nullable().default(null),
    tokens_low: z.number().nonnegative().nullable().default(null),
    tokens_mid: z.number().nonnegative().nullable().default(null),
    tokens_high: z.number().nonnegative().nullable().default(null),
    pre_2022_cleanroom_available: z.boolean().default(false),
    synthetic_contamination_pct_est: z.number().min(0).max(100).nullable().default(null),
    primary_field_ids: z.array(NamespacedIdSchema).min(1),
    metadata_stats_url: UrlSchema.nullable().default(null),
    update_cadence: z.enum(['continuous', 'monthly', 'quarterly', 'annual', 'static_snapshot']),
    notes: z.string().min(1)
  })
  .superRefine((val, ctx) => {
    if (val.tokens_low !== null && val.tokens_mid !== null && val.tokens_low > val.tokens_mid) {
      ctx.addIssue({ code: 'custom', message: 'tokens_low must be <= tokens_mid' })
    }
    if (val.tokens_mid !== null && val.tokens_high !== null && val.tokens_mid > val.tokens_high) {
      ctx.addIssue({ code: 'custom', message: 'tokens_mid must be <= tokens_high' })
    }
    if (
      val.legal_access_tier === 'shadow_gray_market' &&
      val.metadata_stats_url !== null &&
      FORBIDDEN_SHADOW_PAYLOAD_PATTERN.test(val.metadata_stats_url)
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['metadata_stats_url'],
        message:
          'shadow_gray_market entries may only link to aggregate metadata/stats pages, never payloads or torrents'
      })
    }
  })

/**
 * Verified Tier-2 sub-provider directory schema supporting:
 * - CORE (16,260 records from __NEXT_DATA__ + API v3 /stats enrichment: ror_id, opendoar_id, geo)
 * - Scolary (decoded from Astro <astro-island props> tuple JSON: category, is_free)
 * - OpenAlex sources/fields
 */
export const SubProviderRecordSchema = z.object({
  record_id: SlugIdSchema,
  directory_source: z.enum(['core_ac_uk', 'scolary', 'openalex']),
  external_id: z.string().min(1),
  name: z.string().min(1),
  normalized_name: z.string().min(1),
  homepage_url: z.string().nullable().default(null),
  institution_name: z.string().nullable().default(null),
  country_iso2: CountryIso2Schema.nullable().default(null),
  ror_id: z.string().nullable().default(null),
  opendoar_id: z.union([z.number().int(), z.string()]).nullable().default(null),
  category: z.string().nullable().default(null),
  is_free: z.boolean().nullable().default(null),
  metadata_count: z.number().int().nonnegative().nullable().default(null),
  fulltext_count: z.number().int().nonnegative().nullable().default(null),
  captured_at: IsoTimestampSchema
})

export const OpenCorpusSchema = z.object({
  id: SlugIdSchema,
  name: z.string().min(1),
  org_id: SlugIdSchema,
  release_date: IsoDateSchema,
  total_tokens_billions: z.number().positive(),
  raw_size_tb: z.number().positive().nullable().default(null),
  license_spdx: z.string().min(1),
  primary_domains: z.array(z.string().min(1)).min(1),
  upstream_url: UrlSchema,
  notes: z.string().min(1)
})

export const OpenCorpusMixSchema = z.object({
  mix_id: SlugIdSchema,
  corpus_id: SlugIdSchema,
  version: z.string().min(1),
  release_date: IsoDateSchema,
  component_source_id: NamespacedIdSchema,
  field_id: NamespacedIdSchema.nullable().default(null),
  tokens_billions: z.number().nonnegative(),
  share_pct: z.number().min(0).max(100),
  dedup_state: z.enum(['raw', 'exact_dedup', 'fuzzy_dedup', 'quality_filtered', 'effective_upsampled']),
  license_spdx: z.string().min(1),
  source_id: SlugIdSchema
})

export const TrainingUsageEvidenceSchema = z.object({
  evidence_id: SlugIdSchema,
  org_id: SlugIdSchema,
  model_id: NamespacedIdSchema.nullable().default(null),
  source_id: NamespacedIdSchema,
  corpus_id: SlugIdSchema.nullable().default(null),
  evidence_tier: EvidenceTierSchema,
  training_stage: z.enum(['pretrain', 'midtrain', 'sft', 'rlvr', 'synthetic_seed']),
  token_share_low_pct: z.number().min(0).max(100).nullable().default(null),
  token_share_high_pct: z.number().min(0).max(100).nullable().default(null),
  claim_date: IsoDateSchema,
  source_id_citation: SlugIdSchema,
  verification_notes: z.string().min(1)
})

export const FieldTokenStockObservationSchema = z
  .object({
    obs_id: SlugIdSchema,
    field_id: NamespacedIdSchema,
    source_id: NamespacedIdSchema,
    observed_at: IsoDateSchema,
    access_bucket: LegalAccessTierSchema,
    dedup_state: z.enum(['raw', 'exact_dedup', 'fuzzy_dedup', 'quality_filtered', 'effective_upsampled']),
    doc_count: z.number().int().nonnegative().nullable().default(null),
    avg_tokens_per_doc_prior: z.number().positive().nullable().default(null),
    tokens_low: z.number().nonnegative(),
    tokens_mid: z.number().nonnegative(),
    tokens_high: z.number().nonnegative(),
    effective_epoch_multiplier: z.number().positive().default(1),
    estimation_method: z.enum([
      'measured_exact',
      'doc_count_x_avg_tokens',
      'byte_size_conversion',
      'reported_disclosed',
      'extrapolated'
    ]),
    confidence: ConfidenceSchema,
    source_id_citation: SlugIdSchema
  })
  .superRefine((val, ctx) => {
    if (val.tokens_low > val.tokens_mid) {
      ctx.addIssue({ code: 'custom', path: ['tokens_low'], message: 'tokens_low must be <= tokens_mid' })
    }
    if (val.tokens_mid > val.tokens_high) {
      ctx.addIssue({ code: 'custom', path: ['tokens_mid'], message: 'tokens_mid must be <= tokens_high' })
    }
  })

export type ScientificField = z.infer<typeof ScientificFieldSchema>
export type TrainingDataSource = z.infer<typeof TrainingDataSourceSchema>
export type SubProviderRecord = z.infer<typeof SubProviderRecordSchema>
export type OpenCorpus = z.infer<typeof OpenCorpusSchema>
export type OpenCorpusMix = z.infer<typeof OpenCorpusMixSchema>
export type TrainingUsageEvidence = z.infer<typeof TrainingUsageEvidenceSchema>
export type FieldTokenStockObservation = z.infer<typeof FieldTokenStockObservationSchema>
