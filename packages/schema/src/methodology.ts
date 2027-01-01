import { z } from 'zod'
import { IsoDateSchema, IsoTimestampSchema, SlugIdSchema } from './common.ts'
import { RingCodeSchema, SpecificPaperIdSchema } from './synthesis.ts'

const LOCAL_PATH_RE = /(?:\/Users\/|\/home\/|[A-Za-z]:\\Users\\|file:\/\/\/(?:Users|home)\/)/i
const EMAIL_RE = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i
const RAW_PROMPT_OR_SECRET_RE =
  /<USER_REQUEST>|USER_EXPLICIT|ANTIGRAVITY_CSRF_TOKEN|FIREBASE_TOKEN|(?:API_KEY|SECRET_KEY)\s*=/i

const assertZeroPii = (val: unknown, ctx: z.RefinementCtx, path: (string | number)[] = []): void => {
  if (typeof val === 'string') {
    if (LOCAL_PATH_RE.test(val)) {
      ctx.addIssue({
        code: 'custom',
        message: 'Zero-PII telemetry guard rejected local workstation path',
        path
      })
    }
    if (EMAIL_RE.test(val)) {
      ctx.addIssue({
        code: 'custom',
        message: 'Zero-PII telemetry guard rejected email address',
        path
      })
    }
    if (RAW_PROMPT_OR_SECRET_RE.test(val)) {
      ctx.addIssue({
        code: 'custom',
        message: 'Zero-PII telemetry guard rejected raw prompt or secret marker',
        path
      })
    }
    return
  }
  if (Array.isArray(val)) {
    for (let i = 0; i < val.length; i += 1) {
      assertZeroPii(val[i], ctx, [...path, i])
    }
    return
  }
  if (val !== null && typeof val === 'object') {
    for (const [k, v] of Object.entries(val)) {
      assertZeroPii(v, ctx, [...path, k])
    }
  }
}

export const MethodologyTrackTypeSchema = z.enum([
  'interactive_co_design',
  'autonomous_plan',
  'autonomous_implement',
  'plan_and_grill',
  'implement',
  'convergence_plan',
  'convergence_implement',
  'convergence_wave',
  'redteam_audit_plan',
  'redteam_fix',
  'checkpoint_report',
  'program_design_ops',
  'subagent_delegated',
  'maintenance_debug'
])

export const MethodologyTickRoleSchema = z.enum([
  'tick_a_plan',
  'tick_b_implement',
  'checkpoint',
  'overhead_or_ops',
  'subagent'
])

export const MethodologyOutcomeStatusSchema = z.enum([
  'completed',
  'paused_quota',
  'blocked_or_rolled_back',
  'superseded_duplicate'
])

export const MethodologyTelemetryOriginSchema = z.enum([
  'brain_transcript_plus_git',
  'brain_transcript_only',
  'state_json_plus_git',
  'git_log_only'
])

export const MethodologyQuotaBasisSchema = z.enum([
  'observed_gate_delta',
  'calibrated_2factor_estimate',
  'uncalibrated_missing'
])

export const MethodologyFreezeTagSchema = z.enum([
  'phase0_to_9_baseline',
  'phase12_initial',
  'phase13_pre_squash_final'
])

export const MethodologyDecisionCategorySchema = z.enum([
  'vision_expansion',
  'phase_decomposition',
  'source_policy',
  'research_loop',
  'quality_gate',
  'automation_engineering',
  'epistemic_guardrail'
])

export const MethodologyDecisionInitiatorSchema = z.enum([
  'human_steering',
  'empirical_anomaly',
  'redteam_audit',
  'operational_incident'
])

export const MethodologyAuditKindSchema = z.enum([
  'convergence_wave',
  'redteam_round',
  'prisma_sweep',
  'validator_milestone',
  'clean_room_reproducibility'
])

export const MethodologyRootCauseCategorySchema = z.enum([
  'data_completeness',
  'provenance_sha',
  'schema_or_fk',
  'statistical_or_math',
  'prose_or_citation_drift',
  'test_or_ci_guard',
  'automation_concurrency',
  'privacy_or_policy'
])

/**
 * Append-only sanitized session telemetry record for Paper XIII (Ring M).
 * Enforces hashed session IDs, strict turn-bounded active-time monotonicity,
 * monotonic API-cost proxy bands, and mechanical zero-PII hygiene.
 */
