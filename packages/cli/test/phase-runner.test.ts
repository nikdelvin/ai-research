import { describe, expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { z } from '@ai-research/schema'
import {
  acquireRunnerLock,
  appendPhaseDecisions,
  commitCertifiedUnit,
  computeNextAction,
  countRecentHeavyUnits,
  DEFAULT_RUNNER_BRANCH,
  DecisionRecordSchema,
  getConvergenceUnitSlug,
  getPhaseQaProfile,
  getPhaseSubject,
  getRedteamUnitSlug,
  getStepUnitSlug,
  HARD_BLOCKED_STEPS,
  inspectRunArtifacts,
  LOCAL_FILE_URI_RE,
  loadPhaseDecisions,
  loadRunnerState,
  parseRoadmapSteps,
  preflightRunner,
  RedteamRoundRecordSchema,
  RunnerStateSchema,
  readRunnerLock,
  recordRedteamRound,
  releaseRunnerLock,
  renderCheckpointEmailHtml,
  renderConvergenceLogMarkdown,
  renderDecisionLogMarkdown,
  rollbackFailedUnit,
  saveRunnerState
} from '../src/phase-runner.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const git = (cwd: string, args: readonly string[]): void => {
  const r = spawnSync('git', args, { cwd, encoding: 'utf-8' })
  if (r.status !== 0) throw new Error(`git ${args.join(' ')} failed: ${r.stderr}`)
}

