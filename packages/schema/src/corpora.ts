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
export const SubProviderRecordSchema = z
  .object({
    record_id: SlugIdSchema,
    directory_source: z.enum(['core_ac_uk', 'scolary', 'openalex']),
    external_id: z.string().min(1),
    name: z.string().min(1),
    normalized_name: z.string().min(1),
    homepage_url: z.string().nullable().default(null),
    institution_name: z.string().nullable().default(null),
    country_iso2: CountryIso2Schema.nullable().default(null),
    latitude: z.number().min(-90).max(90).nullable().default(null),
    longitude: z.number().min(-180).max(180).nullable().default(null),
    ror_id: z.string().nullable().default(null),
    opendoar_id: z.union([z.number().int(), z.string()]).nullable().default(null),
    category: z.string().nullable().default(null),
    is_free: z.boolean().nullable().default(null),
    is_open_source: z.boolean().nullable().default(null),
    description: z.string().nullable().default(null),
    metadata_count: z.number().int().nonnegative().nullable().default(null),
    fulltext_count: z.number().int().nonnegative().nullable().default(null),
    doi_count: z.number().int().nonnegative().nullable().default(null),
    captured_at: IsoTimestampSchema
  })
  .superRefine((val, ctx) => {
    const hasLat = val.latitude !== null
    const hasLon = val.longitude !== null
    if (hasLat !== hasLon) {
      ctx.addIssue({
        code: 'custom',
        path: ['latitude'],
        message: 'latitude and longitude must either both be non-null or both be null'
      })
    }
    if (val.latitude === 0 && val.longitude === 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['latitude'],
        message: 'Null-Island (0, 0) coordinate sentinel must be normalized to null'
      })
    }
  })

/**
 * Dedicated typed schema for OpenAlex 26-field (plus unclassified) scholarly supply snapshots
 * across `all_time`, `pre_2022_cleanroom` (<2023 Low-Background baseline), and `annual` (2010–2026) curves.
 * Flat numeric columns keep every breakdown natively queryable in SQLite and Parquet without JSON extraction.
 */