export const MethodologySessionSchema = z
  .object({
    session_id: z.string().regex(/^sess-[0-9a-f]{12,16}$/, 'Must match anonymized SHA-hashed ID sess-<12-16 hex>'),
    track_type: MethodologyTrackTypeSchema,
    tick_role: MethodologyTickRoleSchema.default('tick_b_implement'),
    phase_number: z.number().int().min(0).max(13).nullable().default(null),
    step_or_round_id: z.string().min(2).max(40).nullable().default(null),
    started_at: IsoTimestampSchema,
    ended_at: IsoTimestampSchema,
    wall_clock_seconds: z.number().finite().nonnegative(),
    active_agentic_seconds: z.number().finite().nonnegative(),
    active_sensitivity_60s_seconds: z.number().finite().nonnegative(),
    active_sensitivity_300s_seconds: z.number().finite().nonnegative(),
    llm_inference_seconds: z.number().finite().nonnegative(),
    tool_execution_seconds: z.number().finite().nonnegative(),
    idle_excluded_seconds: z.number().finite().nonnegative(),
    standardized_2min_idle_seconds: z.number().finite().nonnegative().default(60),
    standardized_2min_idle_min_seconds: z.number().finite().nonnegative().default(0),
    standardized_2min_idle_max_seconds: z.number().finite().nonnegative().default(120),
    standardized_2min_wall_seconds: z.number().finite().nonnegative().nullable().default(null),
    turn_count: z.number().int().nonnegative(),
    tool_call_count: z.number().int().nonnegative(),
    subagent_spawn_count: z.number().int().nonnegative().default(0),
    models_used: z.array(z.string().min(2)).min(1),
    input_tokens: z.number().int().nonnegative().nullable().default(null),
    cache_read_tokens: z.number().int().nonnegative().nullable().default(null),
    output_tokens: z.number().int().nonnegative().nullable().default(null),
    cache_hit_ratio_0_to_1: z.number().finite().min(0).max(1).nullable().default(null),
    api_cost_proxy_usd_low: z.number().finite().nonnegative().nullable().default(null),
    api_cost_proxy_usd_mid: z.number().finite().nonnegative().nullable().default(null),
    api_cost_proxy_usd_high: z.number().finite().nonnegative().nullable().default(null),
    weekly_quota_pct_used: z.number().finite().min(0).max(100).nullable().default(null),
    weekly_quota_pct_low: z.number().finite().min(0).max(100).nullable().default(null),
    weekly_quota_pct_high: z.number().finite().min(0).max(100).nullable().default(null),
    weekly_quota_measurement_basis: MethodologyQuotaBasisSchema.default('uncalibrated_missing'),
    quota_weekly_remaining_at_start: z.number().finite().min(0).max(1).nullable().default(null),
    quota_5h_remaining_at_start: z.number().finite().min(0).max(1).nullable().default(null),
    git_commits_produced: z.number().int().nonnegative().default(0),
    outcome_status: MethodologyOutcomeStatusSchema,
    telemetry_origin: MethodologyTelemetryOriginSchema,
    notes: z.string().min(3).max(400).nullable().default(null)
  })
  .strict()
  .superRefine((val, ctx) => {
    if (Date.parse(val.ended_at) < Date.parse(val.started_at)) {
      ctx.addIssue({
        code: 'custom',
        message: 'ended_at must be greater than or equal to started_at',
        path: ['ended_at']
      })
    }
    if (val.active_sensitivity_60s_seconds > val.active_agentic_seconds) {
      ctx.addIssue({
        code: 'custom',
        message: 'active_sensitivity_60s_seconds must be <= active_agentic_seconds',
        path: ['active_sensitivity_60s_seconds']
      })
    }
    if (val.active_agentic_seconds > val.active_sensitivity_300s_seconds) {
      ctx.addIssue({
        code: 'custom',
        message: 'active_agentic_seconds must be <= active_sensitivity_300s_seconds',
        path: ['active_agentic_seconds']
      })
    }
    if (val.active_sensitivity_300s_seconds > val.wall_clock_seconds) {
      ctx.addIssue({
        code: 'custom',
        message: 'active_sensitivity_300s_seconds must be <= wall_clock_seconds',
        path: ['active_sensitivity_300s_seconds']
      })
    }
    if (val.standardized_2min_idle_min_seconds > val.standardized_2min_idle_seconds) {
      ctx.addIssue({
        code: 'custom',
        message: 'standardized_2min_idle_min_seconds must be <= standardized_2min_idle_seconds',
        path: ['standardized_2min_idle_min_seconds']
      })
    }
    if (val.standardized_2min_idle_seconds > val.standardized_2min_idle_max_seconds) {
      ctx.addIssue({
        code: 'custom',
        message: 'standardized_2min_idle_seconds must be <= standardized_2min_idle_max_seconds',
        path: ['standardized_2min_idle_max_seconds']
      })
    }
    if (
      val.api_cost_proxy_usd_low !== null &&
      val.api_cost_proxy_usd_mid !== null &&
      val.api_cost_proxy_usd_low > val.api_cost_proxy_usd_mid
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'api_cost_proxy_usd_low must be <= api_cost_proxy_usd_mid',
        path: ['api_cost_proxy_usd_low']
      })
    }
    if (
      val.api_cost_proxy_usd_mid !== null &&
      val.api_cost_proxy_usd_high !== null &&
      val.api_cost_proxy_usd_mid > val.api_cost_proxy_usd_high
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'api_cost_proxy_usd_mid must be <= api_cost_proxy_usd_high',
        path: ['api_cost_proxy_usd_mid']
      })
    }
    if (
      val.api_cost_proxy_usd_low !== null &&
      val.api_cost_proxy_usd_high !== null &&
      val.api_cost_proxy_usd_low > val.api_cost_proxy_usd_high
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'api_cost_proxy_usd_low must be <= api_cost_proxy_usd_high',
        path: ['api_cost_proxy_usd_low']
      })
    }
    if (
      val.weekly_quota_pct_low !== null &&
      val.weekly_quota_pct_used !== null &&
      val.weekly_quota_pct_low > val.weekly_quota_pct_used
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'weekly_quota_pct_low must be <= weekly_quota_pct_used',
        path: ['weekly_quota_pct_low']
      })
    }
    if (
      val.weekly_quota_pct_used !== null &&
      val.weekly_quota_pct_high !== null &&
      val.weekly_quota_pct_used > val.weekly_quota_pct_high
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'weekly_quota_pct_used must be <= weekly_quota_pct_high',
        path: ['weekly_quota_pct_used']
      })
    }
    if (
      val.weekly_quota_pct_low !== null &&
      val.weekly_quota_pct_high !== null &&
      val.weekly_quota_pct_low > val.weekly_quota_pct_high
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'weekly_quota_pct_low must be <= weekly_quota_pct_high',
        path: ['weekly_quota_pct_low']
      })
    }
    if (val.weekly_quota_measurement_basis === 'observed_gate_delta' && val.weekly_quota_pct_used === null) {
      ctx.addIssue({
        code: 'custom',
        message: 'observed_gate_delta requires non-null weekly_quota_pct_used',
        path: ['weekly_quota_pct_used']
      })
    }
    assertZeroPii(val, ctx)
  })

