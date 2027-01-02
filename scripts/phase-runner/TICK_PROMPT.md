# `ai-research` Autonomous Phase Runner — Two-Tick Master Runbook (`Phases 4 → 13`)

> **Execution Model (Strict Two-Tick `/grill-me` + `/plan` → Implementation)**: Every 2-minute lock-gated native Antigravity Scheduled Automation tick starts a fresh top-level conversation inside `/Users/nikdelvin/Projects/ai-research` and executes **EXACTLY ONE substage** returned by `bun run runner:next --json`:
> - **Tick 1 (MD-Only Planning / Audit Tick)**: Inspects `SPEC.md`, schemas, and live SQLite **read-only**, writes **`runs/<unit_slug>/grill.md`** FIRST and **`runs/<unit_slug>/plan.md`** SECOND using the templates in `scripts/phase-runner/templates/` (plus `defects.json` for red-team rounds), records `/grill-me` decisions, and commits **strictly MD-only** via `bun run runner:commit --mode plan --unit <unit_slug>`. Zero code, `data/`, or dossier mutations in Tick 1!
> - **Tick 2 (Fresh Isolated Implementation / Fixer Tick)**: Dispatched automatically on the next tick ONLY once **both** `runs/<unit_slug>/grill.md` AND `runs/<unit_slug>/plan.md` exist and pass `bun run runner:check-plan`. Reads both MD files verbatim, executes the locked plan, passes `bun run format && bun run ci`, commits locally on `auto/phases-4-8`, and delivers the threaded Gmail update (`notify_each_step: true`).
>
> **Quality Benchmark**: Replicate the exact scientific, provenance, zero-gap, and hostile-revalidation rigor that took Phase 2 (`0 / 17,985` `unfilled_gap`, `1,199/1,199` local `.md`) and Phase 3 (`0 / 1,306` `unfilled_gap`, `115/115` local `.md`, `33/33` zero-diff offline adapters, `52/52` red-team vectors = `0` defects) to completion. **Never cut corners, never fabricate data or synthetic hashes, and never weaken a test/validator to hide a defect.**
>
> **Hard Safety Invariants**:
> - **NEVER** execute **`P13.32`** (history squash, private → public flip, Zenodo DOI).
> - **NEVER** commit to `main` or `master`, and **NEVER** run `git push`. All local commits go strictly through `bun run runner:commit` on branch `auto/phases-4-8`.
> - **NEVER** bypass CAPTCHAs, Cloudflare challenges, proof-of-work gates, or paywalls. Record honest `unreported_reason` / `content_sha256: null` and continue.
> - **ALWAYS** release your overlap lock (`bun run runner:unlock --lock-id <LOCK_ID>`) before concluding on **every** exit path (success, skip, pause, rollback, or error).

---

## Step 0 — Acquire Atomic Overlap Lock (Mandatory First Command)

