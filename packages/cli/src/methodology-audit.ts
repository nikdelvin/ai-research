import { Database } from 'bun:sqlite'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import {
  type MethodologyFreezeTag,
  type MethodologyOpsSnapshot,
  MethodologyOpsSnapshotFileSchema
} from '@ai-research/schema'

const ZERO_PII_LOCAL_PATH_RE = /(?:\/Users\/|\/home\/|[A-Za-z]:\\Users\\|file:\/\/\/(?:Users|home)\/)/i
const ZERO_PII_EMAIL_RE = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i
const ZERO_PII_SECRET_RE =
  /<USER_REQUEST>|USER_EXPLICIT|ANTIGRAVITY_CSRF_TOKEN|FIREBASE_TOKEN|(?:API_KEY|SECRET_KEY)\s*=/i

export const METHODOLOGY_SCOPE_NOTICE =
  'Ring M (Paper XIII) records strictly anonymized, zero-PII aggregate operational telemetry (SHA-hashed sess-<hex> IDs, domain-only counts, byte totals, percentages). Clean-room clones render identical 7-pillar metrics from tracked SQLite + data/methodology/ops-snapshots.json with zero dependency on .cache/, local transcripts, or pre-squash Git history. Pre-reset Dec 24-27 weekly quota values represent calibrated 2-factor equivalents (not one continuous bucket deduction); heterogeneous phase hours, costs, and defect rates are never pooled into a single scalar efficiency score (pooledCrossUnitEfficiencyScore: null).'

export interface MethodologySessionRow {
  readonly session_id: string
  readonly track_type: string
  readonly tick_role: string
  readonly phase_number: number | null
  readonly step_or_round_id: string | null
  readonly started_at: string
  readonly ended_at: string
  readonly wall_clock_seconds: number
  readonly active_agentic_seconds: number
  readonly active_sensitivity_60s_seconds: number
  readonly active_sensitivity_300s_seconds: number
  readonly llm_inference_seconds: number
  readonly tool_execution_seconds: number
  readonly idle_excluded_seconds: number
  readonly standardized_2min_idle_seconds: number
  readonly standardized_2min_idle_min_seconds: number
  readonly standardized_2min_idle_max_seconds: number
  readonly standardized_2min_wall_seconds: number | null
  readonly turn_count: number
  readonly tool_call_count: number
  readonly subagent_spawn_count: number
  readonly models_used: string
  readonly input_tokens: number | null
  readonly cache_read_tokens: number | null
  readonly output_tokens: number | null
  readonly cache_hit_ratio_0_to_1: number | null
  readonly api_cost_proxy_usd_low: number | null
  readonly api_cost_proxy_usd_mid: number | null
  readonly api_cost_proxy_usd_high: number | null
  readonly weekly_quota_pct_used: number | null
  readonly weekly_quota_pct_low: number | null
  readonly weekly_quota_pct_high: number | null
  readonly weekly_quota_measurement_basis: string
  readonly quota_weekly_remaining_at_start: number | null
  readonly quota_5h_remaining_at_start: number | null
  readonly git_commits_produced: number
  readonly outcome_status: string
  readonly telemetry_origin: string
  readonly notes: string | null
}