/**
 * Append-only per-phase execution, active-time, token, and cumulative growth rollup
 * frozen at Phase 12 initial draft and Phase 13 pre-squash final release (Ring M — Paper XIII).
 */
export const MethodologyPhaseMetricSchema = z
  .object({
    snapshot_id: SlugIdSchema,
    freeze_tag: MethodologyFreezeTagSchema,
    phase_number: z.number().int().min(0).max(13),
    ring_codes: z.array(RingCodeSchema).min(1),
    steps_planned: z.number().int().nonnegative(),
    steps_completed: z.number().int().nonnegative(),
    calendar_start_at: IsoTimestampSchema,
    calendar_end_at: IsoTimestampSchema,
    interactive_active_hours: z.number().finite().nonnegative(),
    autonomous_plan_hours: z.number().finite().nonnegative(),
    autonomous_implement_hours: z.number().finite().nonnegative(),
    convergence_active_hours: z.number().finite().nonnegative(),
    redteam_active_hours: z.number().finite().nonnegative(),
    subagent_active_hours: z.number().finite().nonnegative(),
    total_active_agentic_hours: z.number().finite().nonnegative(),
    total_wall_clock_hours: z.number().finite().nonnegative(),
    total_idle_excluded_hours: z.number().finite().nonnegative(),
    tick_a_count: z.number().int().nonnegative().default(0),
    tick_b_count: z.number().int().nonnegative().default(0),
    tick_a_active_hours: z.number().finite().nonnegative().default(0),
    tick_b_active_hours: z.number().finite().nonnegative().default(0),
    overhead_and_retry_hours: z.number().finite().nonnegative().default(0),
    gross_active_agentic_hours: z.number().finite().nonnegative().default(0),
    standardized_2min_idle_hours: z.number().finite().nonnegative().default(0),
    standardized_2min_idle_min_hours: z.number().finite().nonnegative().default(0),
    standardized_2min_idle_max_hours: z.number().finite().nonnegative().default(0),
    standardized_2min_total_wall_hours: z.number().finite().nonnegative().default(0),
    session_count_interactive: z.number().int().nonnegative(),
    session_count_autonomous: z.number().int().nonnegative(),
    session_count_subagent: z.number().int().nonnegative(),
    total_input_tokens: z.number().int().nonnegative(),
    total_cache_read_tokens: z.number().int().nonnegative(),
    total_output_tokens: z.number().int().nonnegative(),
    api_cost_proxy_usd_mid: z.number().finite().nonnegative().nullable().default(null),
    weekly_quota_pct_observed: z.number().finite().nonnegative().default(0),
    weekly_quota_pct_estimated: z.number().finite().nonnegative().default(0),
    weekly_quota_pct_total: z.number().finite().nonnegative().default(0),
    weekly_quota_pct_low: z.number().finite().nonnegative().default(0),
    weekly_quota_pct_high: z.number().finite().nonnegative().default(0),
    sessions_with_observed_quota: z.number().int().nonnegative().default(0),
    redteam_rounds_executed: z.number().int().nonnegative(),
    defects_found_total: z.number().int().nonnegative(),
    defects_fixed_total: z.number().int().nonnegative(),
    convergence_cells_audited: z.number().int().nonnegative(),
    convergence_unfilled_gaps: z.number().int().nonnegative(),
    cumulative_canonical_rows: z.number().int().nonnegative(),
    cumulative_registered_tables: z.number().int().nonnegative(),
    cumulative_sources: z.number().int().nonnegative(),
    cumulative_sources_sha_verified: z.number().int().nonnegative(),
    cumulative_tests_passing: z.number().int().nonnegative(),
    cumulative_dossier_words: z.number().int().nonnegative(),
    notes: z.string().min(3).max(500).nullable().default(null)
  })
  .strict()
  .superRefine((val, ctx) => {
    if (val.steps_completed > val.steps_planned) {
      ctx.addIssue({
        code: 'custom',
        message: 'steps_completed must be <= steps_planned',
        path: ['steps_completed']
      })
    }
    if (Date.parse(val.calendar_end_at) < Date.parse(val.calendar_start_at)) {
      ctx.addIssue({
        code: 'custom',
        message: 'calendar_end_at must be greater than or equal to calendar_start_at',
        path: ['calendar_end_at']
      })
    }
    if (val.total_active_agentic_hours > val.total_wall_clock_hours) {
      ctx.addIssue({
        code: 'custom',
        message: 'total_active_agentic_hours must be <= total_wall_clock_hours',
        path: ['total_active_agentic_hours']
      })
    }
    if (val.defects_fixed_total > val.defects_found_total) {
      ctx.addIssue({
        code: 'custom',
        message: 'defects_fixed_total must be <= defects_found_total',
        path: ['defects_fixed_total']
      })
    }
    if (val.cumulative_sources_sha_verified > val.cumulative_sources) {
      ctx.addIssue({
        code: 'custom',
        message: 'cumulative_sources_sha_verified must be <= cumulative_sources',
        path: ['cumulative_sources_sha_verified']
      })
    }
    if (val.weekly_quota_pct_low > val.weekly_quota_pct_total) {
      ctx.addIssue({
        code: 'custom',
        message: 'weekly_quota_pct_low must be <= weekly_quota_pct_total',
        path: ['weekly_quota_pct_low']
      })
    }
    if (val.weekly_quota_pct_total > val.weekly_quota_pct_high) {
      ctx.addIssue({
        code: 'custom',
        message: 'weekly_quota_pct_total must be <= weekly_quota_pct_high',
        path: ['weekly_quota_pct_high']
      })
    }
    if (
      val.sessions_with_observed_quota >
      val.session_count_interactive + val.session_count_autonomous + val.session_count_subagent
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'sessions_with_observed_quota must be <= total phase session count',
        path: ['sessions_with_observed_quota']
      })
    }
    assertZeroPii(val, ctx)
  })

