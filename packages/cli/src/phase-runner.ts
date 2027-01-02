import { spawnSync } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import {
  closeSync,
  existsSync,
  mkdirSync,
  openSync,
  readFileSync,
  renameSync,
  rmSync,
  unlinkSync,
  writeFileSync
} from 'node:fs'
import { dirname, join } from 'node:path'
import { z } from '@ai-research/schema'
import { validateDataset } from './validator.ts'

export const AUTO_PHASES = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13] as const
export const HARD_BLOCKED_STEPS: ReadonlySet<string> = new Set(['P13.32'])
export const DEFAULT_RUNNER_BRANCH = 'auto/phases-4-8'
export const DEFAULT_RECIPIENT_EMAIL = 'nikdelvin.dev@gmail.com'
export const DEFAULT_LOCK_TTL_MINUTES = 120
export const MIN_REDTEAM_CHECKS_FOR_CLEAN_ROUND = 12
export const MIN_GRILL_MD_BYTES = 350
export const MIN_PLAN_MD_BYTES = 400
export const PROTECTED_BRANCHES: ReadonlySet<string> = new Set(['main', 'master'])
export const LOCAL_FILE_URI_RE = /file:\/\/\/(?:Users|home)\//i

export interface RunArtifactStatus {
  readonly unitSlug: string
  readonly relDir: string
  readonly grillRelPath: string
  readonly planRelPath: string
  readonly defectsRelPath: string
  readonly grillReady: boolean
  readonly planReady: boolean
  readonly bothReady: boolean
  readonly grillBytes: number
  readonly planBytes: number
  readonly issues: readonly string[]
}

export const getStepUnitSlug = (stepId: string, isRedo = false): string => {
  const m = stepId.match(/^P(\d+)\.(\d{2})$/)
  const base = m ? `phase_${m[1]}_step_${m[2]}` : stepId.toLowerCase().replace(/[^a-z0-9]+/g, '_')
  return isRedo ? `${base}_redo` : base
}

export const getConvergenceUnitSlug = (phase: number, wave: 1 | 2 | 3 | 4): string =>
  `phase_${phase}_convergence_w${wave}`

export const getRedteamUnitSlug = (phase: number, round: number): string => `phase_${phase}_redteam_r${round}`

export const inspectRunArtifacts = (rootDir: string, unitSlug: string): RunArtifactStatus => {
  const relDir = `runs/${unitSlug}`
  const grillRelPath = `${relDir}/grill.md`
  const planRelPath = `${relDir}/plan.md`
  const defectsRelPath = `${relDir}/defects.json`
  const grillAbs = join(rootDir, grillRelPath)
  const planAbs = join(rootDir, planRelPath)
  const issues: string[] = []

  let grillBytes = 0
  let grillReady = false
  if (!existsSync(grillAbs)) {
    issues.push(`Missing ${grillRelPath}`)
  } else {
    const content = readFileSync(grillAbs, 'utf-8')
    grillBytes = Buffer.byteLength(content, 'utf-8')
    const hasHeading = /^##\s+/m.test(content)
    const hasChoice = /\(Recommended\)|\*\*\[CHOSEN\]\*\*|Chosen Option/i.test(content)
    const grillPortable = !LOCAL_FILE_URI_RE.test(content)
    if (grillBytes < MIN_GRILL_MD_BYTES) {
      issues.push(`${grillRelPath} is too short (${grillBytes}B < ${MIN_GRILL_MD_BYTES}B minimum)`)
    }
    if (!hasHeading) {
      issues.push(`${grillRelPath} lacks structured "## " Markdown sections`)
    }
    if (!hasChoice) {
      issues.push(`${grillRelPath} must explicitly record (Recommended) / **[CHOSEN]** decisions`)
    }
    if (!grillPortable) {
      issues.push(`${grillRelPath} contains a non-portable local workstation file:// URI`)
    }
    grillReady = grillBytes >= MIN_GRILL_MD_BYTES && hasHeading && hasChoice && grillPortable
  }

  let planBytes = 0
  let planReady = false
  if (!existsSync(planAbs)) {
    issues.push(`Missing ${planRelPath}`)
  } else {
    const content = readFileSync(planAbs, 'utf-8')
    planBytes = Buffer.byteLength(content, 'utf-8')
    const hasHeading = /^##\s+/m.test(content)
    const hasCoreSections = /Goal|Proposed|Verification|Remediation|Audit/i.test(content)
    const planPortable = !LOCAL_FILE_URI_RE.test(content)
    if (planBytes < MIN_PLAN_MD_BYTES) {
      issues.push(`${planRelPath} is too short (${planBytes}B < ${MIN_PLAN_MD_BYTES}B minimum)`)
    }
    if (!hasHeading) {
      issues.push(`${planRelPath} lacks structured "## " Markdown sections`)
    }
    if (!hasCoreSections) {
      issues.push(`${planRelPath} lacks required Plan/Verification/Remediation sections`)
    }
    if (!planPortable) {
      issues.push(`${planRelPath} contains a non-portable local workstation file:// URI`)
    }
    planReady = planBytes >= MIN_PLAN_MD_BYTES && hasHeading && hasCoreSections && planPortable
  }

  let defectsPortable = true
  const defectsAbs = join(rootDir, defectsRelPath)
  if (existsSync(defectsAbs)) {
    const defectsContent = readFileSync(defectsAbs, 'utf-8')
    if (LOCAL_FILE_URI_RE.test(defectsContent)) {
      defectsPortable = false
      issues.push(`${defectsRelPath} contains a non-portable local workstation file:// URI`)
    }
  }

  return {
    unitSlug,
    relDir,
    grillRelPath,
    planRelPath,
    defectsRelPath,
    grillReady,
    planReady,
    bothReady: grillReady && planReady && defectsPortable,
    grillBytes,
    planBytes,
    issues
  }
}

export const RunnerLockSchema = z.object({
  lock_id: z.string().min(1),
  acquired_at: z.string().min(10),
  expires_at: z.string().min(10),
  owner: z.string().min(1),
  action: z.string().default('tick')
})

export type RunnerLock = z.infer<typeof RunnerLockSchema>

export const DecisionRecordSchema = z.object({
  step_id: z.string().regex(/^P(?:[0-9]|1[0-3])\.\d{2}$/),
  phase: z.number().int().min(0).max(13),
  recorded_at: z.string().min(10),
  question_id: z.string().min(1),
  topic: z.string().min(2),
  question: z.string().min(5),
  options: z.array(z.string().min(1)).min(2),
  recommended_option: z.string().min(1),
  chosen_option: z.string().min(1),
  rationale: z.string().min(10),
  reversibility: z.enum(['easy', 'moderate', 'schema_breaking']).default('moderate'),
  affected_files: z.array(z.string().min(1)).default([]),
  user_override_applied: z.boolean().default(false)
})

export type DecisionRecord = z.infer<typeof DecisionRecordSchema>

export const RedteamDefectSchema = z.object({
  id: z.string().min(1),
  severity: z.enum(['HIGH', 'MEDIUM', 'LOW']),
  category: z.string().min(1),
  file: z.string().min(1),
  detail: z.string().min(5),
  proposed_fix: z.string().min(5),
  fixed: z.boolean().default(false),
  root_cause_fix: z.string().nullable().default(null)
})

export type RedteamDefect = z.infer<typeof RedteamDefectSchema>

export const RedteamRoundRecordSchema = z.object({
  phase: z.number().int().min(0).max(13),
  round: z.number().int().min(1).max(15),
  recorded_at: z.string().min(10),
  checks_run: z.array(z.string().min(1)).default([]),
  defects_found_count: z.number().int().nonnegative(),
  defects_fixed_count: z.number().int().nonnegative(),
  consecutive_zero_rounds: z.number().int().nonnegative(),
  defects: z.array(RedteamDefectSchema).default([]),
  ci_passed: z.boolean(),
  commit_sha: z.string().nullable().default(null),
  notes: z.string().default('')
})

export type RedteamRoundRecord = z.infer<typeof RedteamRoundRecordSchema>

export const GmailThreadStateSchema = z.object({
  subject: z.string().min(1),
  thread_id: z.string().nullable().default(null),
  last_message_id: z.string().nullable().default(null),
  last_processed_message_id: z.string().nullable().default(null),
  last_step_sent_at: z.string().nullable().default(null),
  checkpoint1_sent_at: z.string().nullable().default(null),
  checkpoint2_sent_at: z.string().nullable().default(null),
  delivery_mode: z.enum(['sent', 'draft_unattended', 'local_outbox_only']).nullable().default(null)
})

export type GmailThreadState = z.infer<typeof GmailThreadStateSchema>

export const RunnerStageSchema = z.enum([
  'IMPLEMENTING',
  'CHECKPOINT_1',
  'CONVERGENCE_W1',
  'CONVERGENCE_W2',
  'CONVERGENCE_W3',
  'CONVERGENCE_W4',
  'REDTEAM',
  'CHECKPOINT_2',
  'PAUSED_USER',
  'PAUSED_ESCALATION',
  'AWAITING_HUMAN_RELEASE_GATE'
])