export interface MethodologyPhaseMetricRow {
  readonly snapshot_id: string
  readonly freeze_tag: string
  readonly phase_number: number
  readonly ring_codes: string
  readonly steps_planned: number
  readonly steps_completed: number
  readonly calendar_start_at: string
  readonly calendar_end_at: string
  readonly tick_a_count: number
  readonly tick_b_count: number
  readonly tick_a_active_hours: number
  readonly tick_b_active_hours: number
  readonly autonomous_plan_hours: number
  readonly autonomous_implement_hours: number
  readonly convergence_active_hours: number
  readonly redteam_active_hours: number
  readonly total_active_agentic_hours: number
  readonly overhead_and_retry_hours: number
  readonly gross_active_agentic_hours: number
  readonly standardized_2min_idle_hours: number
  readonly standardized_2min_idle_min_hours: number
  readonly standardized_2min_idle_max_hours: number
  readonly standardized_2min_total_wall_hours: number
  readonly total_wall_clock_hours: number
  readonly total_idle_excluded_hours: number
  readonly session_count_autonomous: number
  readonly total_input_tokens: number
  readonly total_cache_read_tokens: number
  readonly total_output_tokens: number
  readonly api_cost_proxy_usd_mid: number | null
  readonly weekly_quota_pct_observed: number
  readonly weekly_quota_pct_estimated: number
  readonly weekly_quota_pct_total: number
  readonly weekly_quota_pct_low: number
  readonly weekly_quota_pct_high: number
  readonly sessions_with_observed_quota: number
  readonly redteam_rounds_executed: number
  readonly defects_found_total: number
  readonly defects_fixed_total: number
  readonly convergence_cells_audited: number
  readonly convergence_unfilled_gaps: number
  readonly cumulative_canonical_rows: number
  readonly cumulative_registered_tables: number
  readonly cumulative_sources: number
  readonly cumulative_sources_sha_verified: number
  readonly cumulative_tests_passing: number
  readonly cumulative_dossier_words: number
  readonly notes: string | null
}

export interface MethodologyDecisionRow {
  readonly decision_id: string
  readonly recorded_at: string
  readonly spec_version: string
  readonly category: string
  readonly initiator: string
  readonly title: string
  readonly trigger_context: string
  readonly decision_taken: string
  readonly alternatives_rejected: string
  readonly measurable_impact: string
  readonly linked_paper_ids: string
  readonly linked_phase_numbers: string
  readonly git_anchor_short: string | null
}

export interface MethodologyQualityAuditRow {
  readonly audit_id: string
  readonly phase_number: number
  readonly audit_kind: string
  readonly round_or_wave_number: number
  readonly executed_at: string
  readonly checks_or_cells_evaluated: number
  readonly defects_found_total: number
  readonly defects_critical_high: number
  readonly defects_medium_low: number
  readonly defects_fixed: number
  readonly remaining_unfilled_gaps: number
  readonly root_cause_categories: string
  readonly ci_tests_passing: number | null
  readonly ci_assertions_passing: number | null
  readonly notes: string | null
}

export interface TickDistributionStat {
  readonly role: 'tick_a_plan' | 'tick_b_implement' | 'checkpoint'
  readonly count: number
  readonly meanMin: number
  readonly medianMin: number
  readonly p90Min: number
  readonly totalActiveHours: number
}

export interface DefectDecayPhasePoint {
  readonly phase: number
  readonly rounds: number
  readonly checksRun: number
  readonly defectsFound: number
  readonly defectsFixed: number
  readonly criticalHigh: number
  readonly mediumLow: number
  readonly remainingGaps: number
}

export interface MethodologyAuditReport {
  readonly freezeTag: MethodologyFreezeTag
  readonly availableFreezeTags: readonly string[]
  readonly pooledCrossUnitEfficiencyScore: null
  readonly scopeNotice: string
  readonly totals: {
    readonly sessionsTotal: number
    readonly productiveSessions: number
    readonly overheadSessions: number
    readonly legacyBlockedWithCommitCount: number
    readonly netActiveHours60s: number
    readonly netActiveHours180s: number
    readonly netActiveHours300s: number
    readonly overheadHours180s: number
    readonly grossActiveHours180s: number
    readonly standardized2MinIdleHours: number
    readonly standardized2MinIdleMinHours: number
    readonly standardized2MinIdleMaxHours: number
    readonly standardized2MinWallHours: number
    readonly totalInputTokens: number
    readonly totalCacheReadTokens: number
    readonly totalOutputTokens: number
    readonly cacheHitRatio: number
    readonly apiCostProxyUsdLow: number
    readonly apiCostProxyUsdMid: number
    readonly apiCostProxyUsdHigh: number
    readonly weeklyQuotaPctObserved: number
    readonly weeklyQuotaPctEstimated: number
    readonly weeklyQuotaPctTotal: number
    readonly weeklyQuotaPctLow: number
    readonly weeklyQuotaPctHigh: number
    readonly sessionsWithObservedQuota: number
  }
  readonly tickDistributions: readonly TickDistributionStat[]
  readonly phaseBreakdown: readonly MethodologyPhaseMetricRow[]
  readonly prismaFunnel: {
    readonly sweeps: number
    readonly identified: number
    readonly deduplicated: number
    readonly screened: number
    readonly included: number
  }
  readonly qaSummary: {
    readonly totalAuditRows: number
    readonly byKind: Readonly<Record<string, number>>
    readonly redteamRounds: number
    readonly redteamChecksRun: number
    readonly defectsFound: number
    readonly defectsFixed: number
    readonly defectsCriticalHigh: number
    readonly defectsMediumLow: number
    readonly convergenceInventories: number
    readonly convergenceCellsAudited: number
    readonly convergenceUnfilledGaps: number
    readonly defectDecayByPhase: readonly DefectDecayPhasePoint[]
  }
  readonly decisionsSummary: {
    readonly total: number
    readonly byCategory: Readonly<Record<string, number>>
    readonly byInitiator: Readonly<Record<string, number>>
  }
  readonly opsSnapshot: MethodologyOpsSnapshot | null
  readonly zeroPiiCheck: {
    readonly passed: boolean
    readonly violations: readonly string[]
  }
}

