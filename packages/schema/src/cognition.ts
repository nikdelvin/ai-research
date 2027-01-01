import { z } from 'zod'
import { EvidenceTierSchema, NamespacedIdSchema, SlugIdSchema } from './common.ts'

export const BrainSubsystemModalitySchema = z.enum([
  'vision_object_face',
  'vision_intuitive_physics',
  'auditory_spatial_acoustic',
  'somatosensory_proprioception',
  'vestibular_balance',
  'chemosensory_taste_smell',
  'affective_threat_salience',
  'spoken_language_production_comprehension',
  'written_text_recycled_vwfa',
  'inner_speech_verbal_thought',
  'nonverbal_spatial_conceptual_thought'
])

export const EvolutionaryOriginBucketSchema = z.enum([
  'ancient_vertebrate_500myr',
  'mammalian_200myr',
  'primate_60myr',
  'hominid_2myr_300kyr',
  'cultural_self_evolution_lt10kyr'
])

export const GenomicPriorSplitSchema = z.enum([
  'predominantly_genomic_wiring',
  'genomic_scaffold_rapid_calibration',
  'gene_culture_coevolution',
  'cultural_neuronal_recycling'
])

export const MoravecAdvantagePolaritySchema = z.enum(['human_dominant', 'mixed_transitional', 'silicon_dominant'])

/**
 * Canonical specification of a modular biological neural subsystem (Ring 3C — Paper VIII).
 * Enforces explicit evolutionary onset uncertainty intervals, genomic-prior vs. lifetime-learning
 * decomposition, plasticity counter-evidence, and primary peer-reviewed citations.
 */
export const BrainSubsystemSpecSchema = z
  .object({
    id: SlugIdSchema,
    name: z.string().min(3),
    neuroanatomical_region: z.string().min(3),
    modality_domain: BrainSubsystemModalitySchema,
    evolutionary_origin_bucket: EvolutionaryOriginBucketSchema,
    evolutionary_onset_years_ago_low: z.number().positive(),
    evolutionary_onset_years_ago_mid: z.number().positive(),
    evolutionary_onset_years_ago_high: z.number().positive(),
    genomic_prior_vs_lifetime_learning: GenomicPriorSplitSchema,
    processing_latency_ms_low: z.number().positive().nullable().default(null),
    processing_latency_ms_high: z.number().positive().nullable().default(null),
    effective_bandwidth_bits_per_sec_est: z.number().positive().nullable().default(null),
    metabolic_power_share_pct_est: z.number().min(0).max(100).nullable().default(null),
    closest_ai_architectural_analog: z.string().min(3),
    moravec_advantage_polarity: MoravecAdvantagePolaritySchema,
    plasticity_and_counter_evidence_notes: z.string().min(15),
    source_ids: z.array(SlugIdSchema).min(1)
  })
  .strict()
  .superRefine((val, ctx) => {
    if (
      val.evolutionary_onset_years_ago_low > val.evolutionary_onset_years_ago_mid ||
      val.evolutionary_onset_years_ago_mid > val.evolutionary_onset_years_ago_high
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'evolutionary_onset_years_ago bounds must satisfy low <= mid <= high',
        path: ['evolutionary_onset_years_ago_mid']
      })
    }
    if (
      val.processing_latency_ms_low !== null &&
      val.processing_latency_ms_high !== null &&
      val.processing_latency_ms_low > val.processing_latency_ms_high
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'processing_latency_ms_low must be <= processing_latency_ms_high',
        path: ['processing_latency_ms_high']
      })
    }
  })

export const BandwidthChannelCategorySchema = z.enum([
  'visual_classification',
  'auditory_comprehension',
  'speech_production',
  'silent_reading',
  'inner_speech',
  'conscious_throughput',
  'raw_sensory_input',
  'proprioceptive_motor_control',
  'llm_text_generation',
  'llm_context_ingestion',
  'cognitive_prosthetic_rct'
])

export const BandwidthMetricUnitSchema = z.enum(['wpm', 'bits_per_sec', 'ms', 'watts', 'pct_accuracy', 'effect_pct'])

/**
 * Append-only empirical benchmark comparing human biological I/O & cognitive channel throughput
 * against frontier silicon systems and human-AI cognitive prosthetic RCTs (Ring 3C — Paper VIII).
 */
export const HumanAiBandwidthBenchmarkSchema = z
  .object({
    obs_id: SlugIdSchema,
    subsystem_id: SlugIdSchema.nullable().default(null),
    task_or_channel_name: z.string().min(5),
    channel_category: BandwidthChannelCategorySchema,
    human_metric_value: z.number(),
    human_metric_unit: BandwidthMetricUnitSchema,
    human_ci_or_range_low: z.number().nullable().default(null),
    human_ci_or_range_high: z.number().nullable().default(null),
    ai_comparator_model_id: NamespacedIdSchema.nullable().default(null),
    ai_metric_value: z.number().nullable().default(null),
    ai_metric_unit: BandwidthMetricUnitSchema.nullable().default(null),
    silicon_to_human_ratio: z.number().positive().nullable().default(null),
    evidence_tier: EvidenceTierSchema,
    population_or_phenomenon_notes: z.string().min(10),
    counter_evidence_and_limits: z.string().min(15),
    source_id: SlugIdSchema,
    independent_source_id: SlugIdSchema.nullable().default(null)
  })
  .strict()
  .superRefine((val, ctx) => {
    if (
      val.human_ci_or_range_low !== null &&
      val.human_ci_or_range_high !== null &&
      val.human_ci_or_range_low > val.human_ci_or_range_high
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'human_ci_or_range_low must be <= human_ci_or_range_high',
        path: ['human_ci_or_range_high']
      })
    }
  })

export type BrainSubsystemModality = z.infer<typeof BrainSubsystemModalitySchema>
export type EvolutionaryOriginBucket = z.infer<typeof EvolutionaryOriginBucketSchema>
export type GenomicPriorSplit = z.infer<typeof GenomicPriorSplitSchema>
export type MoravecAdvantagePolarity = z.infer<typeof MoravecAdvantagePolaritySchema>
export type BrainSubsystemSpec = z.infer<typeof BrainSubsystemSpecSchema>
export type BandwidthChannelCategory = z.infer<typeof BandwidthChannelCategorySchema>
export type BandwidthMetricUnit = z.infer<typeof BandwidthMetricUnitSchema>
export type HumanAiBandwidthBenchmark = z.infer<typeof HumanAiBandwidthBenchmarkSchema>