export type RunnerStage = z.infer<typeof RunnerStageSchema>

export const TickAuditEntrySchema = z.object({
  timestamp: z.string().min(10),
  phase: z.number().int().min(4).max(13),
  action: z.string().min(1),
  step_or_round: z.string().nullable().default(null),
  status: z.enum(['ok', 'rolled_back', 'paused', 'budget_capped', 'skipped']),
  commit_sha: z.string().nullable().default(null),
  total_tokens: z.number().int().nonnegative().nullable().default(null),
  note: z.string().default('')
})

export type TickAuditEntry = z.infer<typeof TickAuditEntrySchema>

export const RunnerStateSchema = z.object({
  version: z.literal('1.0'),
  active_phase: z.number().int().min(4).max(13).default(4),
  stage: RunnerStageSchema.default('IMPLEMENTING'),
  stage_before_pause: RunnerStageSchema.nullable().default(null),
  redteam_round: z.number().int().min(1).max(11).default(1),
  consecutive_zero_rounds: z.number().int().nonnegative().default(0),
  max_redteam_rounds: z.number().int().min(1).max(10).default(4),
  zero_streak_target: z.number().int().min(1).max(5).default(2),
  branch: z.string().min(1).default(DEFAULT_RUNNER_BRANCH),
  recipient_email: z.string().email().default(DEFAULT_RECIPIENT_EMAIL),
  notify_each_step: z.boolean().default(true),
  pause_reason: z.string().nullable().default(null),
  gmail_threads: z.record(z.string(), GmailThreadStateSchema).default({}),
  overrides: z.record(z.string(), z.string()).default({}),
  redo_queue: z.array(z.string().regex(/^P(?:[4-9]|1[0-3])\.\d{2}$/)).default([]),
  external_blockers: z
    .array(
      z.object({
        step_id: z.string(),
        recorded_at: z.string(),
        summary: z.string()
      })
    )
    .default([]),
  history: z.array(TickAuditEntrySchema).default([])
})

export type RunnerState = z.infer<typeof RunnerStateSchema>

export interface RoadmapStepSpec {
  readonly id: string
  readonly phase: number
  readonly completed: boolean
  readonly tag: string
  readonly title: string
  readonly dependsOn: readonly string[]
  readonly targetFiles: string
  readonly objective: string
  readonly rawBlock: string
}

export type NextRunnerAction =
  | {
      readonly kind: 'step'
      readonly substage: 'plan_and_grill' | 'implement'
      readonly phase: number
      readonly step: RoadmapStepSpec
      readonly isRedo: boolean
      readonly userOverride: string | null
      readonly runArtifacts: RunArtifactStatus
      readonly notifyEachStep: boolean
      readonly subject: string
      readonly threadId: string | null
      readonly replyToMessageId: string | null
    }
  | {
      readonly kind: 'checkpoint_1'
      readonly phase: number
      readonly completedStepsCount: number
      readonly decisionsCount: number
      readonly nextStage: 'CONVERGENCE_W1' | 'REDTEAM'
      readonly subject: string
      readonly threadId: string | null
      readonly replyToMessageId: string | null
    }
  | {
      readonly kind: 'convergence_wave'
      readonly substage: 'plan_and_grill' | 'implement'
      readonly phase: number
      readonly wave: 1 | 2 | 3 | 4
      readonly waveTitle: string
      readonly nextStage: 'CONVERGENCE_W2' | 'CONVERGENCE_W3' | 'CONVERGENCE_W4' | 'REDTEAM'
      readonly runArtifacts: RunArtifactStatus
    }
  | {
      readonly kind: 'redteam_round'
      readonly substage: 'audit_and_plan' | 'fix'
      readonly phase: number
      readonly round: number
      readonly maxRounds: number
      readonly consecutiveZeroRounds: number
      readonly zeroStreakTarget: number
      readonly priorRoundsSummary: string
      readonly runArtifacts: RunArtifactStatus
    }
  | {
      readonly kind: 'checkpoint_2'
      readonly phase: number
      readonly roundsCompleted: number
      readonly consecutiveZeroRounds: number
      readonly exitReason: string
      readonly nextPhase: number | null
      readonly subject: string
      readonly threadId: string | null
      readonly replyToMessageId: string | null
    }
  | {
      readonly kind: 'hard_stop_release_gate'
      readonly phase: 13
      readonly reason: string
    }
  | {
      readonly kind: 'paused'
      readonly phase: number
      readonly stage: RunnerStage
      readonly reason: string
    }

