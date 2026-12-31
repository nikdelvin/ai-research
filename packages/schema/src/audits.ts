import { z } from 'zod'
import {
  EvidenceTierSchema,
  IsoDateSchema,
  IsoTimestampSchema,
  NamespacedIdSchema,
  Score1To5Schema,
  SlugIdSchema
} from './common.ts'

/**
 * Every tracked ProgressBlocker MUST define bidirectional falsification criteria:
 * both what empirical threshold proves the blocker solved (bull) and what confirms persistence (bear).
 */
export const ProgressBlockerSchema = z.object({
  id: NamespacedIdSchema,
  order: z.number().int().min(1),
  name: z.string().min(1),
  ring: z.enum(['1', '1-2', '2', '2B', '2C', '2D', '2C-2D', '2-3', '3', '3B', '3C', '3D', '3C-3D']),
  mechanism: z.string().min(10),
  affected_field_ids: z.array(NamespacedIdSchema).default([]),
  linked_chokepoint_ids: z.array(SlugIdSchema).default([]),
  source_ids: z.array(SlugIdSchema).default([]),
  tracking_indicators: z.array(z.string().min(1)).min(1),
  current_severity_1_5: Score1To5Schema,
  bull_falsification_trigger: z.string().min(10),
  bear_confirmation_trigger: z.string().min(10)
})

export const RegimeHorizonSignalsSchema = z.object({
  '2027': z.string().min(5),
  '2030': z.string().min(5),
  '2035': z.string().min(5),
  '2040': z.string().min(5)
})

export const RegimeHypothesisSchema = z.object({
  id: SlugIdSchema,
  code: z.enum(['A', 'B', 'C', 'D', 'E']),
  name: z.string().min(1),
  horizon_window: z.string().min(1),
  core_thesis: z.string().min(15),
  sovereign_floor_interaction: z.string().min(10),
  confirming_signals_by_year: RegimeHorizonSignalsSchema,
  falsifying_signals_by_year: RegimeHorizonSignalsSchema
})

export const ClaimAuditDimensionSchema = z.enum([
  'delta_hype_benchmark',
  'selective_reporting_file_drawer',
  'scaffold_or_ttc_inflation',
  'contamination_or_holdout_drop',
  'timeline_forecast_accuracy',
  'economic_or_deployment_claim',
  'safety_rsp_commitment',
  'training_data_disclosure'
])

export const ClaimAuditRecordSchema = z.object({
  claim_id: SlugIdSchema,
  issuer_org_id: SlugIdSchema,
  issuer_role: z.string().min(1),
  published_at: IsoDateSchema,
  claim_type: z.enum(['benchmark', 'timeline_forecast', 'economic_impact', 'safety_rsp', 'data_disclosure']),
  claim_summary: z.string().min(10),
  target_date: IsoDateSchema.nullable().default(null),
  self_reported_value: z.number().nullable().default(null),
  independent_value: z.number().nullable().default(null),
  hype_delta: z.number().nullable().default(null),
  verification_status: z.enum([
    'verified',
    'partially_verified',
    'inflated_or_cherrypicked',
    'unverifiable',
    'falsified',
    'pending'
  ]),
  methodology_caveats: z.array(z.string().min(1)).default([]),
  source_id: SlugIdSchema,
  audit_dimension: ClaimAuditDimensionSchema.nullable().default(null),
  metric_unit: z.string().min(1).nullable().default(null),
  linked_model_id: NamespacedIdSchema.nullable().default(null),
  linked_benchmark_id: NamespacedIdSchema.nullable().default(null),
  independent_source_id: SlugIdSchema.nullable().default(null),
  evidence_tier: EvidenceTierSchema.nullable().default(null),
  resolution_evaluated_at: IsoDateSchema.nullable().default(null),
  counter_evidence_summary: z.string().min(10).nullable().default(null)
})

export const ForecastDomainSchema = z.enum([
  'macro_regime',
  'computer_use_agentic_security',
  'ai_rd_rsi_proxies',
  'spof_supply_and_insurability',
  'capex_credit_equity_gpu_cycle',
  'macro_tfp_and_labor',
  'robotics_scaling_and_spof',
  'embodied_autonomy_and_workspace',
  'regional_unemployment_and_fiscal',
  'cognitive_bandwidth_and_bci',
  'power_equilibria_and_coordination',
  'software_and_saas_evolution'
])

export const ForecastHorizonBucketSchema = z.enum([
  'retrospective_scored',
  '2027_2028',
  '2029_2030',
  '2031_2035',
  '2036_2040_plus'
])