export const OpenAlexFieldStatSchema = z
  .object({
    record_id: SlugIdSchema,
    openalex_field_id: z.union([z.string().regex(/^\d{2}$/), z.literal('unclassified')]),
    openalex_field_uri: UrlSchema.nullable().default(null),
    field_name: z.string().min(1),
    domain_name: z.string().min(1),
    canonical_field_ids: z.array(NamespacedIdSchema).min(1),
    period_kind: z.enum(['all_time', 'pre_2022_cleanroom', 'annual']),
    publication_year: z.number().int().min(1900).max(2100).nullable().default(null),
    works_total: z.number().int().nonnegative(),
    works_oa: z.number().int().nonnegative(),
    works_closed: z.number().int().nonnegative(),
    oa_share_pct: z.number().min(0).max(100),
    works_has_fulltext: z.number().int().nonnegative().nullable().default(null),
    works_prose_total: z.number().int().nonnegative(),
    works_prose_oa: z.number().int().nonnegative(),
    works_prose_closed: z.number().int().nonnegative(),
    works_prose_permissive: z.number().int().nonnegative(),
    works_prose_restricted_oa: z.number().int().nonnegative(),
    works_prose_restricted_license: z.number().int().nonnegative().nullable().default(null),
    works_prose_oa_unspecified: z.number().int().nonnegative().nullable().default(null),
    works_license_cc_by: z.number().int().nonnegative().nullable().default(null),
    works_license_public_domain: z.number().int().nonnegative().nullable().default(null),
    works_license_cc_by_sa: z.number().int().nonnegative().nullable().default(null),
    works_license_cc_by_nc: z.number().int().nonnegative().nullable().default(null),
    works_license_cc_by_nc_sa: z.number().int().nonnegative().nullable().default(null),
    works_license_cc_by_nc_nd: z.number().int().nonnegative().nullable().default(null),
    works_license_cc_by_nd: z.number().int().nonnegative().nullable().default(null),
    works_license_other_oa: z.number().int().nonnegative().nullable().default(null),
    works_license_oa_unspecified: z.number().int().nonnegative().nullable().default(null),
    works_oa_gold: z.number().int().nonnegative().nullable().default(null),
    works_oa_diamond: z.number().int().nonnegative().nullable().default(null),
    works_oa_green: z.number().int().nonnegative().nullable().default(null),
    works_oa_hybrid: z.number().int().nonnegative().nullable().default(null),
    works_oa_bronze: z.number().int().nonnegative().nullable().default(null),
    source_id: SlugIdSchema,
    captured_at: IsoTimestampSchema
  })
  .superRefine((val, ctx) => {
    if (val.period_kind === 'annual' && val.publication_year === null) {
      ctx.addIssue({
        code: 'custom',
        path: ['publication_year'],
        message: 'annual OpenAlex rows require a non-null publication_year'
      })
    }
    if (val.period_kind !== 'annual' && val.publication_year !== null) {
      ctx.addIssue({
        code: 'custom',
        path: ['publication_year'],
        message: 'non-annual OpenAlex rows must have publication_year: null'
      })
    }
    if (val.works_oa + val.works_closed !== val.works_total) {
      ctx.addIssue({
        code: 'custom',
        path: ['works_total'],
        message: `works_oa (${val.works_oa}) + works_closed (${val.works_closed}) must equal works_total (${val.works_total})`
      })
    }
    if (val.works_prose_total > val.works_total) {
      ctx.addIssue({
        code: 'custom',
        path: ['works_prose_total'],
        message: `works_prose_total (${val.works_prose_total}) cannot exceed works_total (${val.works_total})`
      })
    }
    if (val.works_prose_oa + val.works_prose_closed !== val.works_prose_total) {
      ctx.addIssue({
        code: 'custom',
        path: ['works_prose_total'],
        message: `works_prose_oa (${val.works_prose_oa}) + works_prose_closed (${val.works_prose_closed}) must equal works_prose_total (${val.works_prose_total})`
      })
    }
    if (val.works_prose_permissive + val.works_prose_restricted_oa !== val.works_prose_oa) {
      ctx.addIssue({
        code: 'custom',
        path: ['works_prose_oa'],
        message: `works_prose_permissive (${val.works_prose_permissive}) + works_prose_restricted_oa (${val.works_prose_restricted_oa}) must equal works_prose_oa (${val.works_prose_oa})`
      })
    }
    if (
      val.works_prose_restricted_license !== null &&
      val.works_prose_oa_unspecified !== null &&
      val.works_prose_restricted_license + val.works_prose_oa_unspecified !== val.works_prose_restricted_oa
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['works_prose_restricted_oa'],
        message: `works_prose_restricted_license (${val.works_prose_restricted_license}) + works_prose_oa_unspecified (${val.works_prose_oa_unspecified}) must equal works_prose_restricted_oa (${val.works_prose_restricted_oa})`
      })
    }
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
  component_label: z.string().min(1),
  component_source_id: NamespacedIdSchema,
  field_id: NamespacedIdSchema.nullable().default(null),
  tokens_billions: z.number().nonnegative(),
  share_pct: z.number().min(0).max(100),
  dedup_state: z.enum(['raw', 'exact_dedup', 'fuzzy_dedup', 'quality_filtered', 'effective_upsampled']),
  epoch_multiplier: z.number().positive().default(1),
  doc_count_millions: z.number().nonnegative().nullable().default(null),
  raw_size_gb: z.number().nonnegative().nullable().default(null),
  retention_pct: z.number().min(0).max(100).nullable().default(null),
  tokenizer_basis: z.string().min(1).nullable().default(null),
  license_spdx: z.string().min(1),
  source_id: SlugIdSchema,
  notes: z.string().nullable().default(null)
})