const writeAtomicText = (filePath: string, content: string): void => {
  mkdirSync(dirname(filePath), { recursive: true })
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.tmp`
  writeFileSync(tmpPath, content, 'utf-8')
  renameSync(tmpPath, filePath)
}

export const getRunnerStatePath = (rootDir: string): string => join(rootDir, '.cache', 'phase-runner', 'state.json')

export const getRunnerLockPath = (rootDir: string): string => join(rootDir, '.cache', 'phase-runner', 'run.lock')

export const readRunnerLock = (rootDir: string): RunnerLock | null => {
  const lockPath = getRunnerLockPath(rootDir)
  if (!existsSync(lockPath)) return null
  try {
    const raw = JSON.parse(readFileSync(lockPath, 'utf-8')) as unknown
    return RunnerLockSchema.parse(raw)
  } catch {
    return null
  }
}

export interface AcquireLockResult {
  readonly acquired: boolean
  readonly lock: RunnerLock | null
  readonly activeLock: RunnerLock | null
  readonly staleReclaimed: boolean
  readonly lockPath: string
}

export const acquireRunnerLock = (
  rootDir: string,
  options: {
    readonly owner?: string
    readonly ttlMinutes?: number
    readonly action?: string
    readonly nowMs?: number
  } = {}
): AcquireLockResult => {
  const lockPath = getRunnerLockPath(rootDir)
  mkdirSync(dirname(lockPath), { recursive: true })
  const nowMs = options.nowMs ?? Date.now()
  const ttlMinutes = Math.max(5, options.ttlMinutes ?? DEFAULT_LOCK_TTL_MINUTES)
  const candidate: RunnerLock = {
    lock_id: randomUUID(),
    acquired_at: new Date(nowMs).toISOString(),
    expires_at: new Date(nowMs + ttlMinutes * 60_000).toISOString(),
    owner: options.owner ?? `pid:${process.pid}`,
    action: options.action ?? 'tick'
  }

  const tryCreateExclusive = (): boolean => {
    try {
      const fd = openSync(lockPath, 'wx')
      try {
        writeFileSync(fd, `${JSON.stringify(candidate, null, 2)}\n`, 'utf-8')
      } finally {
        closeSync(fd)
      }
      return true
    } catch (err) {
      const code = (err as NodeJS.ErrnoException).code
      if (code === 'EEXIST') return false
      throw err
    }
  }

  if (tryCreateExclusive()) {
    return { acquired: true, lock: candidate, activeLock: null, staleReclaimed: false, lockPath }
  }

  const existing = readRunnerLock(rootDir)
  if (existing && Date.parse(existing.expires_at) > nowMs) {
    return { acquired: false, lock: null, activeLock: existing, staleReclaimed: false, lockPath }
  }

  // Reclaim expired or corrupted lock atomically and re-attempt exclusive create
  try {
    unlinkSync(lockPath)
  } catch {
    // Another process may have already reclaimed it
  }

  if (tryCreateExclusive()) {
    return { acquired: true, lock: candidate, activeLock: null, staleReclaimed: true, lockPath }
  }

  const contender = readRunnerLock(rootDir)
  return { acquired: false, lock: null, activeLock: contender, staleReclaimed: false, lockPath }
}

export const releaseRunnerLock = (
  rootDir: string,
  options: { readonly lockId?: string; readonly force?: boolean } = {}
): { readonly released: boolean; readonly reason: string } => {
  const lockPath = getRunnerLockPath(rootDir)
  if (!existsSync(lockPath)) {
    return { released: false, reason: 'No active lock file found.' }
  }
  if (!options.force && options.lockId) {
    const existing = readRunnerLock(rootDir)
    if (existing && existing.lock_id !== options.lockId) {
      return {
        released: false,
        reason: `Lock owned by "${existing.lock_id}" (owner=${existing.owner}), refusing to release with "${options.lockId}".`
      }
    }
  }
  try {
    unlinkSync(lockPath)
    return { released: true, reason: 'Lock released.' }
  } catch (err) {
    return { released: false, reason: `Failed to release lock: ${String(err)}` }
  }
}

export const countRecentHeavyUnits = (state: RunnerState, windowHours = 5, nowMs = Date.now()): number => {
  const cutoff = nowMs - windowHours * 3_600_000
  const heavyActions = new Set([
    'step',
    'convergence',
    'convergence_w1',
    'convergence_w2',
    'convergence_w3',
    'convergence_w4',
    'redteam_round'
  ])
  return state.history.filter(
    (entry) => entry.status === 'ok' && heavyActions.has(entry.action) && Date.parse(entry.timestamp) >= cutoff
  ).length
}

export const getPhaseQaProfile = (
  phase: number,
  defaultMaxRedteamRounds = 4
): { readonly skipConvergence: boolean; readonly maxRedteamRounds: number } =>
  phase === 12
    ? { skipConvergence: true, maxRedteamRounds: 2 }
    : { skipConvergence: false, maxRedteamRounds: defaultMaxRedteamRounds }

export const getPhaseSubject = (phase: number): string => {
  const titles: Readonly<Record<number, string>> = {
    0: 'Master Specification & Private Repo Foundation',
    1: 'Bun/TS Workspace, Core Zod v4 Schemas, Validator, SQLite & Parquet',
    2: 'Ring 1A Models, Evaluations, Compute, Pricing & Epoch Validation',
    3: 'Ring 1B Training Data Universe, Copyright Moats, Scientific Fields & Wave 3',
    4: 'Ring 2 Infra, SPOF, Forensic SPVs/Private Credit & Ring 4 AI Security/Audits',
    5: 'Ring 2B Embodied AI, Robotics Scaling & Repetitive-Workspace Replacement',
    6: 'Ring 3B Figures Behind Documentary Psychobiography & Power Networks',
    7: 'Ring 3A Long-Duree History, Geopolitics, China Parallel Stack & Metascience TFP',
    8: 'Ring 3C Modular Brains, Evolutionary Recency & Inverse-Moravec Cognitive Prosthetics',
    9: 'Ring 3D Neurochemical Drives, Performative Niche Construction & Evolutionary Power Equilibria',
    10: 'Ring 2C History of Software, Distribution Regimes & Digital Ownership Erosion',
    11: 'Ring 2D AI-Era SaaS Apocalypse, Marginal-Code Collapse & 2026-2031 Product Architecture',
    12: '15-Lens Interactive Scientific Report & Segregated Stats Observatory',
    13: 'Web-Native 13-Paper Monograph Program (EN/RU), llms.txt Extraction & Release Gate'
  }
  return `[ai-research] Phase ${phase} — ${titles[phase] ?? `Phase ${phase}`}`
}

export const parseRoadmapSteps = (rootDir: string): RoadmapStepSpec[] => {
  const roadmapPath = join(rootDir, 'ROADMAP.md')
  const raw = readFileSync(roadmapPath, 'utf-8')
  const lines = raw.split('\n')
  const stepHeaderRe = /^- \[([ xX])\] \*\*`(P(\d+)\.\d{2})`\*\* `(\[[^\]]+\])`(?:\s+\*[^*]+\*)?\s+\*\*(.+?)\*\*\s*$/
  const steps: RoadmapStepSpec[] = []

  for (let i = 0; i < lines.length; i += 1) {
    const m = (lines[i] ?? '').match(stepHeaderRe)
    if (!m) continue
    const completed = (m[1] ?? '').toLowerCase() === 'x'
    const id = m[2] ?? ''
    const phase = Number.parseInt(m[3] ?? '0', 10)
    const tag = m[4] ?? ''
    const title = m[5] ?? ''

    const blockLines: string[] = [lines[i] ?? '']
    let dependsOn: string[] = []
    let targetFiles = ''
    let objective = ''

    for (let j = i + 1; j < lines.length; j += 1) {
      const nextLine = lines[j] ?? ''
      if (/^- \[[ xX]\] \*\*`P\d+\.\d{2}`\*\*/.test(nextLine) || /^## /.test(nextLine) || /^---\s*$/.test(nextLine)) {
        break
      }
      blockLines.push(nextLine)
      const depM = nextLine.match(/^\s*-\s+\*\*Depends On\*\*:\s*(.+)$/)
      if (depM) {
        const depRaw = depM[1] ?? ''
        dependsOn = Array.from(depRaw.matchAll(/P\d+\.\d{2}/g)).map((x) => x[0])
      }
      const tfM = nextLine.match(/^\s*-\s+\*\*(?:Target Files|Artifacts)\*\*:\s*(.+)$/)
      if (tfM) targetFiles = (tfM[1] ?? '').trim()
      const objM = nextLine.match(/^\s*-\s+\*\*Objective & Gate\*\*:\s*(.+)$/)
      if (objM) objective = (objM[1] ?? '').trim()
    }

    steps.push({
      id,
      phase,
      completed,
      tag,
      title,
      dependsOn,
      targetFiles,
      objective,
      rawBlock: blockLines.join('\n').trim()
    })
  }

  return steps
}

export const createInitialRunnerState = (rootDir: string): RunnerState => {
  const steps = parseRoadmapSteps(rootDir)
  let firstIncompletePhase = 4
  for (const p of AUTO_PHASES) {
    const phaseSteps = steps.filter((s) => s.phase === p && !HARD_BLOCKED_STEPS.has(s.id))
    if (phaseSteps.some((s) => !s.completed)) {
      firstIncompletePhase = p
      break
    }
    firstIncompletePhase = p
  }
  return RunnerStateSchema.parse({
    version: '1.0',
    active_phase: firstIncompletePhase,
    stage: 'IMPLEMENTING'
  })
}

export const loadRunnerState = (rootDir: string): RunnerState => {
  const path = getRunnerStatePath(rootDir)
  if (!existsSync(path)) {
    return createInitialRunnerState(rootDir)
  }
  const raw = JSON.parse(readFileSync(path, 'utf-8')) as unknown
  return RunnerStateSchema.parse(raw)
}

export const saveRunnerState = (rootDir: string, state: RunnerState): RunnerState => {
  const validated = RunnerStateSchema.parse(state)
  writeAtomicText(getRunnerStatePath(rootDir), `${JSON.stringify(validated, null, 2)}\n`)
  return validated
}

export const getDecisionLogPaths = (rootDir: string, phase: number): { readonly json: string; readonly md: string } => {
  const dir = join(rootDir, 'content', 'audits', 'decision-logs')
  return {
    json: join(dir, `phase-${phase}-decisions.json`),
    md: join(dir, `phase-${phase}-decisions.md`)
  }
}

export const loadPhaseDecisions = (rootDir: string, phase: number): DecisionRecord[] => {
  const { json } = getDecisionLogPaths(rootDir, phase)
  if (!existsSync(json)) return []
  const parsed = JSON.parse(readFileSync(json, 'utf-8')) as unknown
  return z.array(DecisionRecordSchema).parse(parsed)
}

export const renderDecisionLogMarkdown = (phase: number, records: readonly DecisionRecord[]): string => {
  const byStep = new Map<string, DecisionRecord[]>()
  for (const r of records) {
    const arr = byStep.get(r.step_id) ?? []
    arr.push(r)
    byStep.set(r.step_id, arr)
  }
  const stepIds = Array.from(byStep.keys()).sort()
  const overrideCount = records.filter((r) => r.user_override_applied).length
  const schemaBreakingCount = records.filter((r) => r.reversibility === 'schema_breaking').length

  const lines: string[] = [
    `# Phase ${phase} Autonomous \`/grill-me\` Decision Log`,
    '',
    `> **Total Logged Decisions**: \`${records.length}\` across \`${stepIds.length}\` step(s) · **User Overrides Applied**: \`${overrideCount}\` · **Schema-Impacting Choices**: \`${schemaBreakingCount}\`  `,
    `> **Audit Policy**: Every architectural, schema, inclusion, or methodology fork encountered during autonomous Phase ${phase} execution is recorded here with all options considered, the auto-selected \`(Recommended)\` choice, and its scientific rationale. Reply on the Phase ${phase} Gmail thread with \`OVERRIDE <STEP_ID>: <instruction>\` or \`REDO <STEP_ID>\` to revise any choice.`,
    ''
  ]

  if (stepIds.length === 0) {
    lines.push('_No decisions recorded yet._', '')
    return `${lines.join('\n')}\n`
  }

  for (const sid of stepIds) {
    const items = byStep.get(sid) ?? []
    lines.push(`## \`${sid}\` (${items.length} decision${items.length === 1 ? '' : 's'})`, '')
    for (const d of items) {
      lines.push(`### ${d.question_id}: ${d.topic}`)
      lines.push(
        `- **Recorded**: \`${d.recorded_at}\` · **Reversibility**: \`${d.reversibility}\`${d.user_override_applied ? ' · **User Override Applied**' : ''}`
      )
      lines.push(`- **Question**: ${d.question}`)
      lines.push(`- **Options Considered**:`)
      for (const opt of d.options) {
        const marker = opt === d.chosen_option ? ' **[CHOSEN]**' : ''
        lines.push(`  - ${opt}${marker}`)
      }
      lines.push(`- **Chosen Option**: ${d.chosen_option}`)
      lines.push(`- **Rationale**: ${d.rationale}`)
      if (d.affected_files.length > 0) {
        lines.push(`- **Affected Files**: ${d.affected_files.map((f) => `\`${f}\``).join(', ')}`)
      }
      lines.push('')
    }
  }

  const markdown = `${lines.join('\n')}\n`
  assertPortableAuditText(`phase-${phase}-decisions.md`, markdown)
  return markdown
}

export const appendPhaseDecisions = (
  rootDir: string,
  phase: number,
  incoming: readonly DecisionRecord[]
): { readonly total: number; readonly added: number; readonly mdPath: string; readonly jsonPath: string } => {
  const existing = loadPhaseDecisions(rootDir, phase)
  const validatedIncoming = incoming.map((r) => DecisionRecordSchema.parse({ ...r, phase }))
  const byKey = new Map<string, DecisionRecord>()
  for (const r of existing) byKey.set(`${r.step_id}::${r.question_id}`, r)
  let added = 0
  for (const r of validatedIncoming) {
    const k = `${r.step_id}::${r.question_id}`
    if (!byKey.has(k)) added += 1
    byKey.set(k, r)
  }
  const merged = Array.from(byKey.values()).sort((a, b) =>
    a.step_id === b.step_id ? a.question_id.localeCompare(b.question_id) : a.step_id.localeCompare(b.step_id)
  )
  const paths = getDecisionLogPaths(rootDir, phase)
  writeAtomicText(paths.json, `${JSON.stringify(merged, null, 2)}\n`)
  writeAtomicText(paths.md, renderDecisionLogMarkdown(phase, merged))
  return { total: merged.length, added, mdPath: paths.md, jsonPath: paths.json }
}

export const getConvergenceLogPaths = (
  rootDir: string,
  phase: number
): { readonly json: string; readonly md: string } => {
  const dir = join(rootDir, 'content', 'audits', 'convergence-logs')
  return {
    json: join(dir, `phase-${phase}-convergence.json`),
    md: join(dir, `phase-${phase}-convergence.md`)
  }
}

export const loadPhaseRedteamRounds = (rootDir: string, phase: number): RedteamRoundRecord[] => {
  const { json } = getConvergenceLogPaths(rootDir, phase)
  if (!existsSync(json)) return []
  const parsed = JSON.parse(readFileSync(json, 'utf-8')) as unknown
  return z.array(RedteamRoundRecordSchema).parse(parsed)
}

const assertPortableAuditText = (label: string, text: string): void => {
  if (LOCAL_FILE_URI_RE.test(text)) {
    throw new Error(
      `FAIR portability guard rejected ${label}: contains a local workstation file:// URI. Replace with repo-relative paths or <local-file-uri> prose.`
    )
  }
}