export const ForecastEntrySchema = z.object({
  forecast_id: SlugIdSchema,
  forecaster_type: z.enum(['ai_research_preregistered', 'frontier_lab', 'metaculus_community', 'economist_consensus']),
  question_text: z.string().min(10),
  resolution_metric_id: z.string().min(1),
  resolution_threshold: z.string().min(1),
  resolution_date: IsoDateSchema,
  registered_at: IsoTimestampSchema,
  git_commit_or_doi_anchor: z.string().min(7),
  probability_0_to_1: z.number().min(0).max(1),
  outcome_resolved: z
    .union([z.literal(0), z.literal(1)])
    .nullable()
    .default(null),
  brier_score: z.number().min(0).max(1).nullable().default(null),
  log_loss: z.number().nonnegative().nullable().default(null),
  question_cluster_id: SlugIdSchema.nullable().default(null),
  forecast_domain: ForecastDomainSchema.nullable().default(null),
  horizon_bucket: ForecastHorizonBucketSchema.nullable().default(null),
  linked_regime_ids: z.array(SlugIdSchema).default([]),
  linked_blocker_ids: z.array(NamespacedIdSchema).default([]),
  source_id: SlugIdSchema.nullable().default(null),
  issuer_org_id: SlugIdSchema.nullable().default(null),
  evidence_tier: EvidenceTierSchema.nullable().default(null),
  probability_low_0_to_1: z.number().min(0).max(1).nullable().default(null),
  probability_high_0_to_1: z.number().min(0).max(1).nullable().default(null),
  resolution_criteria_summary: z.string().min(15).nullable().default(null),
  rationale_and_anchor_summary: z.string().min(15).nullable().default(null),
  counter_evidence_summary: z.string().min(10).nullable().default(null)
})

export const PrismaScreeningLogSchema = z.object({
  sweep_id: SlugIdSchema,
  paper_id: z.enum([
    'paper_1',
    'paper_2',
    'paper_3',
    'paper_4',
    'paper_5',
    'paper_6',
    'paper_7',
    'paper_8',
    'paper_9',
    'paper_10',
    'paper_11',
    'paper_12',
    'paper_13',
    'all'
  ]),
  executed_at: IsoTimestampSchema,
  databases_queried: z.array(z.string().min(1)).min(1),
  search_query_exact: z.string().min(1),
  n_identified: z.number().int().nonnegative(),
  n_deduplicated: z.number().int().nonnegative(),
  n_screened: z.number().int().nonnegative(),
  n_excluded_by_reason: z.record(z.string(), z.number().int().nonnegative()),
  n_included: z.number().int().nonnegative(),
  git_sha: z.string().min(7)
})

export const SecurityDomainSchema = z.enum([
  'cyber_offense_defense',
  'agentic_prompt_injection',
  'data_poisoning_supply_chain',
  'weight_security_proliferation',
  'cbrn_dual_use_uplift',
  'identity_fraud_cognitive_warfare',
  'autonomous_military_escalation',
  'alignment_control_integrity'
])

export const CountermeasureMaturitySchema = z.enum([
  'unsolved_architectural',
  'partial_mitigation',
  'effective_in_sandbox',
  'production_hardened'
])

export const SecurityAsymmetryRoleSchema = z.enum([
  'offense_capability',
  'defense_capability',
  'enterprise_baseline_latency',
  'dual_use_asymmetry',
  'insurability_and_governance',
  'not_applicable'
])

/**
 * Defensive AI security, red-team evaluation, and threat-vector audit ledger.
 * Uses `.strict()` to mechanically forbid raw exploit payloads, jailbreak strings,
 * malware artifacts, or actionable CBRN protocols.
 */
export const SecurityThreatAuditSchema = z
  .object({
    audit_id: SlugIdSchema,
    security_domain: SecurityDomainSchema,
    evaluator_name: z.string().min(1),
    evaluator_org_id: SlugIdSchema.nullable().default(null),
    target_system: z.string().min(1),
    target_model_id: NamespacedIdSchema.nullable().default(null),
    evaluated_at: IsoDateSchema,
    eval_framework: z.string().min(1),
    threat_vector_summary: z.string().min(15),
    empirical_metric_name: z.string().min(1),
    empirical_metric_value: z.number().nullable().default(null),
    empirical_metric_unit: z.string().nullable().default(null),
    baseline_comparison_notes: z.string().min(10),
    defensive_countermeasure_maturity: CountermeasureMaturitySchema,
    real_world_incident_confirmed: z.boolean(),
    evidence_tier: EvidenceTierSchema,
    regulatory_capture_or_hype_notes: z.string().nullable().default(null),
    source_id: SlugIdSchema,
    asymmetry_role: SecurityAsymmetryRoleSchema.nullable().default(null),
    baseline_metric_value: z.number().nullable().default(null),
    baseline_metric_unit: z.string().min(1).nullable().default(null),
    counter_evidence_summary: z.string().min(10).nullable().default(null),
    linked_blocker_ids: z.array(NamespacedIdSchema).default([]),
    independent_source_id: SlugIdSchema.nullable().default(null)
  })
  .strict()

export type ProgressBlocker = z.infer<typeof ProgressBlockerSchema>
export type RegimeHypothesis = z.infer<typeof RegimeHypothesisSchema>
export type ClaimAuditDimension = z.infer<typeof ClaimAuditDimensionSchema>
export type ClaimAuditRecord = z.infer<typeof ClaimAuditRecordSchema>
export type ClaimAuditRecordInput = z.input<typeof ClaimAuditRecordSchema>
export type ForecastDomain = z.infer<typeof ForecastDomainSchema>
export type ForecastHorizonBucket = z.infer<typeof ForecastHorizonBucketSchema>
export type ForecastEntry = z.infer<typeof ForecastEntrySchema>
export type ForecastEntryInput = z.input<typeof ForecastEntrySchema>
export type PrismaScreeningLog = z.infer<typeof PrismaScreeningLogSchema>
export type SecurityAsymmetryRole = z.infer<typeof SecurityAsymmetryRoleSchema>
export type SecurityThreatAudit = z.infer<typeof SecurityThreatAuditSchema>
export type SecurityThreatAuditInput = z.input<typeof SecurityThreatAuditSchema>