Run inside `/Users/nikdelvin/Projects/ai-research`:
```bash
bun run runner:lock --owner "scheduled-tick" --ttl-minutes 120 --json
```
- If exit code is **`2`** (`acquired: false`): another scheduled tick is still actively running. Report the active lock owner/timestamp concisely and **STOP immediately** (do NOT modify files or release the other tick's lock).
- If exit code is **`0`**: record `LOCK_ID = lock.lock_id`. You MUST run `bun run runner:unlock --lock-id <LOCK_ID>` before finishing this conversation.

---

## Step 1 — Branch, Crash Self-Heal & Baseline Preflight

```bash
bun run runner:preflight --branch auto/phases-4-8 --recover-dirty --json
```
- `--recover-dirty` automatically resets uncommitted half-written edits and leftover `staging/` strictly on `auto/phases-4-8` if a prior tick crashed or timed out (never touches `main`/`master`).
- If preflight still exits non-zero (e.g., dirty `main`, `.env` present, or invalid baseline dataset), release your lock (`bun run runner:unlock --lock-id <LOCK_ID>`) and stop loudly with the exact errors.

---

## Step 2 — Two-Way Gmail Directive Poll (`readonly` — Always Safe in Unattended Mode)

1. Run `bun run runner:status --json` to inspect `state.active_phase` (`N`) and `state.gmail_threads["<N>"]`.
2. Run bare `gmail` (NEVER pipe output to `grep`/`awk`; ALWAYS use `--max N`):
   ```bash
   gmail readonly search 'subject:"[ai-research] Phase <N>"' --max 5
   ```
3. If a thread matches, run `gmail readonly get-thread <THREAD_ID>` and check for any user reply newer than `last_processed_message_id`:
   - `PAUSE` → `bun run runner:set-state --patch '{"stage":"PAUSED_USER","pause_reason":"Paused via Gmail reply"}'`
   - `RESUME` → `bun run runner:set-state --patch '{"resume":true}'` *(restores exact pre-pause stage without losing progress)*
   - `OVERRIDE P<X>.<YY>: <instruction>` → `bun run runner:set-state --patch '{"overrides":{"P<X>.<YY>":"<instruction>"}}'`
   - `REDO P<X>.<YY>` → `bun run runner:set-state --patch '{"enqueue_redo":"P<X>.<YY>"}'`
   - `MUTE_STEPS` / `UNMUTE_STEPS` → `bun run runner:set-state --patch '{"notify_each_step":false|true}'`
4. Save `thread_id`, `last_message_id`, and `last_processed_message_id` into `gmail_threads["<N>"]` via `bun run runner:set-state`. Never fail a tick if Gmail returns 0 matches or is transiently unavailable.

---

## Step 3 — Resolve & Execute EXACTLY ONE Work Unit Substage

```bash
bun run runner:next --json
```
Inspect `kind` and `substage` (and `runArtifacts.unitSlug`), then follow the **single matching branch** below:

---

### Branch A: `paused` or `hard_stop_release_gate`
- Report the exact status/reason concisely.
- Run `bun run runner:unlock --lock-id <LOCK_ID>` and end immediately.

---

### Branch B1: `step` + `substage: "plan_and_grill"` (Tick 1 — MD-Only `/grill-me` & `/plan`)

**HARD CONSTRAINT: Write ONLY `runs/<unitSlug>/grill.md`, `runs/<unitSlug>/plan.md`, and the decision-log update via `runner:record-decisions`. DO NOT touch code, `data/`, `content/` dossiers, or `ROADMAP.md` in Tick 1!**

1. **Read-Only Orientation**:
   - Read `AGENTS.md` in full, the exact `<STEP_ID>` block (verifying `Depends On` prerequisites are `[x]`) in `ROADMAP.md`, ONLY the relevant section(s) of `SPEC.md`, the relevant Zod schemas in `packages/schema/src/`, and adjacent existing adapters/validators/tests for conventions.
   - Run read-only SQLite checks (`bun run stats`, `bun run query "..."`) to ground every design choice in live canonical state.
2. **Write `runs/<unitSlug>/grill.md` FIRST**:
   - Follow `scripts/phase-runner/templates/GRILL_TEMPLATE.md` verbatim.
   - Formulate **`2–5` genuine, high-leverage architectural, schema, inclusion, accounting, or falsification forks** (`Q1..Qk`), each with `>= 2` concrete options (`(Recommended)` first).
   - Auto-select `(Recommended)` — UNLESS `userOverride` is present in `runner:next`, in which case honor `userOverride` and mark `user_override_applied: true`.
3. **Write `runs/<unitSlug>/plan.md` SECOND**:
   - Follow `scripts/phase-runner/templates/PLAN_TEMPLATE.md` verbatim, aligning with `<STEP_ID>`'s tag (`[DATA]`, `[THEORY]`, `[EVIDENCE]`, `[AUDIT]`, `[DOSSIER]`, `[STATS]`, `[PAPER]`).
   - Incorporate every locked decision from `runs/<unitSlug>/grill.md` explicitly (`## Locked Decisions From grill.md`) with exact file paths, schemas, SQL views, validator passes, counter-evidence checks, and verification commands.
4. **Record `/grill-me` Decisions & Verify Plan Gate**:
   - Write the step's decisions JSON array (matching `grill.md` 1:1) to `.cache/phase-runner/tmp-decisions.json` and run:
     ```bash
     bun run runner:record-decisions --phase <N> --input .cache/phase-runner/tmp-decisions.json --json
     bun run runner:check-plan --unit <unitSlug> --json
     ```
5. **Strict MD-Only Commit & Exit (No Email Yet)**:
   - Commit via `--mode plan` *(mechanically rejects any staged edits outside `runs/<unitSlug>/` + `content/audits/decision-logs/`)!*
     ```bash
     bun run runner:commit --message "plan(<STEP_ID>): grill.md and plan.md" --branch auto/phases-4-8 --mode plan --unit <unitSlug> --json
     ```
   - Append `history` via `runner:set-state` (`action: "plan_and_grill"`, `step_or_round: "<STEP_ID>"`, `status: "ok"`, `commit_sha`, `note: "Wrote runs/<unitSlug>/{grill,plan}.md"`).
   - Release lock (`bun run runner:unlock --lock-id <LOCK_ID>`) and finish cleanly (Tick 2 will implement on the next tick).

---

### Branch B2: `step` + `substage: "implement"` (Tick 2 — Fresh Implementation Session)

1. **Read Locked Artifacts Verbatim**:
   - Read `AGENTS.md`, `runs/<unitSlug>/grill.md`, and `runs/<unitSlug>/plan.md` IN FULL before writing code. Obey every locked decision and guardrail unless live empirical data reveals a hard upstream contradiction (if so, document the deviation transparently in the dossier & commit note).
2. **Execute Stages 2–5 From `plan.md`**:
   - **Stage 2**: Build deterministic adapters/schemas/views/validators/tests; cache raw downloads strictly under `.cache/raw/<provider>/<YYYY-MM-DD>/` with exact SHA-256 hashes (honest `null` on WAF-403 hosts, NEVER bypass CAPTCHA/Cloudflare/WAF); preserve YAML comments; emit `PrismaScreeningLog`; test `0`-diff offline replay; merge via `bun run merge <run-id> --apply`.
   - **Stage 3**: Run `bun run build:db` and execute the live SQLite verification queries specified in `plan.md` to inspect row counts, nulls, distributions, outliers, and duplicates.
   - **Stage 4**: Cross-verify headline figures against `>= 1` independent primary source and document steelmanned counter-evidence.
   - **Stage 5**: Write complete, SQLite-anchored Markdown dossiers under `content/`; append verified empirical laws/paradoxes/falsified myths to `data/synthesis/findings.jsonl`; refine `SPEC.md` if contradicted; update `ATTRIBUTION.md`, `AGENTS.md` §6 quirks, and mark **`<STEP_ID>` as `[x]`** with date & empirical summary in `ROADMAP.md`.
   - Clean temporary staging:
     ```bash
     bun run runner:clean-staging --json
     ```
3. **Stage 6 — CI Gate (Max 2 Retries + Safe Rollback), Local Commit & Threaded Update**:
   - Run `bun run format && bun run ci`.
     - If it fails: diagnose root cause, fix (never weaken checks!), and retry up to **2 times**.
     - If attempt 3 still fails: run `bun run runner:rollback --branch auto/phases-4-8 --json`, render & deliver an `escalation` email (`runner:render-email --kind escalation`), set `stage: "PAUSED_ESCALATION"` via `runner:set-state`, release lock (`runner:unlock`), and stop.
   - Commit locally on `auto/phases-4-8` *(mechanically verifies `runs/<unitSlug>/{grill,plan}.md`, `[x]` in `ROADMAP.md`, and `>= 1` logged decision)*:
     ```bash
     bun run runner:commit --message "auto(<STEP_ID>): <concise title>" --branch auto/phases-4-8 --mode implement --unit <unitSlug> --step <STEP_ID> --json
     ```
   - **Short Per-Step Email Update (When `notifyEachStep` is `true` in `runner:next`)**:
     1. Render inline-CSS HTML onto the **same Phase `<N>` thread** (automatically links `runs/<unitSlug>/{grill,plan}.md`):
        ```bash
        bun run runner:render-email --kind step_update --phase <N> --step <STEP_ID> --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json
        ```
     2. Deliver via the **Gmail Delivery Helper** below (never fail tick on email issues).
     3. Persist `gmail_threads["<N>"]` (`subject`, `thread_id`, `last_message_id`, `last_step_sent_at`, `delivery_mode`) alongside `append_history` (`action: "step"`, `step_or_round: "<STEP_ID>"`, `status: "ok"`, `commit_sha`, `note`, plus `"shift_redo": true` if `isRedo`) via `runner:set-state`.
   - Release lock (`bun run runner:unlock --lock-id <LOCK_ID>`) and finish.

---

### Branch C: `checkpoint_1` (Phase `N` Implementation Complete — Pre-Convergence Report)

1. Render inline-CSS HTML Checkpoint 1 email:
   ```bash
   bun run runner:render-email --kind checkpoint_1 --phase <N> --json
   ```
2. Deliver on the Phase `<N>` thread via the **Gmail Delivery Helper** below.
3. Advance state via `runner:set-state` honoring `nextStage` from `bun run runner:next --json` (`"REDTEAM"` with `redteam_round: 1, consecutive_zero_rounds: 0` for Phase `12` which skips Convergence Waves; `"CONVERGENCE_W1"` for all other phases):
   - If `nextStage === "REDTEAM"`: `{ "stage": "REDTEAM", "redteam_round": 1, "consecutive_zero_rounds": 0 }`
   - Otherwise: `{ "stage": "CONVERGENCE_W1" }`
   - `gmail_threads["<N>"]`: `{ subject, thread_id, last_message_id, checkpoint1_sent_at: "<ISO>", delivery_mode }`
   - `append_history` entry for `checkpoint_1`.
4. Release lock (`runner:unlock --lock-id <LOCK_ID>`) and finish.

---

### Branch D: `convergence_wave` (`Wave 1..4` — Exact Phase 2/3 Zero-Gap Convergence Playbook)

Each Convergence Wave executes in **2 clean ticks** (`D1: plan_and_grill` → `D2: implement`) before advancing `stage → nextStage` (`CONVERGENCE_W2` → `CONVERGENCE_W3` → `CONVERGENCE_W4` → `REDTEAM`):

#### Branch D1: `convergence_wave` + `substage: "plan_and_grill"` (Tick 1 — Read-Only Forensic Pre-Scan + MD-Only Plan)
1. Read `scripts/phase-runner/templates/CONVERGENCE_PLAN_GRILL_TEMPLATE.md` for Wave `<wave>` (`1..4`).
2. Execute the Wave's **mandatory read-only SQL, filesystem, URL/SHA, and dossier pre-scans** against live `dist/ai-research.sqlite`, `data/`, and `content/`.
3. Write **`runs/phase_<N>_convergence_w<wave>/grill.md`** FIRST (resolving Wave scope, anti-cheating epistemic classification rules, and provenance cutoffs) and **`runs/phase_<N>_convergence_w<wave>/plan.md`** SECOND (concrete Gap Matrix / Sources Table / Dossier Checklist / 5-State Inventory & Validator Pass Blueprint).
4. Verify plan gate & commit **strictly MD-only**:
   ```bash
   bun run runner:check-plan --unit phase_<N>_convergence_w<wave> --json
   bun run runner:commit --message "plan(phase-<N>): convergence wave <wave> grill.md and plan.md" --branch auto/phases-4-8 --mode plan --unit phase_<N>_convergence_w<wave> --json
   ```
5. Append `history` (`action: "convergence_w<wave>_plan"`, `step_or_round: "W<wave>"`, `status: "ok"`, `commit_sha`) via `runner:set-state`, release lock, and exit cleanly (leaving `stage` at `CONVERGENCE_W<wave>` so Tick 2 implements!).

#### Branch D2: `convergence_wave` + `substage: "implement"` (Tick 2 — Execute Locked Convergence Wave)
Read `runs/phase_<N>_convergence_w<wave>/{grill.md,plan.md}` verbatim and execute the full wave:
- **Wave 1 (`CONVERGENCE_W1`)**: Close EVERY discovered data/entity/milestone/stub gap from the Forensic Gap Matrix using verified primary sources cached in `.cache/raw/`; keep all adapters `0`-diff offline replayable.
- **Wave 2 (`CONVERGENCE_W2`)**: Build/register `phase<N>-cards.ts` (+ unit tests): upgrade ALL Grade-D bare-root URLs (`pathname === '/'`) to dedicated primary URLs; live-capture & SHA-256-hash reachable URLs (honest `null` on WAF-403 hosts, zero synthetic SHAs, zero anti-bot bypass); fetch OpenAlex CC0 citations for ALL Phase `<N>` papers; achieve **`100.0%` local `.md` coverage** (verbatim OSI open-cards under `content/sources/open-cards/` with Pass `4a` disk-SHA parity and `0` staged file drift on offline replay + grounded `>= 200B` non-zero-linked digests under `content/sources/digests/`); protect enrichments via `preserveCanonicalSourceEnrichments()`.
- **Wave 3 (`CONVERGENCE_W3`)**: Author dedicated individual dossiers (retiring merged stubs, zero numerical drift vs. live SQLite, strict Goldwater/security/falsification compliance) + re-run analytical suites & synchronize `data/synthesis/findings.jsonl` and `mechanisms.yaml`.
- **Wave 4 (`CONVERGENCE_W4`)**: Build deterministic 5-state epistemic inventory (`packages/cli/src/phase<N>-inventory.ts`, `bun run inventory:phase<N>` outputting `.md`/`.csv`/`.json`/standalone `.html`), add permanent unit test `phase<N>-inventory.test.ts` mechanically locking **`unfilled_gap === 0`**, add new `validator.ts` Pass (`Pass 4s+` with negative tests in `pipeline.test.ts`), and synchronize ALL docs & FAIR versions (`README.md`, `SPEC.md`, `AGENTS.md`, `ATTRIBUTION.md`, `ROADMAP.md`, `CITATION.cff`, `Croissant` `0.<N>.0-phase<N>`, CLI header, staging table count).
- **Commit & Advance**: Run `bun run runner:clean-staging --json && bun run format && bun run ci` (up to 2 retries; rollback + escalate + pause on 3rd failure). Commit via:
  ```bash
  bun run runner:commit --message "auto(phase-<N>): convergence wave <wave> — <waveTitle>" --branch auto/phases-4-8 --mode implement --unit phase_<N>_convergence_w<wave> --json
  ```
  Advance `stage` → `nextStage` (`CONVERGENCE_W2..W4` or `REDTEAM` with `redteam_round: 1, consecutive_zero_rounds: 0`) + `append_history` (`action: "convergence_w<wave>"`) via `runner:set-state`, release lock, and finish.

---

### Branch E: `redteam_round` (Audit-First Two-Tick Hostile Red-Team — Round `r` of `maxRounds`: `2` for Phase 12 UI, `4` otherwise)

#### Mandatory Core Repo-Wide Regression Matrix (`V01–V12` — Execute EVERY Round)
- **`V01-ci-full`**: `bun run ci` exits `0` (`tsc`, `biome`, all `bun test` suites, `validate`, `build:db`, `export:parquet`).
- **`V02-offline-adapter-replay`**: Replay **100% of zero-auth adapters across Phases 2 through `N`** (`--offline --dry-run`) → verify BOTH `0` data diffs AND `0` staged file drift.
- **`V03-all-epistemic-inventories-zero-gap`**: Run `inventory:models`, `inventory:ring1b`, and every `inventory:phase<4..N>` → **`0` `unfilled_gap`** across ALL phases.
- **`V04-sqlite-integrity`**: `PRAGMA integrity_check` & `PRAGMA foreign_key_check` on `dist/ai-research.sqlite` → `ok` / `0` rows.
- **`V05-sql-views-and-fts5`**: Query `COUNT(*)` on EVERY `v_*` SQL view + run live `bun run search` FTS5 probes across every populated ring.
- **`V06-zero-orphan-source-md`**: Scan `content/sources/{open-cards,digests}/` vs `sources.jsonl` `local_path` → `0` orphans, `0` missing files *(note: `runs/` is an official tracked workflow directory, not source cards)*.
- **`V07-zero-broken-relative-links`**: Scan ALL `.md` files across root docs and `content/` for broken relative links → `0` broken links.
- **`V08-zero-encoding-and-control-chars`**: Scan ALL `data/` and authored `content/` for `U+FFFD` & disallowed control chars (`\x00-\x08\x0B\x0C\x0E-\x1F`) → `0` hits.
- **`V09-sha-and-provenance-hygiene`**: `0` synthetic SHAs, `0` Grade-D bare-root URLs on curated sources/dockets, `100%` disk SHA-256 parity on `full_markdown_snapshot` open-cards.
- **`V10-zero-unlinked-digests`**: `0` digests showing `Total Linked Rows: 0` or `< 200` bytes.
- **`V11-workspace-and-secret-hygiene`**: `staging/` absent, `.env` absent, `0` leaked secret tokens.
- **`V12-fair-and-doc-version-sync`**: `CITATION.cff`, `dist/croissant.json`, `README.md`, `SPEC.md`, `AGENTS.md`, `ROADMAP.md`, and CLI header agree on `0.<N>.0-phase<N>`, table/view counts, and headline canonical row counts.

#### Mandatory Rotating Deep-Forensic Cross-Sectional Lenses (`L1–L5` — At Least 2 Per Round, Orthogonal to Prior Round)
- **`L1-raw-cache-and-primary-truth`**: Inspect real `.cache/raw/` HTML `<title>`s & verbatim `open-cards/*.md` frontmatter licenses/table sums; verify `null`-SHA hosts are genuinely WAF/403 (not `404`).
- **`L2-cross-ring-reconciliation-and-math`**: Cross-check numbers in `content/` dossiers, `findings.jsonl`, `mechanisms.yaml`, and root docs 1:1 against SQLite; hunt double-counting, mixed cash-flow horizons, off-balance-sheet SPVs, and unit/order-of-magnitude errors.
- **`L3-temporal-legal-security-goldwater`**: Hunt pre-release temporal anomalies, metadata-only copyright compliance, defensive-only security compliance, Goldwater Rule / anti-doxxing compliance, EEE anti-contamination, and bidirectional falsification balance.
- **`L4-adapter-schema-and-validator-edges`**: Audit adapters for refresh clobber bugs, `preserveCanonicalSourceEnrichments()`, negative validator unit tests, `.strict()` enforcement, and YAML comment integrity.
- **`L5-adversarial-epistemic-and-statistical-stress`**: Try to falsify our own `findings.jsonl` conclusions; audit `unreported` / `undisclosed_proprietary` cells for lazy gap-hiding; probe novel defect classes absent from `priorRoundsSummary`.

#### Branch E1: `redteam_round` + `substage: "audit_and_plan"` (Tick 1 — Read-Only Hostile Audit + MD Plan)
1. Read `scripts/phase-runner/templates/REDTEAM_AUDIT_PLAN_TEMPLATE.md` and `priorRoundsSummary`.
2. Execute **read-only** ALL `V01–V12` vectors + at least **2 rotating deep lenses (`L1–L5`)** orthogonal to the previous round. **DO NOT edit repo code/data in Tick 1!**
3. Write `runs/phase_<N>_redteam_r<r>/grill.md`, `runs/phase_<N>_redteam_r<r>/plan.md`, and `runs/phase_<N>_redteam_r<r>/defects.json`, then verify:
   ```bash
   bun run runner:check-plan --unit phase_<N>_redteam_r<r> --json
   ```
4. **Branch on `defects_found_count`**:
   - **If `defects_found_count === 0` (Zero-Defect Fast Path — Skips Tick 2!)**:
     1. Write round JSON (`ci_passed: true`, `checks_run` containing all `>= 12` executed `V01–V12` + `L*` IDs) to `.cache/phase-runner/tmp-round.json` and run:
        ```bash
        bun run runner:record-round --phase <N> --input .cache/phase-runner/tmp-round.json --json
        ```
        *(Mechanically requires `>= 12` distinct `checks_run`, increments `consecutive_zero_rounds`, updates `content/audits/convergence-logs/phase-<N>-convergence.{json,md}`, and advances to `CHECKPOINT_2` once `consecutive_zero_rounds >= 2` or `round >= max_redteam_rounds` (default `4`: up to 3 fix rounds + 4th clean sweep).)*
     2. Commit MD + convergence log cleanly via:
        ```bash
        bun run runner:commit --message "auto(phase-<N>): red-team R<r> clean sweep (0 defects)" --branch auto/phases-4-8 --mode plan --unit phase_<N>_redteam_r<r> --json
        ```
     3. Append `history` (`action: "redteam_round"`, `step_or_round: "R<r>"`, `status: "ok"`, `commit_sha`) via `runner:set-state`, release lock, and finish!
   - **If `defects_found_count > 0` (Defects-Found Handoff to Fresh Isolated Tick 2 Fixer)**:
     1. Commit ONLY `runs/phase_<N>_redteam_r<r>/{grill.md,plan.md,defects.json}` via:
        ```bash
        bun run runner:commit --message "plan(phase-<N>): red-team R<r> audit & fix plan (<defects_found_count> defect(s))" --branch auto/phases-4-8 --mode plan --unit phase_<N>_redteam_r<r> --json
        ```
     2. Append `history` (`action: "redteam_audit"`, `step_or_round: "R<r>"`, `status: "ok"`, `commit_sha`) via `runner:set-state` (leaving `state.redteam_round` at `r` so Tick 2 fixes it!).
     3. Release lock and finish cleanly!

#### Branch E2: `redteam_round` + `substage: "fix"` (Tick 2 — Fresh Isolated Root-Cause Fixer Session)
1. Read `runs/phase_<N>_redteam_r<r>/grill.md`, `runs/phase_<N>_redteam_r<r>/plan.md`, and `runs/phase_<N>_redteam_r<r>/defects.json` verbatim.
2. Fix **EVERY** listed defect at its true root cause (NEVER weaken a check/test to hide a bug!), add targeted regression tests, refresh inventories (`--write`), clean staging (`bun run runner:clean-staging --json`), and pass `bun run format && bun run ci` (up to 2 retries; rollback + escalate + pause on 3rd failure).
3. Re-verify every failed vector from `plan.md`, write the completed round JSON (`defects_fixed_count`, `root_cause_fix` populated, `ci_passed: true`, full `checks_run`) to `.cache/phase-runner/tmp-round.json`, and run:
   ```bash
   bun run runner:record-round --phase <N> --input .cache/phase-runner/tmp-round.json --json
   ```
4. Commit fixes + updated `content/audits/convergence-logs/phase-<N>-convergence.{json,md}` atomically:
   ```bash
   bun run runner:commit --message "auto(phase-<N>): red-team R<r> root-cause fixes (<defects_fixed_count> fixed)" --branch auto/phases-4-8 --mode implement --unit phase_<N>_redteam_r<r> --json
   ```
5. Append `history` (`action: "redteam_round"`, `step_or_round: "R<r>"`, `status: "ok"`, `commit_sha`) via `runner:set-state`, release lock, and finish.

---

### Branch F: `checkpoint_2` (Phase `N` Certified Complete — Flaws Found/Fixed Report & Automatic Phase Transition)

1. Render inline-CSS HTML Checkpoint 2 email:
   ```bash
   bun run runner:render-email --kind checkpoint_2 --phase <N> --json
   ```
2. Deliver on the Phase `<N>` thread via the **Gmail Delivery Helper** below.
3. Advance state via `runner:set-state`:
   - Update `gmail_threads["<N>"]` (`checkpoint2_sent_at: "<ISO>"`, `delivery_mode`, `thread_id`, `last_message_id`).
   - If `phase < 13`: `active_phase: phase + 1, stage: "IMPLEMENTING", redteam_round: 1, consecutive_zero_rounds: 0`.
   - If `phase === 13`: `stage: "AWAITING_HUMAN_RELEASE_GATE"` (**HARD STOP before `P13.32`!**).
4. Release lock (`runner:unlock --lock-id <LOCK_ID>`) and finish.

---

## Gmail Delivery Helper (Same-Topic Threading + Unattended-Safe Send-or-Draft Fallback)

1. Always invoke bare `gmail` (never by script path) and ALWAYS pass `--html --body-file "<outboxPath>"`.
2. Reuse the **exact same Phase `<N>` email topic/thread** for all `step_update`, `checkpoint_1`, `checkpoint_2`, and `escalation` updates:
   - Check `replyToMessageId` from `runner:render-email --json` (or refresh via `gmail readonly search 'subject:"[ai-research] Phase <N>"' --max 5` if `null`).
3. **If a prior message ID `<MESSAGE_ID>` exists in the Phase `<N>` thread** (reply onto the same thread):
   ```bash
   gmail mutate reply --message "<MESSAGE_ID>" --to "nikdelvin.dev@gmail.com" --html --body-file "<outboxPath>"
   ```
   If blocked by `AGY_UNATTENDED` or policy, create a **threaded reply draft** on the same message:
   ```bash
   gmail mutate create-draft --message "<MESSAGE_ID>" --to "nikdelvin.dev@gmail.com" --html --body-file "<outboxPath>"
   ```
4. **If NO Phase `<N>` thread exists yet** (first email of Phase `<N>`):
   ```bash
   gmail mutate send --to "nikdelvin.dev@gmail.com" --subject "<subject>" --html --body-file "<outboxPath>"
   ```
   If blocked by `AGY_UNATTENDED` or policy, create a draft using the exact canonical Phase `<N>` `--subject`:
   ```bash
   gmail mutate create-draft --to "nikdelvin.dev@gmail.com" --subject "<subject>" --html --body-file "<outboxPath>"
   ```
5. Record `thread_id`, `last_message_id` (from the returned Gmail message/thread ID or a quick `readonly search`), and `delivery_mode` (`"sent"`, `"draft_unattended"`, or `"local_outbox_only"`) in `state.gmail_threads["<N>"]`. Every rendered HTML report is permanently archived under `.cache/phase-runner/outbox/`. Never fail a tick because of email delivery.
