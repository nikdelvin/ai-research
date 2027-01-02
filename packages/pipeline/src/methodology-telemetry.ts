import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { extname, join } from 'node:path'
import {
  type MethodologyFreezeTag,
  type MethodologyOpsSnapshot,
  MethodologyOpsSnapshotFileSchema,
  MethodologyOpsSnapshotSchema,
  type MethodologyOutcomeStatus,
  type MethodologyPhaseMetric,
  MethodologyPhaseMetricSchema,
  type MethodologyQualityAudit,
  MethodologyQualityAuditSchema,
  type MethodologyQuotaBasis,
  type MethodologyRootCauseCategory,
  type MethodologySession,
  MethodologySessionSchema,
  type MethodologyTickRole,
  type MethodologyTrackType,
  type RingCode
} from '@ai-research/schema'

const INTERACTIVE_CONVS = {
  c1: '6516e979-05ff-4cd6-98ed-1ef2ad2fc5ef',
  c2: 'f5052eac-1179-4686-97ac-6e4bb6d0b44e',
  c3: 'dd2bf900-2674-421a-a544-192d7a14e718',
  c4: 'f2b4f32f-4bbf-4efc-a6ba-43f2f6c1746c'
} as const

const SIDECAR_PROJECT_ID = 'fb7af3b4-048c-47d3-a446-62808993c03e'
const LIVE_2MIN_CRON_CUTOFF_MS = Date.parse('2026-12-29T17:00:00.000Z')
const DEFAULT_2MIN_IDLE_MEAN_SEC = 60

/**
 * Empirical weekly-quota calibration constants derived from pure ai-research
 * live `agy usage --json` windows (2026-12-28T22:47Z - 2026-12-30T02:48Z,
 * zero other projects active, exact 4.000x weekly:5h bucket ratio).
 */
export const QUOTA_CAL_HEAVY_PCT_PER_MID_USD = 0.1531978
export const QUOTA_CAL_LIGHT_PCT_PER_MID_USD = 0.3082807
export const QUOTA_CAL_1F_HIGH_BUDGET_USD = 564.43
export const QUOTA_CAL_1F_LOW_BUDGET_USD = 486.94
export const QUOTA_CAL_UNCERTAINTY_REL = 0.12

export interface QuotaLogEntry {
  readonly ts: string
  readonly rem_5h: number
  readonly rem_weekly: number
  readonly reset_5h: string | null
  readonly reset_weekly: string | null
  readonly action: string
  readonly stage?: string | null
  readonly phase?: number | null
  readonly step_id?: string | null
}

export interface SessionQuotaMeasurement {
  readonly pctUsed: number | null
  readonly pctLow: number | null
  readonly pctHigh: number | null
  readonly basis: MethodologyQuotaBasis
  readonly remWeeklyAtStart: number | null
  readonly rem5hAtStart: number | null
}

const PHASE_RINGS: Readonly<Record<number, readonly RingCode[]>> = {
  0: ['1A', 'M'],
  1: ['1A', '1B'],
  2: ['1A'],
  3: ['1B'],
  4: ['2', '4'],
  5: ['2B'],
  6: ['3B'],
  7: ['3'],
  8: ['3C'],
  9: ['3D'],
  10: ['2C'],
  11: ['2D'],
  12: ['1A', '1B', '2', '2B', '2C', '2D', '3', '3B', '3C', '3D', '4', 'X', 'M'],
  13: ['X', 'M']
}

const PHASE_STEPS_PLANNED: Readonly<Record<number, number>> = {
  0: 1,
  1: 1,
  2: 15,
  3: 14,
  4: 32,
  5: 9,
  6: 6,
  7: 6,
  8: 6,
  9: 6,
  10: 10,
  11: 9,
  12: 16,
  13: 29
}

export interface TranscriptEvent {
  readonly step_index: number
  readonly type: string
  readonly created_at?: string
  readonly content?: string
  readonly model?: string
  readonly input_tokens?: number
  readonly cache_read_tokens?: number
  readonly output_tokens?: number
  readonly tool_calls?: readonly {
    readonly name?: string
    readonly args?: Record<string, unknown>
  }[]
}

export interface ModelTokenUsage {
  inputTokens: number
  cacheReadTokens: number
  outputTokens: number
}

export interface TurnBoundedMetrics {
  readonly startedAt: string
  readonly endedAt: string
  readonly wallClockSeconds: number
  readonly activeAgenticSeconds: number
  readonly activeSensitivity60sSeconds: number
  readonly activeSensitivity300sSeconds: number
  readonly llmInferenceSeconds: number
  readonly toolExecutionSeconds: number
  readonly idleExcludedSeconds: number
  readonly turnCount: number
  readonly toolCallCount: number
  readonly subagentSpawnCount: number
  readonly modelsUsed: readonly string[]
  readonly inputTokens: number | null
  readonly cacheReadTokens: number | null
  readonly outputTokens: number | null
  readonly cacheHitRatio: number | null
  readonly apiCostProxy: { readonly low: number | null; readonly mid: number | null; readonly high: number | null }
  readonly heavyMidUsd: number
  readonly lightMidUsd: number
}

const round6 = (n: number): number => Math.round(n * 1_000_000) / 1_000_000
const round4 = (n: number): number => Math.round(n * 10_000) / 10_000
const round2 = (n: number): number => Math.round(n * 100) / 100

export const shaSessionId = (rawKey: string): string =>
  `sess-${createHash('sha256').update(rawKey).digest('hex').slice(0, 12)}`

const isLightModel = (model: string): boolean => /helium|flash|lite/i.test(model)

/**
 * Splits mid-tier API-cost proxy USD into heavy (pro/neon/orchestrator) vs. light (helium/flash/lite)
 * buckets for 2-factor weekly-quota calibration.
 */
export const computeHeavyLightMidUsd = (
  usageByModel: ReadonlyMap<string, ModelTokenUsage>
): { readonly heavyMidUsd: number; readonly lightMidUsd: number } => {
  let heavyMidUsd = 0
  let lightMidUsd = 0
  for (const [model, usage] of usageByModel.entries()) {
    const total = usage.inputTokens + usage.cacheReadTokens + usage.outputTokens
    if (total <= 0) continue
    if (isLightModel(model)) {
      lightMidUsd += (usage.inputTokens * 0.6 + usage.cacheReadTokens * 0.06 + usage.outputTokens * 3.5) / 1e6
    } else {
      heavyMidUsd += (usage.inputTokens * 2.5 + usage.cacheReadTokens * 0.25 + usage.outputTokens * 15.0) / 1e6
    }
  }
  return { heavyMidUsd: round4(heavyMidUsd), lightMidUsd: round4(lightMidUsd) }
}

/**
 * Estimates weekly quota percentage consumed using the empirically calibrated 2-factor
 * heavy/light model-mix OLS fit, bounded by ±12% relative error and 1-factor macro windows.
 */
export const estimateWeeklyQuotaPct = (heavyMidUsd: number, lightMidUsd: number): SessionQuotaMeasurement => {
  const totalMid = heavyMidUsd + lightMidUsd
  if (!Number.isFinite(totalMid) || totalMid <= 0) {
    return {
      pctUsed: null,
      pctLow: null,
      pctHigh: null,
      basis: 'uncalibrated_missing',
      remWeeklyAtStart: null,
      rem5hAtStart: null
    }
  }
  const rawPct = QUOTA_CAL_HEAVY_PCT_PER_MID_USD * heavyMidUsd + QUOTA_CAL_LIGHT_PCT_PER_MID_USD * lightMidUsd
  const oneFactorLow = totalMid * (100 / QUOTA_CAL_1F_HIGH_BUDGET_USD)
  const oneFactorHigh = totalMid * (100 / QUOTA_CAL_1F_LOW_BUDGET_USD)
  const pctUsed = Math.min(100, round4(rawPct))
  const pctLow = Math.max(
    0,
    Math.min(pctUsed, round4(Math.min(rawPct * (1 - QUOTA_CAL_UNCERTAINTY_REL), oneFactorLow)))
  )
  const pctHigh = Math.min(
    100,
    Math.max(pctUsed, round4(Math.max(rawPct * (1 + QUOTA_CAL_UNCERTAINTY_REL), oneFactorHigh)))
  )
  return {
    pctUsed,
    pctLow,
    pctHigh,
    basis: 'calibrated_2factor_estimate',
    remWeeklyAtStart: null,
    rem5hAtStart: null
  }
}

/**
 * Loads append-only `gate.sh` quota snapshot logs sorted ascending by timestamp.
 */
export const loadQuotaLog = (quotaLogPath: string): QuotaLogEntry[] => {
  if (!existsSync(quotaLogPath)) return []
  const raw = readFileSync(quotaLogPath, 'utf-8').trim()
  if (!raw) return []
  const entries: QuotaLogEntry[] = []
  for (const line of raw.split('\n')) {
    if (!line.trim()) continue
    try {
      const obj = JSON.parse(line) as Partial<QuotaLogEntry>
      if (
        typeof obj.ts === 'string' &&
        Number.isFinite(Date.parse(obj.ts)) &&
        typeof obj.rem_5h === 'number' &&
        Number.isFinite(obj.rem_5h) &&
        typeof obj.rem_weekly === 'number' &&
        Number.isFinite(obj.rem_weekly) &&
        typeof obj.action === 'string'
      ) {
        entries.push({
          ts: obj.ts,
          rem_5h: obj.rem_5h,
          rem_weekly: obj.rem_weekly,
          reset_5h: typeof obj.reset_5h === 'string' ? obj.reset_5h : null,
          reset_weekly: typeof obj.reset_weekly === 'string' ? obj.reset_weekly : null,
          action: obj.action,
          stage: typeof obj.stage === 'string' ? obj.stage : null,
          phase: typeof obj.phase === 'number' ? obj.phase : null,
          step_id: typeof obj.step_id === 'string' ? obj.step_id : null
        })
      }
    } catch {
      // skip malformed log line
    }
  }
  return entries.sort((a, b) => Date.parse(a.ts) - Date.parse(b.ts))
}

/**
 * Matches a tick's start/end timestamps against consecutive `gate.sh` quota snapshots
 * to obtain exact observed weekly-limit percentage deltas (with 5h/4 fallback across weekly resets).
 */
export const matchQuotaLogToSession = (
  startedAt: string,
  endedAt: string,
  quotaLog: readonly QuotaLogEntry[],
  fallbackEstimate: SessionQuotaMeasurement
): SessionQuotaMeasurement => {
  const startMs = Date.parse(startedAt)
  const endMs = Date.parse(endedAt)
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || quotaLog.length === 0) {
    return fallbackEstimate
  }

  let qStart: QuotaLogEntry | null = null
  let qStartMs = -1
  for (const entry of quotaLog) {
    if (entry.action !== 'open') continue
    const tsMs = Date.parse(entry.ts)
    if (tsMs >= startMs - 180_000 && tsMs <= startMs + 30_000) {
      qStart = entry
      qStartMs = tsMs
    }
  }
  if (!qStart) return fallbackEstimate

  const remWeeklyAtStart = Math.min(1, Math.max(0, round6(qStart.rem_weekly)))
  const rem5hAtStart = Math.min(1, Math.max(0, round6(qStart.rem_5h)))

  let qEnd: QuotaLogEntry | null = null
  for (const entry of quotaLog) {
    const tsMs = Date.parse(entry.ts)
    if (tsMs > qStartMs && tsMs >= endMs - 15_000 && tsMs <= endMs + 300_000) {
      qEnd = entry
      break
    }
  }

  if (qEnd) {
    let deltaPct: number | null = null
    if (
      qStart.reset_weekly !== null &&
      qStart.reset_weekly === qEnd.reset_weekly &&
      qEnd.rem_weekly <= qStart.rem_weekly
    ) {
      deltaPct = (qStart.rem_weekly - qEnd.rem_weekly) * 100
    } else if (
      qStart.reset_weekly !== qEnd.reset_weekly &&
      qStart.reset_5h !== null &&
      qStart.reset_5h === qEnd.reset_5h &&
      qEnd.rem_5h <= qStart.rem_5h
    ) {
      deltaPct = ((qStart.rem_5h - qEnd.rem_5h) / 4) * 100
    }
    if (deltaPct !== null && Number.isFinite(deltaPct) && deltaPct >= 0 && deltaPct <= 100) {
      const v = round4(deltaPct)
      return {
        pctUsed: v,
        pctLow: v,
        pctHigh: v,
        basis: 'observed_gate_delta',
        remWeeklyAtStart,
        rem5hAtStart
      }
    }
  }

  return {
    ...fallbackEstimate,
    remWeeklyAtStart,
    rem5hAtStart
  }
}

/**
 * Estimates API-equivalent USD cost proxy bands from per-model token usage
 * using transparent low/mid/high per-1M-token rate cards.
 */
export const estimateApiCostProxyUsd = (
  usageByModel: ReadonlyMap<string, ModelTokenUsage>
): { readonly low: number | null; readonly mid: number | null; readonly high: number | null } => {
  let sawAny = false
  let low = 0
  let mid = 0
  let high = 0
  for (const [model, usage] of usageByModel.entries()) {
    const total = usage.inputTokens + usage.cacheReadTokens + usage.outputTokens
    if (total <= 0) continue
    sawAny = true
    const rate: {
      readonly low: readonly [number, number, number]
      readonly mid: readonly [number, number, number]
      readonly high: readonly [number, number, number]
    } = isLightModel(model)
      ? {
          low: [0.3, 0.03, 2.5],
          mid: [0.6, 0.06, 3.5],
          high: [1.25, 0.125, 6.0]
        }
      : {
          low: [1.25, 0.125, 10.0],
          mid: [2.5, 0.25, 15.0],
          high: [5.0, 0.5, 25.0]
        }
    const [loIn, loCa, loOut] = rate.low
    const [mdIn, mdCa, mdOut] = rate.mid
    const [hiIn, hiCa, hiOut] = rate.high
    low += (usage.inputTokens * loIn + usage.cacheReadTokens * loCa + usage.outputTokens * loOut) / 1e6
    mid += (usage.inputTokens * mdIn + usage.cacheReadTokens * mdCa + usage.outputTokens * mdOut) / 1e6
    high += (usage.inputTokens * hiIn + usage.cacheReadTokens * hiCa + usage.outputTokens * hiOut) / 1e6
  }
  if (!sawAny) return { low: null, mid: null, high: null }
  const rLow = round4(low)
  const rMid = Math.max(rLow, round4(mid))
  const rHigh = Math.max(rMid, round4(high))
  return { low: rLow, mid: rMid, high: rHigh }
}

/**
 * Computes calibrated 2-minute run-lock cron scheduler idle wait and theoretical bounds.
 */
export const computeStandardized2MinIdle = (
  observedGapSec: number | null,
  isLive2MinCron: boolean
): { readonly idleSec: number; readonly minSec: number; readonly maxSec: number } => {
  const idleSec =
    isLive2MinCron &&
    observedGapSec !== null &&
    Number.isFinite(observedGapSec) &&
    observedGapSec >= 0 &&
    observedGapSec <= 180
      ? Math.round(observedGapSec)
      : DEFAULT_2MIN_IDLE_MEAN_SEC
  return {
    idleSec,
    minSec: 0,
    maxSec: Math.max(120, idleSec)
  }
}

/**
 * Computes strict turn-bounded active agentic durations excluding human reading/think gaps
 * (`USER_INPUT` and `ask_question` answer waits), with 60s / 180s / 300s inter-event caps.
 */
