import { Database } from 'bun:sqlite'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  analyzeMethodology,
  METHODOLOGY_SCOPE_NOTICE,
  type MethodologyAuditReport
} from '../../../../../packages/cli/src/methodology-audit.ts'
import { findForbiddenPatternHits } from '../../lib/build-hygiene.ts'
import { DIST_DB_PATH, REPO_ROOT } from './shared.ts'

export type MethodologyOpsSnapshot = NonNullable<MethodologyAuditReport['opsSnapshot']>

const ZERO_PII_EMAIL_RE = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i
const ZERO_PII_SECRET_RE =
  /<USER_REQUEST>|USER_EXPLICIT|ANTIGRAVITY_CSRF_TOKEN|FIREBASE_TOKEN|(?:API_KEY|SECRET_KEY)\s*=/i

/**
 * Compact dictionary-interned session tuple:
 * [id, trackIdx, roleIdx, phase, step, startedAt, s60, s180, s300, wall, llmS, toolS,
 *  turns, tools, inTok, cacheTok, outTok, costMid, qPct, qBasisIdx, commits, outcomeIdx]
 */
export type CompactSessionTuple = readonly [
  string,
  number,
  number,
  number | null,
  string | null,
  string,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number,
  number | null,
  number | null,
  number | null,
  number | null,
  number | null,
  number,
  number,
  number
]

export interface CompactPhaseMetric {
  readonly snapshotId: string
  readonly freezeTag: string
  readonly phaseNumber: number
  readonly ringCodes: readonly string[]
  readonly stepsPlanned: number
  readonly stepsCompleted: number
  readonly tickACount: number
  readonly tickBCount: number
  readonly tickAHours: number
  readonly tickBHours: number
  readonly planHours: number
  readonly implementHours: number
  readonly convergenceHours: number
  readonly redteamHours: number
  readonly netActiveHours: number
  readonly overheadHours: number
  readonly grossActiveHours: number
  readonly stdIdleHours: number
  readonly stdWallHours: number
  readonly inputTokens: number
  readonly cacheReadTokens: number
  readonly outputTokens: number
  readonly costMidUsd: number
  readonly quotaObservedPct: number
  readonly quotaEstimatedPct: number
  readonly quotaTotalPct: number
  readonly quotaLowPct: number
  readonly quotaHighPct: number
  readonly observedQuotaSessions: number
  readonly redteamRounds: number
  readonly defectsFound: number
  readonly defectsFixed: number
  readonly cellsAudited: number
  readonly unfilledGaps: number
  readonly cumulativeRows: number
  readonly cumulativeTables: number
  readonly cumulativeSources: number
  readonly cumulativeShaVerified: number
  readonly cumulativeTests: number
  readonly cumulativeDossierWords: number
}

export interface CompactDecisionRow {
  readonly id: string
  readonly recordedAt: string
  readonly specVersion: string
  readonly category: string
  readonly initiator: string
  readonly title: string
  readonly trigger: string
  readonly decision: string
  readonly rejected: string
  readonly impact: string
  readonly papers: readonly string[]
  readonly phases: readonly number[]
  readonly gitAnchor: string | null
}

export interface CompactQualityAuditRow {
  readonly id: string
  readonly phase: number
  readonly kind: string
  readonly roundOrWave: number
  readonly executedAt: string
  readonly checksOrCells: number
  readonly found: number
  readonly criticalHigh: number
  readonly mediumLow: number
  readonly fixed: number
  readonly gaps: number
  readonly rootCauses: readonly string[]
  readonly ciTests: number | null
  readonly ciAssertions: number | null
  readonly notes: string
}

export interface MethodologyPayload {
  readonly meta: {
    readonly freezeTag: string
    readonly generatedAt: string
    readonly scopeNotice: string
    readonly pooledCrossUnitEfficiencyScore: null
    readonly counts: {
      readonly sessions: number
      readonly phases: number
      readonly decisions: number
      readonly qualityAudits: number
      readonly inventories: number
    }
  }
  readonly opsSnapshot: MethodologyOpsSnapshot
  readonly dicts: {
    readonly tracks: readonly string[]
    readonly roles: readonly string[]
    readonly bases: readonly string[]
    readonly outcomes: readonly string[]
  }
  readonly sessions: readonly CompactSessionTuple[]
  readonly phaseMetrics: readonly CompactPhaseMetric[]
  readonly decisions: readonly CompactDecisionRow[]
  readonly qualityAudits: readonly CompactQualityAuditRow[]
  readonly auditRollup: Pick<
    MethodologyAuditReport,
    'totals' | 'tickDistributions' | 'prismaFunnel' | 'qaSummary' | 'decisionsSummary'
  >
}

