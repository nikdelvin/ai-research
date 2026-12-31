import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import {
  type MethodologyFreezeTag,
  type MethodologyOutcomeStatus,
  type MethodologyPhaseMetric,
  MethodologyPhaseMetricSchema,
  type MethodologyQuotaBasis,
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

const classifySidecarEvents = (
  convId: string,
  events: readonly TranscriptEvent[]
): {
  readonly trackType: MethodologyTrackType
  readonly tickRole: MethodologyTickRole
  readonly phase: number | null
  readonly stepOrRound: string | null
  readonly outcome: MethodologyOutcomeStatus
  readonly gitCommits: number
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
      note: 'Pre-gate overlapping duplicate tick (0 commits).'
    }
  }

  let nextJson: Record<string, unknown> | null = null
  let lockDenied = false
  let committedCount = 0
  let rolledBack = false
  let quotaHit = false

  for (const o of events) {
    if (o.type !== 'GENERIC') continue
    const txt = String(o.content ?? '')
    if (
      txt.includes('Command exited with code') &&
      (txt.includes('"acquired": false') || txt.includes('another scheduled tick is still actively running'))
    ) {
      lockDenied = true
    }
    if (txt.includes('Command exited with code') && txt.includes('"committed": true')) committedCount += 1
    if (txt.includes('Command exited with code') && txt.includes('[ROLLED BACK]')) rolledBack = true
    if (
      txt.includes('Command exited with code') &&
      /"stage"\s*:\s*"PAUSED_ESCALATION"/.test(txt) &&
      /quota|5-hour/i.test(txt)
    ) {
      quotaHit = true
    }
    if (
      !nextJson &&
      txt.includes('"kind":') &&
      (txt.includes('"substage":') || txt.includes('"checkpoint_1"') || txt.includes('"checkpoint_2"'))
    ) {
      const m = txt.match(/\{\s*"kind":[\s\S]*?\r?\n\}/)
      if (m) {
        try {
          nextJson = JSON.parse(m[0]) as Record<string, unknown>
        } catch {
          // ignore malformed partial preview
        }
      }
    }
  }

  if (lockDenied && !nextJson) {
    return {
      trackType: 'maintenance_debug',
      tickRole: 'overhead_or_ops',
      phase: null,
      stepOrRound: 'LOCK-SKIP',
      outcome: 'superseded_duplicate',
      gitCommits: 0,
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
  readonly env?: Readonly<Record<string, string | undefined>>
}

export interface ExtractMethodologyResult {
  readonly freezeTag: MethodologyFreezeTag
  readonly existingSessions: number
  readonly enrichedSessions: number
  readonly newSessions: number
  readonly totalSessions: number
  readonly phaseMetricsWritten: number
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

  const phaseNums = [...new Set([...phaseMetrics.map((m) => m.phase_number), 9])].sort((a, b) => a - b)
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
    const label = p === 9 ? 'Phase 9 *(P9.01–P9.05 partial)*' : `Phase ${p}`
    return `| ${label} | ${pA.length} | ${pB.length} | ${pAH.toFixed(2)}h | ${pBH.toFixed(2)}h | ${pNetH.toFixed(2)}h | ${pOH.toFixed(2)}h | ${pIdleH.toFixed(2)}h | ${pWallH.toFixed(2)}h | $${pCost.toFixed(2)} | ${pQuotaLabel} |`
  })

  const lines = [
    '# Unified Autonomous-Protocol Tick Telemetry (`Phases 0–9.05`)',
    '',
    `> **Freeze Tag**: \`${freezeTag}\` · **Canonical Tables**: \`data/methodology/sessions.jsonl\` (\`${sessions.length}\` rows) · \`data/methodology/phase-metrics.jsonl\` (\`${phaseMetrics.length}\` completed phase rollups)  `,
    '> **Standardized Scheduler**: `*/2` (`2-minute` lock-gated cron; calibrated `60s` expected mean matching observed `61.1s` mean / `64s` median / `5–123s` range across `n=23` live post-`gate.sh` ticks; theoretical bounds `[0s, 120s]` per tick).  ',
    '> **Privacy & Clean-Room Guarantee**: Strictly zero-PII aggregate telemetry (SHA-hashed `sess-<12-hex>` IDs, zero raw prompts, zero local paths, zero emails).',
    '',
    '---',
    '',
    '## 1. Executive Summary (`Phases 0–9.05`)',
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
    '## 3. Per-Phase Breakdown (`Phases 0–9.05`)',
    '',
    '| Phase | Tick A # | Tick B # | Tick A (h) | Tick B (h) | Net Active (h) | Overhead (h) | Std `*/2` Idle (h) | Std Wall (h) | Cost Proxy (Mid) | Weekly Quota % |',
    '| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |',
    ...phaseTableRows,
    '',
    '---',
    '',
    '## 4. Methodology & Forward Refresh (`P12.16` / `P13.28`)',
    '',
    '- **Strict Turn-Bounded Active Time**: Sums inter-event intervals excluding human think/answer pauses (`USER_INPUT` and `ask_question` responses) under `60s` / `180s` (primary) / `300s` caps.',
    '- **Unified Autonomous-Protocol Timeline**: Phases `0–3` followed the exact same two-stage algorithm (`Stage A: /plan + /grill-me` → `Stage B: execute locked plan`) as Phases `4–13` (`119/122` = `97.5%` recommended-option concordance across Phases `0–3`), so every step is segmented into Tick A and Tick B under one uniform `*/2` idle model.',
    '- **Append-Only Continuation**: Re-running `bun run extract:methodology --write --freeze phase12_initial` in `P12.16` and `--freeze phase13_pre_squash_final` in `P13.28` preserves all locked `P0.01–P9.05` rows verbatim and appends only newly executed `P9.06–P13.28` ticks.',
    '- **Cost Proxy Note**: API-equivalent USD bands use transparent public tier assumptions (pro/neon/orchestrator: low `$1.25/$0.125/$10`, mid `$2.50/$0.25/$15`, high `$5.00/$0.50/$25` per 1M input/cache-read/output tokens; helium/flash-worker: low `$0.30/$0.03/$2.50`, mid `$0.60/$0.06/$3.50`, high `$1.25/$0.125/$6.00`).',
    '',
    '---',
    '',
    '## 5. Weekly Quota Calibration & Live Gate Logging (`P9.06+`)',
    '',
    '- **Empirical Calibration Anchors (`2026-12-28T22:47Z – 2026-12-30T02:48Z`)**: Derived from live `agy usage --json` snapshots with zero non-`ai-research` conversations active and an exact `4.000×` weekly-to-5h bucket ratio (`$501.46` proxy-mid per `100%` weekly under 1-factor blending; 2-factor OLS yields `$652.75` pure-heavy and `$324.38` pure-light per `100%` weekly with `≤2.6%` error across all three macro windows).',
    '- **Pre-Reset Metering Anomaly (`Dec 24–27`)**: At `2026-12-29T00:36Z`, `gemini-weekly` showed `5.07%` total consumed (of which `4.47%` occurred after `Dec 28 22:47Z`), indicating `Dec 24–27` (`Phases 0–5.CW4`) executed prior to a weekly reset, tier shift, or separate billing bucket. Therefore `calibrated_2factor_estimate` expresses **equivalent weekly-limit consumption at current-tier rates**, not a single continuous bucket deduction.',
    '- **Exact Forward Logging (`P9.06–P13.28`)**: Starting `P9.06`, the `gate.sh` pre-gate script appends `{ ts, rem_5h, rem_weekly, reset_5h, reset_weekly, action, stage, phase, step_id }` to gitignored `.cache/phase-runner/quota-log.jsonl` on every live `agy usage --json` check (deduplicating unchanged `skip_quota` polls; logging errors are strictly non-fatal). Re-running `bun run extract:methodology --write` automatically upgrades ticks with matched open/close snapshots to `observed_gate_delta` (with `(rem_5h_start - rem_5h_end) / 4` fallback if a weekly reset occurs mid-tick).',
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
    env = process.env
  } = options

  const sessionsPath = join(rootDir, 'data/methodology/sessions.jsonl')
  const metricsPath = join(rootDir, 'data/methodology/phase-metrics.jsonl')
  const reportPath = join(rootDir, 'content/methodology/phase-0-to-9-tick-telemetry.md')

  const existingSessions = readJsonl<MethodologySession>(sessionsPath).map((r) => MethodologySessionSchema.parse(r))
  const existingIds = new Set(existingSessions.map((s) => s.session_id))
  const existingMetrics = readJsonl<MethodologyPhaseMetric>(metricsPath).map((r) =>
    MethodologyPhaseMetricSchema.parse(r)
  )
  const quotaLog = loadQuotaLog(quotaLogPath)

  const discovered: MethodologySession[] = []
  let sidecarLsConnected = false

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

  // 2. Extract autonomous sidecar ticks (P4.01-P9.05 and future P9.06-P13.28)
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
  const liveTables = 67
  let liveSources = 0
  if (existsSync(summaryJsonPath)) {
    const summary = JSON.parse(readFileSync(summaryJsonPath, 'utf-8')) as {
      readonly total_rows?: number
      readonly table_counts?: Record<string, number>
    }
    liveRows = summary.total_rows ?? 0
    liveSources = summary.table_counts?.sources ?? 0
  }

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
        convergence_cells_audited: 0,
        convergence_unfilled_gaps: 0,
        cumulative_canonical_rows: p === 8 ? liveRows : 0,
        cumulative_registered_tables: p === 8 ? liveTables : 0,
        cumulative_sources: p === 8 ? liveSources : 0,
        cumulative_sources_sha_verified: 0,
        cumulative_tests_passing: p === 8 ? 594 : 0,
        cumulative_dossier_words: 0,
        notes: `Unified autonomous-protocol rollup for completed Phase ${p} (${freezeTag}).`
      })
    )
    metricsWrittenCount += 1
  }

  const allMetrics = [...updatedMetricsById.values()].sort(
    (a, b) => a.phase_number - b.phase_number || a.snapshot_id.localeCompare(b.snapshot_id)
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
    mkdirSync(join(rootDir, 'content/methodology'), { recursive: true })
    writeFileSync(reportPath, renderTelemetryReport(allSessions, allMetrics, freezeTag), 'utf-8')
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
    totalSessions: allSessions.length,
    phaseMetricsWritten: write && !dryRun ? metricsWrittenCount : 0,
    reportPath: 'content/methodology/phase-0-to-9-tick-telemetry.md',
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