describe('phase-runner — deterministic ROADMAP parser, state machine, decision/red-team logs, and git guards', () => {
  test('parses all 180 ROADMAP.md steps cleanly, resolves next unchecked step on fixture, and mechanically blocks P13.32', () => {
    const steps = parseRoadmapSteps(REPO_ROOT)
    expect(steps.length).toBe(180)
    expect(steps.filter((s) => s.completed).length).toBeGreaterThanOrEqual(132)
    expect(steps.filter((s) => s.completed).length + steps.filter((s) => !s.completed).length).toBe(180)
    expect(HARD_BLOCKED_STEPS.has('P13.32')).toBe(true)
    expect(HARD_BLOCKED_STEPS.has('P13.19')).toBe(false)
    expect(HARD_BLOCKED_STEPS.has('P11.16')).toBe(false)
    expect(HARD_BLOCKED_STEPS.has('P8.14')).toBe(false)
    expect(steps.filter((s) => s.phase === 8).map((s) => s.id)).toEqual([
      'P8.01',
      'P8.02',
      'P8.03',
      'P8.04',
      'P8.05',
      'P8.06'
    ])
    expect(steps.filter((s) => s.phase === 9).map((s) => s.id)).toEqual([
      'P9.01',
      'P9.02',
      'P9.03',
      'P9.04',
      'P9.05',
      'P9.06'
    ])
    expect(steps.filter((s) => s.phase === 10).length).toBe(10)
    expect(steps.filter((s) => s.phase === 11).length).toBe(9)
    expect(steps.filter((s) => s.phase === 12).length).toBe(33)
    expect(steps.filter((s) => s.phase === 13).length).toBe(32)
    for (const s of steps.filter((x) => x.phase === 12)) {
      for (const dep of s.dependsOn) {
        expect(dep.startsWith('P13.')).toBe(false)
      }
    }
    for (const p of [7, 8, 9, 10, 11, 12, 13]) {
      expect(getPhaseSubject(p)).not.toBe(`[ai-research] Phase ${p} — Phase ${p}`)
    }
    const stepIdSet = new Set(steps.map((s) => s.id))
    for (const s of steps) {
      for (const dep of s.dependsOn) {
        expect(stepIdSet.has(dep)).toBe(true)
      }
    }

    const p401 = steps.find((s) => s.id === 'P4.01')
    expect(p401?.phase).toBe(4)
    expect(p401?.dependsOn).toContain('P2.15')
    expect(p401?.dependsOn).toContain('P3.09')

    // Assert deterministic next-step resolution on an isolated fixture so advancing live ROADMAP.md never breaks CI
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-runner-next-'))
    try {
      writeFileSync(
        join(tmp, 'ROADMAP.md'),
        [
          '## Phase 4',
          '- [ ] **`P4.01`** `[DOSSIER]` **Wave A**',
          '  - **Depends On**: `P2.15`, `P3.09`',
          '- [ ] **`P4.02`** `[DOSSIER]` **Wave B**',
          '  - **Depends On**: `P2.15`, `P3.09`'
        ].join('\n')
      )
      const next = computeNextAction(tmp, {
        version: '1.0',
        active_phase: 4,
        stage: 'IMPLEMENTING',
        stage_before_pause: null,
        redteam_round: 1,
        consecutive_zero_rounds: 0,
        max_redteam_rounds: 10,
        zero_streak_target: 2,
        branch: DEFAULT_RUNNER_BRANCH,
        recipient_email: 'nikdelvin.dev@gmail.com',
        notify_each_step: true,
        pause_reason: null,
        gmail_threads: {
          '4': {
            subject: '[ai-research] Phase 4 — Custom Topic',
            thread_id: 'thr_p4_001',
            last_message_id: 'msg_p4_009',
            last_processed_message_id: 'msg_p4_008',
            last_step_sent_at: null,
            checkpoint1_sent_at: null,
            checkpoint2_sent_at: null,
            delivery_mode: 'sent'
          }
        },
        overrides: {},
        redo_queue: [],
        external_blockers: [],
        history: []
      })
      expect(next.kind).toBe('step')
      if (next.kind === 'step') {
        expect(next.step.id).toBe('P4.01')
        expect(next.isRedo).toBe(false)
        expect(next.notifyEachStep).toBe(true)
        expect(next.subject).toBe('[ai-research] Phase 4 — Custom Topic')
        expect(next.threadId).toBe('thr_p4_001')
        expect(next.replyToMessageId).toBe('msg_p4_009')
      }
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }

    const releaseGate = computeNextAction(REPO_ROOT, {
      version: '1.0',
      active_phase: 11,
      stage: 'AWAITING_HUMAN_RELEASE_GATE',
      stage_before_pause: null,
      redteam_round: 1,
      consecutive_zero_rounds: 2,
      max_redteam_rounds: 10,
      zero_streak_target: 2,
      branch: DEFAULT_RUNNER_BRANCH,
      recipient_email: 'nikdelvin.dev@gmail.com',
      notify_each_step: true,
      pause_reason: null,
      gmail_threads: {},
      overrides: {},
      redo_queue: [],
      external_blockers: [],
      history: []
    })
    expect(releaseGate.kind).toBe('hard_stop_release_gate')
  })

  test('Phase 12 QA profile skips convergence waves and caps red-team at 2 rounds while Phase 13 keeps standard 4+4', () => {
    expect(getPhaseQaProfile(12, 4)).toEqual({ skipConvergence: true, maxRedteamRounds: 2 })
    expect(getPhaseQaProfile(11, 4)).toEqual({ skipConvergence: false, maxRedteamRounds: 4 })
    expect(getPhaseQaProfile(13, 4)).toEqual({ skipConvergence: false, maxRedteamRounds: 4 })

    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-p12-qa-'))
    try {
      writeFileSync(
        join(tmp, 'ROADMAP.md'),
        [
          '## Phase 12',
          '- [x] **`P12.01`** `[UI]` **Shell**',
          '  - **Depends On**: None',
          '## Phase 13',
          '- [x] **`P13.01`** `[INFRA]` **Python**',
          '  - **Depends On**: None'
        ].join('\n')
      )

      const baseState = loadRunnerState(tmp)
      const p12Cp1 = computeNextAction(tmp, { ...baseState, active_phase: 12, stage: 'CHECKPOINT_1' })
      expect(p12Cp1.kind).toBe('checkpoint_1')
      if (p12Cp1.kind === 'checkpoint_1') expect(p12Cp1.nextStage).toBe('REDTEAM')

      const p12AccidentalCw = computeNextAction(tmp, { ...baseState, active_phase: 12, stage: 'CONVERGENCE_W1' })
      expect(p12AccidentalCw.kind).toBe('redteam_round')
      if (p12AccidentalCw.kind === 'redteam_round') expect(p12AccidentalCw.maxRounds).toBe(2)

      const p13Cp1 = computeNextAction(tmp, { ...baseState, active_phase: 13, stage: 'CHECKPOINT_1' })
      expect(p13Cp1.kind).toBe('checkpoint_1')
      if (p13Cp1.kind === 'checkpoint_1') expect(p13Cp1.nextStage).toBe('CONVERGENCE_W1')

      saveRunnerState(tmp, {
        ...baseState,
        active_phase: 12,
        stage: 'REDTEAM',
        redteam_round: 2,
        consecutive_zero_rounds: 0,
        max_redteam_rounds: 4,
        zero_streak_target: 2
      })
      const r2 = recordRedteamRound(tmp, 12, {
        round: 2,
        recorded_at: '2026-12-31T08:00:00Z',
        checks_run: Array.from({ length: 12 }, (_, idx) => `V${String(idx + 1).padStart(2, '0')}`),
        defects_found_count: 1,
        defects_fixed_count: 1,
        defects: [
          {
            id: 'D1',
            severity: 'LOW',
            category: 'ui_polish',
            file: 'apps/playground/src/pages/index.astro',
            detail: 'Minor chart label overlap.',
            proposed_fix: 'Rotate x-axis labels.',
            fixed: true,
            root_cause_fix: 'Rotated x-axis labels 30 deg.'
          }
        ],
        ci_passed: true,
        commit_sha: null,
        notes: 'Round 2 converges Phase 12.'
      })
      expect(r2.converged).toBe(true)
      expect(r2.state.stage).toBe('CHECKPOINT_2')
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('appends deduplicated /grill-me decisions and drives red-team 2x consecutive zero-flaw early stop', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-runner-state-'))
    try {
      // Minimal ROADMAP.md with Phase 4 completed + Phase 13 P13.32 only pending
      writeFileSync(
        join(tmp, 'ROADMAP.md'),
        [
          '## Phase 4',
          '- [x] **`P4.01`** `[DOSSIER]` **Anchor Models**',
          '  - **Depends On**: None',
          '  - **Target Files**: `content/models/`',
          '  - **Objective & Gate**: Done.',
          '## Phase 13',
          '- [x] **`P13.31`** `[AUDIT]` **Final Audit**',
          '  - **Depends On**: `P4.01`',
          '- [ ] **`P13.32`** `[RELEASE]` **Pre-Public Release Gate**',
          '  - **Depends On**: `P13.31`'
        ].join('\n')
      )

      const dRes = appendPhaseDecisions(tmp, 4, [
        {
          step_id: 'P4.01',
          phase: 4,
          recorded_at: '2026-12-26T04:00:00Z',
          question_id: 'Q1',
          topic: 'Dossier Schema Granularity',
          question: 'Should Wave A model dossiers include exact compute tables?',
          options: ['(Recommended) Include exact SQLite compute + eval tables', 'Narrative only'],
          recommended_option: '(Recommended) Include exact SQLite compute + eval tables',
          chosen_option: '(Recommended) Include exact SQLite compute + eval tables',
          rationale: 'Anchors every dossier number directly to dist/ai-research.sqlite for zero numerical drift.',
          reversibility: 'easy',
          affected_files: ['content/models/openai/gpt-4.md'],
          user_override_applied: false
        }
      ])
      expect(dRes.total).toBe(1)
      expect(dRes.added).toBe(1)
      expect(loadPhaseDecisions(tmp, 4).length).toBe(1)
      const md = readFileSync(dRes.mdPath, 'utf-8')
      expect(md).toContain('# Phase 4 Autonomous `/grill-me` Decision Log')
      expect(md).toContain('**[CHOSEN]**')

      // All Phase 4 steps done -> next action is checkpoint_1 -> 4 convergence waves -> redteam
      const initState = loadRunnerState(tmp)
      saveRunnerState(tmp, { ...initState, active_phase: 4, stage: 'IMPLEMENTING' })
      expect(computeNextAction(tmp).kind).toBe('checkpoint_1')

      saveRunnerState(tmp, { ...loadRunnerState(tmp), active_phase: 4, stage: 'CONVERGENCE_W1' })
      const w1 = computeNextAction(tmp)
      expect(w1.kind).toBe('convergence_wave')
      if (w1.kind === 'convergence_wave') {
        expect(w1.wave).toBe(1)
        expect(w1.nextStage).toBe('CONVERGENCE_W2')
      }

      saveRunnerState(tmp, { ...loadRunnerState(tmp), active_phase: 4, stage: 'CONVERGENCE_W4' })
      const w4 = computeNextAction(tmp)
      expect(w4.kind).toBe('convergence_wave')
      if (w4.kind === 'convergence_wave') {
        expect(w4.wave).toBe(4)
        expect(w4.nextStage).toBe('REDTEAM')
      }

      // Enter REDTEAM: shallow 0-defect round (< 12 checks) is mechanically rejected
      saveRunnerState(tmp, { ...loadRunnerState(tmp), active_phase: 4, stage: 'REDTEAM', redteam_round: 1 })
      expect(() =>
        recordRedteamRound(tmp, 4, {
          round: 1,
          recorded_at: '2026-12-26T04:50:00Z',
          checks_run: ['V01-ci', 'V02-replay'],
          defects_found_count: 0,
          defects_fixed_count: 0,
          defects: [],
          ci_passed: true,
          commit_sha: null,
          notes: 'Shallow rubber-stamp attempt'
        })
      ).toThrow(/at least 12 concrete checks_run/)

      // Round 1 rejects local workstation file:// URIs before writing convergence logs or advancing state
      const badUsersUri = ['file://', '/Users/alice/repo/README.md'].join('')
      const badHomeUri = ['file://', '/home/alice/repo/README.md'].join('')
      expect(() =>
        renderConvergenceLogMarkdown(4, [
          {
            phase: 4,
            round: 1,
            recorded_at: '2026-12-26T04:55:00Z',
            checks_run: ['V01-ci'],
            defects_found_count: 1,
            defects_fixed_count: 1,
            consecutive_zero_rounds: 0,
            defects: [
              {
                id: 'D1',
                severity: 'LOW',
                category: 'portability',
                file: 'README.md',
                detail: `Found ${badUsersUri}`,
                proposed_fix: 'Use relative path',
                fixed: true,
                root_cause_fix: 'Replaced URI'
              }
            ],
            ci_passed: true,
            commit_sha: null,
            notes: ''
          }
        ])
      ).toThrow(/FAIR portability guard/)
      expect(() =>
        recordRedteamRound(tmp, 4, {
          round: 1,
          recorded_at: '2026-12-26T04:55:00Z',
          checks_run: ['V01-ci'],
          defects_found_count: 1,
          defects_fixed_count: 1,
          defects: [
            {
              id: 'D1',
              severity: 'LOW',
              category: 'portability',
              file: 'README.md',
              detail: 'Portability test fixture',
              proposed_fix: 'Use relative path',
              fixed: true,
              root_cause_fix: 'Replaced URI'
            }
          ],
          ci_passed: true,
          commit_sha: null,
          notes: `Leaked ${badHomeUri}`
        })
      ).toThrow(/FAIR portability guard/)
      expect(existsSync(join(tmp, 'content/audits/convergence-logs/phase-4-convergence.json'))).toBe(false)
      expect(existsSync(join(tmp, 'content/audits/convergence-logs/phase-4-convergence.md'))).toBe(false)

      // Round 1 finds 1 flaw -> streak stays 0
      const r1 = recordRedteamRound(tmp, 4, {
        round: 1,
        recorded_at: '2026-12-26T05:00:00Z',
        checks_run: ['V01-ci', 'V02-offline-replay'],
        defects_found_count: 1,
        defects_fixed_count: 1,
        defects: [
          {
            id: 'D1',
            severity: 'HIGH',
            category: 'provenance',
            file: 'data/observations/sources.jsonl',
            detail: 'Bare URL detected',
            proposed_fix: 'Upgrade to dedicated URL',
            fixed: true,
            root_cause_fix: 'Upgraded URL in phase4-cards.ts'
          }
        ],
        ci_passed: true,
        commit_sha: 'abc1234',
        notes: 'Round 1 caught 1 provenance defect.'
      })
      expect(r1.converged).toBe(false)
      expect(r1.state.consecutive_zero_rounds).toBe(0)
      expect(r1.state.redteam_round).toBe(2)

      const twelveVectors = [
        'V01-ci',
        'V02-offline-replay',
        'V03-inventories-zero-gap',
        'V04-sqlite-integrity',
        'V05-sql-views-fts5',
        'V06-zero-orphan-md',
        'V07-zero-broken-links',
        'V08-zero-unicode-control',
        'V09-zero-synthetic-sha',
        'V10-zero-unlinked-digests',
        'V11-fair-version-sync',
        'L1-raw-cache-titles'
      ]

      // Round 2: 0 flaws across >= 12 vectors (1st clean round) -> still continues to Round 3
      const r2 = recordRedteamRound(tmp, 4, {
        round: 2,
        recorded_at: '2026-12-26T05:30:00Z',
        checks_run: twelveVectors,
        defects_found_count: 0,
        defects_fixed_count: 0,
        defects: [],
        ci_passed: true,
        commit_sha: null,
        notes: 'First consecutive clean round.'
      })
      expect(r2.converged).toBe(false)
      expect(r2.state.consecutive_zero_rounds).toBe(1)
      expect(r2.state.stage).toBe('REDTEAM')

      // Round 3: 0 flaws across >= 12 vectors + orthogonal lens (2nd consecutive clean round!) -> early-stops -> CHECKPOINT_2
      const r3 = recordRedteamRound(tmp, 4, {
        round: 3,
        recorded_at: '2026-12-26T06:00:00Z',
        checks_run: [...twelveVectors, 'L2-cross-ring-reconciliation', 'L3-temporal-legal'],
        defects_found_count: 0,
        defects_fixed_count: 0,
        defects: [],
        ci_passed: true,
        commit_sha: null,
        notes: 'Second consecutive clean round — certified!'
      })
      expect(r3.converged).toBe(true)
      expect(r3.state.consecutive_zero_rounds).toBe(2)
      expect(r3.state.stage).toBe('CHECKPOINT_2')
      expect(computeNextAction(tmp).kind).toBe('checkpoint_2')
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('enforces dedicated local branch auto/phases-4-8, refuses main commits, and rolls back failed edits cleanly', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-runner-git-'))
    try {
      git(tmp, ['init', '-b', 'main'])
      git(tmp, ['config', 'user.email', 'test@example.com'])
      git(tmp, ['config', 'user.name', 'Test Runner'])
      writeFileSync(join(tmp, 'README.md'), '# test\n')
      writeFileSync(join(tmp, '.gitignore'), '.cache/\n')
      git(tmp, ['add', '-A'])
      git(tmp, ['commit', '-m', 'init'])

      // Refuses committing directly on main
      writeFileSync(join(tmp, 'README.md'), '# dirty on main\n')
      const onMain = commitCertifiedUnit(tmp, 'should fail', DEFAULT_RUNNER_BRANCH)
      expect(onMain.committed).toBe(false)
      expect(onMain.error).toContain('Refusing to commit on branch "main"')

      // Clean main -> switch/create auto/phases-4-8
      git(tmp, ['checkout', '--', 'README.md'])
      const pf = preflightRunner(tmp, DEFAULT_RUNNER_BRANCH, true)
      expect(pf.branch).toBe(DEFAULT_RUNNER_BRANCH)
      expect(pf.switchedBranch).toBe(true)

      // Commit cleanly on auto/phases-4-8
      writeFileSync(join(tmp, 'README.md'), '# updated on auto branch\n')
      const c1 = commitCertifiedUnit(tmp, 'feat(P4.01): test commit', DEFAULT_RUNNER_BRANCH)
      expect(c1.committed).toBe(true)
      expect(c1.sha).not.toBeNull()

      // Rollback discards untracked + modified files while preserving gitignored .cache/
      mkdirSync(join(tmp, '.cache', 'phase-runner'), { recursive: true })
      writeFileSync(join(tmp, '.cache', 'phase-runner', 'state.json'), '{"keep":true}\n')
      writeFileSync(join(tmp, 'README.md'), '# broken edit\n')
      writeFileSync(join(tmp, 'garbage.txt'), 'temp\n')

      const rb = rollbackFailedUnit(tmp, DEFAULT_RUNNER_BRANCH)
      expect(rb.ok).toBe(true)
      expect(readFileSync(join(tmp, 'README.md'), 'utf-8')).toBe('# updated on auto branch\n')
      expect(existsSync(join(tmp, 'garbage.txt'))).toBe(false)
      expect(existsSync(join(tmp, '.cache', 'phase-runner', 'state.json'))).toBe(true)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('renders inline-CSS HTML checkpoint and same-topic step_update emails cleanly against live repo', () => {
    const email = renderCheckpointEmailHtml(REPO_ROOT, 'checkpoint_1', 4, 'Smoke test note')
    expect(email.subject).toContain('[ai-research] Phase 4')
    expect(email.html).toContain('border-collapse:collapse')
    expect(email.html).toContain('Smoke test note')
    expect(existsSync(email.outboxPath)).toBe(true)
    rmSync(email.outboxPath, { force: true })

    const stepEmail = renderCheckpointEmailHtml(REPO_ROOT, 'step_update', 4, 'Authored 10 Wave A dossiers.', {
      stepId: 'P4.01',
      commitSha: '7fcc5a5'
    })
    expect(stepEmail.subject).toBe(email.subject)
    expect(stepEmail.html).toContain('P4.01')
    expect(stepEmail.html).toContain('7fcc5a5')
    expect(stepEmail.html).toContain('Authored 10 Wave A dossiers.')
    expect(stepEmail.html).toContain('MUTE_STEPS')
    expect(stepEmail.outboxPath).toContain('step_update_P4.01.html')
    expect(existsSync(stepEmail.outboxPath)).toBe(true)
    rmSync(stepEmail.outboxPath, { force: true })
  })

  test('enforces atomic overlap lockfile, stale TTL reclamation, lock-owner release guard, and 5h unit counting', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-runner-lock-'))
    try {
      const t0 = Date.parse('2026-12-26T08:00:00Z')
      const a1 = acquireRunnerLock(tmp, { owner: 'tick-1', ttlMinutes: 90, action: 'P4.01', nowMs: t0 })
      expect(a1.acquired).toBe(true)
      expect(a1.lock?.owner).toBe('tick-1')
      expect(a1.staleReclaimed).toBe(false)
      expect(readRunnerLock(tmp)?.lock_id).toBe(a1.lock?.lock_id)

      // Second tick 30 minutes later is blocked cleanly
      const a2 = acquireRunnerLock(tmp, { owner: 'tick-2', ttlMinutes: 90, nowMs: t0 + 30 * 60_000 })
      expect(a2.acquired).toBe(false)
      expect(a2.activeLock?.owner).toBe('tick-1')

      // Wrong lock_id cannot release another tick's lock
      const wrongRelease = releaseRunnerLock(tmp, { lockId: 'wrong-id' })
      expect(wrongRelease.released).toBe(false)
      expect(readRunnerLock(tmp)?.lock_id).toBe(a1.lock?.lock_id)

      // After 91 minutes (> 90m TTL), expired lock is reclaimed automatically
      const a3 = acquireRunnerLock(tmp, { owner: 'tick-3', ttlMinutes: 90, nowMs: t0 + 91 * 60_000 })
      expect(a3.acquired).toBe(true)
      expect(a3.staleReclaimed).toBe(true)
      expect(a3.lock?.owner).toBe('tick-3')

      // Matching lock_id releases cleanly
      const okRelease = releaseRunnerLock(tmp, { lockId: a3.lock?.lock_id })
      expect(okRelease.released).toBe(true)
      expect(readRunnerLock(tmp)).toBeNull()

      // 5h rolling heavy-unit counter ignores older (>5h) and non-heavy/rolled-back entries
      const state = RunnerStateSchema.parse({
        version: '1.0',
        history: [
          { timestamp: '2026-12-26T01:00:00Z', phase: 4, action: 'step', step_or_round: 'P4.01', status: 'ok' },
          { timestamp: '2026-12-26T04:00:00Z', phase: 4, action: 'step', step_or_round: 'P4.02', status: 'ok' },
          {
            timestamp: '2026-12-26T06:00:00Z',
            phase: 4,
            action: 'step',
            step_or_round: 'P4.03',
            status: 'rolled_back'
          },
          { timestamp: '2026-12-26T06:30:00Z', phase: 4, action: 'checkpoint_1', step_or_round: null, status: 'ok' },
          { timestamp: '2026-12-26T07:30:00Z', phase: 4, action: 'redteam_round', step_or_round: 'R1', status: 'ok' }
        ]
      })
      expect(countRecentHeavyUnits(state, 5, t0)).toBe(2)

      // Anti-spin guard triggers after 3 consecutive runs of the same unchecked step without advancing
      writeFileSync(
        join(tmp, 'ROADMAP.md'),
        ['## Phase 4', '- [ ] **`P4.01`** `[DOSSIER]` **Wave A**', '  - **Depends On**: None'].join('\n')
      )
      const spinState = RunnerStateSchema.parse({
        version: '1.0',
        active_phase: 4,
        stage: 'IMPLEMENTING',
        history: [
          { timestamp: '2026-12-26T05:00:00Z', phase: 4, action: 'step', step_or_round: 'P4.01', status: 'ok' },
          { timestamp: '2026-12-26T05:30:00Z', phase: 4, action: 'step', step_or_round: 'P4.01', status: 'ok' },
          { timestamp: '2026-12-26T06:00:00Z', phase: 4, action: 'step', step_or_round: 'P4.01', status: 'ok' }
        ]
      })
      const spinNext = computeNextAction(tmp, spinState)
      expect(spinNext.kind).toBe('paused')
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('enforces --step [x] & decision-log guard before commit and crash self-healing on auto/phases-4-8', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-runner-guards-'))
    try {
      git(tmp, ['init', '-b', 'main'])
      git(tmp, ['config', 'user.email', 'test@example.com'])
      git(tmp, ['config', 'user.name', 'Test Runner'])
      writeFileSync(
        join(tmp, 'ROADMAP.md'),
        [
          '## Phase 4',
          '- [ ] **`P4.01`** `[DOSSIER]` **Anchor Models**',
          '  - **Depends On**: None',
          '  - **Target Files**: `content/models/`',
          '  - **Objective & Gate**: Done.'
        ].join('\n')
      )
      git(tmp, ['add', '-A'])
      git(tmp, ['commit', '-m', 'init'])
      git(tmp, ['checkout', '-b', DEFAULT_RUNNER_BRANCH])

      // Refuses committing P4.01 before runs/phase_4_step_01/{grill.md,plan.md} exist
      writeFileSync(join(tmp, 'note.txt'), 'draft\n')
      const missingPlan = commitCertifiedUnit(tmp, 'auto(P4.01): test', DEFAULT_RUNNER_BRANCH, 'P4.01')
      expect(missingPlan.committed).toBe(false)
      expect(missingPlan.error).toContain('runs/phase_4_step_01/{grill.md,plan.md}')

      // Seed valid grill.md and plan.md in runs/phase_4_step_01/
      const runDir = join(tmp, 'runs', 'phase_4_step_01')
      mkdirSync(runDir, { recursive: true })
      const sampleGrill = [
        '# Grill-Me Interrogation — P4.01',
        '',
        '## Q1: Dossier Metric Anchoring',
        '- **Question**: Should Wave A dossiers pull exact numbers from SQLite views or narrative estimates?',
        '- **Options**:',
        '  - (Recommended) Anchor every number strictly to live dist/ai-research.sqlite queries **[CHOSEN]**',
        '  - Hand-transcribe estimates from blog posts',
        '- **Rationale**: Eliminates cross-document numerical drift and passes Pass 4 validation cleanly across rebuilds.'
      ].join('\n')
      const samplePlan = [
        '# Implementation Plan — P4.01',
        '',
        '## Goal Description',
        'Author Wave A Tier-1 model dossiers anchored to canonical SQLite compute, benchmark, and provenance tables.',
        '',
        '## Proposed Changes',
        '- [NEW] `content/models/openai/gpt-4.md` — Structured dossier with compute, eval, and provenance tables.',
        '- [MODIFY] `ROADMAP.md` — Mark `P4.01` complete with live counts.',
        '',
        '## Verification Plan',
        '- Run `bun run format && bun run ci` and verify zero broken links or validation errors across all tables.'
      ].join('\n')
      writeFileSync(join(runDir, 'grill.md'), sampleGrill)
      writeFileSync(join(runDir, 'plan.md'), samplePlan)

      // Plan-mode commit rejects leaked code/data edits (note.txt is outside runs/phase_4_step_01/)
      const leakedPlanCommit = commitCertifiedUnit(
        tmp,
        'plan(P4.01): grill and plan',
        DEFAULT_RUNNER_BRANCH,
        undefined,
        {
          mode: 'plan',
          unitSlug: 'phase_4_step_01'
        }
      )
      expect(leakedPlanCommit.committed).toBe(false)
      expect(leakedPlanCommit.error).toContain('Refusing MD-only plan commit')
      expect(leakedPlanCommit.error).toContain('note.txt')

      // Remove leaked note.txt -> MD-only plan commit succeeds cleanly!
      rmSync(join(tmp, 'note.txt'))
      const okPlanCommit = commitCertifiedUnit(tmp, 'plan(P4.01): grill and plan', DEFAULT_RUNNER_BRANCH, undefined, {
        mode: 'plan',
        unitSlug: 'phase_4_step_01'
      })
      expect(okPlanCommit.committed).toBe(true)

      // Refuses committing P4.01 while still unchecked [ ]
      writeFileSync(join(tmp, 'note.txt'), 'draft\n')
      const unchecked = commitCertifiedUnit(tmp, 'auto(P4.01): test', DEFAULT_RUNNER_BRANCH, 'P4.01')
      expect(unchecked.committed).toBe(false)
      expect(unchecked.error).toContain('still unchecked [ ]')

      // Mark [x], still refuses until >= 1 /grill-me decision is logged
      writeFileSync(
        join(tmp, 'ROADMAP.md'),
        readFileSync(join(tmp, 'ROADMAP.md'), 'utf-8').replace('- [ ] **`P4.01`**', '- [x] **`P4.01`**')
      )
      const noDecisions = commitCertifiedUnit(tmp, 'auto(P4.01): test', DEFAULT_RUNNER_BRANCH, 'P4.01')
      expect(noDecisions.committed).toBe(false)
      expect(noDecisions.error).toContain('0 recorded /grill-me decisions')

      // Log decision -> commit succeeds cleanly!
      appendPhaseDecisions(tmp, 4, [
        {
          step_id: 'P4.01',
          phase: 4,
          recorded_at: '2026-12-26T08:00:00Z',
          question_id: 'Q1',
          topic: 'Scope',
          question: 'Include exact metrics?',
          options: ['(Recommended) Yes', 'No'],
          recommended_option: '(Recommended) Yes',
          chosen_option: '(Recommended) Yes',
          rationale: 'Anchors metrics deterministically to canonical tables.',
          reversibility: 'easy',
          affected_files: ['note.txt'],
          user_override_applied: false
        }
      ])
      const okCommit = commitCertifiedUnit(tmp, 'auto(P4.01): test', DEFAULT_RUNNER_BRANCH, 'P4.01')
      expect(okCommit.committed).toBe(true)

      // Refuses committing hard-blocked P13.32 even if plan files exist
      const p1332Dir = join(tmp, 'runs', 'phase_13_step_32')
      mkdirSync(p1332Dir, { recursive: true })
      writeFileSync(join(p1332Dir, 'grill.md'), sampleGrill)
      writeFileSync(join(p1332Dir, 'plan.md'), samplePlan)
      const blocked = commitCertifiedUnit(tmp, 'auto(P13.32): forbidden', DEFAULT_RUNNER_BRANCH, 'P13.32')
      expect(blocked.committed).toBe(false)
      expect(blocked.error).toContain('hard-blocked')

      // Crash self-heal: dirty file + leftover staging/ on auto/phases-4-8 gets reset cleanly with recoverDirty=true
      writeFileSync(join(tmp, 'note.txt'), 'half-written crash\n')
      mkdirSync(join(tmp, 'staging', 'crashed-run'), { recursive: true })
      writeFileSync(join(tmp, 'staging', 'crashed-run', 'tmp.json'), '{}')
      const healed = preflightRunner(tmp, DEFAULT_RUNNER_BRANCH, false, 0, true)
      expect(healed.recoveredDirtyTree).toBe(true)
      expect(readFileSync(join(tmp, 'note.txt'), 'utf-8')).toBe('draft\n')
      expect(existsSync(join(tmp, 'staging'))).toBe(false)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('routes two-tick plan_and_grill -> implement for steps, redo, convergence waves, and audit_and_plan -> fix for redteam', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-runner-twotick-'))
    try {
      expect(getStepUnitSlug('P4.03', false)).toBe('phase_4_step_03')
      expect(getStepUnitSlug('P4.03', true)).toBe('phase_4_step_03_redo')
      expect(getConvergenceUnitSlug(4, 2)).toBe('phase_4_convergence_w2')
      expect(getRedteamUnitSlug(4, 3)).toBe('phase_4_redteam_r3')

      writeFileSync(
        join(tmp, 'ROADMAP.md'),
        [
          '## Phase 4',
          '- [ ] **`P4.03`** `[DATA]` **Epoch AI Data Centers**',
          '  - **Depends On**: None',
          '  - **Target Files**: `data/macro/data-centers.jsonl`',
          '  - **Objective & Gate**: Ingest data centers.'
        ].join('\n')
      )

      const validGrill = [
        '# Grill-Me — Unit Design Interrogation',
        '',
        '## Q1: Schema & Deduplication Key',
        '- **Question**: How should duplicate campus announcements across dates be deduplicated cleanly?',
        '- **Options**:',
        '  - (Recommended) Composite key (campus_id, snapshot_date) preserving append-only history **[CHOSEN]**',
        '  - Overwrite prior rows in place',
        '- **Rationale**: Preserves exact append-only temporal immutability per AGENTS.md Section 4 guardrails.'
      ].join('\n')
      const validPlan = [
        '# Implementation Plan — Unit Blueprint',
        '',
        '## Goal Description',
        'Ingest canonical records cleanly with zero contamination, verified SHA-256 caching, and full offline replay parity.',
        '',
        '## Proposed Changes',
        '- [NEW] Adapter, schema mappings, validator assertions, and deterministic parser unit tests.',
        '',
        '## Verification Plan',
        '- Execute `bun run format && bun run ci` and confirm 0-diff offline replay and live SQLite row validation.'
      ].join('\n')

      // 1. Step starts in plan_and_grill when runs/phase_4_step_03/ is absent
      const s1 = computeNextAction(tmp)
      expect(s1.kind).toBe('step')
      if (s1.kind === 'step') {
        expect(s1.substage).toBe('plan_and_grill')
        expect(s1.runArtifacts.unitSlug).toBe('phase_4_step_03')
        expect(s1.runArtifacts.bothReady).toBe(false)
      }

      // Thin stubs fail inspectRunArtifacts
      mkdirSync(join(tmp, 'runs', 'phase_4_step_03'), { recursive: true })
      writeFileSync(join(tmp, 'runs', 'phase_4_step_03', 'grill.md'), '# stub\n')
      writeFileSync(join(tmp, 'runs', 'phase_4_step_03', 'plan.md'), '# stub\n')
      expect(inspectRunArtifacts(tmp, 'phase_4_step_03').bothReady).toBe(false)
      const s1Still = computeNextAction(tmp)
      if (s1Still.kind === 'step') expect(s1Still.substage).toBe('plan_and_grill')

      // Valid grill.md + plan.md flip substage automatically to implement
      writeFileSync(join(tmp, 'runs', 'phase_4_step_03', 'grill.md'), validGrill)
      writeFileSync(join(tmp, 'runs', 'phase_4_step_03', 'plan.md'), validPlan)
      const s2 = computeNextAction(tmp)
      if (s2.kind === 'step') {
        expect(s2.substage).toBe('implement')
        expect(s2.runArtifacts.bothReady).toBe(true)
      }

      // 2. Convergence wave routes plan_and_grill -> implement
      saveRunnerState(tmp, { ...loadRunnerState(tmp), active_phase: 4, stage: 'CONVERGENCE_W2' })
      const c1 = computeNextAction(tmp)
      expect(c1.kind).toBe('convergence_wave')
      if (c1.kind === 'convergence_wave') expect(c1.substage).toBe('plan_and_grill')
      mkdirSync(join(tmp, 'runs', 'phase_4_convergence_w2'), { recursive: true })
      writeFileSync(join(tmp, 'runs', 'phase_4_convergence_w2', 'grill.md'), validGrill)
      writeFileSync(join(tmp, 'runs', 'phase_4_convergence_w2', 'plan.md'), validPlan)
      const c2 = computeNextAction(tmp)
      if (c2.kind === 'convergence_wave') expect(c2.substage).toBe('implement')

      // 3. Red-team round routes audit_and_plan -> fix
      saveRunnerState(tmp, { ...loadRunnerState(tmp), active_phase: 4, stage: 'REDTEAM', redteam_round: 2 })
      const rt1 = computeNextAction(tmp)
      expect(rt1.kind).toBe('redteam_round')
      if (rt1.kind === 'redteam_round') {
        expect(rt1.substage).toBe('audit_and_plan')
        expect(rt1.runArtifacts.unitSlug).toBe('phase_4_redteam_r2')
      }
      mkdirSync(join(tmp, 'runs', 'phase_4_redteam_r2'), { recursive: true })
      writeFileSync(join(tmp, 'runs', 'phase_4_redteam_r2', 'grill.md'), validGrill)
      writeFileSync(join(tmp, 'runs', 'phase_4_redteam_r2', 'plan.md'), validPlan)
      const rt2 = computeNextAction(tmp)
      if (rt2.kind === 'redteam_round') expect(rt2.substage).toBe('fix')

      // 4. Plan anti-spin guard catches 3 consecutive plan_and_grill failures
      saveRunnerState(tmp, {
        ...loadRunnerState(tmp),
        active_phase: 4,
        stage: 'IMPLEMENTING',
        history: [
          {
            timestamp: '2026-12-26T05:00:00Z',
            phase: 4,
            action: 'plan_and_grill',
            step_or_round: 'P4.03',
            status: 'ok',
            commit_sha: null,
            total_tokens: null,
            note: ''
          },
          {
            timestamp: '2026-12-26T05:10:00Z',
            phase: 4,
            action: 'plan_and_grill',
            step_or_round: 'P4.03',
            status: 'ok',
            commit_sha: null,
            total_tokens: null,
            note: ''
          },
          {
            timestamp: '2026-12-26T05:20:00Z',
            phase: 4,
            action: 'plan_and_grill',
            step_or_round: 'P4.03',
            status: 'ok',
            commit_sha: null,
            total_tokens: null,
            note: ''
          }
        ]
      })
      rmSync(join(tmp, 'runs', 'phase_4_step_03'), { recursive: true, force: true })
      const planSpin = computeNextAction(tmp)
      expect(planSpin.kind).toBe('paused')
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('rejects local workstation file:// URIs in inspectRunArtifacts() and labels renderDecisionLogMarkdown() errors accurately (R10 D3)', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-runner-portability-'))
    try {
      const badUsersUri = ['file://', '/Users/alice/repo/README.md'].join('')
      const badHomeUri = ['file://', '/home/alice/repo/README.md'].join('')
      const validGrill = [
        '# Grill-Me — Portability Fixture',
        '',
        '## Q1: Schema Choice',
        '- **Question**: Which schema path should store verified records canonically across phases?',
        '- **Options**:',
        '  - (Recommended) Use canonical repo-relative data paths **[CHOSEN]**',
        '  - Embed workstation paths',
        '- **Rationale**: Keeps every tracked audit artifact portable across GitHub and Zenodo releases.'
      ].join('\n')
      const validPlan = [
        '# Implementation Plan — Portability Fixture',
        '',
        '## Goal Description',
        'Verify inspectRunArtifacts rejects hardcoded workstation file URIs across grill.md, plan.md, and defects.json.',
        '',
        '## Proposed Changes',
        '- Enforce LOCAL_FILE_URI_RE on all run artifacts before allowing Tick 2 or plan-mode commits.',
        '',
        '## Verification Plan',
        '- Run bun test on packages/cli/test/phase-runner.test.ts and confirm clean rejection messages.'
      ].join('\n')

      const runDir = join(tmp, 'runs', 'phase_4_redteam_r10')
      mkdirSync(runDir, { recursive: true })

      writeFileSync(join(runDir, 'grill.md'), `${validGrill}\nRef: ${badUsersUri}\n`)
      writeFileSync(join(runDir, 'plan.md'), validPlan)
      const badGrill = inspectRunArtifacts(tmp, 'phase_4_redteam_r10')
      expect(badGrill.grillReady).toBe(false)
      expect(badGrill.planReady).toBe(true)
      expect(badGrill.bothReady).toBe(false)
      expect(badGrill.issues.some((i) => i.includes('grill.md') && i.includes('file:// URI'))).toBe(true)

      writeFileSync(join(runDir, 'grill.md'), validGrill)
      writeFileSync(join(runDir, 'plan.md'), `${validPlan}\nRef: ${badHomeUri}\n`)
      const badPlan = inspectRunArtifacts(tmp, 'phase_4_redteam_r10')
      expect(badPlan.grillReady).toBe(true)
      expect(badPlan.planReady).toBe(false)
      expect(badPlan.bothReady).toBe(false)
      expect(badPlan.issues.some((i) => i.includes('plan.md') && i.includes('file:// URI'))).toBe(true)

      writeFileSync(join(runDir, 'plan.md'), validPlan)
      writeFileSync(join(runDir, 'defects.json'), JSON.stringify({ note: badUsersUri }))
      const badDefects = inspectRunArtifacts(tmp, 'phase_4_redteam_r10')
      expect(badDefects.grillReady).toBe(true)
      expect(badDefects.planReady).toBe(true)
      expect(badDefects.bothReady).toBe(false)
      expect(badDefects.issues.some((i) => i.includes('defects.json') && i.includes('file:// URI'))).toBe(true)

      writeFileSync(join(runDir, 'defects.json'), JSON.stringify({ note: 'portable <local-file-uri> prose' }))
      const okAll = inspectRunArtifacts(tmp, 'phase_4_redteam_r10')
      expect(okAll.bothReady).toBe(true)
      expect(okAll.issues).toEqual([])

      expect(() =>
        renderDecisionLogMarkdown(4, [
          {
            step_id: 'P4.01',
            phase: 4,
            recorded_at: '2026-12-27T13:30:00Z',
            question_id: 'Q1',
            topic: 'Portability Check',
            question: 'Does decision log rendering report the right file label?',
            options: ['(Recommended) Yes', 'No'],
            recommended_option: '(Recommended) Yes',
            chosen_option: '(Recommended) Yes',
            rationale: `Contains ${badUsersUri}`,
            reversibility: 'easy',
            affected_files: ['README.md'],
            user_override_applied: false
          }
        ])
      ).toThrow(/phase-4-decisions\.md/)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('defaults max_redteam_rounds to 4 and converges cleanly at round 4 without requiring a 5th round', () => {
    const parsedDefault = RunnerStateSchema.parse({ version: '1.0' })
    expect(parsedDefault.max_redteam_rounds).toBe(4)

    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-runner-rt4-'))
    try {
      saveRunnerState(tmp, {
        ...parsedDefault,
        active_phase: 5,
        stage: 'REDTEAM',
        redteam_round: 1
      })
      const twelveChecks = Array.from({ length: 12 }, (_, i) => `V${String(i + 1).padStart(2, '0')}-check`)
      for (let round = 1; round <= 3; round += 1) {
        const res = recordRedteamRound(tmp, 5, {
          round,
          recorded_at: `2026-12-29T0${round}:00:00Z`,
          checks_run: twelveChecks,
          defects_found_count: 1,
          defects_fixed_count: 1,
          defects: [
            {
              id: `D${round}`,
              severity: 'LOW',
              category: 'audit',
              file: 'README.md',
              detail: `Synthetic defect ${round}`,
              proposed_fix: 'Fix it',
              fixed: true,
              root_cause_fix: 'Fixed cleanly'
            }
          ],
          ci_passed: true,
          commit_sha: null,
          notes: `Round ${round} fix`
        })
        expect(res.converged).toBe(false)
        expect(res.state.stage).toBe('REDTEAM')
        expect(res.state.redteam_round).toBe(round + 1)
      }

      const r4 = recordRedteamRound(tmp, 5, {
        round: 4,
        recorded_at: '2026-12-29T04:00:00Z',
        checks_run: twelveChecks,
        defects_found_count: 0,
        defects_fixed_count: 0,
        defects: [],
        ci_passed: true,
        commit_sha: null,
        notes: 'Round 4 clean sweep'
      })
      expect(r4.converged).toBe(true)
      expect(r4.state.stage).toBe('CHECKPOINT_2')
      expect(r4.state.redteam_round).toBe(4)
      expect(r4.roundRecord.consecutive_zero_rounds).toBe(1)
    } finally {
      rmSync(tmp, { recursive: true, force: true })
    }
  })

  test('locks 100% runs/ and content/audits/ self-containment across all completed ROADMAP steps and Phase 0-8 logs', () => {
    const completedSteps = parseRoadmapSteps(REPO_ROOT).filter((s) => s.completed)
    expect(completedSteps.length).toBeGreaterThanOrEqual(95)

    const reconstructedSlugs: string[] = [
      'phase_0_step_01',
      'phase_1_step_01',
      ...Array.from({ length: 15 }, (_, i) => `phase_2_step_${String(i + 1).padStart(2, '0')}`),
      'phase_2_convergence_w1',
      'phase_2_convergence_w2',
      'phase_2_convergence_w3',
      'phase_2_convergence_w4',
      'phase_2_redteam_r1',
      'phase_2_redteam_r2',
      'phase_2_redteam_r3',
      'phase_2_redteam_r4',
      ...Array.from({ length: 14 }, (_, i) => `phase_3_step_${String(i + 1).padStart(2, '0')}`),
      'phase_3_convergence_w1',
      'phase_3_redteam_r1',
      'phase_4_step_01',
      'phase_4_step_02'
    ]
    const strictPiiPatterns: readonly RegExp[] = [
      /file:\/\/\//i,
      /\/Users\//i,
      /\/home\//i,
      /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i
    ]

    for (const step of completedSteps) {
      const slug = getStepUnitSlug(step.id)
      const status = inspectRunArtifacts(REPO_ROOT, slug)
      expect(status.issues).toEqual([])
      expect(status.bothReady).toBe(true)
    }

    for (const slug of reconstructedSlugs) {
      const status = inspectRunArtifacts(REPO_ROOT, slug)
      expect(status.issues).toEqual([])
      expect(status.bothReady).toBe(true)
      for (const file of ['grill.md', 'plan.md']) {
        const text = readFileSync(join(REPO_ROOT, 'runs', slug, file), 'utf-8')
        for (const re of strictPiiPatterns) {
          expect(re.test(text)).toBe(false)
        }
      }
    }

    for (let phase = 0; phase <= 8; phase += 1) {
      const jsonPath = join(REPO_ROOT, 'content/audits/decision-logs', `phase-${phase}-decisions.json`)
      const mdPath = join(REPO_ROOT, 'content/audits/decision-logs', `phase-${phase}-decisions.md`)
      expect(existsSync(jsonPath)).toBe(true)
      expect(existsSync(mdPath)).toBe(true)
      const rawJson = readFileSync(jsonPath, 'utf-8')
      const rawMd = readFileSync(mdPath, 'utf-8')
      expect(z.array(DecisionRecordSchema).min(1).safeParse(JSON.parse(rawJson)).success).toBe(true)
      expect(LOCAL_FILE_URI_RE.test(rawJson)).toBe(false)
      expect(LOCAL_FILE_URI_RE.test(rawMd)).toBe(false)
      if (phase <= 3) {
        for (const re of strictPiiPatterns) {
          expect(re.test(rawJson)).toBe(false)
          expect(re.test(rawMd)).toBe(false)
        }
      }
    }

    for (let phase = 2; phase <= 8; phase += 1) {
      const jsonPath = join(REPO_ROOT, 'content/audits/convergence-logs', `phase-${phase}-convergence.json`)
      const mdPath = join(REPO_ROOT, 'content/audits/convergence-logs', `phase-${phase}-convergence.md`)
      expect(existsSync(jsonPath)).toBe(true)
      expect(existsSync(mdPath)).toBe(true)
      const rawJson = readFileSync(jsonPath, 'utf-8')
      const rawMd = readFileSync(mdPath, 'utf-8')
      expect(z.array(RedteamRoundRecordSchema).min(1).safeParse(JSON.parse(rawJson)).success).toBe(true)
      expect(LOCAL_FILE_URI_RE.test(rawJson)).toBe(false)
      expect(LOCAL_FILE_URI_RE.test(rawMd)).toBe(false)
      if (phase <= 3) {
        for (const re of strictPiiPatterns) {
          expect(re.test(rawJson)).toBe(false)
          expect(re.test(rawMd)).toBe(false)
        }
      }
    }
  })
})