export const TrainingUsageEvidenceSchema = z
  .object({
    evidence_id: SlugIdSchema,
    org_id: SlugIdSchema,
    model_id: NamespacedIdSchema.nullable().default(null),
    source_id: NamespacedIdSchema,
    corpus_id: SlugIdSchema.nullable().default(null),
    evidence_tier: EvidenceTierSchema,
    training_stage: z.enum(['pretrain', 'midtrain', 'sft', 'rlvr', 'synthetic_seed']),
    token_share_low_pct: z.number().min(0).max(100).nullable().default(null),
    token_share_high_pct: z.number().min(0).max(100).nullable().default(null),
    counterparty_or_docket: z.string().min(1).nullable().default(null),
    deal_or_settlement_usd_m: z.number().nonnegative().nullable().default(null),
    legal_or_epistemic_status: z
      .enum([
        'disclosed_open',
        'first_party_policy',
        'commercial_licensed',
        'regulatory_summary',
        'regulatory_code_refused',
        'active_litigation',
        'fair_use_training_upheld',
        'settled_paid',
        'forensic_contested'
      ])
      .nullable()
      .default(null),
    claim_date: IsoDateSchema,
    source_id_citation: SlugIdSchema,
    verification_notes: z.string().min(1)
  })
  .superRefine((val, ctx) => {
    if (
      val.token_share_low_pct !== null &&
      val.token_share_high_pct !== null &&
      val.token_share_low_pct > val.token_share_high_pct
    ) {
      ctx.addIssue({
        code: 'custom',
        path: ['token_share_low_pct'],
        message: `token_share_low_pct (${val.token_share_low_pct}) must be <= token_share_high_pct (${val.token_share_high_pct})`
      })
    }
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

/**
 * Dedicated typed schema for Common Crawl monthly archive statistics (CC-MAIN-2008-2009 through present)
 * joining collinfo.json dates, crawlsize/cumulative/domain CSVs, crawler fetch outcomes (`denied` = robots.txt/403,
 * `skipped` = host exception/throughput drops), and primary language share distributions.
 */
export const CommonCrawlCrawlStatSchema = z
  .object({
    record_id: SlugIdSchema,
    crawl_id: z
      .string()
      .regex(/^CC-MAIN-\d{4}(?:-(?:\d{2}|\d{4}))?$/, 'Expected CC-MAIN-YYYY, CC-MAIN-YYYY-WW, or CC-MAIN-YYYY-YYYY'),
    crawl_date: IsoDateSchema,
    crawl_end_date: IsoDateSchema.nullable().default(null),
    is_pre_2022_cleanroom: z.boolean(),
    pages: z.number().int().nonnegative(),
    unique_urls: z.number().int().nonnegative(),
    unique_digests: z.number().int().nonnegative(),
    new_urls: z.number().int().nonnegative().nullable().default(null),
    cumul_pages: z.number().int().nonnegative(),
    cumul_urls: z.number().int().nonnegative(),
    cumul_digests: z.number().int().nonnegative(),
    domains: z.number().int().nonnegative(),
    hosts: z.number().int().nonnegative(),
    tlds: z.number().int().nonnegative(),
    fetch_total: z.number().int().nonnegative().nullable().default(null),
    fetch_list: z.number().int().nonnegative().nullable().default(null),
    fetch_success: z.number().int().nonnegative().nullable().default(null),
    fetch_denied: z.number().int().nonnegative().nullable().default(null),
    fetch_failed: z.number().int().nonnegative().nullable().default(null),
    fetch_skipped: z.number().int().nonnegative().nullable().default(null),
    fetch_redirect: z.number().int().nonnegative().nullable().default(null),
    fetch_notmodified: z.number().int().nonnegative().nullable().default(null),
    fetch_success_pct: z.number().min(0).max(100).nullable().default(null),
    fetch_denied_pct: z.number().min(0).max(100).nullable().default(null),
    fetch_failed_pct: z.number().min(0).max(100).nullable().default(null),
    fetch_skipped_pct: z.number().min(0).max(100).nullable().default(null),
    bytes_downloaded: z.number().int().nonnegative().nullable().default(null),
    eng_share_pct: z.number().min(0).max(100).nullable().default(null),
    zho_share_pct: z.number().min(0).max(100).nullable().default(null),
    rus_share_pct: z.number().min(0).max(100).nullable().default(null),
    deu_share_pct: z.number().min(0).max(100).nullable().default(null),
    jpn_share_pct: z.number().min(0).max(100).nullable().default(null),
    spa_share_pct: z.number().min(0).max(100).nullable().default(null),
    fra_share_pct: z.number().min(0).max(100).nullable().default(null),
    languages_detected_count: z.number().int().nonnegative().nullable().default(null),
    source_id: SlugIdSchema,
    captured_at: IsoTimestampSchema
  })
  .superRefine((val, ctx) => {
    if (val.cumul_pages < val.pages) {
      ctx.addIssue({
        code: 'custom',
        path: ['cumul_pages'],
        message: `cumul_pages (${val.cumul_pages}) cannot be smaller than single-crawl pages (${val.pages})`
      })
    }
    if (
      val.fetch_success_pct !== null &&
      val.fetch_denied_pct !== null &&
      val.fetch_failed_pct !== null &&
      val.fetch_skipped_pct !== null
    ) {
      const partialSum = val.fetch_success_pct + val.fetch_denied_pct + val.fetch_failed_pct + val.fetch_skipped_pct
      if (partialSum > 100.5) {
        ctx.addIssue({
          code: 'custom',
          path: ['fetch_success_pct'],
          message: `fetch status percentages sum to ${partialSum.toFixed(2)}% (>100.5%)`
        })
      }
    }
  })

export type ScientificField = z.infer<typeof ScientificFieldSchema>
export type TrainingDataSource = z.infer<typeof TrainingDataSourceSchema>
export type SubProviderRecord = z.infer<typeof SubProviderRecordSchema>
export type OpenAlexFieldStat = z.infer<typeof OpenAlexFieldStatSchema>
export type CommonCrawlCrawlStat = z.infer<typeof CommonCrawlCrawlStatSchema>
export type OpenCorpus = z.infer<typeof OpenCorpusSchema>
export type OpenCorpusMix = z.infer<typeof OpenCorpusMixSchema>
export type TrainingUsageEvidence = z.infer<typeof TrainingUsageEvidenceSchema>
export type FieldTokenStockObservation = z.infer<typeof FieldTokenStockObservationSchema>
