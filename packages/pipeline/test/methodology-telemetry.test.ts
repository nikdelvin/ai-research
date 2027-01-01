import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import {
  buildQualityAuditsFromWorkspace,
  classifySidecarEvents,
  computeStandardized2MinIdle,
  computeTurnBoundedDurations,
  estimateApiCostProxyUsd,
  estimateWeeklyQuotaPct,
  extractMethodologyTelemetry,
  extractRunnerNextPayload,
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

  test('extractRunnerNextPayload and classifySidecarEvents handle nested JSON, chained output, and false rollback strings', () => {
    const chainedRt1 = `Command exited with code 0.\n{"active_phase":9,"stage":"REDTEAM"}\n---\n{\n  "kind": "redteam_round",\n  "substage": "fix",\n  "phase": 9,\n  "round": 1,\n  "runArtifacts": {\n    "unitSlug": "phase_9_redteam_r1"\n  }\n}\n`
    const parsedRt = extractRunnerNextPayload(chainedRt1)
    expect(parsedRt?.kind).toBe('redteam_round')
    expect(parsedRt?.substage).toBe('fix')
    expect(parsedRt?.phase).toBe(9)
    expect(parsedRt?.round).toBe(1)

    const clsRt = classifySidecarEvents('fa57f98d-0000-0000-0000-000000000000', [
      { step_index: 0, type: 'GENERIC', content: chainedRt1 },
      {
        step_index: 1,
        type: 'GENERIC',
        content: 'Command exited with code 0.\nconst msg = "[ROLLED BACK] fake source text"\n'
      },
      { step_index: 2, type: 'GENERIC', content: 'Command exited with code 0.\n{"committed": true, "sha": "abc1234"}' },
      { step_index: 3, type: 'GENERIC', content: 'Command exited with code 0.\n{"released": true}' }
    ])
    expect(clsRt.trackType).toBe('redteam_fix')
    expect(clsRt.phase).toBe(9)
    expect(clsRt.stepOrRound).toBe('P9-RT1')
    expect(clsRt.outcome).toBe('completed')
    expect(clsRt.gitCommits).toBe(1)
    expect(clsRt.hasUnlock).toBe(true)

    const chainedCw4 = `Command exited with code 0.\n{\n  "kind": "convergence_wave",\n  "substage": "plan_and_grill",\n  "phase": 11,\n  "wave": 4,\n  "step": { "id": "P11-CW4" }\n}`
    const clsCw = classifySidecarEvents('8cab3d16-0000-0000-0000-000000000000', [
      { step_index: 0, type: 'GENERIC', content: chainedCw4 },
      { step_index: 1, type: 'GENERIC', content: 'Command exited with code 0.\n{"committed": true}' }
    ])
    expect(clsCw.trackType).toBe('convergence_plan')
    expect(clsCw.phase).toBe(11)
    expect(clsCw.stepOrRound).toBe('P11-CW4')
    expect(clsCw.outcome).toBe('completed')

    const trueRollback = classifySidecarEvents('deadbeef-0000-0000-0000-000000000000', [
      { step_index: 0, type: 'GENERIC', content: chainedCw4 },
      { step_index: 1, type: 'GENERIC', content: 'Command exited with code 0.\n{"rolled_back": true}' }
    ])
    expect(trueRollback.outcome).toBe('blocked_or_rolled_back')
    expect(trueRollback.gitCommits).toBe(0)
  })

  test('extractMethodologyTelemetry preserves frozen ops-snapshots.json stats in clean-room clone without .cache/', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-meth-cr-'))
    try {
      mkdirSync(join(tmp, 'data/methodology'), { recursive: true })
      mkdirSync(join(tmp, 'dist/views'), { recursive: true })
      writeFileSync(
        join(tmp, 'dist/views/summary.json'),
        JSON.stringify({ total_rows: 100, fts_indexed_rows: 40, counts: { sources: 12, eras: 5 } }),
        'utf-8'
      )
      mkdirSync(join(tmp, 'data/observations'), { recursive: true })
      mkdirSync(join(tmp, 'data/audits'), { recursive: true })
      const srcRow = {
        canonical_url: 'https://arxiv.org/abs/2501.00001',
        content_sha256: 'a'.repeat(64),
        wayback_url: null,
        storage_mode: 'structured_digest_only',
        local_path: null,
        citation_count: 10,
        citation_velocity_per_yr: 5
      }
      writeFileSync(join(tmp, 'data/observations/sources.jsonl'), `${JSON.stringify(srcRow)}\n`, 'utf-8')
      writeFileSync(join(tmp, 'data/audits/prisma-logs.jsonl'), '', 'utf-8')
      writeFileSync(
        join(tmp, 'data/methodology/ops-snapshots.json'),
        JSON.stringify([
          {
            snapshot_id: 'ops-phase12-initial',
            freeze_tag: 'phase12_initial',
            captured_at: '2027-01-01T16:55:00.000Z',
            pillar_1_crawl_cache: {
              provider_count: 179,
              raw_files_total: 10386,
              raw_bytes_total: 2023997452,
              extension_counts: [{ ext: '.json', count: 7772 }],
              adapters_total: 91,
              adapters_zero_auth: 90,
              adapters_optional_env: 1
            },
            pillar_2_web_sources: {
              total_sources: 1,
              unique_domains: 1,
              top_domains: [{ domain: 'arxiv.org', count: 1 }],
              other_domains_count: 0,
              sha_verified_count: 1,
              sha_null_count: 0,
              wayback_count: 0,
              open_cards_count: 0,
              digests_count: 1,
              local_md_count: 0,
              local_md_bytes: 0,
              citation_indexed_count: 1,
              cumulative_citations: 10,
              citation_velocity_count: 1
            },
            pillar_3_prisma_yield: {
              prisma_sweeps: 0,
              unique_databases: 0,
              records_identified: 0,
              records_deduplicated: 0,
              records_screened: 0,
              records_included: 0,
              canonical_rows: 100,
              registered_tables: 67,
              populated_tables: 2,
              fts_indexed_rows: 40,
              sql_views: 87,
              json_views: 88,
              dist_sqlite_bytes: 1024,
              dist_views_files: 1,
              dist_views_bytes: 100,
              dist_parquet_files: 67,
              dist_parquet_bytes: 2048,
              content_non_sources_files: 0,
              content_non_sources_md_files: 0,
              content_non_sources_json_files: 0,
              content_non_sources_bytes: 0,
              content_dossier_words: 0
            },
            pillar_4_planning_governance: {
              run_folders: 0,
              run_files: 0,
              run_bytes: 0,
              decisions_logged_total: 0,
              recommended_concordance_count: 0,
              option0_concordance_count: 0,
              user_overrides_count: 0,
              schema_breaking_count: 0,
              curated_spec_decisions_count: 0
            },
            pillar_5_qa_convergence: {
              inventories_count: 10,
              cells_audited: 55578,
              populated_cells: 42394,
              not_applicable_cells: 6712,
              undisclosed_proprietary_cells: 2445,
              unreported_cells: 4027,
              unfilled_gaps: 0,
              redteam_rounds: 0,
              redteam_checks_run: 0,
              defects_found: 0,
              defects_fixed: 0,
              defects_critical_high: 0,
              defects_medium_low: 0,
              unitemized_historical_defects: 0,
              ci_tests_passing: 800,
              ci_assertions_passing: 150000
            },
            pillar_6_runner_velocity: {
              total_sessions: 0,
              productive_sessions: 0,
              overhead_sessions: 0,
              local_git_commits: 353,
              outbox_html_count: 124,
              lock_or_overlap_skips: 0,
              quota_skips: 0
            },
            pillar_7_compute_quota: {
              net_active_hours_60s: 0,
              net_active_hours_180s: 0,
              net_active_hours_300s: 0,
              gross_active_hours_180s: 0,
              standardized_2min_idle_hours: 0,
              standardized_2min_wall_hours: 0,
              total_input_tokens: 0,
              total_cache_read_tokens: 0,
              total_output_tokens: 0,
              cache_hit_ratio: 0,
              api_cost_proxy_usd_low: 0,
              api_cost_proxy_usd_mid: 0,
              api_cost_proxy_usd_high: 0,
              weekly_quota_pct_observed: 0,
              weekly_quota_pct_estimated: 0,
              weekly_quota_pct_total: 0,
              weekly_quota_pct_low: 0,
              weekly_quota_pct_high: 0,
              sessions_with_observed_quota: 0,
              live_gate_open_ticks: 123,
              live_gate_skip_quota_ticks: 0,
              rem_weekly_start: 0.7573,
              rem_weekly_latest: 0.047,
              quota_window_start: '2026-12-30T03:07:00.000Z',
              quota_window_end: '2027-01-01T16:52:00.000Z'
            },
            notes: 'Clean-room seed.'
          }
        ]),
        'utf-8'
      )

      const seedSession = {
        session_id: 'sess-bbbbbbbbbbbb',
        track_type: 'implement',
        tick_role: 'tick_b_implement',
        phase_number: 12,
        step_or_round_id: 'P12.01',
        started_at: '2027-01-01T00:00:00Z',
        ended_at: '2027-01-01T00:10:00Z',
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
        input_tokens: 1000,
        cache_read_tokens: 2000,
        output_tokens: 100,
        cache_hit_ratio_0_to_1: 0.6667,
        api_cost_proxy_usd_low: 0.01,
        api_cost_proxy_usd_mid: 0.02,
        api_cost_proxy_usd_high: 0.03,
        git_commits_produced: 1,
        outcome_status: 'completed',
        telemetry_origin: 'brain_transcript_plus_git',
        notes: 'Clean-room P12.01 seed.'
      }
      writeFileSync(join(tmp, 'data/methodology/sessions.jsonl'), `${JSON.stringify(seedSession)}\n`, 'utf-8')
      const emptyBrain = join(tmp, 'empty-brain')
      mkdirSync(emptyBrain, { recursive: true })

      const res = await extractMethodologyTelemetry({
        rootDir: tmp,
        write: true,
        freezeTag: 'phase12_initial',
        brainRoot: emptyBrain,
        env: {}
      })
      expect(res.reportPath).toBe('content/methodology/phase-0-to-12-tick-telemetry.md')
      expect(res.opsSnapshotWritten).toBe(true)

      const metrics = JSON.parse(readFileSync(join(tmp, 'data/methodology/phase-metrics.jsonl'), 'utf-8').trim()) as {
        cumulative_sources: number
        cumulative_registered_tables: number
      }
      expect(metrics.cumulative_sources).toBe(12)
      expect(metrics.cumulative_registered_tables).toBe(2)

      const ops = JSON.parse(readFileSync(join(tmp, 'data/methodology/ops-snapshots.json'), 'utf-8')) as {
        pillar_1_crawl_cache: { raw_files_total: number; provider_count: number }
        pillar_6_runner_velocity: { local_git_commits: number; outbox_html_count: number }
        pillar_7_compute_quota: { live_gate_open_ticks: number }
      }[]
      expect(ops[0]?.pillar_1_crawl_cache.raw_files_total).toBe(10386)
      expect(ops[0]?.pillar_1_crawl_cache.provider_count).toBe(179)
      expect(ops[0]?.pillar_6_runner_velocity.local_git_commits).toBe(353)
      expect(ops[0]?.pillar_6_runner_velocity.outbox_html_count).toBe(124)
      expect(ops[0]?.pillar_7_compute_quota.live_gate_open_ticks).toBe(123)

      expect(Array.isArray(buildQualityAuditsFromWorkspace(tmp))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })
})