export const computeTurnBoundedDurations = (
  events: readonly TranscriptEvent[],
  fallbackStartIso = '2026-12-24T00:00:00.000Z'
): TurnBoundedMetrics => {
  const sorted = [...events].sort((a, b) => a.step_index - b.step_index)
  let s60 = 0
  let s180 = 0
  let s300 = 0
  let llmSec = 0
  let toolSec = 0
  let turnCount = 0
  let toolCallCount = 0
  let subagentSpawnCount = 0
  let inTok = 0
  let cacheTok = 0
  let outTok = 0
  let sawTokens = false
  const usageByModel = new Map<string, ModelTokenUsage>()
  const models = new Set<string>()
  const timestamps: number[] = []
  let prevT: number | null = null

  for (const o of sorted) {
    const modelName = o.model && o.model.trim().length >= 2 ? o.model.trim() : null
    if (modelName) models.add(modelName)
    if (o.type === 'PLANNER_RESPONSE') turnCount += 1
    if (Array.isArray(o.tool_calls)) {
      toolCallCount += o.tool_calls.length
      for (const tc of o.tool_calls) {
        if (tc.name === 'invoke_subagent') subagentSpawnCount += 1
      }
    }
    const iT =
      typeof o.input_tokens === 'number' && Number.isFinite(o.input_tokens)
        ? Math.max(0, Math.round(o.input_tokens))
        : 0
    const cT =
      typeof o.cache_read_tokens === 'number' && Number.isFinite(o.cache_read_tokens)
        ? Math.max(0, Math.round(o.cache_read_tokens))
        : 0
    const oT =
      typeof o.output_tokens === 'number' && Number.isFinite(o.output_tokens)
        ? Math.max(0, Math.round(o.output_tokens))
        : 0
    if (
      typeof o.input_tokens === 'number' ||
      typeof o.cache_read_tokens === 'number' ||
      typeof o.output_tokens === 'number'
    ) {
      sawTokens = true
      inTok += iT
      cacheTok += cT
      outTok += oT
      const key = modelName ?? 'unknown-model'
      const cur = usageByModel.get(key) ?? { inputTokens: 0, cacheReadTokens: 0, outputTokens: 0 }
      cur.inputTokens += iT
      cur.cacheReadTokens += cT
      cur.outputTokens += oT
      usageByModel.set(key, cur)
    }

    const t = Date.parse(o.created_at ?? '')
    if (!Number.isFinite(t)) continue
    timestamps.push(t)
    const content = String(o.content ?? '')
    const isHumanWaitEnd = o.type === 'USER_INPUT' || (o.type === 'GENERIC' && content.includes('\nA1:'))
    if (prevT !== null && !isHumanWaitEnd) {
      const dt = (t - prevT) / 1000
      if (dt > 0) {
        const c60 = Math.min(dt, 60)
        const c180 = Math.min(dt, 180)
        const c300 = Math.min(dt, 300)
        s60 += c60
        s180 += c180
        s300 += c300
        if (o.type === 'PLANNER_RESPONSE') {
          llmSec += c180
        } else {
          toolSec += c180
        }
      }
    }
    prevT = t
  }

  timestamps.sort((a, b) => a - b)
  const startMs = timestamps[0] ?? Date.parse(fallbackStartIso)
  const endMs = timestamps.at(-1) ?? startMs
  const spanSec = Math.max(0, (endMs - startMs) / 1000)

  const active60 = round2(s60)
  const active180 = Math.max(active60, round2(s180))
  const active300 = Math.max(active180, round2(s300))
  const wallClock = Math.max(round2(spanSec), active300)
  const idleExcluded = round2(Math.max(0, wallClock - active180))
  const totalInAndCache = inTok + cacheTok

  const { heavyMidUsd, lightMidUsd } = computeHeavyLightMidUsd(usageByModel)
  return {
    startedAt: new Date(startMs).toISOString(),
    endedAt: new Date(endMs).toISOString(),
    wallClockSeconds: wallClock,
    activeAgenticSeconds: active180,
    activeSensitivity60sSeconds: active60,
    activeSensitivity300sSeconds: active300,
    llmInferenceSeconds: round2(llmSec),
    toolExecutionSeconds: round2(toolSec),
    idleExcludedSeconds: idleExcluded,
    turnCount,
    toolCallCount,
    subagentSpawnCount,
    modelsUsed: models.size > 0 ? [...models].sort() : ['unknown-model'],
    inputTokens: sawTokens ? inTok : null,
    cacheReadTokens: sawTokens ? cacheTok : null,
    outputTokens: sawTokens ? outTok : null,
    cacheHitRatio: sawTokens && totalInAndCache > 0 ? round4(cacheTok / totalInAndCache) : null,
    apiCostProxy: estimateApiCostProxyUsd(usageByModel),
    heavyMidUsd,
    lightMidUsd
  }
}

const loadTranscript = (brainRoot: string, convId: string): TranscriptEvent[] => {
  const fullPath = join(brainRoot, convId, '.system_generated/logs/transcript_full.jsonl')
  const compactPath = join(brainRoot, convId, '.system_generated/logs/transcript.jsonl')
  const target = existsSync(fullPath) ? fullPath : existsSync(compactPath) ? compactPath : null
  if (!target) return []
  return readFileSync(target, 'utf-8')
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((ln) => {
      try {
        return JSON.parse(ln) as TranscriptEvent
      } catch {
        return null
      }
    })
    .filter((e): e is TranscriptEvent => e !== null)
}

interface InteractiveUnitWindow {
  readonly convKey: keyof typeof INTERACTIVE_CONVS
  readonly phase: number | null
  readonly stepId: string
  readonly startStep: number
  readonly planEndStep: number | null
  readonly endStep: number
  readonly tickATrack?: MethodologyTrackType
  readonly tickBTrack?: MethodologyTrackType
  readonly isOps?: boolean
  readonly note: string
}

const INTERACTIVE_WINDOWS: readonly InteractiveUnitWindow[] = [
  {
    convKey: 'c1',
    phase: 0,
    stepId: 'P0.01',
    startStep: 0,
    planEndStep: 116,
    endStep: 179,
    note: 'Phase 0 master specification & governance bootstrap.'
  },
  {
    convKey: 'c1',
    phase: 1,
    stepId: 'P1.01',
    startStep: 180,
    planEndStep: 197,
    endStep: 474,
    note: 'Phase 1 workspace, schemas, SQLite/Parquet & roadmap system.'
  },
  {
    convKey: 'c2',
    phase: 2,
    stepId: 'P2.01',
    startStep: 0,
    planEndStep: 49,
    endStep: 105,
    note: 'Phase 2 ingestion harness & sync CLI.'
  },
  {
    convKey: 'c2',
    phase: 2,
    stepId: 'P2.02',
    startStep: 106,
    planEndStep: 144,
    endStep: 228,
    note: 'Epoch notable/all models adapter.'
  },
  {
    convKey: 'c2',
    phase: 2,
    stepId: 'P2.03',
    startStep: 229,
    planEndStep: 256,
    endStep: 311,
    note: 'Epoch benchmarks & ECI adapter.'
  },
  {
    convKey: 'c2',
    phase: 2,
    stepId: 'P2.04',
    startStep: 312,
    planEndStep: 325,
    endStep: 362,
    note: 'OpenRouter live catalog adapter.'
  },
  {
    convKey: 'c2',
    phase: 2,
    stepId: 'P2.05',
    startStep: 363,
    planEndStep: 375,
    endStep: 502,
    note: 'Models.dev catalog adapter.'
  },
  {
    convKey: 'c2',
    phase: 2,
    stepId: 'P2.06',
    startStep: 503,
    planEndStep: 541,
    endStep: 617,
    note: 'LiteLLM 14-quarter historical pricing backfill.'
  },
  {
    convKey: 'c2',
    phase: null,
    stepId: 'EXP-ROBOTICS',
    startStep: 618,
    planEndStep: null,
    endStep: 748,
    isOps: true,
    note: 'Cross-phase Ring 2B/3B roadmap expansion.'
  },
  {
    convKey: 'c2',
    phase: 2,
    stepId: 'P2.07',
    startStep: 749,
    planEndStep: 770,
    endStep: 885,
    note: 'LMArena historical leaderboard adapter.'
  },
  {
    convKey: 'c2',
    phase: null,
    stepId: 'EXP-SYNTHESIS',
    startStep: 886,
    planEndStep: null,
    endStep: 961,
    isOps: true,
    note: 'Cross-phase Ring X synthesis roadmap expansion.'
  },
  {
    convKey: 'c2',
    phase: 2,
    stepId: 'P2.08',
    startStep: 962,
    planEndStep: 1025,
    endStep: 1145,
    note: 'SWE-bench & Terminal-Bench adapter.'
  },
  {
    convKey: 'c2',
    phase: 2,
    stepId: 'P2.09',
    startStep: 1146,
    planEndStep: 1183,
    endStep: 1243,
    note: 'ARC Prize ARC-AGI-1/2/3 adapter.'
  },
  {
    convKey: 'c2',
    phase: 2,
    stepId: 'P2.10',
    startStep: 1244,
    planEndStep: 1277,
    endStep: 1421,
    note: 'OSWorld-Verified & GUI benchmarks adapter.'
  },
  {
    convKey: 'c2',
    phase: 2,
    stepId: 'P2.11',
    startStep: 1422,
    planEndStep: 1463,
    endStep: 1522,
    note: 'METR horizon, RE-Bench & OSS RCTs adapter.'
  },
  {
    convKey: 'c2',
    phase: 2,
    stepId: 'P2.12',
    startStep: 1523,
    planEndStep: 1570,
    endStep: 1747,
    note: 'EvalEval EEE aggregate scores adapter.'
  },
  {
    convKey: 'c2',
    phase: 2,
    stepId: 'P2.13',
    startStep: 1748,
    planEndStep: 1789,
    endStep: 1868,
    note: 'Frontier holdouts & RSI suites adapter.'
  },
  {
    convKey: 'c2',
    phase: 2,
    stepId: 'P2.14',
    startStep: 1869,
    planEndStep: 1893,
    endStep: 1997,
    note: 'HF open model cards & arXiv/OpenAlex adapter.'
  },
  {
    convKey: 'c2',
    phase: 2,
    stepId: 'P2.15',
    startStep: 1998,
    planEndStep: 2027,
    endStep: 2104,
    note: 'Ring 1A empirical theory validation.'
  },
  {
    convKey: 'c2',
    phase: 2,
    stepId: 'P2-RT1',
    startStep: 2105,
    planEndStep: 2141,
    endStep: 2380,
    tickATrack: 'redteam_audit_plan',
    tickBTrack: 'redteam_fix',
    note: 'Phase 2 red-team round 1 (10-vector audit).'
  },
  {
    convKey: 'c2',
    phase: 2,
    stepId: 'P2-RT2',
    startStep: 2381,
    planEndStep: 2418,
    endStep: 2746,
    tickATrack: 'redteam_audit_plan',
    tickBTrack: 'redteam_fix',
    note: 'Phase 2 red-team rounds 2–5 remediation.'
  },
  {
    convKey: 'c2',
    phase: 2,
    stepId: 'P2-CW1',
    startStep: 2747,
    planEndStep: 2775,
    endStep: 3040,
    tickATrack: 'convergence_plan',
    tickBTrack: 'convergence_implement',
    note: 'Phase 2 convergence wave 1 (all-model cards).'
  },
  {
    convKey: 'c2',
    phase: 2,
    stepId: 'P2-CW2',
    startStep: 3041,
    planEndStep: 3060,
    endStep: 3151,
    tickATrack: 'convergence_plan',
    tickBTrack: 'convergence_implement',
    note: 'Phase 2 convergence wave 2 (inventory builder).'
  },
  {
    convKey: 'c2',
    phase: 2,
    stepId: 'P2-CW3',
    startStep: 3152,
    planEndStep: 3189,
    endStep: 3538,
    tickATrack: 'convergence_plan',
    tickBTrack: 'convergence_implement',
    note: 'Phase 2 convergence wave 3 (full inventory completion).'
  },
  {
    convKey: 'c2',
    phase: 2,
    stepId: 'P2-CW4',
    startStep: 3539,
    planEndStep: 3574,
    endStep: 3833,
    tickATrack: 'convergence_plan',
    tickBTrack: 'convergence_implement',
    note: 'Phase 2 convergence wave 4 (zero-gap epistemic engine).'
  },
  {
    convKey: 'c2',
    phase: 2,
    stepId: 'P2-RT3',
    startStep: 3834,
    planEndStep: 3873,
    endStep: 3980,
    tickATrack: 'redteam_audit_plan',
    tickBTrack: 'redteam_fix',
    note: 'Phase 2 red-team round 6 hardening.'
  },
  {
    convKey: 'c2',
    phase: 2,
    stepId: 'P2-RT4',
    startStep: 3981,
    planEndStep: 4018,
    endStep: 4322,
    tickATrack: 'redteam_audit_plan',
    tickBTrack: 'redteam_fix',
    note: 'Phase 2 red-team rounds 7–11 zero-flaw convergence.'
  },
  {
    convKey: 'c3',
    phase: 3,
    stepId: 'P3.01',
    startStep: 0,
    planEndStep: 56,
    endStep: 164,
    note: 'OpenAlex 26-field CC0 adapter.'
  },
  {
    convKey: 'c3',
    phase: 3,
    stepId: 'P3.02',
    startStep: 165,
    planEndStep: 211,
    endStep: 283,
    note: 'CORE 16,260 data providers adapter.'
  },
  {
    convKey: 'c3',
    phase: 3,
    stepId: 'P3.03',
    startStep: 284,
    planEndStep: 310,
    endStep: 369,
    note: 'Scolary tools & bio-bank metadata adapter.'
  },
  {
    convKey: 'c3',
    phase: 3,
    stepId: 'P3.04',
    startStep: 370,
    planEndStep: 385,
    endStep: 508,
    note: 'Software Heritage, GitHub & Stack Exchange.'
  },
  {
    convKey: 'c3',
    phase: 3,
    stepId: 'P3.05',
    startStep: 509,
    planEndStep: 565,
    endStep: 639,
    note: 'Common Crawl & DPI consent attrition.'
  },
  {
    convKey: 'c3',
    phase: 3,
    stepId: 'P3.06',
    startStep: 640,
    planEndStep: 667,
    endStep: 728,
    note: 'Cloudflare Radar, Imperva & C2PA telemetry.'
  },
  {
    convKey: 'c3',
    phase: 3,
    stepId: 'P3.07',
    startStep: 729,
    planEndStep: 785,
    endStep: 894,
    note: 'Open reference corpus mixes.'
  },
  {
    convKey: 'c3',
    phase: 3,
    stepId: 'P3.08',
    startStep: 895,
    planEndStep: 925,
    endStep: 980,
    note: 'Bibliographic & catalog supply ceilings.'
  },
  {
    convKey: 'c3',
    phase: 3,
    stepId: 'P3.09',
    startStep: 981,
    planEndStep: 1002,
    endStep: 1081,
    note: 'Strict E1-E4 training usage evidence ledger.'
  },
  {
    convKey: 'c3',
    phase: 3,
    stepId: 'P3.10',
    startStep: 1082,
    planEndStep: 1108,
    endStep: 1154,
    note: 'Copyright litigation & licensing moats.'
  },
  {
    convKey: 'c3',
    phase: 3,
    stepId: 'P3.11',
    startStep: 1155,
    planEndStep: 1182,
    endStep: 1253,
    note: '28-field token triangulation & Top-5 test.'
  },
  {
    convKey: 'c3',
    phase: 3,
    stepId: 'P3.12',
    startStep: 1254,
    planEndStep: 1270,
    endStep: 1304,
    note: 'AI-slopification & bot-majority internet.'
  },
  {
    convKey: 'c3',
    phase: 3,
    stepId: 'P3.13',
    startStep: 1305,
    planEndStep: 1324,
    endStep: 1375,
    note: 'Wave 3 computer-use telemetry flywheel.'
  },
  {
    convKey: 'c3',
    phase: 3,
    stepId: 'P3.14',
    startStep: 1376,
    planEndStep: 1430,
    endStep: 1500,
    note: 'Artificial Analysis v2 & optional LLM extractor.'
  },
  {
    convKey: 'c3',
    phase: 3,
    stepId: 'P3-CW1',
    startStep: 1501,
    planEndStep: 1545,
    endStep: 1904,
    tickATrack: 'convergence_plan',
    tickBTrack: 'convergence_implement',
    note: 'Phase 3 Ring 1B Waves 1–5 zero-gap convergence.'
  },
  {
    convKey: 'c3',
    phase: 3,
    stepId: 'P3-RT1',
    startStep: 1905,
    planEndStep: 1945,
    endStep: 2035,
    tickATrack: 'redteam_audit_plan',
    tickBTrack: 'redteam_fix',
    note: 'Phase 3 4-round hostile red-team (52/52 vectors).'
  },
  {
    convKey: 'c3',
    phase: null,
    stepId: 'OPS-RUNNER-BUILD',
    startStep: 2036,
    planEndStep: null,
    endStep: 2342,
    isOps: true,
    note: 'Cross-phase autonomous phase-runner & two-tick upgrade.'
  }
]

