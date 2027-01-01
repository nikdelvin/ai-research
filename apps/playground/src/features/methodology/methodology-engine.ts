import type {
  CompactDecisionRow,
  CompactPhaseMetric,
  CompactQualityAuditRow,
  MethodologyPayload
} from '@data/builders/methodology'
import { rowsToCsv } from '@lib/csv-export'
import type { TurnGapCap } from './url-state'

export interface UnpackedSession {
  readonly sessionId: string
  readonly trackType: string
  readonly tickRole: string
  readonly phase: number | null
  readonly stepOrRound: string | null
  readonly startedAt: string
  readonly s60: number
  readonly s180: number
  readonly s300: number
  readonly wallSeconds: number
  readonly llmSeconds: number
  readonly toolSeconds: number
  readonly turns: number
  readonly toolCalls: number
  readonly inputTokens: number | null
  readonly cacheReadTokens: number | null
  readonly outputTokens: number | null
  readonly costMidUsd: number | null
  readonly quotaPct: number | null
  readonly quotaBasis: string
  readonly commits: number
  readonly outcome: string
  readonly isProductive: boolean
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

export const unpackSessions = (payload: MethodologyPayload): UnpackedSession[] => {
  const { tracks, roles, bases, outcomes } = payload.dicts
  return payload.sessions.map((t) => {
    const role = roles[t[2]] ?? 'unknown'
    const outcome = outcomes[t[21]] ?? 'unknown'
    return {
      sessionId: t[0],
      trackType: tracks[t[1]] ?? 'unknown',
      tickRole: role,
      phase: t[3],
      stepOrRound: t[4],
      startedAt: t[5],
      s60: t[6],
      s180: t[7],
      s300: t[8],
      wallSeconds: t[9],
      llmSeconds: t[10],
      toolSeconds: t[11],
      turns: t[12],
      toolCalls: t[13],
      inputTokens: t[14],
      cacheReadTokens: t[15],
      outputTokens: t[16],
      costMidUsd: t[17],
      quotaPct: t[18],
      quotaBasis: bases[t[19]] ?? 'uncalibrated_missing',
      commits: t[20],
      outcome,
      isProductive:
        outcome === 'completed' && (role === 'tick_a_plan' || role === 'tick_b_implement' || role === 'checkpoint')
    }
  })
}

export const activeSecondsForCap = (s: UnpackedSession, cap: TurnGapCap): number =>
  cap === '60' ? s.s60 : cap === '300' ? s.s300 : s.s180

export const computeActiveHoursForCap = (
  sessions: readonly UnpackedSession[],
  cap: TurnGapCap
): { readonly netHours: number; readonly overheadHours: number; readonly grossHours: number } => {
  let netSec = 0
  let overSec = 0
  for (const s of sessions) {
    const sec = activeSecondsForCap(s, cap)
    if (s.isProductive) netSec += sec
    else overSec += sec
  }
  const netHours = r2(netSec / 3600)
  const overheadHours = r2(overSec / 3600)
  return { netHours, overheadHours, grossHours: r2(netHours + overheadHours) }
}

export const computeTickDistributions = (sessions: readonly UnpackedSession[], cap: TurnGapCap = '180') => {
  const prod = sessions.filter((s) => s.isProductive)
  const roles: readonly ('tick_a_plan' | 'tick_b_implement' | 'checkpoint')[] = [
    'tick_a_plan',
    'tick_b_implement',
    'checkpoint'
  ]
  return roles.map((role) => {
    const subset = prod.filter((s) => s.tickRole === role)
    const mins = subset.map((s) => activeSecondsForCap(s, cap) / 60)
    const totalSec = subset.reduce((acc, s) => acc + activeSecondsForCap(s, cap), 0)
    return {
      role,
      count: subset.length,
      meanMin: r2(mins.reduce((a, b) => a + b, 0) / Math.max(1, mins.length)),
      medianMin: r2(median(mins)),
      p90Min: r2(percentile(mins, 90)),
      totalActiveHours: r2(totalSec / 3600)
    }
  })
}

export const computeHybridQuotaSummary = (sessions: readonly UnpackedSession[]) => {
  let observedPct = 0
  let estimatedPct = 0
  let observedCount = 0
  let estimatedCount = 0
  for (const s of sessions) {
    const q = s.quotaPct ?? 0
    if (s.quotaBasis === 'observed_gate_delta') {
      observedPct += q
      observedCount += 1
    } else if (s.quotaBasis === 'calibrated_2factor_estimate') {
      estimatedPct += q
      estimatedCount += 1
    }
  }
  const rObs = r2(observedPct)
  const rEst = r2(estimatedPct)
  return {
    observedPct: rObs,
    estimatedPct: rEst,
    totalPct: r2(observedPct + estimatedPct),
    observedCount,
    estimatedCount,
    cacheHitRatio: (() => {
      const inT = sessions.reduce((a, s) => a + (s.inputTokens ?? 0), 0)
      const cT = sessions.reduce((a, s) => a + (s.cacheReadTokens ?? 0), 0)
      return inT + cT > 0 ? r4(cT / (inT + cT)) : 0
    })()
  }
}

export interface DefectDecayPoint {
  readonly phase: number
  readonly rounds: number
  readonly checksRun: number
  readonly defectsFound: number
  readonly defectsFixed: number
  readonly criticalHigh: number
  readonly mediumLow: number
  readonly remainingGaps: number
}

export const computeDefectDecayByPhase = (audits: readonly CompactQualityAuditRow[]): DefectDecayPoint[] => {
  const map = new Map<number, DefectDecayPoint>()
  for (const a of audits) {
    if (a.kind !== 'redteam_round') continue
    const prev = map.get(a.phase) ?? {
      phase: a.phase,
      rounds: 0,
      checksRun: 0,
      defectsFound: 0,
      defectsFixed: 0,
      criticalHigh: 0,
      mediumLow: 0,
      remainingGaps: 0
    }
    map.set(a.phase, {
      phase: a.phase,
      rounds: prev.rounds + 1,
      checksRun: prev.checksRun + a.checksOrCells,
      defectsFound: prev.defectsFound + a.found,
      defectsFixed: prev.defectsFixed + a.fixed,
      criticalHigh: prev.criticalHigh + a.criticalHigh,
      mediumLow: prev.mediumLow + a.mediumLow,
      remainingGaps: prev.remainingGaps + a.gaps
    })
  }
  return [...map.values()].sort((a, b) => a.phase - b.phase)
}

export const computePhaseHoursFromSessions = (
  sessions: readonly UnpackedSession[],
  cap: TurnGapCap
): readonly {
  readonly phase: number
  readonly planH: number
  readonly implH: number
  readonly convH: number
  readonly rtH: number
  readonly cpH: number
  readonly overH: number
}[] => {
  const phases = new Set<number>()
  for (const s of sessions) {
    if (s.phase !== null) phases.add(s.phase)
  }
  return [...phases]
    .sort((a, b) => a - b)
    .map((phase) => {
      let plan = 0
      let impl = 0
      let conv = 0
      let rt = 0
      let cp = 0
      let over = 0
      for (const s of sessions) {
        if (s.phase !== phase) continue
        const sec = activeSecondsForCap(s, cap)
        if (!s.isProductive) {
          over += sec
          continue
        }
        if (s.trackType === 'plan_and_grill') plan += sec
        else if (s.trackType === 'implement') impl += sec
        else if (s.trackType.startsWith('convergence_')) conv += sec
        else if (s.trackType.startsWith('redteam_')) rt += sec
        else if (s.trackType === 'checkpoint_report') cp += sec
        else over += sec
      }
      return {
        phase,
        planH: r2(plan / 3600),
        implH: r2(impl / 3600),
        convH: r2(conv / 3600),
        rtH: r2(rt / 3600),
        cpH: r2(cp / 3600),
        overH: r2(over / 3600)
      }
    })
}

export const formatBytesCompact = (bytes: number): string => {
  if (bytes >= 1_000_000_000) return `${(bytes / 1_000_000_000).toFixed(2)} GB`
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(2)} MB`
  if (bytes >= 1_000) return `${(bytes / 1_000).toFixed(1)} KB`
  return `${bytes} B`
}

export const buildSessionsCsv = (rows: readonly UnpackedSession[]): string =>
  rowsToCsv(
    rows.map((r) => ({
      session_id: r.sessionId,
      phase: r.phase,
      step_or_round: r.stepOrRound,
      track_type: r.trackType,
      tick_role: r.tickRole,
      started_at: r.startedAt,
      active_60s_sec: r.s60,
      active_180s_sec: r.s180,
      active_300s_sec: r.s300,
      input_tokens: r.inputTokens,
      cache_read_tokens: r.cacheReadTokens,
      output_tokens: r.outputTokens,
      api_cost_mid_usd: r.costMidUsd,
      weekly_quota_pct: r.quotaPct,
      quota_basis: r.quotaBasis,
      commits: r.commits,
      outcome: r.outcome
    }))
  )

export const buildAuditsCsv = (rows: readonly CompactQualityAuditRow[]): string =>
  rowsToCsv(
    rows.map((r) => ({
      audit_id: r.id,
      phase: r.phase,
      audit_kind: r.kind,
      round_or_wave: r.roundOrWave,
      executed_at: r.executedAt,
      checks_or_cells: r.checksOrCells,
      defects_found: r.found,
      critical_high: r.criticalHigh,
      medium_low: r.mediumLow,
      defects_fixed: r.fixed,
      remaining_gaps: r.gaps,
      root_causes: r.rootCauses.join('; '),
      ci_tests: r.ciTests,
      ci_assertions: r.ciAssertions,
      notes: r.notes
    }))
  )

export const buildDecisionsCsv = (rows: readonly CompactDecisionRow[]): string =>
  rowsToCsv(
    rows.map((r) => ({
      decision_id: r.id,
      recorded_at: r.recordedAt,
      spec_version: r.specVersion,
      category: r.category,
      initiator: r.initiator,
      title: r.title,
      measurable_impact: r.impact,
      git_anchor: r.gitAnchor,
      phases: r.phases.join('; '),
      papers: r.papers.join('; ')
    }))
  )

export const buildPhasesCsv = (rows: readonly CompactPhaseMetric[]): string =>
  rowsToCsv(
    rows.map((r) => ({
      snapshot_id: r.snapshotId,
      freeze_tag: r.freezeTag,
      phase: r.phaseNumber,
      steps_completed: r.stepsCompleted,
      steps_planned: r.stepsPlanned,
      tick_a_count: r.tickACount,
      tick_b_count: r.tickBCount,
      net_active_hours: r.netActiveHours,
      overhead_hours: r.overheadHours,
      std_wall_hours: r.stdWallHours,
      cost_mid_usd: r.costMidUsd,
      quota_observed_pct: r.quotaObservedPct,
      quota_estimated_pct: r.quotaEstimatedPct,
      quota_total_pct: r.quotaTotalPct,
      rt_rounds: r.redteamRounds,
      defects_found: r.defectsFound,
      defects_fixed: r.defectsFixed,
      cells_audited: r.cellsAudited,
      unfilled_gaps: r.unfilledGaps
    }))
  )