type MethodologyFreezeTagOpt = NonNullable<NonNullable<Parameters<typeof analyzeMethodology>[1]>['freezeTag']>

export interface MethodologyBuilderPaths {
  readonly dbPath?: string
  readonly opsSnapshotsPath?: string
  readonly freezeTag?: MethodologyFreezeTagOpt
}

const r2 = (n: number): number => Math.round(n * 100) / 100
const r4 = (n: number): number => Math.round(n * 10_000) / 10_000

const parseJsonArr = <T>(raw: string): T[] => {
  try {
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? (parsed as T[]) : []
  } catch {
    return []
  }
}

const intern = (arr: string[], map: Map<string, number>, val: string): number => {
  const existing = map.get(val)
  if (existing !== undefined) return existing
  const idx = arr.length
  arr.push(val)
  map.set(val, idx)
  return idx
}

/**
 * Clean-room build-time aggregator for Lens 15 (/lens/15-methodology).
 * Reads STRICTLY from dist/ai-research.sqlite and data/methodology/ops-snapshots.json
 * (zero .cache/, zero git, zero brain transcript reads).
 */
export const buildMethodologyData = (paths: MethodologyBuilderPaths = {}): MethodologyPayload => {
  const dbPath = paths.dbPath ?? DIST_DB_PATH
  const opsSnapshotsPath = paths.opsSnapshotsPath ?? join(REPO_ROOT, 'data/methodology/ops-snapshots.json')

  if (!existsSync(dbPath)) {
    throw new Error(`SQLite database missing at ${dbPath}. Run "bun run build:db" first.`)
  }
  if (!existsSync(opsSnapshotsPath)) {
    throw new Error(`Clean-room ops snapshot missing at ${opsSnapshotsPath}. Run extract:methodology first.`)
  }

  const report = analyzeMethodology(dbPath, {
    ...(paths.freezeTag ? { freezeTag: paths.freezeTag } : {}),
    opsSnapshotsPath
  })

  if (report.pooledCrossUnitEfficiencyScore !== null) {
    throw new Error('Anti-pooling invariant violated: pooledCrossUnitEfficiencyScore must be null')
  }
  if (!report.opsSnapshot) {
    throw new Error(`Missing ${report.freezeTag} snapshot in data/methodology/ops-snapshots.json`)
  }
  if (!report.zeroPiiCheck.passed) {
    throw new Error(`Zero-PII check failed: ${report.zeroPiiCheck.violations.join('; ')}`)
  }

  const db = new Database(dbPath, { readonly: true })
  try {
    const sessionRows = db
      .query(
        'SELECT session_id, track_type, tick_role, phase_number, step_or_round_id, started_at, active_sensitivity_60s_seconds, active_agentic_seconds, active_sensitivity_300s_seconds, wall_clock_seconds, llm_inference_seconds, tool_execution_seconds, turn_count, tool_call_count, input_tokens, cache_read_tokens, output_tokens, api_cost_proxy_usd_mid, weekly_quota_pct_used, weekly_quota_measurement_basis, git_commits_produced, outcome_status FROM methodology_sessions ORDER BY started_at ASC, session_id ASC'
      )
      .all() as {
      readonly session_id: string
      readonly track_type: string
      readonly tick_role: string
      readonly phase_number: number | null
      readonly step_or_round_id: string | null
      readonly started_at: string
      readonly active_sensitivity_60s_seconds: number
      readonly active_agentic_seconds: number
      readonly active_sensitivity_300s_seconds: number
      readonly wall_clock_seconds: number
      readonly llm_inference_seconds: number
      readonly tool_execution_seconds: number
      readonly turn_count: number
      readonly tool_call_count: number
      readonly input_tokens: number | null
      readonly cache_read_tokens: number | null
      readonly output_tokens: number | null
      readonly api_cost_proxy_usd_mid: number | null
      readonly weekly_quota_pct_used: number | null
      readonly weekly_quota_measurement_basis: string
      readonly git_commits_produced: number
      readonly outcome_status: string
    }[]

    const phaseRows = db
      .query('SELECT * FROM methodology_phase_metrics ORDER BY freeze_tag ASC, phase_number ASC')
      .all() as Record<string, unknown>[]

    const decisionRows = db
      .query('SELECT * FROM methodology_decisions ORDER BY recorded_at ASC, decision_id ASC')
      .all() as Record<string, unknown>[]

    const auditRows = db
      .query(
        'SELECT * FROM v_methodology_quality_audits ORDER BY phase_number ASC, audit_kind ASC, round_or_wave_number ASC, audit_id ASC'
      )
      .all() as Record<string, unknown>[]

    const tracks: string[] = []
    const trackMap = new Map<string, number>()
    const roles: string[] = []
    const roleMap = new Map<string, number>()
    const bases: string[] = []
    const baseMap = new Map<string, number>()
    const outcomes: string[] = []
    const outcomeMap = new Map<string, number>()

    const sessions: CompactSessionTuple[] = sessionRows.map((s) => [
      s.session_id,
      intern(tracks, trackMap, s.track_type),
      intern(roles, roleMap, s.tick_role),
      s.phase_number,
      s.step_or_round_id,
      `${s.started_at.slice(0, 19)}Z`,
      r2(s.active_sensitivity_60s_seconds),
      r2(s.active_agentic_seconds),
      r2(s.active_sensitivity_300s_seconds),
      r2(s.wall_clock_seconds),
      r2(s.llm_inference_seconds),
      r2(s.tool_execution_seconds),
      s.turn_count,
      s.tool_call_count,
      s.input_tokens,
      s.cache_read_tokens,
      s.output_tokens,
      s.api_cost_proxy_usd_mid !== null ? r4(s.api_cost_proxy_usd_mid) : null,
      s.weekly_quota_pct_used !== null ? r4(s.weekly_quota_pct_used) : null,
      intern(bases, baseMap, s.weekly_quota_measurement_basis),
      s.git_commits_produced,
      intern(outcomes, outcomeMap, s.outcome_status)
    ])

    const phaseMetrics: CompactPhaseMetric[] = phaseRows.map((m) => ({
      snapshotId: String(m.snapshot_id ?? ''),
      freezeTag: String(m.freeze_tag ?? ''),
      phaseNumber: Number(m.phase_number ?? 0),
      ringCodes: parseJsonArr<string>(String(m.ring_codes ?? '[]')),
      stepsPlanned: Number(m.steps_planned ?? 0),
      stepsCompleted: Number(m.steps_completed ?? 0),
      tickACount: Number(m.tick_a_count ?? 0),
      tickBCount: Number(m.tick_b_count ?? 0),
      tickAHours: r2(Number(m.tick_a_active_hours ?? 0)),
      tickBHours: r2(Number(m.tick_b_active_hours ?? 0)),
      planHours: r2(Number(m.autonomous_plan_hours ?? 0)),
      implementHours: r2(Number(m.autonomous_implement_hours ?? 0)),
      convergenceHours: r2(Number(m.convergence_active_hours ?? 0)),
      redteamHours: r2(Number(m.redteam_active_hours ?? 0)),
      netActiveHours: r2(Number(m.total_active_agentic_hours ?? 0)),
      overheadHours: r2(Number(m.overhead_and_retry_hours ?? 0)),
      grossActiveHours: r2(Number(m.gross_active_agentic_hours ?? 0)),
      stdIdleHours: r2(Number(m.standardized_2min_idle_hours ?? 0)),
      stdWallHours: r2(Number(m.standardized_2min_total_wall_hours ?? 0)),
      inputTokens: Number(m.total_input_tokens ?? 0),
      cacheReadTokens: Number(m.total_cache_read_tokens ?? 0),
      outputTokens: Number(m.total_output_tokens ?? 0),
      costMidUsd: r2(Number(m.api_cost_proxy_usd_mid ?? 0)),
      quotaObservedPct: r2(Number(m.weekly_quota_pct_observed ?? 0)),
      quotaEstimatedPct: r2(Number(m.weekly_quota_pct_estimated ?? 0)),
      quotaTotalPct: r2(Number(m.weekly_quota_pct_total ?? 0)),
      quotaLowPct: r2(Number(m.weekly_quota_pct_low ?? 0)),
      quotaHighPct: r2(Number(m.weekly_quota_pct_high ?? 0)),
      observedQuotaSessions: Number(m.sessions_with_observed_quota ?? 0),
      redteamRounds: Number(m.redteam_rounds_executed ?? 0),
      defectsFound: Number(m.defects_found_total ?? 0),
      defectsFixed: Number(m.defects_fixed_total ?? 0),
      cellsAudited: Number(m.convergence_cells_audited ?? 0),
      unfilledGaps: Number(m.convergence_unfilled_gaps ?? 0),
      cumulativeRows: Number(m.cumulative_canonical_rows ?? 0),
      cumulativeTables: Number(m.cumulative_registered_tables ?? 0),
      cumulativeSources: Number(m.cumulative_sources ?? 0),
      cumulativeShaVerified: Number(m.cumulative_sources_sha_verified ?? 0),
      cumulativeTests: Number(m.cumulative_tests_passing ?? 0),
      cumulativeDossierWords: Number(m.cumulative_dossier_words ?? 0)
    }))

    const decisions: CompactDecisionRow[] = decisionRows.map((d) => ({
      id: String(d.decision_id ?? ''),
      recordedAt: String(d.recorded_at ?? ''),
      specVersion: String(d.spec_version ?? ''),
      category: String(d.category ?? ''),
      initiator: String(d.initiator ?? ''),
      title: String(d.title ?? ''),
      trigger: String(d.trigger_context ?? ''),
      decision: String(d.decision_taken ?? ''),
      rejected: String(d.alternatives_rejected ?? ''),
      impact: String(d.measurable_impact ?? ''),
      papers: parseJsonArr<string>(String(d.linked_paper_ids ?? '[]')),
      phases: parseJsonArr<number>(String(d.linked_phase_numbers ?? '[]')),
      gitAnchor: typeof d.git_anchor_short === 'string' ? d.git_anchor_short : null
    }))

    const qualityAudits: CompactQualityAuditRow[] = auditRows.map((a) => ({
      id: String(a.audit_id ?? ''),
      phase: Number(a.phase_number ?? 0),
      kind: String(a.audit_kind ?? ''),
      roundOrWave: Number(a.round_or_wave_number ?? 1),
      executedAt: String(a.executed_at ?? ''),
      checksOrCells: Number(a.checks_or_cells_evaluated ?? 0),
      found: Number(a.defects_found_total ?? 0),
      criticalHigh: Number(a.defects_critical_high ?? 0),
      mediumLow: Number(a.defects_medium_low ?? 0),
      fixed: Number(a.defects_fixed ?? 0),
      gaps: Number(a.remaining_unfilled_gaps ?? 0),
      rootCauses: parseJsonArr<string>(String(a.root_cause_categories ?? '[]')),
      ciTests: typeof a.ci_tests_passing === 'number' ? a.ci_tests_passing : null,
      ciAssertions: typeof a.ci_assertions_passing === 'number' ? a.ci_assertions_passing : null,
      notes: String(a.notes ?? '')
    }))

    if (decisions.length < 16) {
      throw new Error(`Expected >= 16 curated decisions, got ${decisions.length}`)
    }
    if (qualityAudits.length < 67) {
      throw new Error(`Expected >= 67 quality audits, got ${qualityAudits.length}`)
    }

    const payload: MethodologyPayload = {
      meta: {
        freezeTag: report.freezeTag,
        generatedAt: report.opsSnapshot.captured_at,
        scopeNotice: METHODOLOGY_SCOPE_NOTICE,
        pooledCrossUnitEfficiencyScore: null,
        counts: {
          sessions: sessions.length,
          phases: phaseMetrics.filter((m) => m.freezeTag === report.freezeTag).length,
          decisions: decisions.length,
          qualityAudits: qualityAudits.length,
          inventories: report.opsSnapshot.pillar_5_qa_convergence.inventories_count
        }
      },
      opsSnapshot: report.opsSnapshot,
      dicts: { tracks, roles, bases, outcomes },
      sessions,
      phaseMetrics,
      decisions,
      qualityAudits,
      auditRollup: {
        totals: report.totals,
        tickDistributions: report.tickDistributions,
        prismaFunnel: report.prismaFunnel,
        qaSummary: report.qaSummary,
        decisionsSummary: report.decisionsSummary
      }
    }

    const serialized = JSON.stringify(payload)
    const forbiddenHits = findForbiddenPatternHits(serialized)
    if (forbiddenHits.length > 0) {
      throw new Error(`Forbidden pattern(s) in methodology.json: ${forbiddenHits.join(', ')}`)
    }
    if (ZERO_PII_EMAIL_RE.test(serialized)) {
      throw new Error('Zero-PII email leak detected in methodology.json')
    }
    if (ZERO_PII_SECRET_RE.test(serialized)) {
      throw new Error('Zero-PII prompt/secret marker detected in methodology.json')
    }

    return payload
  } finally {
    db.close()
  }
}

/**
 * Helper to verify zero-PII & clean-room byte equality against an existing serialized file.
 */
export const readOpsSnapshotCount = (opsPath: string): number => {
  if (!existsSync(opsPath)) return 0
  const parsed = JSON.parse(readFileSync(opsPath, 'utf-8')) as unknown[]
  return Array.isArray(parsed) ? parsed.length : 0
}