/**
 * Curated editorial chronology documenting SPEC v1.0 -> v1.10+ design, vision,
 * phase-decomposition, and guardrail decisions (Ring M — Paper XIII).
 */
export const MethodologyDecisionSchema = z
  .object({
    decision_id: SlugIdSchema,
    recorded_at: IsoDateSchema,
    spec_version: z.string().regex(/^v\d+\.\d+\.\d+(?:-[a-z0-9.-]+)?$/, 'Must match semver tag vX.Y.Z'),
    category: MethodologyDecisionCategorySchema,
    initiator: MethodologyDecisionInitiatorSchema,
    title: z.string().min(8),
    trigger_context: z.string().min(15),
    decision_taken: z.string().min(15),
    alternatives_rejected: z.string().min(15),
    measurable_impact: z.string().min(15),
    linked_paper_ids: z.array(SpecificPaperIdSchema).default([]),
    linked_phase_numbers: z.array(z.number().int().min(0).max(13)).default([]),
    git_anchor_short: z
      .string()
      .regex(/^[0-9a-f]{7,12}$/, 'Must match 7-12 char lowercase git commit SHA prefix')
      .nullable()
      .default(null)
  })
  .strict()
  .superRefine((val, ctx) => {
    assertZeroPii(val, ctx)
  })