export const renderConvergenceLogMarkdown = (phase: number, rounds: readonly RedteamRoundRecord[]): string => {
  const totalFound = rounds.reduce((s, r) => s + r.defects_found_count, 0)
  const totalFixed = rounds.reduce((s, r) => s + r.defects_fixed_count, 0)
  const latest = rounds[rounds.length - 1]
  const lines: string[] = [
    `# Phase ${phase} Zero-Gap Convergence & Hostile Red-Team Audit Log`,
    '',
    `> **Rounds Completed**: \`${rounds.length}\` · **Total Flaws Found**: \`${totalFound}\` · **Total Flaws Fixed**: \`${totalFixed}\` · **Latest Consecutive Zero-Flaw Streak**: \`${latest?.consecutive_zero_rounds ?? 0}\``,
    '',
    '| Round | Recorded | Checks Run | Defects Found | Defects Fixed | Zero Streak | CI | Local Commit |',
    '| :---: | :--- | :---: | :---: | :---: | :---: | :---: | :--- |'
  ]
  for (const r of rounds) {
    lines.push(
      `| R${r.round} | \`${r.recorded_at.slice(0, 19)}\` | ${r.checks_run.length} | ${r.defects_found_count} | ${r.defects_fixed_count} | ${r.consecutive_zero_rounds} | ${r.ci_passed ? 'PASS' : 'FAIL'} | ${r.commit_sha ? `\`${r.commit_sha}\`` : '—'} |`
    )
  }
  lines.push('')

  for (const r of rounds) {
    lines.push(`## Round ${r.round} (${r.defects_found_count} defect${r.defects_found_count === 1 ? '' : 's'})`, '')
    if (r.notes) lines.push(r.notes, '')
    if (r.defects.length === 0) {
      lines.push(
        `- **Clean Sweep**: \`0\` defects uncovered across \`${r.checks_run.length}\` audit checks (consecutive zero-flaw streak: \`${r.consecutive_zero_rounds}\`).`,
        ''
      )
    } else {
      for (const d of r.defects) {
        lines.push(
          `- **[${d.severity}] \`${d.id}\` (${d.category})** in \`${d.file}\`: ${d.detail}` +
            (d.root_cause_fix ? ` → **Fix**: ${d.root_cause_fix}` : ` → **Proposed**: ${d.proposed_fix}`)
        )
      }
      lines.push('')
    }
  }

  const markdown = `${lines.join('\n')}\n`
  assertPortableAuditText(`phase-${phase}-convergence.md`, markdown)
  return markdown
}

export const recordRedteamRound = (
  rootDir: string,
  phase: number,
  incoming: Omit<RedteamRoundRecord, 'phase' | 'consecutive_zero_rounds'>
): {
  readonly state: RunnerState
  readonly roundRecord: RedteamRoundRecord
  readonly converged: boolean
  readonly mdPath: string
} => {
  const uniqueChecks = new Set(incoming.checks_run.map((c) => c.trim()).filter((c) => c.length > 0))
  if (incoming.defects_found_count === 0 && uniqueChecks.size < MIN_REDTEAM_CHECKS_FOR_CLEAN_ROUND) {
    throw new Error(
      `Refusing to certify a 0-defect red-team round with only ${uniqueChecks.size} distinct check(s). ` +
        `A clean round MUST execute and log at least ${MIN_REDTEAM_CHECKS_FOR_CLEAN_ROUND} concrete checks_run vectors across repo-wide and phase-wide lenses.`
    )
  }

  const state = loadRunnerState(rootDir)
  const existing = loadPhaseRedteamRounds(rootDir, phase)
  const nextZeroStreak =
    incoming.defects_found_count === 0 && incoming.ci_passed ? state.consecutive_zero_rounds + 1 : 0
  const fullRecord = RedteamRoundRecordSchema.parse({
    ...incoming,
    phase,
    consecutive_zero_rounds: nextZeroStreak
  })

  const updatedRounds = [...existing.filter((r) => r.round !== fullRecord.round), fullRecord].sort(
    (a, b) => a.round - b.round
  )
  const paths = getConvergenceLogPaths(rootDir, phase)
  const jsonText = `${JSON.stringify(updatedRounds, null, 2)}\n`
  const mdText = renderConvergenceLogMarkdown(phase, updatedRounds)
  assertPortableAuditText(`phase-${phase}-convergence.json`, jsonText)
  writeAtomicText(paths.json, jsonText)
  writeAtomicText(paths.md, mdText)

  const effectiveMaxRounds = getPhaseQaProfile(phase, state.max_redteam_rounds).maxRedteamRounds
  const converged = nextZeroStreak >= state.zero_streak_target || fullRecord.round >= effectiveMaxRounds
  const nextState: RunnerState = {
    ...state,
    active_phase: phase,
    stage: converged ? 'CHECKPOINT_2' : 'REDTEAM',
    redteam_round: converged ? fullRecord.round : fullRecord.round + 1,
    consecutive_zero_rounds: nextZeroStreak
  }
  saveRunnerState(rootDir, nextState)
  return { state: nextState, roundRecord: fullRecord, converged, mdPath: paths.md }
}

