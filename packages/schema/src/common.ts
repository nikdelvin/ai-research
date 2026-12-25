import { z } from 'zod'

export const SlugIdSchema = z
  .string()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9][a-z0-9._-]*$/, 'Must be lowercase kebab/dot/underscore slug')

export const NamespacedIdSchema = z
  .string()
  .min(3)
  .max(160)
  .regex(/^[a-z0-9][a-z0-9._-]*\/[a-z0-9][a-z0-9._-]*$/, 'Must be namespaced slug like org/model-slug')

export const IsoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be ISO 8601 date YYYY-MM-DD')

export const IsoTimestampSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2}))?$/, 'Must be ISO 8601 date or timestamp')

export const CountryIso2Schema = z.string().regex(/^[A-Z]{2}$/, 'Must be uppercase ISO 3166-1 alpha-2 country code')

export const CountryOrGlobalSchema = z.union([CountryIso2Schema, z.literal('GLOBAL')])

export const Sha256Schema = z.string().regex(/^[a-f0-9]{64}$/, 'Must be lowercase 64-char SHA-256 hex digest')

export const UrlSchema = z.string().url()

export const Score1To5Schema = z.number().int().min(1).max(5)

export const ConfidenceSchema = z.enum(['high', 'medium', 'low'])

export const OpennessLevelSchema = z.enum([
  'L0_closed_api',
  'L1_open_weights_restricted',
  'L2_open_weights_permissive',
  'L3_open_weights_and_recipe',
  'L4_fully_open_science'
])

export const ModalitySchema = z.enum([
  'text',
  'code',
  'image',
  'audio',
  'video',
  'gui_screen',
  'robotics_action',
  'bio_sequence',
  'embeddings'
])

export const ModalityClassSchema = z.enum([
  'llm_text',
  'llm_reasoning',
  'llm_code',
  'omni_multimodal',
  'computer_use_agent',
  'diffusion_media',
  'scientific_domain',
  'robotics_vla'
])

export const EvidenceTierSchema = z.enum([
  'E1_DISCLOSED_EXACT',
  'E2_DISCLOSED_QUALITATIVE',
  'E3_LEGAL_REGULATORY_RECORD',
  'E4_EMPIRICAL_FORENSIC',
  'E5_STRUCTURAL_ESTIMATE'
])

export const SourceStorageModeSchema = z.enum(['full_markdown_snapshot', 'structured_digest_only', 'metadata_only'])

export const LegalAccessTierSchema = z.enum([
  'open_permissive',
  'open_access_restricted',
  'public_web_scraped',
  'commercial_licensed',
  'proprietary_first_party',
  'shadow_gray_market'
])

export const DataWaveSchema = z.enum(['wave_1_static', 'wave_2_curated_rlvr', 'wave_3_behavioral_telemetry'])

export const EvalSourceTypeSchema = z.enum(['self_reported', 'independent', 'reproduced'])

/**
 * Explicit allowlist of permissive open licenses permitted for `full_markdown_snapshot` storage in Git.
 * Proprietary or all-rights-reserved lab blogs MUST use `structured_digest_only` or `metadata_only`.
 */
export const PERMISSIVE_SNAPSHOT_LICENSES = [
  'CC-BY-4.0',
  'CC-BY-3.0',
  'CC-BY-3.0-IGO',
  'CC-BY-SA-4.0',
  'CC0-1.0',
  'MIT',
  'Apache-2.0',
  'BSD-2-Clause',
  'BSD-3-Clause',
  'ODC-BY-1.0',
  'Public-Domain'
] as const

export const PERMISSIVE_LICENSE_SET: ReadonlySet<string> = new Set(PERMISSIVE_SNAPSHOT_LICENSES)

export const isPermissiveSnapshotLicense = (license: string | null | undefined): boolean =>
  typeof license === 'string' && PERMISSIVE_LICENSE_SET.has(license)

export const FORBIDDEN_CONTAMINATION_KEYS = [
  'raw_prompt',
  'raw_prompts',
  'test_input',
  'test_inputs',
  'ground_truth',
  'ground_truth_answer',
  'gold_answer',
  'gold_solution',
  'reference_solution',
  'question_text_raw'
] as const