/**
 * Append-only convergence wave, red-team round, PRISMA sweep, and clean-room
 * reproducibility audit metrics (Ring M — Paper XIII).
 */
export const MethodologyQualityAuditSchema = z
  .object({
    audit_id: SlugIdSchema,
    phase_number: z.number().int().min(0).max(13),
    audit_kind: MethodologyAuditKindSchema,
    round_or_wave_number: z.number().int().min(1),
    executed_at: IsoTimestampSchema,
    checks_or_cells_evaluated: z.number().int().nonnegative(),
    defects_found_total: z.number().int().nonnegative(),
    defects_critical_high: z.number().int().nonnegative(),
    defects_medium_low: z.number().int().nonnegative(),
    defects_fixed: z.number().int().nonnegative(),
    remaining_unfilled_gaps: z.number().int().nonnegative(),
    root_cause_categories: z.array(MethodologyRootCauseCategorySchema).default([]),
    ci_tests_passing: z.number().int().nonnegative().nullable().default(null),
    ci_assertions_passing: z.number().int().nonnegative().nullable().default(null),
    notes: z.string().min(3).max(500).nullable().default(null)
  })
  .strict()
  .superRefine((val, ctx) => {
    if (val.defects_critical_high + val.defects_medium_low !== val.defects_found_total) {
      ctx.addIssue({
        code: 'custom',
        message: 'defects_critical_high + defects_medium_low must equal defects_found_total',
        path: ['defects_found_total']
      })
    }
    if (val.defects_fixed > val.defects_found_total) {
      ctx.addIssue({
        code: 'custom',
        message: 'defects_fixed must be <= defects_found_total',
        path: ['defects_fixed']
      })
    }
    assertZeroPii(val, ctx)
  })

const DOMAIN_ONLY_RE = /^(?:[a-z0-9-]+\.)+[a-z0-9-]{2,}$/i

const OpsExtensionCountSchema = z
  .object({
    ext: z.string().min(1).max(20),
    count: z.number().int().nonnegative()
  })
  .strict()

const OpsDomainCountSchema = z
  .object({
    domain: z
      .string()
      .min(3)
      .max(120)
      .refine((d) => DOMAIN_ONLY_RE.test(d), 'Domain aggregate must be hostname only (no scheme, path, or query)'),
    count: z.number().int().positive()
  })
  .strict()

const OpsPillar1CrawlCacheSchema = z
  .object({
    provider_count: z.number().int().nonnegative(),
    raw_files_total: z.number().int().nonnegative(),
    raw_bytes_total: z.number().int().nonnegative(),
    extension_counts: z.array(OpsExtensionCountSchema),
    adapters_total: z.number().int().nonnegative(),
    adapters_zero_auth: z.number().int().nonnegative(),
    adapters_optional_env: z.number().int().nonnegative()
  })
  .strict()

const OpsPillar2WebSourcesSchema = z
  .object({
    total_sources: z.number().int().nonnegative(),
    unique_domains: z.number().int().nonnegative(),
    top_domains: z.array(OpsDomainCountSchema).max(15),
    other_domains_count: z.number().int().nonnegative(),
    sha_verified_count: z.number().int().nonnegative(),
    sha_null_count: z.number().int().nonnegative(),
    wayback_count: z.number().int().nonnegative(),
    open_cards_count: z.number().int().nonnegative(),
    digests_count: z.number().int().nonnegative(),
    local_md_count: z.number().int().nonnegative(),
    local_md_bytes: z.number().int().nonnegative(),
    citation_indexed_count: z.number().int().nonnegative(),
    cumulative_citations: z.number().int().nonnegative(),
    citation_velocity_count: z.number().int().nonnegative()
  })
  .strict()

const OpsPillar3PrismaYieldSchema = z
  .object({
    prisma_sweeps: z.number().int().nonnegative(),
    unique_databases: z.number().int().nonnegative(),
    records_identified: z.number().int().nonnegative(),
    records_deduplicated: z.number().int().nonnegative(),
    records_screened: z.number().int().nonnegative(),
    records_included: z.number().int().nonnegative(),
    canonical_rows: z.number().int().nonnegative(),
    registered_tables: z.number().int().nonnegative(),
    populated_tables: z.number().int().nonnegative(),
    fts_indexed_rows: z.number().int().nonnegative(),
    sql_views: z.number().int().nonnegative(),
    json_views: z.number().int().nonnegative(),
    dist_sqlite_bytes: z.number().int().nonnegative(),
    dist_views_files: z.number().int().nonnegative(),
    dist_views_bytes: z.number().int().nonnegative(),
    dist_parquet_files: z.number().int().nonnegative(),
    dist_parquet_bytes: z.number().int().nonnegative(),
    content_non_sources_files: z.number().int().nonnegative(),
    content_non_sources_md_files: z.number().int().nonnegative(),
    content_non_sources_json_files: z.number().int().nonnegative(),
    content_non_sources_bytes: z.number().int().nonnegative(),
    content_dossier_words: z.number().int().nonnegative()
  })
  .strict()