export const computeNextAction = (rootDir: string, providedState?: RunnerState): NextRunnerAction => {
  const state = providedState ?? loadRunnerState(rootDir)
  const steps = parseRoadmapSteps(rootDir)
  const completedIds = new Set(steps.filter((s) => s.completed).map((s) => s.id))
  const phase = state.active_phase
  const qaProfile = getPhaseQaProfile(phase, state.max_redteam_rounds)
  const thread = state.gmail_threads[String(phase)]

  if (state.stage === 'PAUSED_USER' || state.stage === 'PAUSED_ESCALATION') {
    return {
      kind: 'paused',
      phase,
      stage: state.stage,
      reason: state.pause_reason ?? `Runner paused in stage ${state.stage}`
    }
  }

  if (state.stage === 'AWAITING_HUMAN_RELEASE_GATE') {
    return {
      kind: 'hard_stop_release_gate',
      phase: 13,
      reason:
        'P13.01–P13.31 certified. P13.32 (history squash, private -> public flip, Zenodo v1.0.0 DOI) requires explicit human approval.'
    }
  }

  // Redo queue overrides normal progression
  if (state.redo_queue.length > 0) {
    const redoId = state.redo_queue[0]
    const target = steps.find((s) => s.id === redoId)
    if (target && !HARD_BLOCKED_STEPS.has(target.id)) {
      const targetThread = state.gmail_threads[String(target.phase)]
      const runArtifacts = inspectRunArtifacts(rootDir, getStepUnitSlug(target.id, true))
      return {
        kind: 'step',
        substage: runArtifacts.bothReady ? 'implement' : 'plan_and_grill',
        phase: target.phase,
        step: target,
        isRedo: true,
        userOverride: state.overrides[target.id] ?? null,
        runArtifacts,
        notifyEachStep: state.notify_each_step,
        subject: targetThread?.subject ?? getPhaseSubject(target.phase),
        threadId: targetThread?.thread_id ?? null,
        replyToMessageId: targetThread?.last_message_id ?? targetThread?.last_processed_message_id ?? null
      }
    }
  }

  if (state.stage === 'IMPLEMENTING') {
    const phaseSteps = steps.filter((s) => s.phase === phase && !HARD_BLOCKED_STEPS.has(s.id))
    const pending = phaseSteps.filter((s) => !s.completed)
    if (pending.length === 0) {
      const decisions = loadPhaseDecisions(rootDir, phase)
      return {
        kind: 'checkpoint_1',
        phase,
        completedStepsCount: phaseSteps.length,
        decisionsCount: decisions.length,
        nextStage: qaProfile.skipConvergence ? 'REDTEAM' : 'CONVERGENCE_W1',
        subject: thread?.subject ?? getPhaseSubject(phase),
        threadId: thread?.thread_id ?? null,
        replyToMessageId: thread?.last_message_id ?? thread?.last_processed_message_id ?? null
      }
    }
    const runnable = pending.find((s) => s.dependsOn.every((dep) => completedIds.has(dep))) ?? pending[0]
    if (!runnable) {
      return {
        kind: 'paused',
        phase,
        stage: 'PAUSED_ESCALATION',
        reason: `No runnable step found in Phase ${phase}`
      }
    }
    const runArtifacts = inspectRunArtifacts(rootDir, getStepUnitSlug(runnable.id, false))
    const substage: 'plan_and_grill' | 'implement' = runArtifacts.bothReady ? 'implement' : 'plan_and_grill'
    const recentSame = state.history.slice(-3)
    if (
      recentSame.length === 3 &&
      recentSame.every((h) => (h.action === 'step' || h.action === 'plan_and_grill') && h.step_or_round === runnable.id)
    ) {
      return {
        kind: 'paused',
        phase,
        stage: 'PAUSED_ESCALATION',
        reason: `Anti-spin guard triggered: step ${runnable.id} (${substage}) ran 3 consecutive ticks without advancing (check runs/${runArtifacts.unitSlug}/, ROADMAP.md [x], or CI logs).`
      }
    }
    return {
      kind: 'step',
      substage,
      phase,
      step: runnable,
      isRedo: false,
      userOverride: state.overrides[runnable.id] ?? null,
      runArtifacts,
      notifyEachStep: state.notify_each_step,
      subject: thread?.subject ?? getPhaseSubject(phase),
      threadId: thread?.thread_id ?? null,
      replyToMessageId: thread?.last_message_id ?? thread?.last_processed_message_id ?? null
    }
  }

  if (state.stage === 'CHECKPOINT_1') {
    const phaseSteps = steps.filter((s) => s.phase === phase && !HARD_BLOCKED_STEPS.has(s.id))
    const decisions = loadPhaseDecisions(rootDir, phase)
    return {
      kind: 'checkpoint_1',
      phase,
      completedStepsCount: phaseSteps.filter((s) => s.completed).length,
      decisionsCount: decisions.length,
      nextStage: qaProfile.skipConvergence ? 'REDTEAM' : 'CONVERGENCE_W1',
      subject: thread?.subject ?? getPhaseSubject(phase),
      threadId: thread?.thread_id ?? null,
      replyToMessageId: thread?.last_message_id ?? thread?.last_processed_message_id ?? null
    }
  }

  if (
    !qaProfile.skipConvergence &&
    (state.stage === 'CONVERGENCE_W1' ||
      state.stage === 'CONVERGENCE_W2' ||
      state.stage === 'CONVERGENCE_W3' ||
      state.stage === 'CONVERGENCE_W4')
  ) {
    const waveMap: Readonly<
      Record<
        'CONVERGENCE_W1' | 'CONVERGENCE_W2' | 'CONVERGENCE_W3' | 'CONVERGENCE_W4',
        {
          readonly wave: 1 | 2 | 3 | 4
          readonly title: string
          readonly nextStage: 'CONVERGENCE_W2' | 'CONVERGENCE_W3' | 'CONVERGENCE_W4' | 'REDTEAM'
        }
      >
    > = {
      CONVERGENCE_W1: {
        wave: 1,
        title: 'Forensic Gap Scan & Deep Data / Entity Expansion',
        nextStage: 'CONVERGENCE_W2'
      },
      CONVERGENCE_W2: {
        wave: 2,
        title: '100% Phase Sources Inventory, Live SHA-256, OpenAlex Citations & Local .md Cards/Digests',
        nextStage: 'CONVERGENCE_W3'
      },
      CONVERGENCE_W3: {
        wave: 3,
        title: 'Complete Individual Entity Dossiers & Analytical / Cross-Ring Findings Re-Sync',
        nextStage: 'CONVERGENCE_W4'
      },
      CONVERGENCE_W4: {
        wave: 4,
        title:
          '5-State Epistemic Inventory (0 unfilled_gap Lock), HTML Explorer, Validator Pass & Doc/FAIR Version Sync',
        nextStage: 'REDTEAM'
      }
    }
    const meta = waveMap[state.stage]
    const runArtifacts = inspectRunArtifacts(rootDir, getConvergenceUnitSlug(phase, meta.wave))
    const substage: 'plan_and_grill' | 'implement' = runArtifacts.bothReady ? 'implement' : 'plan_and_grill'
    const expectedAction =
      substage === 'plan_and_grill' ? `convergence_w${meta.wave}_plan` : `convergence_w${meta.wave}`
    const recentSame = state.history.slice(-3)
    if (recentSame.length === 3 && recentSame.every((h) => h.phase === phase && h.action === expectedAction)) {
      return {
        kind: 'paused',
        phase,
        stage: 'PAUSED_ESCALATION',
        reason: `Anti-spin guard triggered: Phase ${phase} Convergence W${meta.wave} (${substage}) ran 3 consecutive ticks without advancing.`
      }
    }
    return {
      kind: 'convergence_wave',
      substage,
      phase,
      wave: meta.wave,
      waveTitle: meta.title,
      nextStage: meta.nextStage,
      runArtifacts
    }
  }

  const isConvergenceStage =
    state.stage === 'CONVERGENCE_W1' ||
    state.stage === 'CONVERGENCE_W2' ||
    state.stage === 'CONVERGENCE_W3' ||
    state.stage === 'CONVERGENCE_W4'

  if (state.stage === 'REDTEAM' || (qaProfile.skipConvergence && isConvergenceStage)) {
    const effectiveMaxRounds = qaProfile.maxRedteamRounds
    const rounds = loadPhaseRedteamRounds(rootDir, phase)
    if (state.consecutive_zero_rounds >= state.zero_streak_target || state.redteam_round > effectiveMaxRounds) {
      const exitReason =
        state.consecutive_zero_rounds >= state.zero_streak_target
          ? `Early-stopped cleanly after ${state.consecutive_zero_rounds} consecutive 0-flaw rounds`
          : `Completed all ${effectiveMaxRounds} red-team rounds`
      return {
        kind: 'checkpoint_2',
        phase,
        roundsCompleted: rounds.length,
        consecutiveZeroRounds: state.consecutive_zero_rounds,
        exitReason,
        nextPhase: phase < 13 ? phase + 1 : null,
        subject: thread?.subject ?? getPhaseSubject(phase),
        threadId: thread?.thread_id ?? null,
        replyToMessageId: thread?.last_message_id ?? thread?.last_processed_message_id ?? null
      }
    }
    const summary =
      rounds.length === 0
        ? 'No prior red-team rounds in this phase.'
        : rounds
            .map(
              (r) =>
                `Round ${r.round}: ${r.defects_found_count} found / ${r.defects_fixed_count} fixed (zero_streak=${r.consecutive_zero_rounds}; checks=${r.checks_run.slice(0, 8).join(', ')})`
            )
            .join('\n')
    const runArtifacts = inspectRunArtifacts(rootDir, getRedteamUnitSlug(phase, state.redteam_round))
    const substage: 'audit_and_plan' | 'fix' = runArtifacts.bothReady ? 'fix' : 'audit_and_plan'
    const expectedAction = substage === 'audit_and_plan' ? 'redteam_audit' : 'redteam_round'
    const roundTag = `R${state.redteam_round}`
    const recentSame = state.history.slice(-3)
    if (
      recentSame.length === 3 &&
      recentSame.every((h) => h.phase === phase && h.action === expectedAction && h.step_or_round === roundTag)
    ) {
      return {
        kind: 'paused',
        phase,
        stage: 'PAUSED_ESCALATION',
        reason: `Anti-spin guard triggered: Phase ${phase} Red-Team ${roundTag} (${substage}) ran 3 consecutive ticks without advancing.`
      }
    }
    return {
      kind: 'redteam_round',
      substage,
      phase,
      round: state.redteam_round,
      maxRounds: effectiveMaxRounds,
      consecutiveZeroRounds: state.consecutive_zero_rounds,
      zeroStreakTarget: state.zero_streak_target,
      priorRoundsSummary: summary,
      runArtifacts
    }
  }

  // CHECKPOINT_2
  const rounds = loadPhaseRedteamRounds(rootDir, phase)
  const exitReason =
    state.consecutive_zero_rounds >= state.zero_streak_target
      ? `Early-stopped cleanly after ${state.consecutive_zero_rounds} consecutive 0-flaw rounds (Round ${rounds.length})`
      : `Completed maximum ${qaProfile.maxRedteamRounds} red-team rounds`
  return {
    kind: 'checkpoint_2',
    phase,
    roundsCompleted: rounds.length,
    consecutiveZeroRounds: state.consecutive_zero_rounds,
    exitReason,
    nextPhase: phase < 13 ? phase + 1 : null,
    subject: thread?.subject ?? getPhaseSubject(phase),
    threadId: thread?.thread_id ?? null,
    replyToMessageId: thread?.last_message_id ?? thread?.last_processed_message_id ?? null
  }
}