const r2 = (n: number): number => Math.round(n * 100) / 100
const r4 = (n: number): number => Math.round(n * 10_000) / 10_000

const median = (nums: readonly number[]): number => {
  if (nums.length === 0) return 0
  const s = [...nums].sort((a, b) => a - b)
  const mid = Math.floor(s.length / 2)
  const hi = s[mid] ?? 0
  const lo = s[mid - 1] ?? hi
  return s.length % 2 === 0 ? (lo + hi) / 2 : hi
}

const percentile = (nums: readonly number[], p: number): number => {
  if (nums.length === 0) return 0
  const s = [...nums].sort((a, b) => a - b)
  const idx = Math.min(s.length - 1, Math.max(0, Math.ceil((p / 100) * s.length) - 1))
  return s[idx] ?? 0
}

const scanZeroPii = (payload: unknown, label: string, out: string[]): void => {
  const serialized = JSON.stringify(payload)
  if (ZERO_PII_LOCAL_PATH_RE.test(serialized)) out.push(`${label}: local workstation path`)
  if (ZERO_PII_EMAIL_RE.test(serialized)) out.push(`${label}: email address`)
  if (ZERO_PII_SECRET_RE.test(serialized)) out.push(`${label}: raw prompt or secret marker`)
}

const countBy = (vals: readonly string[]): Record<string, number> => {
  const out: Record<string, number> = {}
  for (const v of vals) out[v] = (out[v] ?? 0) + 1
  return out
}

const isProductive = (s: MethodologySessionRow): boolean =>
  s.outcome_status === 'completed' &&
  (s.tick_role === 'tick_a_plan' || s.tick_role === 'tick_b_implement' || s.tick_role === 'checkpoint')