const OpsPillar4PlanningGovernanceSchema = z
  .object({
    run_folders: z.number().int().nonnegative(),
    run_files: z.number().int().nonnegative(),
    run_bytes: z.number().int().nonnegative(),
    decisions_logged_total: z.number().int().nonnegative(),
    recommended_concordance_count: z.number().int().nonnegative(),
    option0_concordance_count: z.number().int().nonnegative(),
    user_overrides_count: z.number().int().nonnegative(),
    schema_breaking_count: z.number().int().nonnegative(),
    curated_spec_decisions_count: z.number().int().nonnegative()
  })
  .strict()

const OpsPillar5QaConvergenceSchema = z
  .object({
    inventories_count: z.number().int().nonnegative(),
    cells_audited: z.number().int().nonnegative(),
    populated_cells: z.number().int().nonnegative(),
    not_applicable_cells: z.number().int().nonnegative(),
    undisclosed_proprietary_cells: z.number().int().nonnegative(),
    unreported_cells: z.number().int().nonnegative(),
    unfilled_gaps: z.number().int().nonnegative(),
    redteam_rounds: z.number().int().nonnegative(),
    redteam_checks_run: z.number().int().nonnegative(),
    defects_found: z.number().int().nonnegative(),
    defects_fixed: z.number().int().nonnegative(),
    defects_critical_high: z.number().int().nonnegative(),
    defects_medium_low: z.number().int().nonnegative(),
    unitemized_historical_defects: z.number().int().nonnegative(),
    ci_tests_passing: z.number().int().nonnegative(),
    ci_assertions_passing: z.number().int().nonnegative()
  })
  .strict()

const OpsPillar6RunnerVelocitySchema = z
  .object({
    total_sessions: z.number().int().nonnegative(),
    productive_sessions: z.number().int().nonnegative(),
    overhead_sessions: z.number().int().nonnegative(),
    local_git_commits: z.number().int().nonnegative(),
    outbox_html_count: z.number().int().nonnegative(),
    lock_or_overlap_skips: z.number().int().nonnegative(),
    quota_skips: z.number().int().nonnegative()
  })
  .strict()

const OpsPillar7ComputeQuotaSchema = z
  .object({
    net_active_hours_60s: z.number().finite().nonnegative(),
    net_active_hours_180s: z.number().finite().nonnegative(),
    net_active_hours_300s: z.number().finite().nonnegative(),
    gross_active_hours_180s: z.number().finite().nonnegative(),
    standardized_2min_idle_hours: z.number().finite().nonnegative(),
    standardized_2min_wall_hours: z.number().finite().nonnegative(),
    total_input_tokens: z.number().int().nonnegative(),
    total_cache_read_tokens: z.number().int().nonnegative(),
    total_output_tokens: z.number().int().nonnegative(),
    cache_hit_ratio: z.number().finite().min(0).max(1),
    api_cost_proxy_usd_low: z.number().finite().nonnegative(),
    api_cost_proxy_usd_mid: z.number().finite().nonnegative(),
    api_cost_proxy_usd_high: z.number().finite().nonnegative(),
    weekly_quota_pct_observed: z.number().finite().nonnegative(),
    weekly_quota_pct_estimated: z.number().finite().nonnegative(),
    weekly_quota_pct_total: z.number().finite().nonnegative(),
    weekly_quota_pct_low: z.number().finite().nonnegative(),
    weekly_quota_pct_high: z.number().finite().nonnegative(),
    sessions_with_observed_quota: z.number().int().nonnegative(),
    live_gate_open_ticks: z.number().int().nonnegative(),
    live_gate_skip_quota_ticks: z.number().int().nonnegative(),
    rem_weekly_start: z.number().finite().min(0).max(1).nullable(),
    rem_weekly_latest: z.number().finite().min(0).max(1).nullable(),
    quota_window_start: IsoTimestampSchema.nullable(),
    quota_window_end: IsoTimestampSchema.nullable()
  })
  .strict()

/**
 * Clean-room-safe, zero-PII 7-pillar operational telemetry aggregate snapshot
 * for Lens 15 (Paper XIII, DESIGN_SYSTEM.md §6.3).
 */