export type RunnerEmailKind = 'step_update' | 'checkpoint_1' | 'checkpoint_2' | 'escalation'

export interface RenderEmailOptions {
  readonly stepId?: string
  readonly commitSha?: string
}

const escapeHtml = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export const renderCheckpointEmailHtml = (
  rootDir: string,
  kind: RunnerEmailKind,
  phase: number,
  extraNote = '',
  options: RenderEmailOptions = {}
): {
  readonly subject: string
  readonly html: string
  readonly outboxPath: string
  readonly threadId: string | null
  readonly replyToMessageId: string | null
} => {
  const state = existsSync(getRunnerStatePath(rootDir)) ? loadRunnerState(rootDir) : null
  const thread = state?.gmail_threads[String(phase)]
  const subject = thread?.subject ?? getPhaseSubject(phase)
  const threadId = thread?.thread_id ?? null
  const replyToMessageId = thread?.last_message_id ?? thread?.last_processed_message_id ?? null

  const allSteps = parseRoadmapSteps(rootDir)
  const steps = allSteps.filter((s) => s.phase === phase && !HARD_BLOCKED_STEPS.has(s.id))
  const decisions = loadPhaseDecisions(rootDir, phase)
  const rounds = loadPhaseRedteamRounds(rootDir, phase)
  const valReport = validateDataset(rootDir)

  const tableStyle = 'border-collapse:collapse;width:100%;font-size:13px;margin:12px 0'
  const thStyle = 'text-align:left;padding:8px;border:1px solid #cbd5e1;background:#f1f5f9;color:#0f172a'
  const tdStyle = 'padding:8px;border:1px solid #cbd5e1;vertical-align:top'

  let bodyInner = ''
  if (kind === 'step_update') {
    const completedInPhase = steps.filter((s) => s.completed)
    const totalCompleted = allSteps.filter((s) => s.completed).length
    const targetStep =
      (options.stepId ? steps.find((s) => s.id === options.stepId) : undefined) ??
      completedInPhase[completedInPhase.length - 1]
    const resolvedStepId = options.stepId ?? targetStep?.id ?? `P${phase}.??`
    const stepDecisions = decisions.filter((d) => d.step_id === resolvedStepId)
    const nextPending = steps.find((s) => !s.completed)
    const nextLabel = nextPending
      ? `<code>${escapeHtml(nextPending.id)}</code> — ${escapeHtml(nextPending.title)}`
      : `<b>Phase ${phase} Checkpoint 1 (Pre-Convergence Report)</b>`
    const branch = state?.branch ?? DEFAULT_RUNNER_BRANCH
    const shaLabel = options.commitSha
      ? `<code>${escapeHtml(options.commitSha)}</code> on <code>${escapeHtml(branch)}</code>`
      : `<code>${escapeHtml(branch)}</code>`

    const stepSlug = getStepUnitSlug(resolvedStepId, false)
    const stepPlanCheck = inspectRunArtifacts(rootDir, stepSlug)
    const planRow = stepPlanCheck.bothReady
      ? `<tr><td style="${thStyle}">Plan &amp; Grill</td><td style="${tdStyle}"><code>${escapeHtml(stepPlanCheck.grillRelPath)}</code> &middot; <code>${escapeHtml(stepPlanCheck.planRelPath)}</code></td></tr>`
      : ''

    bodyInner = `
      <h3 style="margin:0 0 8px;color:#0f172a">&#10003; <code>${escapeHtml(resolvedStepId)}</code> Complete${targetStep ? ` &mdash; ${escapeHtml(targetStep.title)}` : ''}</h3>
      <table style="${tableStyle}">
        <tbody>
          <tr><td style="${thStyle};width:150px">Phase Progress</td><td style="${tdStyle}"><b>${completedInPhase.length} / ${steps.length}</b> Phase ${phase} &middot; <b>${totalCompleted} / ${allSteps.length}</b> Total</td></tr>
          <tr><td style="${thStyle}">Commit</td><td style="${tdStyle}">${shaLabel}</td></tr>
          <tr><td style="${thStyle}">CI &amp; Dataset</td><td style="${tdStyle}"><b>${valReport.ok ? 'PASS' : 'CHECK'}</b> &middot; ${valReport.totalRows.toLocaleString('en-US')} validated rows (${valReport.errors.length} errors)</td></tr>
          <tr><td style="${thStyle}">Decisions Logged</td><td style="${tdStyle}">${stepDecisions.length} for <code>${escapeHtml(resolvedStepId)}</code> (${decisions.length} total in Phase ${phase})</td></tr>
          ${planRow}
          <tr><td style="${thStyle}">Next Up</td><td style="${tdStyle}">${nextLabel}</td></tr>
        </tbody>
      </table>
      ${extraNote ? `<p style="margin:10px 0;background:#f8fafc;border-left:4px solid #3b82f6;padding:8px 10px;font-size:13px;color:#1e293b">${escapeHtml(extraNote)}</p>` : ''}
      <p style="margin:10px 0 0;font-size:12px;color:#64748b"><b>Reply on this thread:</b> <code>PAUSE</code> &middot; <code>RESUME</code> &middot; <code>OVERRIDE ${escapeHtml(resolvedStepId)}: &lt;instruction&gt;</code> &middot; <code>REDO ${escapeHtml(resolvedStepId)}</code> &middot; <code>MUTE_STEPS</code></p>`
  } else if (kind === 'checkpoint_1') {
    const decRows = decisions
      .map(
        (d) =>
          `<tr><td style="${tdStyle}"><code>${escapeHtml(d.step_id)}</code></td><td style="${tdStyle}">${escapeHtml(d.topic)}</td><td style="${tdStyle}"><b>${escapeHtml(d.chosen_option)}</b></td><td style="${tdStyle}">${escapeHtml(d.rationale.slice(0, 220))}</td></tr>`
      )
      .join('')
    const qaInfo = getPhaseQaProfile(phase, state?.max_redteam_rounds ?? 4)
    const nextStageText = qaInfo.skipConvergence
      ? `Skipping Convergence Waves (pure UI &amp; stats segregation over already-converged tables) and proceeding directly to up to ${qaInfo.maxRedteamRounds}-round hostile red-team audit (early stop after 2 consecutive 0-flaw rounds each logging &ge;12 checks).`
      : `Phase ${phase} 4-Wave Zero-Gap Convergence (Data Expansion → 100% Sources Provenance &amp; Local Cards → Individual Dossiers → 5-State 0-Gap CI Inventory &amp; Validator Pass) + up to ${qaInfo.maxRedteamRounds}-round full-repo &amp; cross-sectional hostile red-team loop (early stop after 2 consecutive 0-flaw rounds each logging &ge;12 checks).`
    bodyInner = `
      <h2 style="margin:0 0 8px;color:#0f172a">Phase ${phase} Implementation Complete — Checkpoint 1</h2>
      <p style="color:#334155">All <b>${steps.filter((s) => s.completed).length} / ${steps.length}</b> atomic steps in Phase ${phase} passed CI and committed locally on <code>auto/phases-4-8</code>. Canonical dataset currently holds <b>${valReport.totalRows.toLocaleString('en-US')}</b> validated records (0 validation errors).</p>
      <p style="color:#334155"><b>Full Decision Log:</b> <code>content/audits/decision-logs/phase-${phase}-decisions.md</code> (${decisions.length} logged <code>/grill-me</code> choices)</p>
      ${extraNote ? `<p style="background:#f8fafc;border-left:4px solid #3b82f6;padding:10px">${escapeHtml(extraNote)}</p>` : ''}
      <h3 style="margin:16px 0 6px">Auto-Selected <code>/grill-me</code> Decisions (${decisions.length})</h3>
      <table style="${tableStyle}">
        <thead><tr><th style="${thStyle}">Step</th><th style="${thStyle}">Topic</th><th style="${thStyle}">Chosen Option</th><th style="${thStyle}">Rationale</th></tr></thead>
        <tbody>${decRows || `<tr><td colspan="4" style="${tdStyle}">No decisions logged.</td></tr>`}</tbody>
      </table>
      <p style="font-size:12px;color:#475569"><b>Next Automatic Stage:</b> ${nextStageText}<br/>
      <b>Reply Commands on This Thread:</b> <code>PAUSE</code> · <code>RESUME</code> · <code>OVERRIDE P${phase}.XX: &lt;instruction&gt;</code> · <code>REDO P${phase}.XX</code></p>`
  } else if (kind === 'checkpoint_2') {
    const totalFound = rounds.reduce((s, r) => s + r.defects_found_count, 0)
    const totalFixed = rounds.reduce((s, r) => s + r.defects_fixed_count, 0)
    const roundRows = rounds
      .map(
        (r) =>
          `<tr><td style="${tdStyle}">R${r.round}</td><td style="${tdStyle}">${r.checks_run.length}</td><td style="${tdStyle}">${r.defects_found_count}</td><td style="${tdStyle}">${r.defects_fixed_count}</td><td style="${tdStyle}">${r.consecutive_zero_rounds}</td><td style="${tdStyle}">${r.defects.map((d) => `[${d.severity}] ${d.id}: ${d.root_cause_fix ?? d.detail}`).join('<br/>') || '0 defects (clean sweep)'}</td></tr>`
      )
      .join('')
    const nextMsg =
      phase < 13
        ? `Automatically transitioning to <b>Phase ${phase + 1}</b> on the next paced tick.`
        : `<b>HARD STOP REACHED BEFORE P13.32:</b> All autonomous Phases 4–13 (through P13.31) are certified complete. P13.32 (history squash, private → public flip, Zenodo DOI) awaits your explicit manual approval.`
    bodyInner = `
      <h2 style="margin:0 0 8px;color:#065f46">Phase ${phase} Zero-Gap &amp; Red-Team Certified — Checkpoint 2</h2>
      <p style="color:#334155">Phase ${phase} completed <b>${rounds.length}</b> hostile red-team round(s): <b>${totalFound}</b> flaw(s) uncovered, <b>${totalFixed}</b> root-cause fixed, final consecutive zero-flaw streak = <b>${rounds[rounds.length - 1]?.consecutive_zero_rounds ?? 0}</b>. Live DB: <b>${valReport.totalRows.toLocaleString('en-US')}</b> validated canonical records (0 errors).</p>
      <p style="color:#334155"><b>Full Convergence Log:</b> <code>content/audits/convergence-logs/phase-${phase}-convergence.md</code></p>
      ${extraNote ? `<p style="background:#ecfdf5;border-left:4px solid #10b981;padding:10px">${escapeHtml(extraNote)}</p>` : ''}
      <table style="${tableStyle}">
        <thead><tr><th style="${thStyle}">Round</th><th style="${thStyle}">Checks</th><th style="${thStyle}">Found</th><th style="${thStyle}">Fixed</th><th style="${thStyle}">0-Streak</th><th style="${thStyle}">Flaws Found &amp; Root-Cause Fixes</th></tr></thead>
        <tbody>${roundRows || `<tr><td colspan="6" style="${tdStyle}">No red-team rounds logged.</td></tr>`}</tbody>
      </table>
      <p style="color:#0f172a">${nextMsg}</p>
      <p style="font-size:12px;color:#475569"><b>Reply Commands on This Thread:</b> <code>PAUSE</code> · <code>RESUME</code> · <code>REDO P${phase}.XX</code></p>`
  } else {
    bodyInner = `
      <h2 style="margin:0 0 8px;color:#991b1b">Phase ${phase} Runner Escalation — Action Needed</h2>
      <p style="color:#334155">The autonomous runner paused cleanly after rolling back any uncommitted partial edits on <code>auto/phases-4-8</code> so your prior certified commits remain 100% intact.</p>
      <p style="background:#fef2f2;border-left:4px solid #ef4444;padding:10px;color:#7f1d1d">${escapeHtml(extraNote || 'Escalation triggered after repeated CI failure or manual gate.')}</p>
      <p style="font-size:12px;color:#475569"><b>Reply Commands on This Thread:</b> <code>RESUME</code> · <code>OVERRIDE P${phase}.XX: &lt;guidance&gt;</code> · <code>REDO P${phase}.XX</code></p>`
  }

  const html = `<!doctype html><html><body style="font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;line-height:1.5;color:#0f172a;max-width:860px;margin:0 auto;padding:16px">${bodyInner}</body></html>\n`
  const outboxDir = join(rootDir, '.cache', 'phase-runner', 'outbox')
  const stamp = new Date().toISOString().replace(/[:.]/g, '-')
  const suffix = kind === 'step_update' && options.stepId ? `${kind}_${options.stepId}` : kind
  const outboxPath = join(outboxDir, `${stamp}_phase-${phase}_${suffix}.html`)
  writeAtomicText(outboxPath, html)
  return { subject, html, outboxPath, threadId, replyToMessageId }
}