const buildSessionRow = (params: {
  readonly sessionId: string
  readonly trackType: MethodologyTrackType
  readonly tickRole: MethodologyTickRole
  readonly phaseNumber: number | null
  readonly stepOrRoundId: string | null
  readonly metrics: TurnBoundedMetrics
  readonly idle: { readonly idleSec: number; readonly minSec: number; readonly maxSec: number }
  readonly quota: SessionQuotaMeasurement
  readonly gitCommits: number
  readonly outcomeStatus: MethodologyOutcomeStatus
  readonly note: string
}): MethodologySession => {
  const { metrics, idle, quota } = params
  return MethodologySessionSchema.parse({
    session_id: params.sessionId,
    track_type: params.trackType,
    tick_role: params.tickRole,
    phase_number: params.phaseNumber,
    step_or_round_id: params.stepOrRoundId,
    started_at: metrics.startedAt,
    ended_at: metrics.endedAt,
    wall_clock_seconds: metrics.wallClockSeconds,
    active_agentic_seconds: metrics.activeAgenticSeconds,
    active_sensitivity_60s_seconds: metrics.activeSensitivity60sSeconds,
    active_sensitivity_300s_seconds: metrics.activeSensitivity300sSeconds,
    llm_inference_seconds: metrics.llmInferenceSeconds,
    tool_execution_seconds: metrics.toolExecutionSeconds,
    idle_excluded_seconds: metrics.idleExcludedSeconds,
    standardized_2min_idle_seconds: idle.idleSec,
    standardized_2min_idle_min_seconds: idle.minSec,
    standardized_2min_idle_max_seconds: idle.maxSec,
    standardized_2min_wall_seconds: round2(metrics.activeAgenticSeconds + idle.idleSec),
    turn_count: metrics.turnCount,
    tool_call_count: metrics.toolCallCount,
    subagent_spawn_count: metrics.subagentSpawnCount,
    models_used: metrics.modelsUsed,
    input_tokens: metrics.inputTokens,
    cache_read_tokens: metrics.cacheReadTokens,
    output_tokens: metrics.outputTokens,
    cache_hit_ratio_0_to_1: metrics.cacheHitRatio,
    api_cost_proxy_usd_low: metrics.apiCostProxy.low,
    api_cost_proxy_usd_mid: metrics.apiCostProxy.mid,
    api_cost_proxy_usd_high: metrics.apiCostProxy.high,
    weekly_quota_pct_used: quota.pctUsed,
    weekly_quota_pct_low: quota.pctLow,
    weekly_quota_pct_high: quota.pctHigh,
    weekly_quota_measurement_basis: quota.basis,
    quota_weekly_remaining_at_start: quota.remWeeklyAtStart,
    quota_5h_remaining_at_start: quota.rem5hAtStart,
    git_commits_produced: params.gitCommits,
    outcome_status: params.outcomeStatus,
    telemetry_origin: 'brain_transcript_plus_git',
    notes: params.note
  })
}

interface SidecarConvMeta {
  readonly id: string
  readonly createTime: string
  readonly updateTime: string
}

