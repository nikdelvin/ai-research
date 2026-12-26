import { describe, expect, test } from 'bun:test'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import {
  acquireRunnerLock,
  appendPhaseDecisions,
  commitCertifiedUnit,
  computeNextAction,
  countRecentHeavyUnits,
  DEFAULT_RUNNER_BRANCH,
  HARD_BLOCKED_STEPS,
  loadPhaseDecisions,
  loadRunnerState,
  parseRoadmapSteps,
  preflightRunner,
  RunnerStateSchema,
  readRunnerLock,
  recordRedteamRound,
  releaseRunnerLock,
  renderCheckpointEmailHtml,
  rollbackFailedUnit,
  saveRunnerState
} from '../src/phase-runner.ts'

const REPO_ROOT = resolve(import.meta.dir, '../../..')

const git = (cwd: string, args: readonly string[]): void => {
  const r = spawnSync('git', args, { cwd, encoding: 'utf-8' })
  if (r.status !== 0) throw new Error(`git ${args.join(' ')} failed: ${r.stderr}`)
}

describe('phase-runner — deterministic ROADMAP parser, state machine, decision/red-team logs, and git guards', () => {
  test('parses all 114 ROADMAP.md steps cleanly, resolves next unchecked step on fixture, and mechanically blocks P8.14', () => {
    const steps = parseRoadmapSteps(REPO_ROOT)
    expect(steps.length).toBe(114)
    expect(steps.filter((s) => s.completed).length).toBeGreaterThanOrEqual(31)
    expect(steps.filter((s) => s.completed).length + steps.filter((s) => !s.completed).length).toBe(114)
    expect(HARD_BLOCKED_STEPS.has('P8.14')).toBe(true)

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
      active_phase: 8,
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
    expect(releaseGate.kind).toBe('hard_stop_p8_14')
  })

  test('appends deduplicated /grill-me decisions and drives red-team 2x consecutive zero-flaw early stop', () => {
    const tmp = mkdtempSync(join(tmpdir(), 'ai-research-runner-state-'))
    try {
      // Minimal ROADMAP.md with Phase 4 completed + Phase 8 P8.14 only pending
      writeFileSync(
        join(tmp, 'ROADMAP.md'),
        [
          '## Phase 4',
          '- [x] **`P4.01`** `[DOSSIER]` **Anchor Models**',
          '  - **Depends On**: None',
          '  - **Target Files**: `content/models/`',
          '  - **Objective & Gate**: Done.',
          '## Phase 8',
          '- [x] **`P8.13`** `[AUDIT]` **Final Audit**',
          '  - **Depends On**: `P4.01`',
          '- [ ] **`P8.14`** `[RELEASE]` **Pre-Public Release Gate**',
          '  - **Depends On**: `P8.13`'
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

      // Refuses committing hard-blocked P8.14
      const blocked = commitCertifiedUnit(tmp, 'auto(P8.14): forbidden', DEFAULT_RUNNER_BRANCH, 'P8.14')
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
})