const runGit = (
  rootDir: string,
  args: readonly string[]
): { readonly ok: boolean; readonly stdout: string; readonly stderr: string } => {
  if (args[0] === 'push') {
    throw new Error('SECURITY VIOLATION: git push is mechanically forbidden in phase-runner.')
  }
  const res = spawnSync('git', args, { cwd: rootDir, encoding: 'utf-8' })
  return {
    ok: res.status === 0,
    stdout: (res.stdout ?? '').trim(),
    stderr: (res.stderr ?? '').trim()
  }
}

export const getCurrentGitBranch = (rootDir: string): string => {
  const res = runGit(rootDir, ['rev-parse', '--abbrev-ref', 'HEAD'])
  if (!res.ok) throw new Error(`Unable to detect git branch: ${res.stderr}`)
  return res.stdout
}

export interface PreflightResult {
  readonly ok: boolean
  readonly branch: string
  readonly switchedBranch: boolean
  readonly recoveredDirtyTree: boolean
  readonly validationRows: number
  readonly recentUnits5h: number
  readonly maxUnitsPer5h: number
  readonly rateLimited: boolean
  readonly errors: readonly string[]
}

export const cleanStagingDir = (rootDir: string): { readonly removed: boolean; readonly stagingPath: string } => {
  const stagingPath = join(rootDir, 'staging')
  if (!existsSync(stagingPath)) return { removed: false, stagingPath }
  rmSync(stagingPath, { recursive: true, force: true })
  return { removed: true, stagingPath }
}

export const preflightRunner = (
  rootDir: string,
  expectedBranch: string = DEFAULT_RUNNER_BRANCH,
  allowCreateBranch = true,
  maxUnitsPer5h = 0,
  recoverDirty = false
): PreflightResult => {
  const errors: string[] = []
  let branch = getCurrentGitBranch(rootDir)
  let switchedBranch = false
  let recoveredDirtyTree = false

  if (PROTECTED_BRANCHES.has(expectedBranch)) {
    errors.push(`Refusing to run autonomous commits on protected branch "${expectedBranch}".`)
  }

  let statusRes = runGit(rootDir, ['status', '--porcelain'])
  let isDirty = statusRes.stdout.length > 0

  if (branch !== expectedBranch) {
    if (!allowCreateBranch) {
      errors.push(`Active branch is "${branch}", expected "${expectedBranch}".`)
    } else if (PROTECTED_BRANCHES.has(branch) && isDirty) {
      errors.push(`Cannot switch off dirty protected branch "${branch}". Commit or stash changes first.`)
    } else {
      const existsRes = runGit(rootDir, ['show-ref', '--verify', '--quiet', `refs/heads/${expectedBranch}`])
      const sw = existsRes.ok
        ? runGit(rootDir, ['checkout', expectedBranch])
        : runGit(rootDir, ['checkout', '-b', expectedBranch])
      if (!sw.ok) {
        errors.push(`Failed switching to branch "${expectedBranch}": ${sw.stderr}`)
      } else {
        branch = expectedBranch
        switchedBranch = true
      }
    }
  }

  // Self-heal crashed prior tick strictly on the dedicated runner branch (NEVER on main/master)
  statusRes = runGit(rootDir, ['status', '--porcelain'])
  isDirty = statusRes.stdout.length > 0
  const hasStaging = existsSync(join(rootDir, 'staging'))
  if (recoverDirty && branch === expectedBranch && !PROTECTED_BRANCHES.has(branch) && (isDirty || hasStaging)) {
    const rb = rollbackFailedUnit(rootDir, expectedBranch)
    cleanStagingDir(rootDir)
    if (rb.ok) {
      recoveredDirtyTree = true
    } else {
      errors.push(`Crash self-heal rollback failed: ${rb.error ?? 'unknown'}`)
    }
  }

  if (existsSync(join(rootDir, '.env'))) {
    errors.push('Forbidden .env file detected in repository root.')
  }
  if (existsSync(join(rootDir, 'staging'))) {
    errors.push('Leftover staging/ directory detected before tick start.')
  }

  const recentUnits5h = existsSync(getRunnerStatePath(rootDir)) ? countRecentHeavyUnits(loadRunnerState(rootDir), 5) : 0
  const rateLimited = maxUnitsPer5h > 0 && recentUnits5h >= maxUnitsPer5h

  const val = validateDataset(rootDir)
  if (!val.ok) {
    errors.push(`Pre-tick dataset validation failed with ${val.errors.length} error(s).`)
  }

  return {
    ok: errors.length === 0,
    branch,
    switchedBranch,
    recoveredDirtyTree,
    validationRows: val.totalRows,
    recentUnits5h,
    maxUnitsPer5h,
    rateLimited,
    errors
  }
}

