# `ai-research` Autonomous Phase Runner — Single-Tick Runbook (`Phases 4 → 8`)

> **Execution Model**: Each 30-minute native Antigravity Scheduled Automation tick starts a fresh top-level conversation and executes **EXACTLY ONE atomic work unit** (`step`, `checkpoint_1`, `convergence`, `redteam_round`, or `checkpoint_2`), using deterministic state & git guards in `packages/cli/src/phase-runner.ts` (`bun run runner:*`).
> **Hard Safety Invariants**:
> - **NEVER** execute `P8.14` (history squash, private → public flip, Zenodo DOI).
> - **NEVER** commit to `main` or `master`, and **NEVER** run `git push`. All local commits go strictly through `bun run runner:commit` on branch `auto/phases-4-8`.
> - **NEVER** bypass CAPTCHAs, Cloudflare challenges, proof-of-work gates, or paywalls. Document honest `unreported_reason` / `content_sha256: null` and continue.
> - **ALWAYS** release the overlap lock (`bun run runner:unlock --lock-id <LOCK_ID>`) before ending the conversation, regardless of exit path.

---

## Step 0 — Acquire Atomic Overlap Lock (Mandatory First Action)

Run:
```bash
bun run runner:lock --owner "scheduled-tick" --ttl-minutes 90 --json
```
- If exit code is **`2`** (`acquired: false`), another scheduled tick is still actively running. Report the active lock owner/timestamp concisely and **STOP immediately** (do not modify any files or release the other tick's lock).
- If exit code is **`0`**, record `LOCK_ID = lock.lock_id`. You MUST execute `bun run runner:unlock --lock-id <LOCK_ID>` before finishing this tick on **every** exit branch (success, pause, rollback, or error).

---

## Step 1 — Branch, Crash Self-Heal & Baseline Preflight

Run:
```bash
bun run runner:preflight --branch auto/phases-4-8 --recover-dirty --json
```
- `--recover-dirty` automatically rolls back any half-written files or leftover `staging/` strictly on `auto/phases-4-8` if a prior tick crashed or timed out (never touches `main`/`master`).
- If preflight still exits non-zero (e.g., dirty `main`, `.env` present, or invalid baseline dataset), release your lock (`bun run runner:unlock --lock-id <LOCK_ID>`) and stop loudly with the exact preflight errors.

---

## Step 2 — Two-Way Gmail Directive Poll (`readonly`, Always Safe in Unattended Mode)

1. Run `bun run runner:status --json` to read `state.active_phase` (`N`) and `state.gmail_threads["<N>"]`.
2. Run bare `gmail` (NEVER pipe output to `grep`/`awk`; ALWAYS use `--max N`):
   ```bash
   gmail readonly search 'subject:"[ai-research] Phase <N>"' --max 5
   ```
3. If a thread exists, inspect it via `gmail readonly get-thread <THREAD_ID>` and check for any user reply newer than `last_processed_message_id`:
   - `PAUSE` → `bun run runner:set-state --patch '{"stage":"PAUSED_USER","pause_reason":"Paused via Gmail reply"}'`
   - `RESUME` → `bun run runner:set-state --patch '{"resume":true}'` *(restores exact pre-pause stage, never losing red-team progress or resending Checkpoint 1)*
   - `OVERRIDE P<X>.<YY>: <instruction>` → `bun run runner:set-state --patch '{"overrides":{"P<X>.<YY>":"<instruction>"}}'`
   - `REDO P<X>.<YY>` → `bun run runner:set-state --patch '{"enqueue_redo":"P<X>.<YY>"}'`
4. Persist `thread_id` and `last_processed_message_id` into `gmail_threads["<N>"]` via `bun run runner:set-state`. Never fail the tick if Gmail returns zero threads or is temporarily unreachable.

---

## Step 3 — Resolve & Execute EXACTLY ONE Work Unit

Run:
```bash
bun run runner:next --json
```
Inspect `kind` and follow the single matching branch below:

### Branch A: `paused` or `hard_stop_p8_14`
- Report the current status/reason concisely.
- Release lock (`bun run runner:unlock --lock-id <LOCK_ID>`) and finish immediately.

### Branch B: `step` (`P<X>.<YY>`)
Execute the full 6-Stage Scientific Loop from `AGENTS.md`:
1. **Orient**: Read `AGENTS.md`, the exact `P<X>.<YY>` block in `ROADMAP.md`, ONLY the relevant section(s) of `SPEC.md`, and the relevant Zod schema file(s) in `packages/schema/src/`.
2. **Autonomous `/plan` + `/grill-me`** *(never call `ask_question`)*:
   - Formulate `2–5` real architectural, schema, inclusion, or falsification questions for `P<X>.<YY>`, each with `>= 2` concrete options (`(Recommended)` first).
   - Select `(Recommended)` automatically — UNLESS `userOverride` is present in `runner:next`, in which case honor `userOverride` and set `user_override_applied: true`.
3. **Implement / Ingest (Stages 2–5)**:
   - Save raw downloads strictly in gitignored `.cache/raw/<provider>/<YYYY-MM-DD>/` with SHA-256 hashes; stage normalized diffs in `staging/`; emit `PrismaScreeningLog` records for ingestion sweeps.
   - Inspect live rows, counts, distributions, missingness, and outliers; cross-verify against independent primary sources and hunt steelmanned counter-evidence.
   - Write concise curated Markdown dossiers under `content/` for `[THEORY]`, `[EVIDENCE]`, `[DOSSIER]`, and `[AUDIT]` steps; append verified empirical laws, cross-ring paradoxes, or falsified myths to `data/synthesis/findings.jsonl`.
   - Update `ATTRIBUTION.md` if new providers were added, `AGENTS.md` Section 6 if new upstream technical quirks were discovered, and mark `P<X>.<YY>` as `[x]` with today's date and concise empirical summary in `ROADMAP.md`.
   - On external anti-bot/Cloudflare/WAF/missing-tool blockers: NEVER bypass. Document honest `unreported_reason` / `content_sha256: null`, record via `runner:set-state` (`append_blocker`), and continue.
   - After `bun run merge <run-id> --apply` succeeds, clean up temporary `staging/` safely via:
     ```bash
     bun run runner:clean-staging --json
     ```
4. **Record `/grill-me` Decisions**:
   - Write the step's decisions JSON array to `.cache/phase-runner/tmp-decisions.json` (each object conforming to `DecisionRecordSchema`: `step_id`, `phase`, `recorded_at`, `question_id`, `topic`, `question`, `options`, `recommended_option`, `chosen_option`, `rationale`, `reversibility`, `affected_files`, `user_override_applied`).
   - Run:
     ```bash
     bun run runner:record-decisions --phase <N> --input .cache/phase-runner/tmp-decisions.json --json
     ```
5. **CI Gate (Max 2 Retries + Safe Rollback)**:
   - Run `bun run format && bun run ci`.
   - If it fails, diagnose and fix the root cause (up to 2 retries).
   - If attempt 3 still fails:
     1. Run `bun run runner:rollback --branch auto/phases-4-8 --json`.
     2. Render escalation email: `bun run runner:render-email --kind escalation --phase <N> --note "<concise failure summary>" --json`.
     3. Deliver escalation via the Gmail Delivery Helper below.
     4. Pause runner: `bun run runner:set-state --patch '{"stage":"PAUSED_ESCALATION","pause_reason":"<step> failed CI after 2 retries","append_history":{"timestamp":"<ISO>","phase":<N>,"action":"step","step_or_round":"<STEP_ID>","status":"rolled_back","commit_sha":null,"total_tokens":null,"note":"Rolled back after CI failure"}}'`.
     5. Release lock (`bun run runner:unlock --lock-id <LOCK_ID>`) and stop.
6. **Commit & Record State**:
   - Commit locally on `auto/phases-4-8` with `--step <STEP_ID>` (mechanically verifies `[x]` in `ROADMAP.md` AND `>= 1` logged `/grill-me` decision before committing):
     ```bash
     bun run runner:commit --message "auto(<STEP_ID>): <concise title>" --branch auto/phases-4-8 --step <STEP_ID> --json
     ```
   - Update history via `runner:set-state` (include `"shift_redo": true` if `isRedo` was true).
   - Release lock (`bun run runner:unlock --lock-id <LOCK_ID>`) and summarize what was completed.

### Branch C: `checkpoint_1` (Phase `N` Implementation Done — Pre-Convergence Report)
1. Render inline-CSS HTML email:
   ```bash
   bun run runner:render-email --kind checkpoint_1 --phase <N> --json
   ```
2. Deliver via the **Gmail Delivery Helper** below (`to: nikdelvin.dev@gmail.com`).
3. Advance state via `bun run runner:set-state` setting:
   - `stage: "CONVERGENCE"`
   - `gmail_threads["<N>"]`: `{ subject, thread_id, checkpoint1_sent_at: "<ISO>", delivery_mode }`
   - `append_history` entry for `checkpoint_1`.
4. Release lock and finish.

### Branch D: `convergence` (Phase `N` Zero-Gap Convergence Pass)
Replicate the exact Phase 2–3 Zero-Gap Convergence Playbook for Phase `N`:
1. Audit every new table, entity, source, dossier, and metric created in Phase `N`.
2. Build or extend a deterministic 5-state epistemic coverage inventory (`populated | not_applicable | undisclosed_proprietary | unreported | unfilled_gap`) + HTML explorer + unit test mechanically locking `unfilled_gap === 0`.
3. Achieve `100%` local `.md` source coverage (verbatim OSI open-cards under `content/sources/open-cards/` with Pass `4a` SHA-256 parity + grounded analytical digests under `content/sources/digests/`), upgrade bare-root Grade-D URLs to dedicated primary URLs, verify live SHA-256 hashes (`null` on WAF-blocked hosts — zero synthetic hashes), and fetch OpenAlex CC0 citation counts for new papers.
4. Add a new validation Pass in `packages/cli/src/validator.ts` mechanically locking Phase `N` invariants, and verify `0`-diff offline replay across all zero-auth adapters.
5. Synchronize `README.md`, `SPEC.md`, `AGENTS.md`, `ATTRIBUTION.md`, `ROADMAP.md`, `CITATION.cff`, and `dist/croissant.json` version metadata.
6. Run `bun run format && bun run ci` (up to 2 retries; rollback + escalate + pause on 3rd failure).
7. Commit locally: `bun run runner:commit --message "auto(phase-<N>): zero-gap convergence pass" --branch auto/phases-4-8 --json`.
8. Advance state via `runner:set-state`: `stage: "REDTEAM"`, `redteam_round: 1`, `consecutive_zero_rounds: 0`, `append_history`.
9. Release lock and finish.

### Branch E: `redteam_round` (Hostile Independent Peer-Review Round `r` of `10`)
1. Adopt a brutally hostile, skeptical scientific referee posture auditing Phase `N` (plus all prior Phase `1..N-1` invariants):
   - Automated sweeps: `bun run ci`, offline `0`-diff replay of zero-auth adapters, SQLite `PRAGMA integrity_check`, all SQL views & FTS5 queries, orphan/broken link/SHA/license/Unicode/control-char checks, all zero-gap inventory tests.
   - Deep manual forensic audit: inspect real cached raw files, real `.md` dossiers/open-cards/digests, raw JSONL rows, cross-table sums, unit/order-of-magnitude sanity, temporal consistency, double-counting traps, and **NEW orthogonal defect classes not yet tested in `priorRoundsSummary`**.
2. If `defects_found_count > 0`:
   - Spawn a fresh subagent via `invoke_subagent(TypeName="self", Role="Phase <N> Red-Team R<r> Fixer", Prompt=...)` with the exact defect list so fixing executes in clean isolated context. Require root-cause fixes (NEVER weaken a check/test to hide a defect!), regression tests, refreshed inventories/DB, clean staging (`bun run runner:clean-staging`), and green `bun run format && bun run ci`.
   - Verify `bun run ci` exits `0` (up to 2 retries; rollback + escalate + pause on 3rd failure).
3. Write round JSON to `.cache/phase-runner/tmp-round.json` (conforming to `RedteamRoundRecordSchema` excluding `phase` and `consecutive_zero_rounds`, with `ci_passed: true`) and run:
   ```bash
   bun run runner:record-round --phase <N> --input .cache/phase-runner/tmp-round.json --json
   ```
   *(Automatically increments `consecutive_zero_rounds` on 0-flaw CI-passing rounds, resets to 0 on any flaw, updates `content/audits/convergence-logs/phase-<N>-convergence.{json,md}`, and advances `stage` → `"CHECKPOINT_2"` once `consecutive_zero_rounds >= 2` OR `round === 10`.)*
4. Commit both any root-cause fixes AND the updated `content/audits/convergence-logs/phase-<N>-convergence.{json,md}` cleanly in one atomic local commit (leaving a 100% clean working tree on both defect and clean rounds!):
   ```bash
   bun run runner:commit --message "auto(phase-<N>): red-team R<r> (<defects_found_count> found, <defects_fixed_count> fixed)" --branch auto/phases-4-8 --json
   ```
5. Append `history` via `runner:set-state`, release lock, and finish.

### Branch F: `checkpoint_2` (Phase `N` Certified Complete — Flaws Found/Fixed Report & Transition)
1. Render inline-CSS HTML email:
   ```bash
   bun run runner:render-email --kind checkpoint_2 --phase <N> --json
   ```
2. Deliver via the **Gmail Delivery Helper** below.
3. Advance state via `runner:set-state`:
   - Update `gmail_threads["<N>"]` (`checkpoint2_sent_at: "<ISO>"`, `delivery_mode`, `thread_id`).
   - If `phase < 8`: `active_phase: phase + 1, stage: "IMPLEMENTING", redteam_round: 1, consecutive_zero_rounds: 0`.
   - If `phase === 8`: `stage: "AWAITING_HUMAN_RELEASE_GATE"` (**HARD STOP before `P8.14`!**).
4. Release lock and finish.

---

## Gmail Delivery Helper (Unattended-Safe Send-or-Draft Fallback)

1. Always use bare `gmail` and ALWAYS pass `--html --body-file "<outboxPath>"`.
2. First try sending (or replying if `thread_id` / `last_processed_message_id` is present):
   ```bash
   gmail mutate send --to "nikdelvin.dev@gmail.com" --subject "<subject>" --html --body-file "<outboxPath>"
   ```
3. If `mutate send` / `mutate reply` is rejected because `AGY_UNATTENDED` is set (standard Antigravity unattended-automation security boundary) or policy-blocked, **immediately fall back to creating a Gmail Draft** (which IS allowed in unattended mode):
   ```bash
   gmail mutate create-draft --to "nikdelvin.dev@gmail.com" --subject "<subject>" --html --body-file "<outboxPath>"
   ```
   Record `delivery_mode: "draft_unattended"` (or `"sent"` when sent, `"local_outbox_only"` if both fail). The HTML report is ALWAYS archived under `.cache/phase-runner/outbox/`. Never fail a tick because of email delivery.
