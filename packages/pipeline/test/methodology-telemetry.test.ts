import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  computeStandardized2MinIdle,
  computeTurnBoundedDurations,
  estimateApiCostProxyUsd,
  estimateWeeklyQuotaPct,
  extractMethodologyTelemetry,
  matchQuotaLogToSession,
  type QuotaLogEntry,
  type TranscriptEvent
} from '../src/methodology-telemetry.ts'

describe('Ring M (Paper XIII) methodology-telemetry extractor', () => {
  test('computeTurnBoundedDurations excludes human waits and enforces 60s <= 180s <= 300s <= wall monotonicity', () => {
    const events: TranscriptEvent[] = [
      { step_index: 0, type: 'USER_INPUT', created_at: '2026-12-24T00:00:00Z', content: 'start' },
      {
        step_index: 1,
        type: 'PLANNER_RESPONSE',
        created_at: '2026-12-24T00:00:30Z',
        model: 'gemini-4-neon-xhigh',
        input_tokens: 1000,
        cache_read_tokens: 9000,
        output_tokens: 500,
        tool_calls: [{ name: 'read_file' }]
      },
      { step_index: 2, type: 'GENERIC', created_at: '2026-12-24T00:04:30Z', content: 'file content' },
      { step_index: 3, type: 'USER_INPUT', created_at: '2026-12-24T01:04:30Z', content: 'after 1h human break' },
      {
        step_index: 4,
        type: 'PLANNER_RESPONSE',
        created_at: '2026-12-24T01:05:10Z',
        model: 'gemini-flash-worker-agy',
        input_tokens: 2000,
        cache_read_tokens: 0,
        output_tokens: 300
      },
      {
        step_index: 5,
        type: 'GENERIC',
        created_at: '2026-12-24T01:15:10Z',
        content: 'Duration: 10m\nA1: (Recommended) Yes'
      },
      {
        step_index: 6,
        type: 'PLANNER_RESPONSE',
        created_at: '2026-12-24T01:15:30Z',
        model: 'gemini-4-neon-xhigh',
        input_tokens: 500,
        cache_read_tokens: 500,
        output_tokens: 100
      }
    ]

    const m = computeTurnBoundedDurations(events)
    // Included intervals: (0->1: 30s), (1->2: 240s capped at 60/180/240), (3->4: 40s), (5->6: 20s)
    // Excluded human waits: (2->3: 3600s USER_INPUT) and (4->5: 600s ask_question A1)
    expect(m.activeSensitivity60sSeconds).toBe(150)
    expect(m.activeAgenticSeconds).toBe(270)
    expect(m.activeSensitivity300sSeconds).toBe(330)
    expect(m.activeSensitivity60sSeconds).toBeLessThanOrEqual(m.activeAgenticSeconds)
    expect(m.activeAgenticSeconds).toBeLessThanOrEqual(m.activeSensitivity300sSeconds)
    expect(m.activeSensitivity300sSeconds).toBeLessThanOrEqual(m.wallClockSeconds)
    expect(m.inputTokens).toBe(3500)
    expect(m.cacheReadTokens).toBe(9500)
    expect(m.outputTokens).toBe(900)
    expect(m.cacheHitRatio).toBeCloseTo(9500 / 13000, 4)
    expect(m.turnCount).toBe(3)
    expect(m.toolCallCount).toBe(1)
    expect(m.apiCostProxy.low).not.toBeNull()
    expect(m.apiCostProxy.low ?? 0).toBeLessThanOrEqual(m.apiCostProxy.mid ?? -1)
    expect(m.apiCostProxy.mid ?? 0).toBeLessThanOrEqual(m.apiCostProxy.high ?? -1)
    expect(m.heavyMidUsd).toBeGreaterThan(0)
    expect(m.lightMidUsd).toBeGreaterThan(0)
  })

  test('estimateApiCostProxyUsd enforces monotonic bands across model tiers', () => {
    const empty = estimateApiCostProxyUsd(new Map())
    expect(empty).toEqual({ low: null, mid: null, high: null })

    const populated = estimateApiCostProxyUsd(
      new Map([
        ['gemini-4-neon-xhigh', { inputTokens: 1_000_000, cacheReadTokens: 2_000_000, outputTokens: 100_000 }],
        ['gemini-helium-tiered-xhigh', { inputTokens: 500_000, cacheReadTokens: 1_000_000, outputTokens: 50_000 }]
      ])
    )
    expect(populated.low ?? 0).toBeGreaterThan(0)
    expect(populated.low ?? 0).toBeLessThanOrEqual(populated.mid ?? -1)
    expect(populated.mid ?? 0).toBeLessThanOrEqual(populated.high ?? -1)
  })

  test('estimateWeeklyQuotaPct returns uncalibrated_missing on zero cost and monotonic 2-factor bands', () => {
    expect(estimateWeeklyQuotaPct(0, 0)).toEqual({
      pctUsed: null,
      pctLow: null,
      pctHigh: null,
      basis: 'uncalibrated_missing',
      remWeeklyAtStart: null,
      rem5hAtStart: null
    })
    const heavy = estimateWeeklyQuotaPct(10, 0)
    expect(heavy.basis).toBe('calibrated_2factor_estimate')
    expect(heavy.pctUsed ?? 0).toBeCloseTo(1.532, 3)
    expect(heavy.pctLow ?? -1).toBeGreaterThanOrEqual(0)
    expect(heavy.pctLow ?? -1).toBeLessThanOrEqual(heavy.pctUsed ?? -1)
    expect(heavy.pctUsed ?? -1).toBeLessThanOrEqual(heavy.pctHigh ?? -1)
    expect(heavy.pctHigh ?? 101).toBeLessThanOrEqual(100)

    const mixed = estimateWeeklyQuotaPct(7, 3)
    expect(mixed.basis).toBe('calibrated_2factor_estimate')
    expect(mixed.pctUsed ?? 0).toBeGreaterThan(heavy.pctUsed ?? 0)
    expect(mixed.pctLow ?? -1).toBeLessThanOrEqual(mixed.pctUsed ?? -1)
    expect(mixed.pctUsed ?? -1).toBeLessThanOrEqual(mixed.pctHigh ?? -1)
  })

  test('matchQuotaLogToSession resolves exact deltas, weekly-reset 5h/4 fallback, and unmatched fallbacks', () => {
    const fallback = estimateWeeklyQuotaPct(2, 1)
    const log: QuotaLogEntry[] = [
      {
        ts: '2026-12-30T03:00:00.000Z',
        rem_5h: 0.78,
        rem_weekly: 0.76,
        reset_5h: '2026-12-30T04:47:51Z',
        reset_weekly: '2027-01-05T16:13:15Z',
        action: 'open'
      },
      {
        ts: '2026-12-30T03:12:00.000Z',
        rem_5h: 0.7,
        rem_weekly: 0.74,
        reset_5h: '2026-12-30T04:47:51Z',
        reset_weekly: '2027-01-05T16:13:15Z',
        action: 'open'
      },
      {
        ts: '2026-12-30T03:20:00.000Z',
        rem_5h: 0.62,
        rem_weekly: 0.98,
        reset_5h: '2026-12-30T04:47:51Z',
        reset_weekly: '2027-01-12T16:13:15Z',
        action: 'open'
      },
      {
        ts: '2026-12-30T03:50:00.000Z',
        rem_5h: 0.55,
        rem_weekly: 0.96,
        reset_5h: '2026-12-30T04:47:51Z',
        reset_weekly: '2027-01-12T16:13:15Z',
        action: 'open'
      }
    ]

    // 1. Normal same-weekly-cycle open + close -> exact (0.76 - 0.74) * 100 = 2%
    const sameCycle = matchQuotaLogToSession('2026-12-30T03:00:15.000Z', '2026-12-30T03:11:00.000Z', log, fallback)
    expect(sameCycle).toEqual({
      pctUsed: 2,
      pctLow: 2,
      pctHigh: 2,
      basis: 'observed_gate_delta',
      remWeeklyAtStart: 0.76,
      rem5hAtStart: 0.78
    })

    // 2. Mid-tick weekly reset with same 5h cycle -> exact ((0.70 - 0.62) / 4) * 100 = 2%
    const crossReset = matchQuotaLogToSession('2026-12-30T03:12:10.000Z', '2026-12-30T03:19:00.000Z', log, fallback)
    expect(crossReset).toEqual({
      pctUsed: 2,
      pctLow: 2,
      pctHigh: 2,
      basis: 'observed_gate_delta',
      remWeeklyAtStart: 0.74,
      rem5hAtStart: 0.7
    })

    // 3. Closing entry too far away (>5 min after endedAt) -> fallback estimate w/ start snapshot preserved
    const farClose = matchQuotaLogToSession('2026-12-30T03:20:10.000Z', '2026-12-30T03:30:00.000Z', log, fallback)
    expect(farClose).toEqual({
      ...fallback,
      remWeeklyAtStart: 0.98,
      rem5hAtStart: 0.62
    })

    // 4. Missing closing entry (latest tick) -> fallback estimate w/ start snapshot preserved
    const noClose = matchQuotaLogToSession('2026-12-30T03:50:10.000Z', '2026-12-30T03:58:00.000Z', log, fallback)
    expect(noClose).toEqual({
      ...fallback,
      remWeeklyAtStart: 0.96,
      rem5hAtStart: 0.55
    })
  })

  test('computeStandardized2MinIdle uses observed gap on live */2 ticks and calibrated 60s mean otherwise', () => {
    expect(computeStandardized2MinIdle(null, false)).toEqual({ idleSec: 60, minSec: 0, maxSec: 120 })
    expect(computeStandardized2MinIdle(42.4, false)).toEqual({ idleSec: 60, minSec: 0, maxSec: 120 })
    expect(computeStandardized2MinIdle(42.4, true)).toEqual({ idleSec: 42, minSec: 0, maxSec: 120 })
    expect(computeStandardized2MinIdle(123.2, true)).toEqual({ idleSec: 123, minSec: 0, maxSec: 123 })
    expect(computeStandardized2MinIdle(900, true)).toEqual({ idleSec: 60, minSec: 0, maxSec: 120 })
  })

  test('extractMethodologyTelemetry preserves append-only idempotency and zero-PII cleanly in clean-room temp dir', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-meth-'))
    try {
      mkdirSync(join(tmp, 'data/methodology'), { recursive: true })
      const seed = {
        session_id: 'sess-aaaaaaaaaaaa',
        track_type: 'plan_and_grill',
        tick_role: 'tick_a_plan',
        phase_number: 0,
        step_or_round_id: 'P0.01',
        started_at: '2026-12-24T01:40:00Z',
        ended_at: '2026-12-24T01:50:00Z',
        wall_clock_seconds: 600,
        active_agentic_seconds: 300,
        active_sensitivity_60s_seconds: 240,
        active_sensitivity_300s_seconds: 360,
        llm_inference_seconds: 200,
        tool_execution_seconds: 100,
        idle_excluded_seconds: 300,
        standardized_2min_idle_seconds: 60,
        standardized_2min_idle_min_seconds: 0,
        standardized_2min_idle_max_seconds: 120,
        standardized_2min_wall_seconds: 360,
        turn_count: 5,
        tool_call_count: 10,
        subagent_spawn_count: 0,
        models_used: ['gemini-4-neon-xhigh'],
        input_tokens: 10000,
        cache_read_tokens: 50000,
        output_tokens: 2000,
        cache_hit_ratio_0_to_1: 0.8333,
        api_cost_proxy_usd_low: 0.0388,
        api_cost_proxy_usd_mid: 0.0675,
        api_cost_proxy_usd_high: 0.125,
        git_commits_produced: 0,
        outcome_status: 'completed',
        telemetry_origin: 'brain_transcript_plus_git',
        notes: 'Clean-room seed row.'
      }
      writeFileSync(join(tmp, 'data/methodology/sessions.jsonl'), `${JSON.stringify(seed)}\n`, 'utf-8')
      const emptyBrain = join(tmp, 'empty-brain')
      mkdirSync(emptyBrain, { recursive: true })

      const res = await extractMethodologyTelemetry({
        rootDir: tmp,
        write: true,
        freezeTag: 'phase0_to_9_baseline',
        brainRoot: emptyBrain,
        env: {}
      })
      expect(res.existingSessions).toBe(1)
      expect(res.newSessions).toBe(0)
      expect(res.totalSessions).toBe(1)
      expect(res.sidecarLsConnected).toBe(false)
      const report = readFileSync(join(tmp, res.reportPath), 'utf-8')
      expect(/file:\/\/\/|\/Users\/|\/home\//i.test(report)).toBe(false)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