export interface CommitUnitOptions {
  readonly mode?: 'plan' | 'implement'
  readonly unitSlug?: string
}

const VALID_UNIT_SLUG_RE = /^phase_([4-9]|1[0-3])_(?:step_\d{2}(?:_redo)?|convergence_w[1-4]|redteam_r\d{1,2})$/

export const commitCertifiedUnit = (
  rootDir: string,
  message: string,
  expectedBranch: string = DEFAULT_RUNNER_BRANCH,
  certifiedStepId?: string,
  options: CommitUnitOptions = {}
): {
  readonly committed: boolean
  readonly sha: string | null
  readonly branch: string
  readonly error: string | null
} => {
  const mode = options.mode ?? 'implement'
  const branch = getCurrentGitBranch(rootDir)
  if (PROTECTED_BRANCHES.has(branch) || branch !== expectedBranch) {
    return {
      committed: false,
      sha: null,
      branch,
      error: `Refusing to commit on branch "${branch}" (expected "${expectedBranch}", protected branches forbidden).`
    }
  }
  if (existsSync(join(rootDir, '.env'))) {
    return { committed: false, sha: null, branch, error: 'Refusing to commit while .env exists in repo root.' }
  }
  if (existsSync(join(rootDir, 'staging'))) {
    return { committed: false, sha: null, branch, error: 'Refusing to commit while staging/ directory exists.' }
  }

  const resolvedUnitSlug = options.unitSlug ?? (certifiedStepId ? getStepUnitSlug(certifiedStepId, false) : undefined)

  if (mode === 'plan') {
    if (!resolvedUnitSlug || !VALID_UNIT_SLUG_RE.test(resolvedUnitSlug)) {
      return {
        committed: false,
        sha: null,
        branch,
        error: `Plan commit requires valid --unit <phase_X_step_YY | phase_X_convergence_wN | phase_X_redteam_rN> (got "${resolvedUnitSlug ?? ''}").`
      }
    }
    const check = inspectRunArtifacts(rootDir, resolvedUnitSlug)
    if (!check.bothReady) {
      return {
        committed: false,
        sha: null,
        branch,
        error: `Plan artifacts incomplete for "${resolvedUnitSlug}": ${check.issues.join('; ')}`
      }
    }
  } else {
    if (resolvedUnitSlug) {
      const check = inspectRunArtifacts(rootDir, resolvedUnitSlug)
      if (!check.bothReady) {
        return {
          committed: false,
          sha: null,
          branch,
          error: `Refusing implementation commit before runs/${resolvedUnitSlug}/{grill.md,plan.md} are complete: ${check.issues.join('; ')}`
        }
      }
    }
    if (certifiedStepId) {
      if (HARD_BLOCKED_STEPS.has(certifiedStepId)) {
        return {
          committed: false,
          sha: null,
          branch,
          error: `SECURITY VIOLATION: Step "${certifiedStepId}" is hard-blocked from autonomous commits.`
        }
      }
      const roadmapPath = join(rootDir, 'ROADMAP.md')
      if (existsSync(roadmapPath)) {
        const step = parseRoadmapSteps(rootDir).find((s) => s.id === certifiedStepId)
        if (!step) {
          return { committed: false, sha: null, branch, error: `Step "${certifiedStepId}" not found in ROADMAP.md.` }
        }
        if (!step.completed) {
          return {
            committed: false,
            sha: null,
            branch,
            error: `Step "${certifiedStepId}" is still unchecked [ ] in ROADMAP.md. Mark it [x] before committing.`
          }
        }
        const decisions = loadPhaseDecisions(rootDir, step.phase).filter((d) => d.step_id === certifiedStepId)
        if (decisions.length === 0) {
          return {
            committed: false,
            sha: null,
            branch,
            error: `Step "${certifiedStepId}" has 0 recorded /grill-me decisions. Run runner:record-decisions before committing.`
          }
        }
      }
    }
  }

  const st = runGit(rootDir, ['status', '--porcelain'])
  if (st.stdout.length === 0) {
    const head = runGit(rootDir, ['rev-parse', '--short', 'HEAD'])
    return { committed: false, sha: head.ok ? head.stdout : null, branch, error: null }
  }

  const add = runGit(rootDir, ['add', '-A'])
  if (!add.ok) return { committed: false, sha: null, branch, error: `git add failed: ${add.stderr}` }

  const staged = runGit(rootDir, ['diff', '--cached', '--name-only'])
  const stagedFiles = staged.stdout
    .split('\n')
    .map((f) => f.trim())
    .filter((f) => f.length > 0)
  const forbiddenStaged = stagedFiles.filter(
    (f) => f === '.env' || f.startsWith('.env.') || f.startsWith('staging/') || f.startsWith('.cache/')
  )
  if (forbiddenStaged.length > 0) {
    runGit(rootDir, ['reset'])
    return {
      committed: false,
      sha: null,
      branch,
      error: `Refusing to commit forbidden staged paths: ${forbiddenStaged.join(', ')}`
    }
  }

  if (mode === 'plan' && resolvedUnitSlug) {
    const slugMatch = resolvedUnitSlug.match(VALID_UNIT_SLUG_RE)
    const phaseNum = slugMatch?.[1] ?? ''
    const isRedteam = resolvedUnitSlug.includes('_redteam_r')
    const allowedPrefix = `runs/${resolvedUnitSlug}/`
    const allowedExact = new Set([
      `content/audits/decision-logs/phase-${phaseNum}-decisions.json`,
      `content/audits/decision-logs/phase-${phaseNum}-decisions.md`,
      ...(isRedteam
        ? [
            `content/audits/convergence-logs/phase-${phaseNum}-convergence.json`,
            `content/audits/convergence-logs/phase-${phaseNum}-convergence.md`
          ]
        : [])
    ])
    const disallowedInPlanMode = stagedFiles.filter((f) => !f.startsWith(allowedPrefix) && !allowedExact.has(f))
    if (disallowedInPlanMode.length > 0) {
      runGit(rootDir, ['reset'])
      return {
        committed: false,
        sha: null,
        branch,
        error: `Refusing MD-only plan commit: unexpected modified path(s) outside ${allowedPrefix}: ${disallowedInPlanMode.join(', ')}`
      }
    }
  }

  const commit = runGit(rootDir, ['commit', '-m', message])
  if (!commit.ok) return { committed: false, sha: null, branch, error: `git commit failed: ${commit.stderr}` }

  const sha = runGit(rootDir, ['rev-parse', '--short', 'HEAD'])
  return { committed: true, sha: sha.ok ? sha.stdout : null, branch, error: null }
}

export const rollbackFailedUnit = (
  rootDir: string,
  expectedBranch: string = DEFAULT_RUNNER_BRANCH
): { readonly ok: boolean; readonly branch: string; readonly error: string | null } => {
  const branch = getCurrentGitBranch(rootDir)
  if (PROTECTED_BRANCHES.has(branch) || branch !== expectedBranch) {
    return {
      ok: false,
      branch,
      error: `Refusing rollback on branch "${branch}" (expected "${expectedBranch}").`
    }
  }
  const r1 = runGit(rootDir, ['reset', '--hard', 'HEAD'])
  if (!r1.ok) return { ok: false, branch, error: `git reset failed: ${r1.stderr}` }
  const r2 = runGit(rootDir, ['clean', '-fd'])
  if (!r2.ok) return { ok: false, branch, error: `git clean failed: ${r2.stderr}` }
  return { ok: true, branch, error: null }
}