export const MethodologyOpsSnapshotSchema = z
  .object({
    snapshot_id: SlugIdSchema,
    freeze_tag: MethodologyFreezeTagSchema,
    captured_at: IsoTimestampSchema,
    pillar_1_crawl_cache: OpsPillar1CrawlCacheSchema,
    pillar_2_web_sources: OpsPillar2WebSourcesSchema,
    pillar_3_prisma_yield: OpsPillar3PrismaYieldSchema,
    pillar_4_planning_governance: OpsPillar4PlanningGovernanceSchema,
    pillar_5_qa_convergence: OpsPillar5QaConvergenceSchema,
    pillar_6_runner_velocity: OpsPillar6RunnerVelocitySchema,
    pillar_7_compute_quota: OpsPillar7ComputeQuotaSchema,
    notes: z.string().min(3).max(500).nullable().default(null)
  })
  .strict()
  .superRefine((val, ctx) => {
    const p1 = val.pillar_1_crawl_cache
    const extSum = p1.extension_counts.reduce((acc, e) => acc + e.count, 0)
    if (extSum > p1.raw_files_total) {
      ctx.addIssue({
        code: 'custom',
        message: 'pillar_1 extension_counts sum must be <= raw_files_total',
        path: ['pillar_1_crawl_cache', 'extension_counts']
      })
    }
    if (p1.adapters_zero_auth + p1.adapters_optional_env !== p1.adapters_total) {
      ctx.addIssue({
        code: 'custom',
        message: 'pillar_1 adapters_zero_auth + adapters_optional_env must equal adapters_total',
        path: ['pillar_1_crawl_cache', 'adapters_total']
      })
    }

    const p2 = val.pillar_2_web_sources
    if (p2.sha_verified_count + p2.sha_null_count !== p2.total_sources) {
      ctx.addIssue({
        code: 'custom',
        message: 'pillar_2 sha_verified_count + sha_null_count must equal total_sources',
        path: ['pillar_2_web_sources', 'total_sources']
      })
    }
    if (p2.open_cards_count + p2.digests_count !== p2.total_sources) {
      ctx.addIssue({
        code: 'custom',
        message: 'pillar_2 open_cards_count + digests_count must equal total_sources',
        path: ['pillar_2_web_sources', 'total_sources']
      })
    }
    if (p2.local_md_count > p2.total_sources) {
      ctx.addIssue({
        code: 'custom',
        message: 'pillar_2 local_md_count must be <= total_sources',
        path: ['pillar_2_web_sources', 'local_md_count']
      })
    }

    const p3 = val.pillar_3_prisma_yield
    if (p3.records_screened > p3.records_identified) {
      ctx.addIssue({
        code: 'custom',
        message: 'pillar_3 records_screened must be <= records_identified',
        path: ['pillar_3_prisma_yield', 'records_screened']
      })
    }
    if (p3.records_included > p3.records_screened) {
      ctx.addIssue({
        code: 'custom',
        message: 'pillar_3 records_included must be <= records_screened',
        path: ['pillar_3_prisma_yield', 'records_included']
      })
    }
    if (p3.populated_tables > p3.registered_tables) {
      ctx.addIssue({
        code: 'custom',
        message: 'pillar_3 populated_tables must be <= registered_tables',
        path: ['pillar_3_prisma_yield', 'populated_tables']
      })
    }

    const p4 = val.pillar_4_planning_governance
    if (p4.recommended_concordance_count > p4.decisions_logged_total) {
      ctx.addIssue({
        code: 'custom',
        message: 'pillar_4 recommended_concordance_count must be <= decisions_logged_total',
        path: ['pillar_4_planning_governance', 'recommended_concordance_count']
      })
    }
    if (p4.option0_concordance_count > p4.decisions_logged_total) {
      ctx.addIssue({
        code: 'custom',
        message: 'pillar_4 option0_concordance_count must be <= decisions_logged_total',
        path: ['pillar_4_planning_governance', 'option0_concordance_count']
      })
    }
    if (p4.recommended_concordance_count > p4.option0_concordance_count) {
      ctx.addIssue({
        code: 'custom',
        message: 'pillar_4 recommended_concordance_count must be <= option0_concordance_count',
        path: ['pillar_4_planning_governance', 'option0_concordance_count']
      })
    }

    const p5 = val.pillar_5_qa_convergence
    const cellSum =
      p5.populated_cells +
      p5.not_applicable_cells +
      p5.undisclosed_proprietary_cells +
      p5.unreported_cells +
      p5.unfilled_gaps
    if (cellSum !== p5.cells_audited) {
      ctx.addIssue({
        code: 'custom',
        message: 'pillar_5 epistemic cell counts must sum to cells_audited',
        path: ['pillar_5_qa_convergence', 'cells_audited']
      })
    }
    if (p5.defects_fixed > p5.defects_found) {
      ctx.addIssue({
        code: 'custom',
        message: 'pillar_5 defects_fixed must be <= defects_found',
        path: ['pillar_5_qa_convergence', 'defects_fixed']
      })
    }
    if (p5.defects_critical_high + p5.defects_medium_low !== p5.defects_found) {
      ctx.addIssue({
        code: 'custom',
        message: 'pillar_5 defects_critical_high + defects_medium_low must equal defects_found',
        path: ['pillar_5_qa_convergence', 'defects_found']
      })
    }

    const p6 = val.pillar_6_runner_velocity
    if (p6.productive_sessions + p6.overhead_sessions !== p6.total_sessions) {
      ctx.addIssue({
        code: 'custom',
        message: 'pillar_6 productive_sessions + overhead_sessions must equal total_sessions',
        path: ['pillar_6_runner_velocity', 'total_sessions']
      })
    }

    const p7 = val.pillar_7_compute_quota
    if (p7.net_active_hours_60s > p7.net_active_hours_180s || p7.net_active_hours_180s > p7.net_active_hours_300s) {
      ctx.addIssue({
        code: 'custom',
        message: 'pillar_7 net active hours must satisfy 60s <= 180s <= 300s',
        path: ['pillar_7_compute_quota', 'net_active_hours_180s']
      })
    }
    if (
      p7.api_cost_proxy_usd_low > p7.api_cost_proxy_usd_mid ||
      p7.api_cost_proxy_usd_mid > p7.api_cost_proxy_usd_high
    ) {
      ctx.addIssue({
        code: 'custom',
        message: 'pillar_7 api_cost_proxy_usd bands must satisfy low <= mid <= high',
        path: ['pillar_7_compute_quota', 'api_cost_proxy_usd_mid']
      })
    }
    if (p7.weekly_quota_pct_low > p7.weekly_quota_pct_total || p7.weekly_quota_pct_total > p7.weekly_quota_pct_high) {
      ctx.addIssue({
        code: 'custom',
        message: 'pillar_7 weekly_quota_pct bands must satisfy low <= total <= high',
        path: ['pillar_7_compute_quota', 'weekly_quota_pct_total']
      })
    }
    assertZeroPii(val, ctx)
  })