export const analyzeMethodology = (
  dbPath: string,
  options: { readonly freezeTag?: MethodologyFreezeTag; readonly opsSnapshotsPath?: string } = {}
): MethodologyAuditReport => {
  const opsPath = options.opsSnapshotsPath ?? join(dirname(dbPath), '..', 'data', 'methodology', 'ops-snapshots.json')
  const db = new Database(dbPath, { readonly: true })
  try {
    const sessions = db
      .query('SELECT * FROM methodology_sessions ORDER BY started_at ASC, session_id ASC')
      .all() as MethodologySessionRow[]
    const phaseMetrics = db
      .query('SELECT * FROM methodology_phase_metrics ORDER BY freeze_tag ASC, phase_number ASC')
      .all() as MethodologyPhaseMetricRow[]
    const decisions = db
      .query('SELECT * FROM methodology_decisions ORDER BY recorded_at ASC, decision_id ASC')
      .all() as MethodologyDecisionRow[]
    const qualityAudits = db
      .query(
        'SELECT * FROM methodology_quality_audits ORDER BY phase_number ASC, audit_kind ASC, round_or_wave_number ASC, audit_id ASC'
      )
      .all() as MethodologyQualityAuditRow[]
    const prismaRow = db
      .query(
        'SELECT COUNT(*) AS sweeps, COALESCE(SUM(n_identified),0) AS identified, COALESCE(SUM(n_deduplicated),0) AS deduplicated, COALESCE(SUM(n_screened),0) AS screened, COALESCE(SUM(n_included),0) AS included FROM prisma_logs'
      )
      .get() as {
      readonly sweeps: number
      readonly identified: number
      readonly deduplicated: number
      readonly screened: number
      readonly included: number
    }

    const availableFreezeTags = [...new Set(phaseMetrics.map((m) => m.freeze_tag))].sort()
    const freezeTag: MethodologyFreezeTag =
      options.freezeTag ??
      (availableFreezeTags.includes('phase13_pre_squash_final')
        ? 'phase13_pre_squash_final'
        : availableFreezeTags.includes('phase12_initial')
          ? 'phase12_initial'
          : 'phase0_to_9_baseline')

    const prod = sessions.filter(isProductive)
    const over = sessions.filter((s) => !isProductive(s))
    const sumS = (arr: readonly MethodologySessionRow[], fn: (r: MethodologySessionRow) => number): number =>
      arr.reduce((acc, r) => acc + fn(r), 0)

    const net60 = r2(sumS(prod, (r) => r.active_sensitivity_60s_seconds) / 3600)
    const net180 = r2(sumS(prod, (r) => r.active_agentic_seconds) / 3600)
    const net300 = r2(sumS(prod, (r) => r.active_sensitivity_300s_seconds) / 3600)
    const over180 = r2(sumS(over, (r) => r.active_agentic_seconds) / 3600)
    const stdIdle = r2(sumS(prod, (r) => r.standardized_2min_idle_seconds) / 3600)
    const stdIdleMin = r2(sumS(prod, (r) => r.standardized_2min_idle_min_seconds) / 3600)
    const stdIdleMax = r2(sumS(prod, (r) => r.standardized_2min_idle_max_seconds) / 3600)

    const inTok = sumS(sessions, (r) => r.input_tokens ?? 0)
    const cacheTok = sumS(sessions, (r) => r.cache_read_tokens ?? 0)
    const outTok = sumS(sessions, (r) => r.output_tokens ?? 0)
    const obsRows = sessions.filter((r) => r.weekly_quota_measurement_basis === 'observed_gate_delta')
    const estRows = sessions.filter((r) => r.weekly_quota_measurement_basis === 'calibrated_2factor_estimate')

    const roles: readonly ('tick_a_plan' | 'tick_b_implement' | 'checkpoint')[] = [
      'tick_a_plan',
      'tick_b_implement',
      'checkpoint'
    ]
    const tickDistributions: TickDistributionStat[] = roles.map((role) => {
      const subset = prod.filter((r) => r.tick_role === role)
      const mins = subset.map((r) => r.active_agentic_seconds / 60)
      return {
        role,
        count: subset.length,
        meanMin: r2(mins.reduce((a, b) => a + b, 0) / Math.max(1, mins.length)),
        medianMin: r2(median(mins)),
        p90Min: r2(percentile(mins, 90)),
        totalActiveHours: r2(sumS(subset, (r) => r.active_agentic_seconds) / 3600)
      }
    })

    const rtAudits = qualityAudits.filter((a) => a.audit_kind === 'redteam_round')
    const cwAudits = qualityAudits.filter((a) => a.audit_kind === 'convergence_wave')
    const phaseMap = new Map<number, DefectDecayPhasePoint>()
    for (const r of rtAudits) {
      const prev = phaseMap.get(r.phase_number) ?? {
        phase: r.phase_number,
        rounds: 0,
        checksRun: 0,
        defectsFound: 0,
        defectsFixed: 0,
        criticalHigh: 0,
        mediumLow: 0,
        remainingGaps: 0
      }
      phaseMap.set(r.phase_number, {
        phase: r.phase_number,
        rounds: prev.rounds + 1,
        checksRun: prev.checksRun + r.checks_or_cells_evaluated,
        defectsFound: prev.defectsFound + r.defects_found_total,
        defectsFixed: prev.defectsFixed + r.defects_fixed,
        criticalHigh: prev.criticalHigh + r.defects_critical_high,
        mediumLow: prev.mediumLow + r.defects_medium_low,
        remainingGaps: prev.remainingGaps + r.remaining_unfilled_gaps
      })
    }

    let opsSnapshot: MethodologyOpsSnapshot | null = null
    if (existsSync(opsPath)) {
      const parsedOps = MethodologyOpsSnapshotFileSchema.parse(JSON.parse(readFileSync(opsPath, 'utf-8')))
      opsSnapshot = parsedOps.find((s) => s.freeze_tag === freezeTag) ?? parsedOps.at(-1) ?? null
    }

    const piiViolations: string[] = []
    scanZeroPii(sessions, 'methodology_sessions', piiViolations)
    scanZeroPii(phaseMetrics, 'methodology_phase_metrics', piiViolations)
    scanZeroPii(decisions, 'methodology_decisions', piiViolations)
    scanZeroPii(qualityAudits, 'methodology_quality_audits', piiViolations)
    if (opsSnapshot) scanZeroPii(opsSnapshot, 'ops-snapshots.json', piiViolations)

    return {
      freezeTag,
      availableFreezeTags,
      pooledCrossUnitEfficiencyScore: null,
      scopeNotice: METHODOLOGY_SCOPE_NOTICE,
      totals: {
        sessionsTotal: sessions.length,
        productiveSessions: prod.length,
        overheadSessions: over.length,
        legacyBlockedWithCommitCount: sessions.filter(
          (s) => s.outcome_status === 'blocked_or_rolled_back' && s.git_commits_produced >= 1
        ).length,
        netActiveHours60s: net60,
        netActiveHours180s: net180,
        netActiveHours300s: net300,
        overheadHours180s: over180,
        grossActiveHours180s: r2(net180 + over180),
        standardized2MinIdleHours: stdIdle,
        standardized2MinIdleMinHours: stdIdleMin,
        standardized2MinIdleMaxHours: stdIdleMax,
        standardized2MinWallHours: r2(net180 + stdIdle),
        totalInputTokens: inTok,
        totalCacheReadTokens: cacheTok,
        totalOutputTokens: outTok,
        cacheHitRatio: inTok + cacheTok > 0 ? r4(cacheTok / (inTok + cacheTok)) : 0,
        apiCostProxyUsdLow: r2(sumS(sessions, (r) => r.api_cost_proxy_usd_low ?? 0)),
        apiCostProxyUsdMid: r2(sumS(sessions, (r) => r.api_cost_proxy_usd_mid ?? 0)),
        apiCostProxyUsdHigh: r2(sumS(sessions, (r) => r.api_cost_proxy_usd_high ?? 0)),
        weeklyQuotaPctObserved: r2(sumS(obsRows, (r) => r.weekly_quota_pct_used ?? 0)),
        weeklyQuotaPctEstimated: r2(sumS(estRows, (r) => r.weekly_quota_pct_used ?? 0)),
        weeklyQuotaPctTotal: r2(sumS(sessions, (r) => r.weekly_quota_pct_used ?? 0)),
        weeklyQuotaPctLow: r2(sumS(sessions, (r) => r.weekly_quota_pct_low ?? 0)),
        weeklyQuotaPctHigh: r2(sumS(sessions, (r) => r.weekly_quota_pct_high ?? 0)),
        sessionsWithObservedQuota: obsRows.length
      },
      tickDistributions,
      phaseBreakdown: phaseMetrics.filter((m) => m.freeze_tag === freezeTag),
      prismaFunnel: prismaRow,
      qaSummary: {
        totalAuditRows: qualityAudits.length,
        byKind: countBy(qualityAudits.map((a) => a.audit_kind)),
        redteamRounds: rtAudits.length,
        redteamChecksRun: rtAudits.reduce((acc, a) => acc + a.checks_or_cells_evaluated, 0),
        defectsFound: rtAudits.reduce((acc, a) => acc + a.defects_found_total, 0),
        defectsFixed: rtAudits.reduce((acc, a) => acc + a.defects_fixed, 0),
        defectsCriticalHigh: rtAudits.reduce((acc, a) => acc + a.defects_critical_high, 0),
        defectsMediumLow: rtAudits.reduce((acc, a) => acc + a.defects_medium_low, 0),
        convergenceInventories: cwAudits.length,
        convergenceCellsAudited: cwAudits.reduce((acc, a) => acc + a.checks_or_cells_evaluated, 0),
        convergenceUnfilledGaps: cwAudits.reduce((acc, a) => acc + a.remaining_unfilled_gaps, 0),
        defectDecayByPhase: [...phaseMap.values()].sort((a, b) => a.phase - b.phase)
      },
      decisionsSummary: {
        total: decisions.length,
        byCategory: countBy(decisions.map((d) => d.category)),
        byInitiator: countBy(decisions.map((d) => d.initiator))
      },
      opsSnapshot,
      zeroPiiCheck: {
        passed: piiViolations.length === 0,
        violations: piiViolations
      }
    }
  } finally {
    db.close()
  }
}