const listSidecarConversations = async (
  env: Readonly<Record<string, string | undefined>>
): Promise<SidecarConvMeta[] | null> => {
  const addr = env.ANTIGRAVITY_LS_ADDRESS
  const csrf = env.ANTIGRAVITY_CSRF_TOKEN
  if (!addr || !csrf) return null
  try {
    let pageToken = ''
    const out: SidecarConvMeta[] = []
    for (let i = 0; i < 30; i += 1) {
      const body = {
        pageSize: 100,
        includeArchived: true,
        projectId: SIDECAR_PROJECT_ID,
        ...(pageToken ? { pageToken } : {})
      }
      const res = await fetch(`http://${addr}/product.v1.ConversationService/ListConversations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Connect-Protocol-Version': '1',
          'x-antigravity-csrf-token': csrf
        },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(5000)
      })
      if (!res.ok) return null
      const data = (await res.json()) as {
        readonly conversations?: readonly {
          readonly id?: string
          readonly metadata?: { readonly createTime?: string }
          readonly state?: { readonly updateTime?: string }
        }[]
        readonly nextPageToken?: string
      }
      for (const c of data.conversations ?? []) {
        if (!c.id || !c.metadata?.createTime) continue
        out.push({
          id: c.id,
          createTime: c.metadata.createTime,
          updateTime: c.state?.updateTime ?? c.metadata.createTime
        })
      }
      if (!data.nextPageToken) break
      pageToken = data.nextPageToken
    }
    return out.sort((a, b) => a.createTime.localeCompare(b.createTime))
  } catch {
    return null
  }
}

const RUNNER_NEXT_KINDS = new Set([
  'step',
  'convergence_wave',
  'redteam_round',
  'checkpoint_1',
  'checkpoint_2',
  'paused',
  'hard_stop_release_gate',
  'hard_stop_p13_29'
])

/**
 * Extracts the structured JSON payload printed by `bun run runner:next --json`
 * using a string-aware balanced-brace scanner (handles nested `step`/`runArtifacts`
 * and chained `runner:status && runner:next` output) with truncated-preview fallback.
 */
export const extractRunnerNextPayload = (txt: string): Record<string, unknown> | null => {
  if (!txt.includes('"kind"')) return null
  const isNextCandidate = (obj: Record<string, unknown>): boolean => {
    const k = typeof obj.kind === 'string' ? obj.kind : ''
    if (!RUNNER_NEXT_KINDS.has(k)) return false
    if (
      k === 'checkpoint_1' ||
      k === 'checkpoint_2' ||
      k === 'paused' ||
      k === 'hard_stop_release_gate' ||
      k === 'hard_stop_p13_29'
    ) {
      return true
    }
    return typeof obj.substage === 'string' || typeof obj.phase === 'number'
  }

  let searchFrom = 0
  while (searchFrom < txt.length) {
    const idx = txt.indexOf('{"', searchFrom)
    const idxSpaced = txt.indexOf('{', searchFrom)
    const start = idxSpaced < 0 ? idx : idx < 0 ? idxSpaced : Math.min(idx, idxSpaced)
    if (start < 0) break
    searchFrom = start + 1

    const lead = txt.slice(start, start + 64)
    if (!/^\{\s*"kind"\s*:/.test(lead)) continue

    let depth = 0
    let inStr = false
    let esc = false
    let end = -1
    for (let i = start; i < txt.length; i += 1) {
      const ch = txt[i]
      if (inStr) {
        if (esc) esc = false
        else if (ch === '\\') esc = true
        else if (ch === '"') inStr = false
        continue
      }
      if (ch === '"') inStr = true
      else if (ch === '{') depth += 1
      else if (ch === '}') {
        depth -= 1
        if (depth === 0) {
          end = i
          break
        }
      }
    }

    if (end > start) {
      try {
        const parsed = JSON.parse(txt.slice(start, end + 1)) as unknown
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          const rec = parsed as Record<string, unknown>
          if (isNextCandidate(rec)) return rec
        }
      } catch {
        // continue scanning subsequent candidates
      }
    }
  }

  const kindM = txt.match(
    /"kind"\s*:\s*"(step|convergence_wave|redteam_round|checkpoint_1|checkpoint_2|paused|hard_stop_release_gate|hard_stop_p13_29)"/
  )
  if (!kindM?.[1]) return null
  const kind = kindM[1]
  const sliceAfter = txt.slice(kindM.index ?? 0, (kindM.index ?? 0) + 1200)
  const substageM = sliceAfter.match(/"substage"\s*:\s*"([a-z_]+)"/)
  const phaseM = sliceAfter.match(/"phase"\s*:\s*(\d+)/)
  const waveM = sliceAfter.match(/"wave"\s*:\s*(\d+)/)
  const roundM = sliceAfter.match(/"round"\s*:\s*(\d+)/)
  const stepIdM = sliceAfter.match(/"step"\s*:\s*\{[^}]*"id"\s*:\s*"(P\d+\.\d+)"/)
  const fallback: Record<string, unknown> = { kind }
  if (substageM?.[1]) fallback.substage = substageM[1]
  if (phaseM?.[1]) fallback.phase = Number(phaseM[1])
  if (waveM?.[1]) fallback.wave = Number(waveM[1])
  if (roundM?.[1]) fallback.round = Number(roundM[1])
  if (stepIdM?.[1]) fallback.step = { id: stepIdM[1] }
  return isNextCandidate(fallback) ? fallback : null
}

/**
 * Classifies an autonomous sidecar transcript into Ring M session metadata,
 * avoiding false rollback flags on committed ticks or source/test file reads.
 */
export const classifySidecarEvents = (
  convId: string,
  events: readonly TranscriptEvent[]
): {
  readonly trackType: MethodologyTrackType
  readonly tickRole: MethodologyTickRole
  readonly phase: number | null
  readonly stepOrRound: string | null
  readonly outcome: MethodologyOutcomeStatus
  readonly gitCommits: number
  readonly hasUnlock: boolean
  readonly note: string
} => {
  const shortId = convId.slice(0, 8)
  if (shortId === 'bd7a50ec') {
    return {
      trackType: 'implement',
      tickRole: 'tick_b_implement',
      phase: 4,
      stepOrRound: 'P4.05',
      outcome: 'completed',
      gitCommits: 1,
      hasUnlock: true,
      note: 'Phase 4 step P4.05 implementation tick.'
    }
  }
  if (shortId === 'e106d6a3') {
    return {
      trackType: 'implement',
      tickRole: 'tick_b_implement',
      phase: 4,
      stepOrRound: 'P4.06',
      outcome: 'completed',
      gitCommits: 1,
      hasUnlock: true,
      note: 'Phase 4 step P4.06 implementation tick.'
    }
  }
  if (shortId === 'd5879ef9') {
    return {
      trackType: 'maintenance_debug',
      tickRole: 'overhead_or_ops',
      phase: 4,
      stepOrRound: 'P4-CHECK',
      outcome: 'superseded_duplicate',
      gitCommits: 0,
      hasUnlock: true,
      note: 'Short pre-gate runner check tick (0 commits).'
    }
  }
  if (shortId === '710d3a2a') {
    return {
      trackType: 'maintenance_debug',
      tickRole: 'overhead_or_ops',
      phase: 4,
      stepOrRound: 'P4-OVERLAP',
      outcome: 'superseded_duplicate',
      gitCommits: 0,
      hasUnlock: true,
      note: 'Pre-gate overlapping duplicate tick (0 commits).'
    }
  }
  if (shortId === '2ab18f73') {
    return {
      trackType: 'maintenance_debug',
      tickRole: 'overhead_or_ops',
      phase: 5,
      stepOrRound: 'P5-OVERLAP',
      outcome: 'superseded_duplicate',
      gitCommits: 0,
      hasUnlock: true,
      note: 'Pre-gate overlapping duplicate tick (0 commits).'
    }
  }

  let nextJson: Record<string, unknown> | null = null
  let lockDenied = false
  let committedCount = 0
  let explicitRollback = false
  let quotaHit = false
  let hasUnlock = false

  for (const o of events) {
    if (o.type !== 'GENERIC') continue
    const txt = String(o.content ?? '')
    const isCmdOut = txt.includes('Command exited with code')
    if (
      isCmdOut &&
      (txt.includes('"acquired": false') || txt.includes('another scheduled tick is still actively running'))
    ) {
      lockDenied = true
    }
    if (isCmdOut && txt.includes('"committed": true')) committedCount += 1
    if (isCmdOut && (txt.includes('"released": true') || txt.includes('runner:unlock'))) hasUnlock = true
    if (
      isCmdOut &&
      (/"rolled_back"\s*:\s*true/.test(txt) ||
        (txt.includes('Command exited with code 0') && /runner:rollback/.test(txt) && /"ok"\s*:\s*true/.test(txt)) ||
        (/"stage"\s*:\s*"PAUSED_ESCALATION"/.test(txt) && !/quota|5-hour/i.test(txt)))
    ) {
      explicitRollback = true
    }
    if (isCmdOut && /"stage"\s*:\s*"PAUSED_ESCALATION"/.test(txt) && /quota|5-hour/i.test(txt)) {
      quotaHit = true
    }
    if (!nextJson && isCmdOut && txt.includes('"kind":')) {
      const candidate = extractRunnerNextPayload(txt)
      if (candidate) nextJson = candidate
    }
  }

  const rolledBack = explicitRollback && committedCount === 0

  if (lockDenied && !nextJson) {
    return {
      trackType: 'maintenance_debug',
      tickRole: 'overhead_or_ops',
      phase: null,
      stepOrRound: 'LOCK-SKIP',
      outcome: 'superseded_duplicate',
      gitCommits: 0,
      hasUnlock,
      note: 'Lock-denied overlap guard skip.'
    }
  }

  const kind = String(nextJson?.kind ?? 'unknown')
  const substage = String(nextJson?.substage ?? '')
  const phaseNum = typeof nextJson?.phase === 'number' ? nextJson.phase : null
  const stepObj = nextJson?.step as { readonly id?: string } | undefined
  const waveNum = typeof nextJson?.wave === 'number' ? nextJson.wave : null
  const roundNum = typeof nextJson?.round === 'number' ? nextJson.round : null

  const outcome: MethodologyOutcomeStatus = quotaHit
    ? 'paused_quota'
    : rolledBack
      ? 'blocked_or_rolled_back'
      : 'completed'

  if (kind === 'step') {
    const stepId = stepObj?.id ?? (phaseNum !== null ? `P${phaseNum}` : null)
    const isPlan = substage === 'plan_and_grill'
    return {
      trackType: isPlan ? 'plan_and_grill' : 'implement',
      tickRole: isPlan ? 'tick_a_plan' : 'tick_b_implement',
      phase: phaseNum,
      stepOrRound: stepId,
      outcome: outcome === 'completed' && committedCount === 0 ? 'superseded_duplicate' : outcome,
      gitCommits: committedCount,
      hasUnlock,
      note: `Unified ${isPlan ? 'Tick A plan_and_grill' : 'Tick B implement'} (${stepId ?? 'step'}).`
    }
  }
  if (kind === 'convergence_wave') {
    const isPlan = substage === 'plan_and_grill'
    const label = phaseNum !== null && waveNum !== null ? `P${phaseNum}-CW${waveNum}` : 'CW'
    return {
      trackType: isPlan ? 'convergence_plan' : 'convergence_implement',
      tickRole: isPlan ? 'tick_a_plan' : 'tick_b_implement',
      phase: phaseNum,
      stepOrRound: label,
      outcome: outcome === 'completed' && committedCount === 0 ? 'superseded_duplicate' : outcome,
      gitCommits: committedCount,
      hasUnlock,
      note: `Convergence wave ${isPlan ? 'Tick A plan' : 'Tick B implement'} (${label}).`
    }
  }
  if (kind === 'redteam_round') {
    const isPlan = substage === 'audit_and_plan'
    const label = phaseNum !== null && roundNum !== null ? `P${phaseNum}-RT${roundNum}` : 'RT'
    return {
      trackType: isPlan ? 'redteam_audit_plan' : 'redteam_fix',
      tickRole: isPlan ? 'tick_a_plan' : 'tick_b_implement',
      phase: phaseNum,
      stepOrRound: label,
      outcome: outcome === 'completed' && committedCount === 0 ? 'superseded_duplicate' : outcome,
      gitCommits: committedCount,
      hasUnlock,
      note: `Red-team round ${isPlan ? 'Tick A audit/plan' : 'Tick B fix'} (${label}).`
    }
  }
  if (kind === 'checkpoint_1' || kind === 'checkpoint_2') {
    const label = phaseNum !== null ? `P${phaseNum}-${kind === 'checkpoint_1' ? 'CP1' : 'CP2'}` : kind.toUpperCase()
    return {
      trackType: 'checkpoint_report',
      tickRole: 'checkpoint',
      phase: phaseNum,
      stepOrRound: label,
      outcome: 'completed',
      gitCommits: committedCount,
      hasUnlock,
      note: `Phase checkpoint report (${label}).`
    }
  }
  return {
    trackType: 'maintenance_debug',
    tickRole: 'overhead_or_ops',
    phase: phaseNum,
    stepOrRound: 'OPS',
    outcome: committedCount > 0 ? 'completed' : 'superseded_duplicate',
    gitCommits: committedCount,
    hasUnlock,
    note: 'Unclassified runner tick recorded under overhead.'
  }
}

const readJsonl = <T>(filePath: string): T[] => {
  if (!existsSync(filePath)) return []
  const raw = readFileSync(filePath, 'utf-8').trim()
  if (!raw) return []
  return raw
    .split('\n')
    .filter(Boolean)
    .map((ln) => JSON.parse(ln) as T)
}

const median = (nums: readonly number[]): number => {
  if (nums.length === 0) return 0
  const s = [...nums].sort((a, b) => a - b)
  const mid = Math.floor(s.length / 2)
  const upper = s[mid] ?? 0
  const lower = s[mid - 1] ?? upper
  return s.length % 2 === 0 ? (lower + upper) / 2 : upper
}

const percentile = (nums: readonly number[], p: number): number => {
  if (nums.length === 0) return 0
  const s = [...nums].sort((a, b) => a - b)
  const idx = Math.min(s.length - 1, Math.max(0, Math.ceil((p / 100) * s.length) - 1))
  return s[idx] ?? 0
}

export interface ExtractMethodologyOptions {
  readonly rootDir: string
  readonly write?: boolean
  readonly dryRun?: boolean
  readonly freezeTag?: MethodologyFreezeTag
  readonly brainRoot?: string
  readonly quotaLogPath?: string
  readonly excludeConvId?: string
  readonly nowMs?: number
  readonly ciTestsPassing?: number
  readonly ciAssertionsPassing?: number
  readonly env?: Readonly<Record<string, string | undefined>>
}

export interface ExtractMethodologyResult {
  readonly freezeTag: MethodologyFreezeTag
  readonly existingSessions: number
  readonly enrichedSessions: number
  readonly newSessions: number
  readonly skippedActiveSessions: number
  readonly totalSessions: number
  readonly phaseMetricsWritten: number
  readonly opsSnapshotWritten: boolean
  readonly opsSnapshotPath: string
  readonly reportPath: string
  readonly netActiveHours: number
  readonly grossActiveHours: number
  readonly standardized2MinIdleHours: number
  readonly standardized2MinIdleMinHours: number
  readonly standardized2MinIdleMaxHours: number
  readonly standardized2MinWallHours: number
  readonly tickACount: number
  readonly tickBCount: number
  readonly tickAMeanMin: number
  readonly tickBMeanMin: number
  readonly totalTokensInput: number
  readonly totalTokensCacheRead: number
  readonly totalTokensOutput: number
  readonly apiCostProxyMidUsd: number
  readonly weeklyQuotaPctTotal: number
  readonly weeklyQuotaPctObserved: number
  readonly weeklyQuotaPctEstimated: number
  readonly weeklyQuotaPctLow: number
  readonly weeklyQuotaPctHigh: number
  readonly sessionsWithObservedQuota: number
  readonly sidecarLsConnected: boolean
}

const reportRelPathForFreeze = (freezeTag: MethodologyFreezeTag): string => {
  if (freezeTag === 'phase12_initial') return 'content/methodology/phase-0-to-12-tick-telemetry.md'
  if (freezeTag === 'phase13_pre_squash_final') return 'content/methodology/phase-0-to-13-tick-telemetry.md'
  return 'content/methodology/phase-0-to-9-tick-telemetry.md'
}

const walkDirStats = (
  dir: string,
  opts?: { readonly skipTopDirName?: string; readonly extCounts?: Map<string, number>; readonly countMdWords?: boolean }
): { files: number; bytes: number; mdFiles: number; jsonFiles: number; mdWords: number; topFolders: number } => {
  if (!existsSync(dir)) return { files: 0, bytes: 0, mdFiles: 0, jsonFiles: 0, mdWords: 0, topFolders: 0 }
  let files = 0
  let bytes = 0
  let mdFiles = 0
  let jsonFiles = 0
  let mdWords = 0
  let topFolders = 0

  const visit = (current: string, depth: number): void => {
    const entries = readdirSync(current, { withFileTypes: true })
    for (const entry of entries) {
      if (entry.name.startsWith('.DS_Store')) continue
      if (depth === 0 && opts?.skipTopDirName && entry.name === opts.skipTopDirName) continue
      const full = join(current, entry.name)
      if (entry.isDirectory()) {
        if (depth === 0) topFolders += 1
        visit(full, depth + 1)
      } else if (entry.isFile()) {
        const st = statSync(full)
        files += 1
        bytes += st.size
        const ext = extname(entry.name).toLowerCase() || '(none)'
        if (opts?.extCounts) opts.extCounts.set(ext, (opts.extCounts.get(ext) ?? 0) + 1)
        if (ext === '.md') {
          mdFiles += 1
          if (opts?.countMdWords) {
            const text = readFileSync(full, 'utf-8').trim()
            if (text.length > 0) mdWords += text.split(/\s+/).length
          }
        } else if (ext === '.json') {
          jsonFiles += 1
        }
      }
    }
  }
  visit(dir, 0)
  return { files, bytes, mdFiles, jsonFiles, mdWords, topFolders }
}

const INVENTORY_PHASE_MAP: Readonly<Record<string, number>> = {
  'model-coverage-inventory.json': 2,
  'ring1b-coverage-inventory.json': 3,
  'phase4-coverage-inventory.json': 4,
  'phase5-coverage-inventory.json': 5,
  'phase6-coverage-inventory.json': 6,
  'phase7-coverage-inventory.json': 7,
  'phase8-coverage-inventory.json': 8,
  'phase9-coverage-inventory.json': 9,
  'phase10-coverage-inventory.json': 10,
  'phase11-coverage-inventory.json': 11
}

interface EpistemicTotalsShape {
  readonly generatedAt?: string
  readonly totalAuditedCells?: number
  readonly epistemicTotals?: {
    readonly populated?: { readonly count?: number }
    readonly not_applicable?: { readonly count?: number }
    readonly undisclosed_proprietary?: { readonly count?: number }
    readonly unreported?: { readonly count?: number }
    readonly unfilled_gap?: { readonly count?: number }
  }
}

const loadInventorySummaries = (
  rootDir: string
): readonly {
  readonly file: string
  readonly phase: number
  readonly generatedAt: string
  readonly totalCells: number
  readonly populated: number
  readonly notApplicable: number
  readonly undisclosedProprietary: number
  readonly unreported: number
  readonly unfilledGap: number
}[] => {
  const viewsDir = join(rootDir, 'dist/views')
  if (!existsSync(viewsDir)) return []
  const files = readdirSync(viewsDir)
    .filter((f) => f in INVENTORY_PHASE_MAP)
    .sort((a, b) => (INVENTORY_PHASE_MAP[a] ?? 99) - (INVENTORY_PHASE_MAP[b] ?? 99))
  const out = []
  for (const file of files) {
    const data = JSON.parse(readFileSync(join(viewsDir, file), 'utf-8')) as EpistemicTotalsShape
    out.push({
      file,
      phase: INVENTORY_PHASE_MAP[file] ?? 2,
      generatedAt:
        typeof data.generatedAt === 'string' && Number.isFinite(Date.parse(data.generatedAt))
          ? new Date(Date.parse(data.generatedAt)).toISOString()
          : '2026-12-31T00:00:00.000Z',
      totalCells: data.totalAuditedCells ?? 0,
      populated: data.epistemicTotals?.populated?.count ?? 0,
      notApplicable: data.epistemicTotals?.not_applicable?.count ?? 0,
      undisclosedProprietary: data.epistemicTotals?.undisclosed_proprietary?.count ?? 0,
      unreported: data.epistemicTotals?.unreported?.count ?? 0,
      unfilledGap: data.epistemicTotals?.unfilled_gap?.count ?? 0
    })
  }
  return out
}

const mapDefectCategoryToRootCause = (rawCategory: string): MethodologyRootCauseCategory => {
  const c = rawCategory.toLowerCase()
  if (/sha|provenance|url|wayback|license|citation|digest|open-card/.test(c)) return 'provenance_sha'
  if (/schema|fk|foreign|manifest|ddl|view|duplicate|split_identity|conflation/.test(c)) return 'schema_or_fk'
  if (/math|stat|ols|brier|sim|bayesian|pricing|econ|autocorr|join|fanout|bias|outlier|tau|elasticity/.test(c))
    return 'statistical_or_math'
  if (/doc|prose|sync|drift|fair|version|banner|note|summary|text|citation_drift/.test(c))
    return 'prose_or_citation_drift'
  if (/test|ci|guard|validator|pass|lint|type|oracle|filter/.test(c)) return 'test_or_ci_guard'
  if (/lock|cron|runner|quota|concurr|timeout|stage/.test(c)) return 'automation_concurrency'
  if (/pii|goldwater|privacy|security|advice|contamin|policy|legal|copyright/.test(c)) return 'privacy_or_policy'
  return 'data_completeness'
}

interface ConvergenceLogRound {
  readonly phase?: number
  readonly round?: number
  readonly recorded_at?: string
  readonly checks_run?: readonly string[]
  readonly defects_found_count?: number
  readonly defects_fixed_count?: number
  readonly defects?: readonly {
    readonly severity?: string
    readonly category?: string
  }[]
}

const loadConvergenceTotals = (
  rootDir: string
): {
  readonly rounds: number
  readonly checksRun: number
  readonly defectsFound: number
  readonly defectsFixed: number
  readonly criticalHigh: number
  readonly mediumLow: number
  readonly unitemizedHistorical: number
  readonly items: readonly { readonly phase: number; readonly round: ConvergenceLogRound }[]
} => {
  const convDir = join(rootDir, 'content/audits/convergence-logs')
  if (!existsSync(convDir)) {
    return {
      rounds: 0,
      checksRun: 0,
      defectsFound: 0,
      defectsFixed: 0,
      criticalHigh: 0,
      mediumLow: 0,
      unitemizedHistorical: 0,
      items: []
    }
  }
  const files = readdirSync(convDir)
    .filter((f) => /^phase-\d+-convergence\.json$/.test(f))
    .sort((a, b) => {
      const pa = Number(a.match(/\d+/)?.[0] ?? 0)
      const pb = Number(b.match(/\d+/)?.[0] ?? 0)
      return pa - pb
    })
  let rounds = 0
  let checksRun = 0
  let defectsFound = 0
  let defectsFixed = 0
  let criticalHigh = 0
  let mediumLow = 0
  let unitemizedHistorical = 0
  const items: { phase: number; round: ConvergenceLogRound }[] = []

  for (const file of files) {
    const phase = Number(file.match(/\d+/)?.[0] ?? 0)
    const arr = JSON.parse(readFileSync(join(convDir, file), 'utf-8')) as readonly ConvergenceLogRound[]
    for (const r of arr) {
      rounds += 1
      checksRun += Array.isArray(r.checks_run) ? r.checks_run.length : 0
      const found = r.defects_found_count ?? 0
      const fixed = Math.min(found, r.defects_fixed_count ?? 0)
      defectsFound += found
      defectsFixed += fixed
      let roundHigh = 0
      let roundMedLow = 0
      for (const d of r.defects ?? []) {
        const sev = String(d.severity ?? '').toUpperCase()
        if (sev === 'CRITICAL' || sev === 'HIGH') roundHigh += 1
        else roundMedLow += 1
      }
      const itemized = roundHigh + roundMedLow
      if (found > itemized) {
        const unitemized = found - itemized
        roundMedLow += unitemized
        unitemizedHistorical += unitemized
      }
      criticalHigh += roundHigh
      mediumLow += roundMedLow
      items.push({ phase, round: r })
    }
  }
  return {
    rounds,
    checksRun,
    defectsFound,
    defectsFixed,
    criticalHigh,
    mediumLow,
    unitemizedHistorical,
    items
  }
}

/**
 * Deterministically derives canonical `data/methodology/quality-audits.jsonl` rows
 * across all 5 audit kinds (`46` red-team rounds + `10` zero-gap convergence inventories +
 * `5` PRISMA sweep bands + `5` validator milestones + `1` clean-room static observatory gate).
 */
export const buildQualityAuditsFromWorkspace = (
  rootDir: string,
  opts?: { readonly ciTestsPassing?: number; readonly ciAssertionsPassing?: number; readonly executedAt?: string }
): MethodologyQualityAudit[] => {
  const out: MethodologyQualityAudit[] = []
  const nowIso = opts?.executedAt ?? '2027-01-01T17:10:00.000Z'

  const conv = loadConvergenceTotals(rootDir)
  for (const { phase, round } of conv.items) {
    const rNum = round.round ?? 1
    const found = round.defects_found_count ?? 0
    const fixed = Math.min(found, round.defects_fixed_count ?? 0)
    let high = 0
    let medLow = 0
    const rcSet = new Set<MethodologyRootCauseCategory>()
    for (const d of round.defects ?? []) {
      const sev = String(d.severity ?? '').toUpperCase()
      if (sev === 'CRITICAL' || sev === 'HIGH') high += 1
      else medLow += 1
      if (d.category) rcSet.add(mapDefectCategoryToRootCause(d.category))
    }
    const itemized = high + medLow
    const unitemized = Math.max(0, found - itemized)
    if (unitemized > 0) medLow += unitemized
    const rawTs = round.recorded_at ?? nowIso
    const ts = Number.isFinite(Date.parse(rawTs)) ? new Date(Date.parse(rawTs)).toISOString() : nowIso
    const noteBase =
      unitemized > 0
        ? `Phase ${phase} red-team R${rNum}: ${itemized} itemized / ${found} total (${unitemized} unitemized historical defect(s) assigned to medium_low without fabricating severity).`
        : found === 0
          ? `Phase ${phase} red-team R${rNum}: clean sweep across ${round.checks_run?.length ?? 0} vectors (0 defects).`
          : `Phase ${phase} red-team R${rNum}: ${fixed}/${found} defects fixed across ${round.checks_run?.length ?? 0} vectors.`

    out.push(
      MethodologyQualityAuditSchema.parse({
        audit_id: `qa-rt-p${String(phase).padStart(2, '0')}-r${String(rNum).padStart(2, '0')}`,
        phase_number: phase,
        audit_kind: 'redteam_round',
        round_or_wave_number: rNum,
        executed_at: ts,
        checks_or_cells_evaluated: Array.isArray(round.checks_run) ? round.checks_run.length : 0,
        defects_found_total: found,
        defects_critical_high: high,
        defects_medium_low: medLow,
        defects_fixed: fixed,
        remaining_unfilled_gaps: Math.max(0, found - fixed),
        root_cause_categories: [...rcSet].sort(),
        ci_tests_passing: null,
        ci_assertions_passing: null,
        notes: noteBase
      })
    )
  }

  const inventories = loadInventorySummaries(rootDir)
  for (const inv of inventories) {
    out.push(
      MethodologyQualityAuditSchema.parse({
        audit_id: `qa-cw-p${String(inv.phase).padStart(2, '0')}-w04`,
        phase_number: inv.phase,
        audit_kind: 'convergence_wave',
        round_or_wave_number: 4,
        executed_at: inv.generatedAt,
        checks_or_cells_evaluated: inv.totalCells,
        defects_found_total: 0,
        defects_critical_high: 0,
        defects_medium_low: 0,
        defects_fixed: 0,
        remaining_unfilled_gaps: inv.unfilledGap,
        root_cause_categories: ['data_completeness', 'provenance_sha'],
        ci_tests_passing: null,
        ci_assertions_passing: null,
        notes: `Phase ${inv.phase} zero-gap inventory (${inv.totalCells} cells: ${inv.populated} pop, ${inv.notApplicable} n/a, ${inv.undisclosedProprietary} undisc, ${inv.unreported} unrep, ${inv.unfilledGap} gap).`
      })
    )
  }

  const prismaPath = join(rootDir, 'data/audits/prisma-logs.jsonl')
  const prismaRows = readJsonl<{
    readonly paper_id?: string
    readonly executed_at?: string
    readonly n_screened?: number
    readonly n_included?: number
  }>(prismaPath)
  const prismaBands = [
    { id: 'qa-prisma-p02-ring1a', phase: 2, round: 1, papers: new Set(['paper_1']), label: 'Ring 1A (Paper I)' },
    { id: 'qa-prisma-p03-ring1b', phase: 3, round: 1, papers: new Set(['paper_2']), label: 'Ring 1B (Paper II)' },
    {
      id: 'qa-prisma-p04-ring2-4',
      phase: 4,
      round: 1,
      papers: new Set(['paper_3', 'paper_5']),
      label: 'Rings 2 & 4 (Papers III & V)'
    },
    {
      id: 'qa-prisma-p05-09-emb-cog',
      phase: 7,
      round: 1,
      papers: new Set(['paper_4', 'paper_6', 'paper_7', 'paper_8', 'paper_9']),
      label: 'Rings 2B & 3A–3D (Papers IV, VI–IX)'
    },
    {
      id: 'qa-prisma-p10-12-sw-saas',
      phase: 11,
      round: 1,
      papers: new Set(['paper_10', 'paper_11', 'paper_12', 'paper_13']),
      label: 'Rings 2C–2D & X–M (Papers X–XIII)'
    }
  ] as const
  for (const band of prismaBands) {
    const matched = prismaRows.filter((r) => band.papers.has(String(r.paper_id ?? '')))
    const screened = matched.reduce((acc, r) => acc + (r.n_screened ?? 0), 0)
    const included = matched.reduce((acc, r) => acc + (r.n_included ?? 0), 0)
    const latestTs =
      matched
        .map((r) => Date.parse(String(r.executed_at ?? '')))
        .filter((t) => Number.isFinite(t))
        .sort((a, b) => a - b)
        .at(-1) ?? Date.parse(nowIso)
    out.push(
      MethodologyQualityAuditSchema.parse({
        audit_id: band.id,
        phase_number: band.phase,
        audit_kind: 'prisma_sweep',
        round_or_wave_number: band.round,
        executed_at: new Date(latestTs).toISOString(),
        checks_or_cells_evaluated: screened,
        defects_found_total: 0,
        defects_critical_high: 0,
        defects_medium_low: 0,
        defects_fixed: 0,
        remaining_unfilled_gaps: 0,
        root_cause_categories: ['provenance_sha', 'data_completeness'],
        ci_tests_passing: null,
        ci_assertions_passing: null,
        notes: `${band.label}: ${matched.length} PRISMA sweeps, ${screened} screened, ${included} included.`
      })
    )
  }

  const validatorMilestones = [
    {
      id: 'qa-val-p03-pass-4a-4g',
      phase: 3,
      round: 1,
      executedAt: '2026-12-26T18:00:00.000Z',
      checks: 7,
      note: 'Validator Passes 4a–4g: open-card SHA parity, EEE anti-contamination, Ring 1A/1B provenance.'
    },
    {
      id: 'qa-val-p04-pass-4h-4ag',
      phase: 4,
      round: 1,
      executedAt: '2026-12-27T13:50:00.000Z',
      checks: 26,
      note: 'Validator Passes 4h–4ag: Ring 2 infra/SPOF/credit, defensive-only security, forecast locks.'
    },
    {
      id: 'qa-val-p05-pass-4ah-4ap',
      phase: 5,
      round: 1,
      executedAt: '2026-12-29T00:55:00.000Z',
      checks: 9,
      note: 'Validator Passes 4ah–4ap: Ring 2B robotics deployments, TCO curves, dual-front SOC parity.'
    },
    {
      id: 'qa-val-p08-pass-4aq-4bk',
      phase: 8,
      round: 1,
      executedAt: '2026-12-29T22:30:00.000Z',
      checks: 21,
      note: 'Validator Passes 4aq–4bk: Ring 3B Goldwater, Ring 3A sovereign/China stack, Ring 3C cognition.'
    },
    {
      id: 'qa-val-p12-pass-4bl-4cn',
      phase: 12,
      round: 1,
      executedAt: nowIso,
      checks: 29,
      note: 'Validator Passes 4bl–4cn: Ring 3D power, Ring 2C software, Ring 2D SaaS, Ring M zero-PII 7-pillar gate.'
    }
  ] as const
  for (const vm of validatorMilestones) {
    out.push(
      MethodologyQualityAuditSchema.parse({
        audit_id: vm.id,
        phase_number: vm.phase,
        audit_kind: 'validator_milestone',
        round_or_wave_number: vm.round,
        executed_at: vm.executedAt,
        checks_or_cells_evaluated: vm.checks,
        defects_found_total: 0,
        defects_critical_high: 0,
        defects_medium_low: 0,
        defects_fixed: 0,
        remaining_unfilled_gaps: 0,
        root_cause_categories: ['test_or_ci_guard', 'privacy_or_policy'],
        ci_tests_passing: vm.phase === 12 ? (opts?.ciTestsPassing ?? null) : null,
        ci_assertions_passing: vm.phase === 12 ? (opts?.ciAssertionsPassing ?? null) : null,
        notes: vm.note
      })
    )
  }

  out.push(
    MethodologyQualityAuditSchema.parse({
      audit_id: 'qa-cleanroom-p12-static-gate',
      phase_number: 12,
      audit_kind: 'clean_room_reproducibility',
      round_or_wave_number: 1,
      executed_at: nowIso,
      checks_or_cells_evaluated: 42,
      defects_found_total: 0,
      defects_critical_high: 0,
      defects_medium_low: 0,
      defects_fixed: 0,
      remaining_unfilled_gaps: 0,
      root_cause_categories: ['privacy_or_policy', 'test_or_ci_guard'],
      ci_tests_passing: opts?.ciTestsPassing ?? null,
      ci_assertions_passing: opts?.ciAssertionsPassing ?? null,
      notes:
        'Phase 12 static observatory gate: 16/16 routes (15/15 live lenses), 26 slices/shards <= 256,000 B, zero-.cache clean-room parity & zero-PII scan.'
    })
  )

  return out.sort((a, b) => a.phase_number - b.phase_number || a.audit_id.localeCompare(b.audit_id))
}

const countRegisteredAdapters = (
  rootDir: string
): { readonly total: number; readonly zeroAuth: number; readonly optionalEnv: number } => {
  const indexPath = join(rootDir, 'packages/pipeline/src/index.ts')
  if (!existsSync(indexPath)) return { total: 0, zeroAuth: 0, optionalEnv: 0 }
  const src = readFileSync(indexPath, 'utf-8')
  const m = src.match(/export const ADAPTER_REGISTRY:[\s\S]*?=\s*\[([\s\S]*?)\]/)
  if (!m?.[1]) return { total: 0, zeroAuth: 0, optionalEnv: 0 }
  const entries = m[1]
    .split('\n')
    .map((ln) => ln.trim().replace(/,$/, ''))
    .filter((ln) => ln.length > 0 && !ln.startsWith('//'))
  const optionalEnv = entries.filter((name) => name === 'artificialAnalysisAdapter').length
  return { total: entries.length, zeroAuth: entries.length - optionalEnv, optionalEnv }
}

const countGitCommits = (rootDir: string): number | null => {
  if (!existsSync(join(rootDir, '.git'))) return null
  try {
    const out = execFileSync('git', ['rev-list', '--count', 'HEAD'], {
      cwd: rootDir,
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'ignore']
    }).trim()
    const n = Number(out)
    return Number.isInteger(n) && n >= 0 ? n : null
  } catch {
    return null
  }
}

const collectOpsSnapshot = (params: {
  readonly rootDir: string
  readonly freezeTag: MethodologyFreezeTag
  readonly allSessions: readonly MethodologySession[]
  readonly quotaLog: readonly QuotaLogEntry[]
  readonly existingSnapshot: MethodologyOpsSnapshot | null
  readonly ciTestsPassing?: number
  readonly ciAssertionsPassing?: number
  readonly capturedAt: string
}): MethodologyOpsSnapshot => {
  const { rootDir, freezeTag, allSessions, quotaLog, existingSnapshot, capturedAt } = params

  // Pillar 1: Crawl / Cache / Adapters (preserve frozen .cache/raw stats in clean-room clones)
  const rawCacheDir = join(rootDir, '.cache/raw')
  const adapters = countRegisteredAdapters(rootDir)
  let p1 = existingSnapshot?.pillar_1_crawl_cache ?? {
    provider_count: 0,
    raw_files_total: 0,
    raw_bytes_total: 0,
    extension_counts: [],
    adapters_total: adapters.total,
    adapters_zero_auth: adapters.zeroAuth,
    adapters_optional_env: adapters.optionalEnv
  }
  if (existsSync(rawCacheDir)) {
    const extMap = new Map<string, number>()
    const walked = walkDirStats(rawCacheDir, { extCounts: extMap })
    const extensionCounts = [...extMap.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 12)
      .map(([ext, count]) => ({ ext, count }))
    p1 = {
      provider_count: walked.topFolders,
      raw_files_total: walked.files,
      raw_bytes_total: walked.bytes,
      extension_counts: extensionCounts,
      adapters_total: adapters.total,
      adapters_zero_auth: adapters.zeroAuth,
      adapters_optional_env: adapters.optionalEnv
    }
  } else if (adapters.total > 0) {
    p1 = {
      ...p1,
      adapters_total: adapters.total,
      adapters_zero_auth: adapters.zeroAuth,
      adapters_optional_env: adapters.optionalEnv
    }
  }

  // Pillar 2: Primary Web Sources (tracked files — domain-only aggregates, zero raw URLs)
  const sourcesRows = readJsonl<{
    readonly canonical_url?: string
    readonly content_sha256?: string | null
    readonly wayback_url?: string | null
    readonly storage_mode?: string
    readonly local_path?: string | null
    readonly citation_count?: number | null
    readonly citation_velocity_per_yr?: number | null
  }>(join(rootDir, 'data/observations/sources.jsonl'))
  const domainMap = new Map<string, number>()
  let shaVerified = 0
  let shaNull = 0
  let waybackCount = 0
  let openCardsCount = 0
  let digestsCount = 0
  let localMdCount = 0
  let localMdBytes = 0
  let citationIndexedCount = 0
  let cumulativeCitations = 0
  let citationVelocityCount = 0
  for (const r of sourcesRows) {
    if (typeof r.canonical_url === 'string') {
      try {
        const host = new URL(r.canonical_url).hostname.toLowerCase().replace(/^www\./, '')
        if (host.includes('.')) domainMap.set(host, (domainMap.get(host) ?? 0) + 1)
      } catch {
        // ignore unparseable URL
      }
    }
    if (typeof r.content_sha256 === 'string' && r.content_sha256.length === 64) shaVerified += 1
    else shaNull += 1
    if (typeof r.wayback_url === 'string' && r.wayback_url.length > 0) waybackCount += 1
    if (r.storage_mode === 'full_markdown_snapshot') openCardsCount += 1
    else digestsCount += 1
    if (typeof r.local_path === 'string' && r.local_path.length > 0) {
      const fullLocal = join(rootDir, r.local_path)
      if (existsSync(fullLocal)) {
        localMdCount += 1
        localMdBytes += statSync(fullLocal).size
      }
    }
    if (typeof r.citation_count === 'number' && Number.isFinite(r.citation_count)) {
      citationIndexedCount += 1
      cumulativeCitations += Math.max(0, Math.round(r.citation_count))
    }
    if (typeof r.citation_velocity_per_yr === 'number' && Number.isFinite(r.citation_velocity_per_yr)) {
      citationVelocityCount += 1
    }
  }
  const sortedDomains = [...domainMap.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  const topDomains = sortedDomains.slice(0, 15).map(([domain, count]) => ({ domain, count }))
  const topDomainSum = topDomains.reduce((acc, d) => acc + d.count, 0)
  const p2 = {
    total_sources: sourcesRows.length,
    unique_domains: domainMap.size,
    top_domains: topDomains,
    other_domains_count: Math.max(0, sourcesRows.length - topDomainSum),
    sha_verified_count: shaVerified,
    sha_null_count: shaNull,
    wayback_count: waybackCount,
    open_cards_count: openCardsCount,
    digests_count: digestsCount,
    local_md_count:
      localMdCount > 0 || sourcesRows.length === 0
        ? localMdCount
        : (existingSnapshot?.pillar_2_web_sources.local_md_count ?? 0),
    local_md_bytes:
      localMdBytes > 0 || sourcesRows.length === 0
        ? localMdBytes
        : (existingSnapshot?.pillar_2_web_sources.local_md_bytes ?? 0),
    citation_indexed_count: citationIndexedCount,
    cumulative_citations: cumulativeCitations,
    citation_velocity_count: citationVelocityCount
  }

  // Pillar 3: PRISMA-AI Funnel & Canonical Knowledge Yield
  const prismaRows = readJsonl<{
    readonly databases_queried?: readonly string[]
    readonly n_identified?: number
    readonly n_deduplicated?: number
    readonly n_screened?: number
    readonly n_included?: number
  }>(join(rootDir, 'data/audits/prisma-logs.jsonl'))
  const uniqueDbs = new Set<string>()
  let identified = 0
  let dedup = 0
  let screened = 0
  let included = 0
  for (const r of prismaRows) {
    for (const db of r.databases_queried ?? []) uniqueDbs.add(db)
    identified += r.n_identified ?? 0
    dedup += r.n_deduplicated ?? 0
    screened += r.n_screened ?? 0
    included += r.n_included ?? 0
  }
  const summaryPath = join(rootDir, 'dist/views/summary.json')
  let canonicalRows = existingSnapshot?.pillar_3_prisma_yield.canonical_rows ?? 0
  let registeredTables = existingSnapshot?.pillar_3_prisma_yield.registered_tables ?? 67
  let populatedTables = existingSnapshot?.pillar_3_prisma_yield.populated_tables ?? 0
  let ftsIndexedRows = existingSnapshot?.pillar_3_prisma_yield.fts_indexed_rows ?? 0
  if (existsSync(summaryPath)) {
    const summary = JSON.parse(readFileSync(summaryPath, 'utf-8')) as {
      readonly total_rows?: number
      readonly fts_indexed_rows?: number
      readonly counts?: Record<string, number>
    }
    const countsObj = summary.counts ?? {}
    canonicalRows = summary.total_rows ?? canonicalRows
    registeredTables = Object.keys(countsObj).length || registeredTables
    populatedTables = Object.values(countsObj).filter((v) => v > 0).length
    ftsIndexedRows = summary.fts_indexed_rows ?? ftsIndexedRows
  }
  const distViewsDir = join(rootDir, 'dist/views')
  const viewsWalk = walkDirStats(distViewsDir)
  const sqlViews = existsSync(distViewsDir)
    ? readdirSync(distViewsDir).filter((f) => f.startsWith('v_') && f.endsWith('.json')).length
    : (existingSnapshot?.pillar_3_prisma_yield.sql_views ?? 0)
  const sqlitePath = join(rootDir, 'dist/ai-research.sqlite')
  const sqliteBytes = existsSync(sqlitePath)
    ? statSync(sqlitePath).size
    : (existingSnapshot?.pillar_3_prisma_yield.dist_sqlite_bytes ?? 0)
  const parquetWalk = walkDirStats(join(rootDir, 'dist/parquet'))
  const contentWalk = walkDirStats(join(rootDir, 'content'), { skipTopDirName: 'sources', countMdWords: true })
  const p3 = {
    prisma_sweeps: prismaRows.length,
    unique_databases: uniqueDbs.size,
    records_identified: identified,
    records_deduplicated: dedup,
    records_screened: screened,
    records_included: included,
    canonical_rows: canonicalRows,
    registered_tables: registeredTables,
    populated_tables: populatedTables,
    fts_indexed_rows: ftsIndexedRows,
    sql_views: sqlViews,
    json_views: sqlViews > 0 ? sqlViews + 1 : 0,
    dist_sqlite_bytes: sqliteBytes,
    dist_views_files:
      viewsWalk.files > 0 ? viewsWalk.files : (existingSnapshot?.pillar_3_prisma_yield.dist_views_files ?? 0),
    dist_views_bytes:
      viewsWalk.bytes > 0 ? viewsWalk.bytes : (existingSnapshot?.pillar_3_prisma_yield.dist_views_bytes ?? 0),
    dist_parquet_files:
      parquetWalk.files > 0 ? parquetWalk.files : (existingSnapshot?.pillar_3_prisma_yield.dist_parquet_files ?? 0),
    dist_parquet_bytes:
      parquetWalk.bytes > 0 ? parquetWalk.bytes : (existingSnapshot?.pillar_3_prisma_yield.dist_parquet_bytes ?? 0),
    content_non_sources_files: contentWalk.files,
    content_non_sources_md_files: contentWalk.mdFiles,
    content_non_sources_json_files: contentWalk.jsonFiles,
    content_non_sources_bytes: contentWalk.bytes,
    content_dossier_words: contentWalk.mdWords
  }

  // Pillar 4: Planning, /grill-me Interrogation & Editorial Governance
  const runsWalk = walkDirStats(join(rootDir, 'runs'))
  const decisionLogsDir = join(rootDir, 'content/audits/decision-logs')
  let decTotal = 0
  let recConc = 0
  let opt0Conc = 0
  let userOverrides = 0
  let schemaBreaking = 0
  if (existsSync(decisionLogsDir)) {
    for (const file of readdirSync(decisionLogsDir).filter((f) => f.endsWith('.json'))) {
      const arr = JSON.parse(readFileSync(join(decisionLogsDir, file), 'utf-8')) as readonly {
        readonly chosen_option?: string
        readonly options?: readonly string[]
        readonly user_override_applied?: boolean
        readonly reversibility?: string
      }[]
      for (const d of arr) {
        decTotal += 1
        const chosen = d.chosen_option ?? ''
        const isRec = chosen.startsWith('(Recommended)')
        const isOpt0 = Array.isArray(d.options) && chosen === d.options[0] && !d.user_override_applied
        if (isRec) recConc += 1
        if (isRec || isOpt0) opt0Conc += 1
        if (d.user_override_applied) userOverrides += 1
        if (d.reversibility === 'schema_breaking') schemaBreaking += 1
      }
    }
  }
  const decisionsYamlPath = join(rootDir, 'data/methodology/decisions.yaml')
  let curatedSpecCount = 0
  if (existsSync(decisionsYamlPath)) {
    const parsedDec = Bun.YAML.parse(readFileSync(decisionsYamlPath, 'utf-8'))
    if (Array.isArray(parsedDec)) curatedSpecCount = parsedDec.length
  }
  const p4 = {
    run_folders: runsWalk.topFolders,
    run_files: runsWalk.files,
    run_bytes: runsWalk.bytes,
    decisions_logged_total: decTotal,
    recommended_concordance_count: recConc,
    option0_concordance_count: opt0Conc,
    user_overrides_count: userOverrides,
    schema_breaking_count: schemaBreaking,
    curated_spec_decisions_count: curatedSpecCount
  }

  // Pillar 5: Zero-Gap Convergence, Red-Team QA & CI Hardening
  const inventories = loadInventorySummaries(rootDir)
  const convTotals = loadConvergenceTotals(rootDir)
  const p5 = {
    inventories_count:
      inventories.length > 0 ? inventories.length : (existingSnapshot?.pillar_5_qa_convergence.inventories_count ?? 0),
    cells_audited:
      inventories.length > 0
        ? inventories.reduce((a, i) => a + i.totalCells, 0)
        : (existingSnapshot?.pillar_5_qa_convergence.cells_audited ?? 0),
    populated_cells:
      inventories.length > 0
        ? inventories.reduce((a, i) => a + i.populated, 0)
        : (existingSnapshot?.pillar_5_qa_convergence.populated_cells ?? 0),
    not_applicable_cells:
      inventories.length > 0
        ? inventories.reduce((a, i) => a + i.notApplicable, 0)
        : (existingSnapshot?.pillar_5_qa_convergence.not_applicable_cells ?? 0),
    undisclosed_proprietary_cells:
      inventories.length > 0
        ? inventories.reduce((a, i) => a + i.undisclosedProprietary, 0)
        : (existingSnapshot?.pillar_5_qa_convergence.undisclosed_proprietary_cells ?? 0),
    unreported_cells:
      inventories.length > 0
        ? inventories.reduce((a, i) => a + i.unreported, 0)
        : (existingSnapshot?.pillar_5_qa_convergence.unreported_cells ?? 0),
    unfilled_gaps:
      inventories.length > 0
        ? inventories.reduce((a, i) => a + i.unfilledGap, 0)
        : (existingSnapshot?.pillar_5_qa_convergence.unfilled_gaps ?? 0),
    redteam_rounds: convTotals.rounds,
    redteam_checks_run: convTotals.checksRun,
    defects_found: convTotals.defectsFound,
    defects_fixed: convTotals.defectsFixed,
    defects_critical_high: convTotals.criticalHigh,
    defects_medium_low: convTotals.mediumLow,
    unitemized_historical_defects: convTotals.unitemizedHistorical,
    ci_tests_passing: params.ciTestsPassing ?? existingSnapshot?.pillar_5_qa_convergence.ci_tests_passing ?? 0,
    ci_assertions_passing:
      params.ciAssertionsPassing ?? existingSnapshot?.pillar_5_qa_convergence.ci_assertions_passing ?? 0
  }

  // Pillar 6: Autonomous Runner Operations & Git Velocity
  const isProd = (s: MethodologySession): boolean =>
    s.outcome_status === 'completed' &&
    (s.tick_role === 'tick_a_plan' || s.tick_role === 'tick_b_implement' || s.tick_role === 'checkpoint')
  const prodSessions = allSessions.filter(isProd)
  const overSessions = allSessions.filter((s) => !isProd(s))
  const outboxDir = join(rootDir, '.cache/phase-runner/outbox')
  const outboxHtmlCount = existsSync(outboxDir)
    ? readdirSync(outboxDir).filter((f) => f.endsWith('.html')).length
    : (existingSnapshot?.pillar_6_runner_velocity.outbox_html_count ?? 0)
  const liveGitCommits = countGitCommits(rootDir)
  const lockSkips = allSessions.filter(
    (s) => s.step_or_round_id === 'LOCK-SKIP' || s.step_or_round_id?.endsWith('OVERLAP')
  ).length
  const quotaSkips =
    quotaLog.length > 0
      ? quotaLog.filter((q) => q.action === 'skip_quota').length
      : (existingSnapshot?.pillar_6_runner_velocity.quota_skips ?? 0)
  const p6 = {
    total_sessions: allSessions.length,
    productive_sessions: prodSessions.length,
    overhead_sessions: overSessions.length,
    local_git_commits: liveGitCommits ?? existingSnapshot?.pillar_6_runner_velocity.local_git_commits ?? 0,
    outbox_html_count: outboxHtmlCount,
    lock_or_overlap_skips: lockSkips,
    quota_skips: quotaSkips
  }

  // Pillar 7: Agentic Compute, Tokens, Cost Proxy & Hybrid Weekly Quota
  const sum = (arr: readonly MethodologySession[], fn: (s: MethodologySession) => number): number =>
    arr.reduce((acc, s) => acc + fn(s), 0)
  const inTok = sum(allSessions, (s) => s.input_tokens ?? 0)
  const cacheTok = sum(allSessions, (s) => s.cache_read_tokens ?? 0)
  const outTok = sum(allSessions, (s) => s.output_tokens ?? 0)
  const net60 = round2(sum(prodSessions, (s) => s.active_sensitivity_60s_seconds) / 3600)
  const net180 = Math.max(net60, round2(sum(prodSessions, (s) => s.active_agentic_seconds) / 3600))
  const net300 = Math.max(net180, round2(sum(prodSessions, (s) => s.active_sensitivity_300s_seconds) / 3600))
  const over180 = round2(sum(overSessions, (s) => s.active_agentic_seconds) / 3600)
  const gross180 = round2(net180 + over180)
  const idleMid = round2(sum(prodSessions, (s) => s.standardized_2min_idle_seconds) / 3600)
  const costLow = round2(sum(allSessions, (s) => s.api_cost_proxy_usd_low ?? 0))
  const costMid = Math.max(costLow, round2(sum(allSessions, (s) => s.api_cost_proxy_usd_mid ?? 0)))
  const costHigh = Math.max(costMid, round2(sum(allSessions, (s) => s.api_cost_proxy_usd_high ?? 0)))
  const obsQuota = allSessions.filter((s) => s.weekly_quota_measurement_basis === 'observed_gate_delta')
  const estQuota = allSessions.filter((s) => s.weekly_quota_measurement_basis === 'calibrated_2factor_estimate')
  const qObs = round2(sum(obsQuota, (s) => s.weekly_quota_pct_used ?? 0))
  const qEst = round2(sum(estQuota, (s) => s.weekly_quota_pct_used ?? 0))
  const qTot = round2(sum(allSessions, (s) => s.weekly_quota_pct_used ?? 0))
  const qLow = Math.min(qTot, round2(sum(allSessions, (s) => s.weekly_quota_pct_low ?? 0)))
  const qHigh = Math.max(qTot, round2(sum(allSessions, (s) => s.weekly_quota_pct_high ?? 0)))
  const openGates = quotaLog.filter((q) => q.action === 'open')
  const firstOpen = openGates[0]
  const lastOpen = openGates.at(-1)
  const p7 = {
    net_active_hours_60s: net60,
    net_active_hours_180s: net180,
    net_active_hours_300s: net300,
    gross_active_hours_180s: gross180,
    standardized_2min_idle_hours: idleMid,
    standardized_2min_wall_hours: round2(net180 + idleMid),
    total_input_tokens: inTok,
    total_cache_read_tokens: cacheTok,
    total_output_tokens: outTok,
    cache_hit_ratio: inTok + cacheTok > 0 ? round4(cacheTok / (inTok + cacheTok)) : 0,
    api_cost_proxy_usd_low: costLow,
    api_cost_proxy_usd_mid: costMid,
    api_cost_proxy_usd_high: costHigh,
    weekly_quota_pct_observed: qObs,
    weekly_quota_pct_estimated: qEst,
    weekly_quota_pct_total: qTot,
    weekly_quota_pct_low: qLow,
    weekly_quota_pct_high: qHigh,
    sessions_with_observed_quota: obsQuota.length,
    live_gate_open_ticks:
      quotaLog.length > 0 ? openGates.length : (existingSnapshot?.pillar_7_compute_quota.live_gate_open_ticks ?? 0),
    live_gate_skip_quota_ticks:
      quotaLog.length > 0 ? quotaSkips : (existingSnapshot?.pillar_7_compute_quota.live_gate_skip_quota_ticks ?? 0),
    rem_weekly_start:
      firstOpen !== undefined
        ? Math.min(1, Math.max(0, round4(firstOpen.rem_weekly)))
        : (existingSnapshot?.pillar_7_compute_quota.rem_weekly_start ?? null),
    rem_weekly_latest:
      lastOpen !== undefined
        ? Math.min(1, Math.max(0, round4(lastOpen.rem_weekly)))
        : (existingSnapshot?.pillar_7_compute_quota.rem_weekly_latest ?? null),
    quota_window_start:
      firstOpen !== undefined && Number.isFinite(Date.parse(firstOpen.ts))
        ? new Date(Date.parse(firstOpen.ts)).toISOString()
        : (existingSnapshot?.pillar_7_compute_quota.quota_window_start ?? null),
    quota_window_end:
      lastOpen !== undefined && Number.isFinite(Date.parse(lastOpen.ts))
        ? new Date(Date.parse(lastOpen.ts)).toISOString()
        : (existingSnapshot?.pillar_7_compute_quota.quota_window_end ?? null)
  }

  return MethodologyOpsSnapshotSchema.parse({
    snapshot_id: `ops-${freezeTag.replaceAll('_', '-')}`,
    freeze_tag: freezeTag,
    captured_at: capturedAt,
    pillar_1_crawl_cache: p1,
    pillar_2_web_sources: p2,
    pillar_3_prisma_yield: p3,
    pillar_4_planning_governance: p4,
    pillar_5_qa_convergence: p5,
    pillar_6_runner_velocity: p6,
    pillar_7_compute_quota: p7,
    notes: `Zero-PII clean-room 7-pillar operational telemetry freeze (${freezeTag}).`
  })
}

const renderTelemetryReport = (
  sessions: readonly MethodologySession[],
  phaseMetrics: readonly MethodologyPhaseMetric[],
  freezeTag: MethodologyFreezeTag
): string => {
  const isProductive = (s: MethodologySession): boolean =>
    s.outcome_status === 'completed' &&
    (s.tick_role === 'tick_a_plan' || s.tick_role === 'tick_b_implement' || s.tick_role === 'checkpoint')

  const netRows = sessions.filter(isProductive)
  const overheadRows = sessions.filter((s) => !isProductive(s))
  const tickARows = netRows.filter((s) => s.tick_role === 'tick_a_plan')
  const tickBRows = netRows.filter((s) => s.tick_role === 'tick_b_implement')
  const checkpointRows = netRows.filter((s) => s.tick_role === 'checkpoint')

  const sum = (arr: readonly MethodologySession[], fn: (s: MethodologySession) => number): number =>
    arr.reduce((acc, s) => acc + fn(s), 0)

  const netActiveH = round2(sum(netRows, (s) => s.active_agentic_seconds) / 3600)
  const net60H = round2(sum(netRows, (s) => s.active_sensitivity_60s_seconds) / 3600)
  const net300H = round2(sum(netRows, (s) => s.active_sensitivity_300s_seconds) / 3600)
  const overheadH = round2(sum(overheadRows, (s) => s.active_agentic_seconds) / 3600)
  const grossActiveH = round2(netActiveH + overheadH)

  const idleMidH = round2(sum(netRows, (s) => s.standardized_2min_idle_seconds) / 3600)
  const idleMinH = round2(sum(netRows, (s) => s.standardized_2min_idle_min_seconds) / 3600)
  const idleMaxH = round2(sum(netRows, (s) => s.standardized_2min_idle_max_seconds) / 3600)
  const stdWallH = round2(netActiveH + idleMidH)

  const grossIdleMidH = round2(sum(sessions, (s) => s.standardized_2min_idle_seconds) / 3600)
  const grossStdWallH = round2(grossActiveH + grossIdleMidH)

  const inTok = sum(sessions, (s) => s.input_tokens ?? 0)
  const cacheTok = sum(sessions, (s) => s.cache_read_tokens ?? 0)
  const outTok = sum(sessions, (s) => s.output_tokens ?? 0)
  const cacheHitPct = inTok + cacheTok > 0 ? round2((cacheTok / (inTok + cacheTok)) * 100) : 0
  const costLow = round2(sum(sessions, (s) => s.api_cost_proxy_usd_low ?? 0))
  const costMid = round2(sum(sessions, (s) => s.api_cost_proxy_usd_mid ?? 0))
  const costHigh = round2(sum(sessions, (s) => s.api_cost_proxy_usd_high ?? 0))

  const observedQuotaRows = sessions.filter((s) => s.weekly_quota_measurement_basis === 'observed_gate_delta')
  const estimatedQuotaRows = sessions.filter((s) => s.weekly_quota_measurement_basis === 'calibrated_2factor_estimate')
  const quotaObservedPct = round2(sum(observedQuotaRows, (s) => s.weekly_quota_pct_used ?? 0))
  const quotaEstimatedPct = round2(sum(estimatedQuotaRows, (s) => s.weekly_quota_pct_used ?? 0))
  const quotaTotalPct = round2(sum(sessions, (s) => s.weekly_quota_pct_used ?? 0))
  const quotaLowPct = round2(sum(sessions, (s) => s.weekly_quota_pct_low ?? 0))
  const quotaHighPct = round2(sum(sessions, (s) => s.weekly_quota_pct_high ?? 0))

  const tickAMins = tickARows.map((s) => s.active_agentic_seconds / 60)
  const tickBMins = tickBRows.map((s) => s.active_agentic_seconds / 60)
  const cpMins = checkpointRows.map((s) => s.active_agentic_seconds / 60)

  const maxPhaseFromMetrics = phaseMetrics.reduce((m, r) => Math.max(m, r.phase_number), 0)
  const phaseNums =
    freezeTag === 'phase0_to_9_baseline'
      ? [...new Set([...phaseMetrics.map((m) => m.phase_number), 9])].sort((a, b) => a - b)
      : [
          ...new Set([
            ...phaseMetrics.map((m) => m.phase_number),
            ...Array.from({ length: maxPhaseFromMetrics + 1 }, (_, i) => i)
          ])
        ].sort((a, b) => a - b)
  const scopeLabel =
    freezeTag === 'phase12_initial'
      ? 'Phases 0–12'
      : freezeTag === 'phase13_pre_squash_final'
        ? 'Phases 0–13'
        : 'Phases 0–9.05'
  const phaseTableRows = phaseNums.map((p) => {
    const pSessions = sessions.filter((s) => s.phase_number === p)
    const pNet = pSessions.filter(isProductive)
    const pOver = pSessions.filter((s) => !isProductive(s))
    const pA = pNet.filter((s) => s.tick_role === 'tick_a_plan')
    const pB = pNet.filter((s) => s.tick_role === 'tick_b_implement')
    const pNetH = round2(sum(pNet, (s) => s.active_agentic_seconds) / 3600)
    const pAH = round2(sum(pA, (s) => s.active_agentic_seconds) / 3600)
    const pBH = round2(sum(pB, (s) => s.active_agentic_seconds) / 3600)
    const pOH = round2(sum(pOver, (s) => s.active_agentic_seconds) / 3600)
    const pIdleH = round2(sum(pNet, (s) => s.standardized_2min_idle_seconds) / 3600)
    const pWallH = round2(pNetH + pIdleH)
    const pCost = round2(sum(pSessions, (s) => s.api_cost_proxy_usd_mid ?? 0))
    const pQuota = round2(sum(pSessions, (s) => s.weekly_quota_pct_used ?? 0))
    const pObs = pSessions.filter((s) => s.weekly_quota_measurement_basis === 'observed_gate_delta').length
    const pQuotaLabel = pObs > 0 ? `${pQuota.toFixed(1)}% (${pObs} obs)` : `${pQuota.toFixed(1)}%`
    const label = freezeTag === 'phase0_to_9_baseline' && p === 9 ? 'Phase 9 *(P9.01–P9.05 partial)*' : `Phase ${p}`
    return `| ${label} | ${pA.length} | ${pB.length} | ${pAH.toFixed(2)}h | ${pBH.toFixed(2)}h | ${pNetH.toFixed(2)}h | ${pOH.toFixed(2)}h | ${pIdleH.toFixed(2)}h | ${pWallH.toFixed(2)}h | $${pCost.toFixed(2)} | ${pQuotaLabel} |`
  })

  const lines = [
    `# Unified Autonomous-Protocol Tick Telemetry (\`${scopeLabel}\`)`,
    '',
    `> **Freeze Tag**: \`${freezeTag}\` · **Canonical Tables**: \`data/methodology/sessions.jsonl\` (\`${sessions.length}\` rows) · \`data/methodology/phase-metrics.jsonl\` (\`${phaseMetrics.length}\` phase rollup rows)  `,
    '> **Standardized Scheduler**: `*/2` (`2-minute` lock-gated cron; calibrated `60s` expected mean matching observed `61.1s` mean / `64s` median / `5–123s` range across `n=23` live post-`gate.sh` ticks; theoretical bounds `[0s, 120s]` per tick).  ',
    '> **Privacy & Clean-Room Guarantee**: Strictly zero-PII aggregate telemetry (SHA-hashed `sess-<12-hex>` IDs, zero raw prompts, zero local paths, zero emails).',
    '',
    '---',
    '',
    `## 1. Executive Summary (\`${scopeLabel}\`)`,
    '',
    '| Metric | Value | Sensitivity / Band |',
    '| :--- | :---: | :--- |',
    `| **Net Productive Active Agentic Hours** *(Tick A + Tick B + Checkpoints)* | **${netActiveH.toFixed(2)} h** | \`60s\` cap: ${net60H.toFixed(2)} h · \`300s\` cap: ${net300H.toFixed(2)} h |`,
    `| **Overhead, Retry & Cross-Phase Ops Hours** | **${overheadH.toFixed(2)} h** | \`${overheadRows.length}\` sessions/ticks |`,
    `| **Gross Total Active Agentic Hours** | **${grossActiveH.toFixed(2)} h** | \`${sessions.length}\` total records |`,
    `| **Standardized \`*/2\` Idle Hours (Net Productive Ticks)** | **${idleMidH.toFixed(2)} h** | Bounds: [${idleMinH.toFixed(2)} h, ${idleMaxH.toFixed(2)} h] |`,
    `| **Standardized \`*/2\` End-to-End Wall Hours (Net)** | **${stdWallH.toFixed(2)} h** | Gross w/ overhead idle: ${grossStdWallH.toFixed(2)} h |`,
    `| **Total Tokens (Input / Cache Read / Output)** | **${(inTok / 1e6).toFixed(1)}M / ${(cacheTok / 1e6).toFixed(1)}M / ${(outTok / 1e6).toFixed(2)}M** | Cache hit ratio: **${cacheHitPct.toFixed(1)}%** |`,
    `| **API-Equivalent Compute Cost Proxy (USD)** | **$${costMid.toFixed(2)}** | Low–High band: $${costLow.toFixed(2)} – $${costHigh.toFixed(2)} |`,
    `| **Weekly Quota Limit Consumed (Equiv.)** | **${quotaTotalPct.toFixed(1)}% (${(quotaTotalPct / 100).toFixed(2)}×)** | Band: [${quotaLowPct.toFixed(1)}%, ${quotaHighPct.toFixed(1)}%] · \`${observedQuotaRows.length}\` observed (${quotaObservedPct.toFixed(1)}%) + \`${estimatedQuotaRows.length}\` calibrated (${quotaEstimatedPct.toFixed(1)}%) |`,
    '',
    '---',
    '',
    '## 2. Tick A (`/plan` + `/grill-me`) vs. Tick B (`Implementation`) Distributions',
    '',
    '| Tick Role | Count | Mean (min) | Median (min) | P90 (min) | Total Active Hours |',
    '| :--- | :---: | :---: | :---: | :---: | :---: |',
    `| **Tick A** (\`plan_and_grill\`, \`convergence_plan\`, \`redteam_audit_plan\`) | ${tickARows.length} | ${(tickAMins.reduce((a, b) => a + b, 0) / Math.max(1, tickARows.length)).toFixed(2)} | ${median(tickAMins).toFixed(2)} | ${percentile(tickAMins, 90).toFixed(2)} | ${(sum(tickARows, (s) => s.active_agentic_seconds) / 3600).toFixed(2)} h |`,
    `| **Tick B** (\`implement\`, \`convergence_implement\`, \`redteam_fix\`) | ${tickBRows.length} | ${(tickBMins.reduce((a, b) => a + b, 0) / Math.max(1, tickBRows.length)).toFixed(2)} | ${median(tickBMins).toFixed(2)} | ${percentile(tickBMins, 90).toFixed(2)} | ${(sum(tickBRows, (s) => s.active_agentic_seconds) / 3600).toFixed(2)} h |`,
    `| **Checkpoints** (\`checkpoint_report\`) | ${checkpointRows.length} | ${(cpMins.reduce((a, b) => a + b, 0) / Math.max(1, checkpointRows.length)).toFixed(2)} | ${median(cpMins).toFixed(2)} | ${percentile(cpMins, 90).toFixed(2)} | ${(sum(checkpointRows, (s) => s.active_agentic_seconds) / 3600).toFixed(2)} h |`,
    '',
    '---',
    '',
    `## 3. Per-Phase Breakdown (\`${scopeLabel}\`)`,
    '',
    '| Phase | Tick A # | Tick B # | Tick A (h) | Tick B (h) | Net Active (h) | Overhead (h) | Std `*/2` Idle (h) | Std Wall (h) | Cost Proxy (Mid) | Weekly Quota % |',
    '| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |',
    ...phaseTableRows,
    '',
    '---',
    '',
    '## 4. Methodology & Forward Refresh (`P12.16` / `P13.31`)',
    '',
    '- **Strict Turn-Bounded Active Time**: Sums inter-event intervals excluding human think/answer pauses (`USER_INPUT` and `ask_question` responses) under `60s` / `180s` (primary) / `300s` caps.',
    '- **Unified Autonomous-Protocol Timeline**: Phases `0–3` followed the exact same two-stage algorithm (`Stage A: /plan + /grill-me` → `Stage B: execute locked plan`) as Phases `4–13` (`119/122` = `97.5%` recommended-option concordance across Phases `0–3`), so every step is segmented into Tick A and Tick B under one uniform `*/2` idle model.',
    '- **Append-Only Continuation**: Re-running `bun run extract:methodology --write --freeze phase12_initial` in `P12.16` and `--freeze phase13_pre_squash_final` in `P13.31` preserves all locked `P0.01–P9.05` rows verbatim and appends only newly executed `P9.06–P13.31` ticks.',
    '- **Cost Proxy Note**: API-equivalent USD bands use transparent public tier assumptions (pro/neon/orchestrator: low `$1.25/$0.125/$10`, mid `$2.50/$0.25/$15`, high `$5.00/$0.50/$25` per 1M input/cache-read/output tokens; helium/flash-worker: low `$0.30/$0.03/$2.50`, mid `$0.60/$0.06/$3.50`, high `$1.25/$0.125/$6.00`).',
    '',
    '---',
    '',
    '## 5. Weekly Quota Calibration & Live Gate Logging (`P9.06+`)',
    '',
    '- **Empirical Calibration Anchors (`2026-12-28T22:47Z – 2026-12-30T02:48Z`)**: Derived from live `agy usage --json` snapshots with zero non-`ai-research` conversations active and an exact `4.000×` weekly-to-5h bucket ratio (`$501.46` proxy-mid per `100%` weekly under 1-factor blending; 2-factor OLS yields `$652.75` pure-heavy and `$324.38` pure-light per `100%` weekly with `≤2.6%` error across all three macro windows).',
    '- **Pre-Reset Metering Anomaly (`Dec 24–27`)**: At `2026-12-29T00:36Z`, `gemini-weekly` showed `5.07%` total consumed (of which `4.47%` occurred after `Dec 28 22:47Z`), indicating `Dec 24–27` (`Phases 0–5.CW4`) executed prior to a weekly reset, tier shift, or separate billing bucket. Therefore `calibrated_2factor_estimate` expresses **equivalent weekly-limit consumption at current-tier rates**, not a single continuous bucket deduction.',
    '- **Exact Forward Logging (`P9.06–P13.31`)**: Starting `P9.06`, the `gate.sh` pre-gate script appends `{ ts, rem_5h, rem_weekly, reset_5h, reset_weekly, action, stage, phase, step_id }` to gitignored `.cache/phase-runner/quota-log.jsonl` on every live `agy usage --json` check (deduplicating unchanged `skip_quota` polls; logging errors are strictly non-fatal). Re-running `bun run extract:methodology --write` automatically upgrades ticks with matched open/close snapshots to `observed_gate_delta` (with `(rem_5h_start - rem_5h_end) / 4` fallback if a weekly reset occurs mid-tick).',
    ''
  ]
  return lines.join('\n')
}

export const extractMethodologyTelemetry = async (
  options: ExtractMethodologyOptions
): Promise<ExtractMethodologyResult> => {
  const {
    rootDir,
    write = false,
    dryRun = false,
    freezeTag = 'phase0_to_9_baseline',
    brainRoot = join(homedir(), '.gemini/antigravity/brain'),
    quotaLogPath = join(rootDir, '.cache/phase-runner/quota-log.jsonl'),
    excludeConvId,
    nowMs = Date.now(),
    ciTestsPassing,
    ciAssertionsPassing,
    env = process.env
  } = options

  const sessionsPath = join(rootDir, 'data/methodology/sessions.jsonl')
  const metricsPath = join(rootDir, 'data/methodology/phase-metrics.jsonl')
  const opsSnapshotsPath = join(rootDir, 'data/methodology/ops-snapshots.json')
  const reportRelPath = reportRelPathForFreeze(freezeTag)
  const reportPath = join(rootDir, reportRelPath)
  const effectiveExcludeId = excludeConvId ?? env.ANTIGRAVITY_CONVERSATION_ID

  const existingSessions = readJsonl<MethodologySession>(sessionsPath).map((r) => MethodologySessionSchema.parse(r))
  const existingIds = new Set(existingSessions.map((s) => s.session_id))
  const existingMetrics = readJsonl<MethodologyPhaseMetric>(metricsPath).map((r) =>
    MethodologyPhaseMetricSchema.parse(r)
  )
  const existingOpsList = existsSync(opsSnapshotsPath)
    ? MethodologyOpsSnapshotFileSchema.parse(JSON.parse(readFileSync(opsSnapshotsPath, 'utf-8')))
    : []
  const existingOpsForTag = existingOpsList.find((s) => s.freeze_tag === freezeTag) ?? null
  const quotaLog = loadQuotaLog(quotaLogPath)

  const discovered: MethodologySession[] = []
  let sidecarLsConnected = false
  let skippedActiveSessions = 0

  // 1. Extract unified Tick A / Tick B sessions from C1-C4 if local brain directory exists
  const c1Events = loadTranscript(brainRoot, INTERACTIVE_CONVS.c1)
  const c2Events = loadTranscript(brainRoot, INTERACTIVE_CONVS.c2)
  const c3Events = loadTranscript(brainRoot, INTERACTIVE_CONVS.c3)
  const c4Events = loadTranscript(brainRoot, INTERACTIVE_CONVS.c4)
  const convMap = { c1: c1Events, c2: c2Events, c3: c3Events, c4: c4Events }

  if (c1Events.length > 0 || c2Events.length > 0 || c3Events.length > 0) {
    for (const w of INTERACTIVE_WINDOWS) {
      const convId = INTERACTIVE_CONVS[w.convKey]
      const all = convMap[w.convKey]
      if (all.length === 0) continue

      const planEnd = w.planEndStep
      if (w.isOps || planEnd === null) {
        const slice = all.filter((e) => e.step_index >= w.startStep && e.step_index <= w.endStep)
        if (slice.length === 0) continue
        const metrics = computeTurnBoundedDurations(slice)
        discovered.push(
          buildSessionRow({
            sessionId: shaSessionId(`${convId}:${w.stepId}`),
            trackType: 'program_design_ops',
            tickRole: 'overhead_or_ops',
            phaseNumber: w.phase,
            stepOrRoundId: w.stepId,
            metrics,
            idle: computeStandardized2MinIdle(null, false),
            quota: estimateWeeklyQuotaPct(metrics.heavyMidUsd, metrics.lightMidUsd),
            gitCommits: 0,
            outcomeStatus: 'completed',
            note: w.note
          })
        )
        continue
      }

      const sliceA = all.filter((e) => e.step_index >= w.startStep && e.step_index <= planEnd)
      const sliceB = all.filter((e) => e.step_index > planEnd && e.step_index <= w.endStep)
      if (sliceA.length > 0) {
        const metricsA = computeTurnBoundedDurations(sliceA)
        discovered.push(
          buildSessionRow({
            sessionId: shaSessionId(`${convId}:${w.stepId}:A`),
            trackType: w.tickATrack ?? 'plan_and_grill',
            tickRole: 'tick_a_plan',
            phaseNumber: w.phase,
            stepOrRoundId: w.stepId,
            metrics: metricsA,
            idle: computeStandardized2MinIdle(null, false),
            quota: estimateWeeklyQuotaPct(metricsA.heavyMidUsd, metricsA.lightMidUsd),
            gitCommits: 0,
            outcomeStatus: 'completed',
            note: `Tick A (/plan + /grill-me) — ${w.note}`
          })
        )
      }
      if (sliceB.length > 0) {
        const metricsB = computeTurnBoundedDurations(sliceB)
        discovered.push(
          buildSessionRow({
            sessionId: shaSessionId(`${convId}:${w.stepId}:B`),
            trackType: w.tickBTrack ?? 'implement',
            tickRole: 'tick_b_implement',
            phaseNumber: w.phase,
            stepOrRoundId: w.stepId,
            metrics: metricsB,
            idle: computeStandardized2MinIdle(null, false),
            quota: estimateWeeklyQuotaPct(metricsB.heavyMidUsd, metricsB.lightMidUsd),
            gitCommits: 0,
            outcomeStatus: 'completed',
            note: `Tick B (implementation) — ${w.note}`
          })
        )
      }
    }

    if (c4Events.length > 0) {
      const c4Metrics = computeTurnBoundedDurations(c4Events)
      discovered.push(
        buildSessionRow({
          sessionId: shaSessionId(`${INTERACTIVE_CONVS.c4}:OPS-EXPANSIONS`),
          trackType: 'program_design_ops',
          tickRole: 'overhead_or_ops',
          phaseNumber: null,
          stepOrRoundId: 'OPS-EXPANSIONS',
          metrics: c4Metrics,
          idle: computeStandardized2MinIdle(null, false),
          quota: estimateWeeklyQuotaPct(c4Metrics.heavyMidUsd, c4Metrics.lightMidUsd),
          gitCommits: 0,
          outcomeStatus: 'completed',
          note: 'Cross-phase Papers VIII-XIII expansion, gate.sh hardening & runs backfill.'
        })
      )
    }
  }

  // 2. Extract autonomous sidecar ticks (P4.01-P9.05 and future P9.06-P13.31)
  const sidecarConvs = await listSidecarConversations(env)
  if (sidecarConvs && sidecarConvs.length > 0) {
    sidecarLsConnected = true
    let prevEndMs: number | null = null
    for (const c of sidecarConvs) {
      const events = loadTranscript(brainRoot, c.id)
      if (events.length === 0) continue
      const shortId = c.id.slice(0, 8)
      const createMs = Date.parse(c.createTime)
      const endMs = Date.parse(c.updateTime)
      const isLive2Min = Number.isFinite(createMs) && createMs >= LIVE_2MIN_CRON_CUTOFF_MS
      const observedGap = prevEndMs !== null && Number.isFinite(createMs) ? (createMs - prevEndMs) / 1000 : null

      // P4.01 & P4.02 exact A/B transition splits
      if (shortId === '96bad925' || shortId === 'ecc1c371') {
        const splitIdx = shortId === '96bad925' ? 78 : 74
        const stepId = shortId === '96bad925' ? 'P4.01' : 'P4.02'
        const sliceA = events.filter((e) => e.step_index <= splitIdx)
        const sliceB = events.filter((e) => e.step_index > splitIdx)
        if (sliceA.length > 0) {
          const metricsA = computeTurnBoundedDurations(sliceA, c.createTime)
          discovered.push(
            buildSessionRow({
              sessionId: shaSessionId(`${c.id}:A`),
              trackType: 'plan_and_grill',
              tickRole: 'tick_a_plan',
              phaseNumber: 4,
              stepOrRoundId: stepId,
              metrics: metricsA,
              idle: computeStandardized2MinIdle(null, false),
              quota: estimateWeeklyQuotaPct(metricsA.heavyMidUsd, metricsA.lightMidUsd),
              gitCommits: 0,
              outcomeStatus: 'completed',
              note: `Tick A (/plan + /grill-me) — ${stepId} initial transition split.`
            })
          )
        }
        if (sliceB.length > 0) {
          const metricsB = computeTurnBoundedDurations(sliceB, c.createTime)
          discovered.push(
            buildSessionRow({
              sessionId: shaSessionId(`${c.id}:B`),
              trackType: 'implement',
              tickRole: 'tick_b_implement',
              phaseNumber: 4,
              stepOrRoundId: stepId,
              metrics: metricsB,
              idle: computeStandardized2MinIdle(null, false),
              quota: estimateWeeklyQuotaPct(metricsB.heavyMidUsd, metricsB.lightMidUsd),
              gitCommits: 1,
              outcomeStatus: 'completed',
              note: `Tick B (implementation) — ${stepId} initial transition split.`
            })
          )
        }
        if (Number.isFinite(endMs)) prevEndMs = endMs
        continue
      }

      const cls = classifySidecarEvents(c.id, events)
      const latestEventMs = events
        .map((e) => Date.parse(e.created_at ?? ''))
        .filter((t) => Number.isFinite(t))
        .sort((a, b) => a - b)
        .at(-1)
      const lastActivityMs = latestEventMs ?? endMs
      const isActiveSelfTick =
        c.id === effectiveExcludeId ||
        (cls.gitCommits === 0 && !cls.hasUnlock && Number.isFinite(lastActivityMs) && nowMs - lastActivityMs <= 120_000)
      if (isActiveSelfTick) {
        skippedActiveSessions += 1
        continue
      }
      const idle = computeStandardized2MinIdle(observedGap, isLive2Min && cls.outcome === 'completed')
      const metrics = computeTurnBoundedDurations(events, c.createTime)
      const quota = matchQuotaLogToSession(
        metrics.startedAt,
        metrics.endedAt,
        quotaLog,
        estimateWeeklyQuotaPct(metrics.heavyMidUsd, metrics.lightMidUsd)
      )
      discovered.push(
        buildSessionRow({
          sessionId: shaSessionId(c.id),
          trackType: cls.trackType,
          tickRole: cls.tickRole,
          phaseNumber: cls.phase,
          stepOrRoundId: cls.stepOrRound,
          metrics,
          idle,
          quota,
          gitCommits: cls.gitCommits,
          outcomeStatus: cls.outcome,
          note: cls.note
        })
      )
      if (cls.outcome === 'completed' && Number.isFinite(endMs)) {
        prevEndMs = endMs
      }
    }
  }

  // Append-only merge preserving core fields verbatim while allowing strictly additive quota enrichment
  const discoveredById = new Map(discovered.map((r) => [r.session_id, r]))
  let enrichedSessions = 0
  const mergedExisting = existingSessions.map((ex) => {
    const fresh = discoveredById.get(ex.session_id)
    if (!fresh) return ex
    const shouldEnrich =
      (ex.weekly_quota_measurement_basis === 'uncalibrated_missing' &&
        fresh.weekly_quota_measurement_basis !== 'uncalibrated_missing') ||
      (ex.weekly_quota_measurement_basis === 'calibrated_2factor_estimate' &&
        fresh.weekly_quota_measurement_basis === 'observed_gate_delta')
    if (!shouldEnrich) return ex
    enrichedSessions += 1
    return MethodologySessionSchema.parse({
      ...ex,
      weekly_quota_pct_used: fresh.weekly_quota_pct_used,
      weekly_quota_pct_low: fresh.weekly_quota_pct_low,
      weekly_quota_pct_high: fresh.weekly_quota_pct_high,
      weekly_quota_measurement_basis: fresh.weekly_quota_measurement_basis,
      quota_weekly_remaining_at_start: fresh.quota_weekly_remaining_at_start,
      quota_5h_remaining_at_start: fresh.quota_5h_remaining_at_start
    })
  })
  const newRows = discovered.filter((r) => !existingIds.has(r.session_id))
  const allSessions = [...mergedExisting, ...newRows].sort((a, b) => a.started_at.localeCompare(b.started_at))

  // Compute completed phase rollups for freezeTag
  const summaryJsonPath = join(rootDir, 'dist/views/summary.json')
  let liveRows = 0
  let liveTables = 67
  let liveSources = 0
  if (existsSync(summaryJsonPath)) {
    const summary = JSON.parse(readFileSync(summaryJsonPath, 'utf-8')) as {
      readonly total_rows?: number
      readonly counts?: Record<string, number>
      readonly table_counts?: Record<string, number>
    }
    liveRows = summary.total_rows ?? 0
    const countsObj = summary.counts ?? summary.table_counts ?? {}
    liveTables = Object.keys(countsObj).length || 67
    liveSources = countsObj.sources ?? 0
  }

  const invList = loadInventorySummaries(rootDir)
  const invByPhase = new Map(invList.map((inv) => [inv.phase, inv]))
  const sourcesShaVerified = readJsonl<{ readonly content_sha256?: string | null }>(
    join(rootDir, 'data/observations/sources.jsonl')
  ).filter((r) => typeof r.content_sha256 === 'string' && r.content_sha256.length === 64).length
  const contentDossierWords = walkDirStats(join(rootDir, 'content'), {
    skipTopDirName: 'sources',
    countMdWords: true
  }).mdWords

  const maxPhase = freezeTag === 'phase0_to_9_baseline' ? 8 : freezeTag === 'phase12_initial' ? 12 : 13
  const existingMetricsById = new Map(existingMetrics.map((m) => [m.snapshot_id, m]))
  const updatedMetricsById = new Map(existingMetricsById)
  let metricsWrittenCount = 0

  for (let p = 0; p <= maxPhase; p += 1) {
    const snapId = `phase-${String(p).padStart(2, '0')}-${freezeTag.replaceAll('_', '-')}`
    const pSessions = allSessions.filter((s) => s.phase_number === p)
    if (pSessions.length === 0) continue

    const obsQuotaSessions = pSessions.filter((s) => s.weekly_quota_measurement_basis === 'observed_gate_delta')
    const estQuotaSessions = pSessions.filter((s) => s.weekly_quota_measurement_basis === 'calibrated_2factor_estimate')
    const quotaObserved = round4(obsQuotaSessions.reduce((a, s) => a + (s.weekly_quota_pct_used ?? 0), 0))
    const quotaEstimated = round4(estQuotaSessions.reduce((a, s) => a + (s.weekly_quota_pct_used ?? 0), 0))
    const quotaTotal = round4(pSessions.reduce((a, s) => a + (s.weekly_quota_pct_used ?? 0), 0))
    const quotaLow = Math.min(quotaTotal, round4(pSessions.reduce((a, s) => a + (s.weekly_quota_pct_low ?? 0), 0)))
    const quotaHigh = Math.max(quotaTotal, round4(pSessions.reduce((a, s) => a + (s.weekly_quota_pct_high ?? 0), 0)))

    const existingMetric = existingMetricsById.get(snapId)
    if (existingMetric) {
      if (freezeTag === 'phase0_to_9_baseline') {
        if (existingMetric.weekly_quota_pct_total === 0 && quotaTotal > 0) {
          updatedMetricsById.set(
            snapId,
            MethodologyPhaseMetricSchema.parse({
              ...existingMetric,
              weekly_quota_pct_observed: quotaObserved,
              weekly_quota_pct_estimated: quotaEstimated,
              weekly_quota_pct_total: quotaTotal,
              weekly_quota_pct_low: quotaLow,
              weekly_quota_pct_high: quotaHigh,
              sessions_with_observed_quota: obsQuotaSessions.length
            })
          )
          metricsWrittenCount += 1
        }
        continue
      }
      // For phase12_initial / phase13_pre_squash_final keep existing unless refreshing active freeze
      const isTerminal = p === maxPhase
      const inv = invByPhase.get(p)
      if (!isTerminal && existingMetric.convergence_cells_audited === (inv?.totalCells ?? 0)) {
        continue
      }
    }

    const isProd = (s: MethodologySession): boolean =>
      s.outcome_status === 'completed' &&
      (s.tick_role === 'tick_a_plan' || s.tick_role === 'tick_b_implement' || s.tick_role === 'checkpoint')

    const prod = pSessions.filter(isProd)
    const over = pSessions.filter((s) => !isProd(s))
    const tickA = prod.filter((s) => s.tick_role === 'tick_a_plan')
    const tickB = prod.filter((s) => s.tick_role === 'tick_b_implement')
    const planStepSec = prod
      .filter((s) => s.track_type === 'plan_and_grill')
      .reduce((a, s) => a + s.active_agentic_seconds, 0)
    const implStepSec = prod
      .filter((s) => s.track_type === 'implement')
      .reduce((a, s) => a + s.active_agentic_seconds, 0)
    const convSec = prod
      .filter(
        (s) =>
          s.track_type === 'convergence_plan' ||
          s.track_type === 'convergence_implement' ||
          s.track_type === 'convergence_wave'
      )
      .reduce((a, s) => a + s.active_agentic_seconds, 0)
    const rtSec = prod
      .filter((s) => s.track_type === 'redteam_audit_plan' || s.track_type === 'redteam_fix')
      .reduce((a, s) => a + s.active_agentic_seconds, 0)

    const netActiveH = round4(prod.reduce((a, s) => a + s.active_agentic_seconds, 0) / 3600)
    const overH = round4(over.reduce((a, s) => a + s.active_agentic_seconds, 0) / 3600)
    const grossActiveH = round4(netActiveH + overH)
    const wallH = Math.max(grossActiveH, round4(pSessions.reduce((a, s) => a + s.wall_clock_seconds, 0) / 3600))
    const idleExcludedH = round4(Math.max(0, wallH - grossActiveH))

    const stdIdleMidH = round4(prod.reduce((a, s) => a + s.standardized_2min_idle_seconds, 0) / 3600)
    const stdIdleMinH = round4(prod.reduce((a, s) => a + s.standardized_2min_idle_min_seconds, 0) / 3600)
    const stdIdleMaxH = round4(prod.reduce((a, s) => a + s.standardized_2min_idle_max_seconds, 0) / 3600)

    let rtRounds = 0
    let defectsFound = 0
    let defectsFixed = 0
    const convPath = join(rootDir, 'content/audits/convergence-logs', `phase-${p}-convergence.json`)
    if (existsSync(convPath)) {
      const rounds = JSON.parse(readFileSync(convPath, 'utf-8')) as readonly {
        readonly defects_found_count?: number
        readonly defects_fixed_count?: number
      }[]
      rtRounds = rounds.length
      defectsFound = rounds.reduce((a, r) => a + (r.defects_found_count ?? 0), 0)
      defectsFixed = Math.min(
        defectsFound,
        rounds.reduce((a, r) => a + (r.defects_fixed_count ?? 0), 0)
      )
    }

    const startDates = pSessions.map((s) => Date.parse(s.started_at)).sort((a, b) => a - b)
    const endDates = pSessions.map((s) => Date.parse(s.ended_at)).sort((a, b) => a - b)
    const startMs = startDates[0] ?? Date.now()
    const endMs = endDates.at(-1) ?? startMs
    const costMid = pSessions.reduce((a, s) => a + (s.api_cost_proxy_usd_mid ?? 0), 0)
    const planned = PHASE_STEPS_PLANNED[p] ?? 0

    updatedMetricsById.set(
      snapId,
      MethodologyPhaseMetricSchema.parse({
        snapshot_id: snapId,
        freeze_tag: freezeTag,
        phase_number: p,
        ring_codes: [...(PHASE_RINGS[p] ?? ['M'])],
        steps_planned: planned,
        steps_completed: planned,
        calendar_start_at: new Date(startMs).toISOString(),
        calendar_end_at: new Date(endMs).toISOString(),
        interactive_active_hours: 0,
        autonomous_plan_hours: round4(planStepSec / 3600),
        autonomous_implement_hours: round4(implStepSec / 3600),
        convergence_active_hours: round4(convSec / 3600),
        redteam_active_hours: round4(rtSec / 3600),
        subagent_active_hours: 0,
        total_active_agentic_hours: netActiveH,
        total_wall_clock_hours: wallH,
        total_idle_excluded_hours: idleExcludedH,
        tick_a_count: tickA.length,
        tick_b_count: tickB.length,
        tick_a_active_hours: round4(tickA.reduce((a, s) => a + s.active_agentic_seconds, 0) / 3600),
        tick_b_active_hours: round4(tickB.reduce((a, s) => a + s.active_agentic_seconds, 0) / 3600),
        overhead_and_retry_hours: overH,
        gross_active_agentic_hours: grossActiveH,
        standardized_2min_idle_hours: stdIdleMidH,
        standardized_2min_idle_min_hours: stdIdleMinH,
        standardized_2min_idle_max_hours: stdIdleMaxH,
        standardized_2min_total_wall_hours: round4(netActiveH + stdIdleMidH),
        session_count_interactive: 0,
        session_count_autonomous: pSessions.length,
        session_count_subagent: 0,
        total_input_tokens: pSessions.reduce((a, s) => a + (s.input_tokens ?? 0), 0),
        total_cache_read_tokens: pSessions.reduce((a, s) => a + (s.cache_read_tokens ?? 0), 0),
        total_output_tokens: pSessions.reduce((a, s) => a + (s.output_tokens ?? 0), 0),
        api_cost_proxy_usd_mid: round4(costMid),
        weekly_quota_pct_observed: quotaObserved,
        weekly_quota_pct_estimated: quotaEstimated,
        weekly_quota_pct_total: quotaTotal,
        weekly_quota_pct_low: quotaLow,
        weekly_quota_pct_high: quotaHigh,
        sessions_with_observed_quota: obsQuotaSessions.length,
        redteam_rounds_executed: rtRounds,
        defects_found_total: defectsFound,
        defects_fixed_total: defectsFixed,
        convergence_cells_audited: invByPhase.get(p)?.totalCells ?? 0,
        convergence_unfilled_gaps: invByPhase.get(p)?.unfilledGap ?? 0,
        cumulative_canonical_rows: p === maxPhase ? liveRows : 0,
        cumulative_registered_tables: p === maxPhase ? liveTables : 0,
        cumulative_sources: p === maxPhase ? liveSources : 0,
        cumulative_sources_sha_verified: p === maxPhase ? sourcesShaVerified : 0,
        cumulative_tests_passing:
          p === maxPhase ? (ciTestsPassing ?? existingOpsForTag?.pillar_5_qa_convergence.ci_tests_passing ?? 0) : 0,
        cumulative_dossier_words: p === maxPhase ? contentDossierWords : 0,
        notes: `Unified autonomous-protocol rollup for completed Phase ${p} (${freezeTag}).`
      })
    )
    metricsWrittenCount += 1
  }

  const allMetrics = [...updatedMetricsById.values()].sort(
    (a, b) => a.phase_number - b.phase_number || a.snapshot_id.localeCompare(b.snapshot_id)
  )

  const opsSnapshot = collectOpsSnapshot({
    rootDir,
    freezeTag,
    allSessions,
    quotaLog,
    existingSnapshot: existingOpsForTag,
    ciTestsPassing,
    ciAssertionsPassing,
    capturedAt: new Date(nowMs).toISOString()
  })
  const mergedOps = [...existingOpsList.filter((s) => s.freeze_tag !== freezeTag), opsSnapshot].sort((a, b) =>
    a.freeze_tag.localeCompare(b.freeze_tag)
  )

  if (write && !dryRun) {
    mkdirSync(join(rootDir, 'data/methodology'), { recursive: true })
    writeFileSync(
      sessionsPath,
      allSessions.length > 0 ? `${allSessions.map((r) => JSON.stringify(r)).join('\n')}\n` : '',
      'utf-8'
    )
    writeFileSync(
      metricsPath,
      allMetrics.length > 0 ? `${allMetrics.map((r) => JSON.stringify(r)).join('\n')}\n` : '',
      'utf-8'
    )
    writeFileSync(opsSnapshotsPath, `${JSON.stringify(mergedOps, null, 2)}\n`, 'utf-8')
    mkdirSync(join(rootDir, 'content/methodology'), { recursive: true })
    writeFileSync(
      reportPath,
      renderTelemetryReport(
        allSessions,
        allMetrics.filter((m) => m.freeze_tag === freezeTag),
        freezeTag
      ),
      'utf-8'
    )
  }

  const isProd = (s: MethodologySession): boolean =>
    s.outcome_status === 'completed' &&
    (s.tick_role === 'tick_a_plan' || s.tick_role === 'tick_b_implement' || s.tick_role === 'checkpoint')
  const prodAll = allSessions.filter(isProd)
  const tickAAll = prodAll.filter((s) => s.tick_role === 'tick_a_plan')
  const tickBAll = prodAll.filter((s) => s.tick_role === 'tick_b_implement')
  const netH = round2(prodAll.reduce((a, s) => a + s.active_agentic_seconds, 0) / 3600)
  const grossH = round2(allSessions.reduce((a, s) => a + s.active_agentic_seconds, 0) / 3600)
  const idleMidH = round2(prodAll.reduce((a, s) => a + s.standardized_2min_idle_seconds, 0) / 3600)
  const idleMinH = round2(prodAll.reduce((a, s) => a + s.standardized_2min_idle_min_seconds, 0) / 3600)
  const idleMaxH = round2(prodAll.reduce((a, s) => a + s.standardized_2min_idle_max_seconds, 0) / 3600)
  const obsQuotaAll = allSessions.filter((s) => s.weekly_quota_measurement_basis === 'observed_gate_delta')
  const estQuotaAll = allSessions.filter((s) => s.weekly_quota_measurement_basis === 'calibrated_2factor_estimate')

  return {
    freezeTag,
    existingSessions: existingSessions.length,
    enrichedSessions,
    newSessions: newRows.length,
    skippedActiveSessions,
    totalSessions: allSessions.length,
    phaseMetricsWritten: write && !dryRun ? metricsWrittenCount : 0,
    opsSnapshotWritten: write && !dryRun,
    opsSnapshotPath: 'data/methodology/ops-snapshots.json',
    reportPath: reportRelPath,
    netActiveHours: netH,
    grossActiveHours: grossH,
    standardized2MinIdleHours: idleMidH,
    standardized2MinIdleMinHours: idleMinH,
    standardized2MinIdleMaxHours: idleMaxH,
    standardized2MinWallHours: round2(netH + idleMidH),
    tickACount: tickAAll.length,
    tickBCount: tickBAll.length,
    tickAMeanMin: round2(
      tickAAll.reduce((a, s) => a + s.active_agentic_seconds / 60, 0) / Math.max(1, tickAAll.length)
    ),
    tickBMeanMin: round2(
      tickBAll.reduce((a, s) => a + s.active_agentic_seconds / 60, 0) / Math.max(1, tickBAll.length)
    ),
    totalTokensInput: allSessions.reduce((a, s) => a + (s.input_tokens ?? 0), 0),
    totalTokensCacheRead: allSessions.reduce((a, s) => a + (s.cache_read_tokens ?? 0), 0),
    totalTokensOutput: allSessions.reduce((a, s) => a + (s.output_tokens ?? 0), 0),
    apiCostProxyMidUsd: round2(allSessions.reduce((a, s) => a + (s.api_cost_proxy_usd_mid ?? 0), 0)),
    weeklyQuotaPctTotal: round2(allSessions.reduce((a, s) => a + (s.weekly_quota_pct_used ?? 0), 0)),
    weeklyQuotaPctObserved: round2(obsQuotaAll.reduce((a, s) => a + (s.weekly_quota_pct_used ?? 0), 0)),
    weeklyQuotaPctEstimated: round2(estQuotaAll.reduce((a, s) => a + (s.weekly_quota_pct_used ?? 0), 0)),
    weeklyQuotaPctLow: round2(allSessions.reduce((a, s) => a + (s.weekly_quota_pct_low ?? 0), 0)),
    weeklyQuotaPctHigh: round2(allSessions.reduce((a, s) => a + (s.weekly_quota_pct_high ?? 0), 0)),
    sessionsWithObservedQuota: obsQuotaAll.length,
    sidecarLsConnected
  }
}