export const MethodologyOpsSnapshotFileSchema = z
  .array(MethodologyOpsSnapshotSchema)
  .min(1)
  .superRefine((rows, ctx) => {
    const seenTags = new Set<string>()
    const seenIds = new Set<string>()
    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i]
      if (!row) continue
      if (seenTags.has(row.freeze_tag)) {
        ctx.addIssue({
          code: 'custom',
          message: `Duplicate freeze_tag "${row.freeze_tag}" in ops-snapshots.json`,
          path: [i, 'freeze_tag']
        })
      }
      seenTags.add(row.freeze_tag)
      if (seenIds.has(row.snapshot_id)) {
        ctx.addIssue({
          code: 'custom',
          message: `Duplicate snapshot_id "${row.snapshot_id}" in ops-snapshots.json`,
          path: [i, 'snapshot_id']
        })
      }
      seenIds.add(row.snapshot_id)
    }
  })

export type MethodologyTrackType = z.infer<typeof MethodologyTrackTypeSchema>
export type MethodologyTickRole = z.infer<typeof MethodologyTickRoleSchema>
export type MethodologyOutcomeStatus = z.infer<typeof MethodologyOutcomeStatusSchema>
export type MethodologyTelemetryOrigin = z.infer<typeof MethodologyTelemetryOriginSchema>
export type MethodologyQuotaBasis = z.infer<typeof MethodologyQuotaBasisSchema>
export type MethodologyFreezeTag = z.infer<typeof MethodologyFreezeTagSchema>
export type MethodologyDecisionCategory = z.infer<typeof MethodologyDecisionCategorySchema>
export type MethodologyDecisionInitiator = z.infer<typeof MethodologyDecisionInitiatorSchema>
export type MethodologyAuditKind = z.infer<typeof MethodologyAuditKindSchema>
export type MethodologyRootCauseCategory = z.infer<typeof MethodologyRootCauseCategorySchema>
export type MethodologySession = z.infer<typeof MethodologySessionSchema>
export type MethodologyPhaseMetric = z.infer<typeof MethodologyPhaseMetricSchema>
export type MethodologyDecision = z.infer<typeof MethodologyDecisionSchema>
export type MethodologyQualityAudit = z.infer<typeof MethodologyQualityAuditSchema>
export type MethodologyOpsSnapshot = z.infer<typeof MethodologyOpsSnapshotSchema>
export type MethodologyOpsSnapshotFile = z.infer<typeof MethodologyOpsSnapshotFileSchema>