export const formatMethodologyReport = (r: MethodologyAuditReport): string => {
  const t = r.totals
  const qa = r.qaSummary
  const p = r.opsSnapshot
  const lines = [
    `=== Ring M Methodology Audit [${r.freezeTag}] ===`,
    `pooledCrossUnitEfficiencyScore: ${String(r.pooledCrossUnitEfficiencyScore)} | zeroPII: ${r.zeroPiiCheck.passed ? 'PASS' : 'FAIL'}`,
    `Sessions: ${t.sessionsTotal} total (${t.productiveSessions} productive, ${t.overheadSessions} overhead, ${t.legacyBlockedWithCommitCount} legacy pre-fix w/ commit)`,
    `Active Hours: ${t.netActiveHours180s.toFixed(2)}h net [60s=${t.netActiveHours60s.toFixed(2)}h, 300s=${t.netActiveHours300s.toFixed(2)}h] | gross=${t.grossActiveHours180s.toFixed(2)}h | std */2 wall=${t.standardized2MinWallHours.toFixed(2)}h`,
    `Tokens: ${(t.totalInputTokens / 1e6).toFixed(1)}M in / ${(t.totalCacheReadTokens / 1e6).toFixed(1)}M cache / ${(t.totalOutputTokens / 1e6).toFixed(2)}M out (hit ${(t.cacheHitRatio * 100).toFixed(2)}%)`,
    `API Cost Proxy: $${t.apiCostProxyUsdMid.toFixed(2)} mid [$${t.apiCostProxyUsdLow.toFixed(2)} - $${t.apiCostProxyUsdHigh.toFixed(2)}]`,
    `Weekly Quota Equiv: ${t.weeklyQuotaPctTotal.toFixed(2)}% (${t.weeklyQuotaPctObserved.toFixed(2)}% obs / ${t.weeklyQuotaPctEstimated.toFixed(2)}% est, n_obs=${t.sessionsWithObservedQuota})`,
    `QA & Convergence: ${qa.redteamRounds} RT rounds (${qa.redteamChecksRun} checks, ${qa.defectsFixed}/${qa.defectsFound} fixed) | ${qa.convergenceInventories} inventories (${qa.convergenceCellsAudited} cells, ${qa.convergenceUnfilledGaps} gaps)`,
    `Decisions: ${r.decisionsSummary.total} curated SPEC decisions | Audit rows: ${qa.totalAuditRows} | PRISMA: ${r.prismaFunnel.sweeps} sweeps (${r.prismaFunnel.screened} screened -> ${r.prismaFunnel.included} included)`
  ]
  if (p) {
    lines.push(
      `Ops Snapshot: ${p.pillar_1_crawl_cache.provider_count} providers (${(p.pillar_1_crawl_cache.raw_bytes_total / 1e9).toFixed(2)} GB) | ${p.pillar_2_web_sources.total_sources} sources (${p.pillar_2_web_sources.unique_domains} domains, ${p.pillar_2_web_sources.sha_verified_count} SHA) | ${p.pillar_6_runner_velocity.local_git_commits} commits, ${p.pillar_6_runner_velocity.outbox_html_count} outbox`
    )
  }
  return lines.join('\n')
}
