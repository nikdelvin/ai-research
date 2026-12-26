# `ai-research` Autonomous Phase Runner — Master Single-Tick Runbook (`Phases 4 → 8`)

> **Execution Model**: Every 30-minute native Antigravity Scheduled Automation tick starts a fresh top-level `pro` conversation inside `/Users/nikdelvin/Projects/ai-research` and executes **EXACTLY ONE atomic work unit** (`step`, `checkpoint_1`, `convergence_wave` `1..4`, `redteam_round` `1..10`, or `checkpoint_2`), backed by deterministic state, lock, validation, and git guards in `packages/cli/src/phase-runner.ts` (`bun run runner:*`).
>
> **Quality Benchmark**: Replicate the exact scientific, provenance, zero-gap, and hostile-revalidation rigor that took Phase 2 (`0 / 17,985` `unfilled_gap`, `1,199/1,199` local `.md`) and Phase 3 (`0 / 1,306` `unfilled_gap`, `115/115` local `.md`, `33/33` zero-diff offline adapters, `52/52` red-team vectors = `0` defects) to completion. **Never cut corners, never fabricate data or synthetic hashes, and never weaken a test/validator to hide a defect.**
>
> **Hard Safety Invariants**:
> - **NEVER** execute **`P8.14`** (history squash, private → public flip, Zenodo DOI).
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

## Step 3 — Resolve & Execute EXACTLY ONE Work Unit

```bash
bun run runner:next --json
```
Dispatch strictly on `kind`:

---

### Branch A: `paused` or `hard_stop_p8_14`
- Report the exact status/reason concisely.
- Run `bun run runner:unlock --lock-id <LOCK_ID>` and end immediately.

---

### Branch B: `step` (`P<X>.<YY>`) — Full 6-Stage Scientific Loop

Execute EVERY stage of the `AGENTS.md` + `STEP_PROMPT_TEMPLATE.md` methodology:

1. **Stage 1 — Clean-Session Orient & Autonomous `/plan` + `/grill-me`** *(never call `ask_question`)*:
   - Read `AGENTS.md` in full, the exact `P<X>.<YY>` block (and verify its `Depends On` steps are `[x]`) in `ROADMAP.md`, ONLY the relevant section(s) of `SPEC.md`, the relevant Zod schemas in `packages/schema/src/`, and adjacent existing adapters/validators/tests for conventions.
   - Formulate **`2–5` real, high-leverage architectural, schema, inclusion, accounting, or falsification questions** for `P<X>.<YY>` (never trivial filler), each with `>= 2` concrete options (`(Recommended)` first).
   - Auto-select `(Recommended)` — UNLESS `userOverride` is present in `runner:next`, in which case honor `userOverride` and mark `user_override_applied: true`.

2. **Stage 2 — Deterministic Implementation / Ingestion into `.cache/raw/` & `staging/`**:
   - Follow all `AGENTS.md` Section 4 guardrails (strict metadata-only for copyrighted/shadow corpora, permissive SPDX allowlist for `full_markdown_snapshot`, EEE anti-contamination, defensive-only AI security [zero exploit/jailbreak/CBRN payloads], Goldwater Rule & zero PII for Ring 3B `data/people/`, strict `E1–E5` citations, append-only temporal immutability, non-investment-advice).
   - Cache all raw HTTP/API/filing responses strictly under gitignored `.cache/raw/<provider>/<YYYY-MM-DD>/` with exact SHA-256 hashes (NEVER fabricate synthetic hashes; set `content_sha256: null` honestly on WAF-403 hosts).
   - Register any new adapter in `packages/pipeline/src/index.ts`, rate-limit in `rate-limiter.ts`, table policy in `staging.ts`, schema in `packages/schema/src/manifest.ts`, SQL views in `packages/cli/src/db-builder.ts`, and invariant checks in `packages/cli/src/validator.ts`. Preserve existing YAML comments when editing `.yaml` registries.
   - Emit `PrismaScreeningLog` records for ingestion sweeps, write unit tests covering parsers, invariants, and **`0`-diff offline replay** (`--offline --dry-run`), and merge via `bun run merge <run-id> --apply`.

3. **Stage 3 — Live Data & Anomaly Inspection**:
   - Run `bun run build:db` and execute real read-only SQL queries (`bun run query "<sql>"`) against `dist/ai-research.sqlite` verifying row counts, distributions, missingness, min/max outliers, null rates, and duplicates. Fix any real data bug immediately before continuing.

4. **Stage 4 — Independent Cross-Verification & Steelmanned Counter-Evidence**:
   - Triangulate headline figures against `>= 1` independent primary source or published reference prior.
   - Actively hunt and document **steelmanned counter-evidence / alternative interpretations / methodological caveats** (mandatory on `[THEORY]`, `[EVIDENCE]`, `[DOSSIER]`, and `[AUDIT]` steps).

5. **Stage 5 — Dossiers, Synthesis Ledger, Docs & `ROADMAP.md`**:
   - Write complete, SQLite-anchored Markdown dossiers under `content/` (never thin stubs; every cited figure must match live `dist/ai-research.sqlite`).
   - Whenever the step establishes a verified empirical law, cross-ring paradox, or falsified myth anchored to primary `source_ids`, append a structured entry to `data/synthesis/findings.jsonl` (and update `data/synthesis/mechanisms.yaml` where applicable).
   - If empirical data contradicts a hypothesis in `SPEC.md`, refine `SPEC.md` explicitly.
   - Update `ATTRIBUTION.md` for every new provider, `AGENTS.md` Section 6 for every verified upstream technical quirk, and check off **`P<X>.<YY>` as `[x]`** with today's date and concise empirical summary in `ROADMAP.md` (updating the Phase progress header counts).
   - On external anti-bot/Cloudflare/WAF/missing-tool blockers: NEVER bypass. Document honest `unreported_reason` / `content_sha256: null`, record via `runner:set-state` (`append_blocker`), and continue.
   - Clean temporary `staging/` safely:
     ```bash
     bun run runner:clean-staging --json
     ```

6. **Stage 6 — Record `/grill-me` Decisions, Pass CI (Max 2 Retries), Local Commit**:
   - Write the step's decisions JSON array to `.cache/phase-runner/tmp-decisions.json` (each item matching `DecisionRecordSchema`: `step_id`, `phase`, `recorded_at`, `question_id`, `topic`, `question`, `options`, `recommended_option`, `chosen_option`, `rationale`, `reversibility`, `affected_files`, `user_override_applied`) and run:
     ```bash
     bun run runner:record-decisions --phase <N> --input .cache/phase-runner/tmp-decisions.json --json
     ```
   - Run `bun run format && bun run ci`.
     - If it fails: diagnose root cause, fix (never weaken checks!), and retry up to **2 times**.
     - If attempt 3 still fails: run `bun run runner:rollback --branch auto/phases-4-8 --json`, render & deliver an `escalation` email (`runner:render-email --kind escalation`), set `stage: "PAUSED_ESCALATION"` via `runner:set-state`, release lock (`runner:unlock`), and stop.
   - Commit locally on `auto/phases-4-8` with `--step <STEP_ID>` *(mechanically verifies `[x]` in `ROADMAP.md` AND `>= 1` logged `/grill-me` decision)*:
     ```bash
     bun run runner:commit --message "auto(<STEP_ID>): <concise title>" --branch auto/phases-4-8 --step <STEP_ID> --json
     ```
   - **Short Per-Step Email Update (When `notifyEachStep` is `true` in `runner:next` / `state.notify_each_step`)**:
     1. Render a concise inline-CSS HTML update onto the **same Phase `<N>` email topic**:
        ```bash
        bun run runner:render-email --kind step_update --phase <N> --step <STEP_ID> --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json
        ```
     2. Deliver on the **same Phase `<N>` Gmail thread** via the **Gmail Delivery Helper** below (never fail the tick if email delivery fails).
     3. Save `gmail_threads["<N>"]` (`subject`, `thread_id`, `last_message_id`, `last_step_sent_at`, `delivery_mode`) alongside `append_history` in `runner:set-state`.
   - Append `history` via `runner:set-state` (`action: "step"`, `step_or_round: "<STEP_ID>"`, `status: "ok"`, `commit_sha`, `note`, include `"shift_redo": true` if `isRedo`).
   - Run `bun run runner:unlock --lock-id <LOCK_ID>` and summarize results.

---

### Branch C: `checkpoint_1` (Phase `N` Implementation Complete — Pre-Convergence Report)

1. Render inline-CSS HTML Checkpoint 1 email (summarizing all completed steps + all auto-selected `/grill-me` decisions):
   ```bash
   bun run runner:render-email --kind checkpoint_1 --phase <N> --json
   ```
2. Deliver via the **Gmail Delivery Helper** below (`to: nikdelvin.dev@gmail.com`).
3. Advance state via `runner:set-state`:
   - `stage: "CONVERGENCE_W1"`
   - `gmail_threads["<N>"]`: `{ subject, thread_id, checkpoint1_sent_at: "<ISO>", delivery_mode }`
   - `append_history` entry for `checkpoint_1`.
4. Release lock (`runner:unlock --lock-id <LOCK_ID>`) and finish.

---

### Branch D: `convergence_wave` (`Wave 1..4` — Exact Phase 2/3 Zero-Gap Convergence Playbook)

Each of the 4 Convergence Waves executes in its own fresh session, passes `bun run format && bun run ci`, commits locally on `auto/phases-4-8`, and advances `stage` to `nextStage` (`CONVERGENCE_W2` → `CONVERGENCE_W3` → `CONVERGENCE_W4` → `REDTEAM`):

#### Wave 1 (`CONVERGENCE_W1`) — Forensic Gap Pre-Scan & Deep Data / Entity Expansion
1. Run a comprehensive SQL + filesystem forensic pre-scan across EVERY table, registry, adapter, milestone, finding, and metric touched in Phase `N`:
   - Identify missing key entities (models, orgs, SPOF nodes, companies/SPVs, robotics OEMs, key figures, dockets, security audits, historical benchmarks, milestones, cross-ring mechanisms) compared to `SPEC.md` and `ROADMAP.md`.
   - Identify null quantitative columns where public primary data genuinely exists (never inventing numbers; fetch from verified primary APIs/filings/papers).
   - Identify thin/corrupt descriptions, non-English stubs, unlinked rows, and missing Phase `N` entries in `data/observations/milestones.jsonl` & `data/synthesis/findings.jsonl`.
2. Close EVERY discovered empirical data gap cleanly using verified primary sources cached in `.cache/raw/`, update adapters so offline replay stays `0`-diff, clean staging (`runner:clean-staging`), run `bun run format && bun run ci`, commit via `runner:commit --message "auto(phase-<N>): convergence wave 1 — deep data & entity expansion"`, advance `stage: "CONVERGENCE_W2"`, and unlock.

#### Wave 2 (`CONVERGENCE_W2`) — `100%` Phase `N` Sources Inventory & Cryptographic Provenance (`phase<N>-cards.ts`)
Mirror Phase 2's `model-cards.ts` and Phase 3's `ring1b-cards.ts` to bring **100.0% of Phase `N` `PrimarySource` records** to Grade A–C provenance:
1. Build and register deterministic adapter `phase<N>-cards.ts` (with unit tests in `packages/pipeline/test/phase<N>-cards.test.ts`):
   - **Grade-D URL Upgrade**: Replace EVERY bare-root homepage URL (`pathname === '/'`) on curated Phase `N` sources with the exact dedicated primary filing/docket/paper/report URL (`0` Grade-D/E/F curated sources).
   - **Honest Live HTTP Capture & Zero-Synthetic-SHA**: Fetch every reachable curated Phase `N` URL into `.cache/raw/phase<N>-cards/<YYYY-MM-DD>/` and store its exact cryptographic SHA-256. For any host returning `403`/WAF/anti-bot challenge (NEVER bypass), set `content_sha256: null` honestly and record `capture_status` in the digest.
   - **Live OpenAlex CC0 Paper Citations**: Populate real `citation_count` and `citation_velocity_per_yr` via zero-auth `api.openalex.org/works` for ALL Phase `N` arXiv/DOI papers.
   - **`100.0%` Local `.md` Coverage (`0` `metadata_only` stubs left)**:
     - Commit verbatim `full_markdown_snapshot` open-cards under `content/sources/open-cards/` ONLY for OSI/CC permissive SPDX licenses (Pass `4a` byte-for-byte SHA-256 matched; check existing disk SHA before staging so offline replay has **`0` staged file drift**!).
     - Render deterministic, grounded, strictly factual analytical Markdown digests (`>= 200` bytes, real linked canonical row counts > `0`, zero copied copyrighted prose) under `content/sources/digests/` for every remaining Phase `N` source (`storage_mode: 'structured_digest_only'`, Pass `4a.2` compliant).
   - Ensure `preserveCanonicalSourceEnrichments()` protects all enriched fields/SHAs so **ALL zero-auth adapters across Phases 2..`N` replay offline with exact `0` diffs and `0` file drift**.
2. Clean staging (`runner:clean-staging`), run `bun run format && bun run ci`, commit via `runner:commit --message "auto(phase-<N>): convergence wave 2 — 100% sources provenance & local cards"`, advance `stage: "CONVERGENCE_W3"`, and unlock.

#### Wave 3 (`CONVERGENCE_W3`) — Individual Entity Dossiers & Analytical / Cross-Ring Re-Sync
1. Audit every `content/` directory targeted by Phase `N` (`content/models/`, `content/infra/`, `content/economics/`, `content/security/`, `content/robotics/`, `content/people/`, `content/history/`, `content/geopolitics/`, `content/papers/`, etc.):
   - Replace any merged/placeholder stubs with complete, dedicated individual dossiers anchored 1:1 to live `dist/ai-research.sqlite` queries (`0` numerical drift).
   - Enforce strict ring-specific standards (Goldwater Rule & zero PII in `content/people/`, defensive-only in `content/security/`, bidirectional falsification in `content/audits/`, primary `source_ids` on every claim).
2. Re-run all relevant analytical scripts (`bun run analyze:ring1a`, `bun run analyze:fields`, and any Phase `N` analysis engines) and synchronize `data/synthesis/findings.jsonl` and `data/synthesis/mechanisms.yaml` with updated live numbers.
3. Run `bun run format && bun run ci`, commit via `runner:commit --message "auto(phase-<N>): convergence wave 3 — individual dossiers & analytical sync"`, advance `stage: "CONVERGENCE_W4"`, and unlock.

#### Wave 4 (`CONVERGENCE_W4`) — 5-State Epistemic Inventory (`0 unfilled_gap` CI Lock), Validator Pass & Doc/FAIR Version Sync
1. Build deterministic 5-state epistemic coverage inventory CLI (`packages/cli/src/phase<N>-inventory.ts`, wired as `bun run inventory:phase<N> [--json] [--write] [--html <path>]` in `index.ts` & `package.json`), auditing EVERY domain/entity/column introduced in Phase `N` (including Phase `N` `PrimarySource`s provenance/local `.md`/SHA/citations) under the strict 5-state taxonomy:
   - `populated | not_applicable | undisclosed_proprietary | unreported | unfilled_gap`
   - **Strict Anti-Cheating Rule**: NEVER hide a real missing value under `undisclosed_proprietary` (restricted strictly to genuinely private/commercial non-disclosures) or `unreported` (MUST carry an explicit specific `unreported_reason` code after checking primary records). Any Grade-D/E/F curated URL, missing local `.md`, synthetic SHA, corrupt/stub summary, or unlinked required dossier MUST classify as **`unfilled_gap`**!
   - Emit `content/audits/phase-<N>-coverage-inventory.md` AND `dist/views/phase-<N>-coverage-inventory.{csv,json,html}` (searchable, filterable multi-tab standalone HTML explorer matching `model-coverage-inventory.html` & `ring1b-coverage-inventory.html`).
   - Add permanent unit test `packages/cli/test/phase<N>-inventory.test.ts` mechanically asserting **`unfilled_gap === 0`** (while existing `model-inventory.test.ts` and `ring1b-inventory.test.ts` continue asserting `0` prior-phase gaps!).
2. Add a new deterministic validation Pass (`Pass 4s`, `4t`, `4u`, …) in `packages/cli/src/validator.ts` (+ negative tests in `packages/cli/test/pipeline.test.ts`) mechanically locking all Phase `N` domain, provenance, FK, temporal, and guardrail invariants.
3. Synchronize ALL repo-wide documentation and FAIR release metadata to `0.<N>.0-phase<N>`:
   - `README.md`, `SPEC.md`, `AGENTS.md`, `ATTRIBUTION.md`, `ROADMAP.md`, `CITATION.cff`, `packages/schema/src/manifest.ts` (`Croissant` version), `packages/cli/src/index.ts` CLI header, `packages/pipeline/src/staging.ts` table count.
4. Run `bun run format && bun run ci` (up to 2 retries; rollback + escalate + pause on 3rd failure).
5. Commit via `runner:commit --message "auto(phase-<N>): convergence wave 4 — 0-gap inventory, validator pass & doc sync"`, advance state via `runner:set-state` (`stage: "REDTEAM"`, `redteam_round: 1`, `consecutive_zero_rounds: 0`, `append_history`), and unlock.

---

### Branch E: `redteam_round` (Hostile Full-Repo & Full-Phase Cross-Sectional Audit — Round `r` of `10`)

Adopt a **brutally skeptical, adversarial independent peer-reviewer posture**. Assume subtle bugs, license mismatches, stale prose counts, double-counting, synthetic SHAs, broken links, and encoding corruptions ARE hiding in the repo until empirically disproven.

#### 1. Mandatory Core Repo-Wide Regression Matrix (`V01–V12` — Execute EVERY Round)
Record every executed check ID in `checks_run` (note: `runner:record-round` **mechanically rejects** any `0`-defect round with `< 12` distinct `checks_run` entries!):
- **`V01-ci-full`**: `bun run ci` exits `0` (`tsc`, `biome`, all `bun test` suites, `validate`, `build:db`, `export:parquet`).
- **`V02-offline-adapter-replay`**: Replay **100% of zero-auth adapters across Phases 2 through `N`** (`bun run sync <id> --offline --dry-run`) and verify **BOTH `0` data diffs (`added=0, updated=0, conflicts=0, schemaErrors=0`) AND `0` staged file drift**!
- **`V03-all-epistemic-inventories-zero-gap`**: Run `bun run inventory:models`, `bun run inventory:ring1b`, and every `bun run inventory:phase<4..N>` → verify **`0` `unfilled_gap`** across ALL phases (zero regression!).
- **`V04-sqlite-integrity`**: Run `PRAGMA integrity_check` and `PRAGMA foreign_key_check` against `dist/ai-research.sqlite` → exact `ok` / `0` rows.
- **`V05-sql-views-and-fts5`**: Query `COUNT(*)` on **EVERY SQL view (`v_*`)** in `dist/ai-research.sqlite` (zero SQL errors, non-empty where expected) AND run live `bun run search "<term>"` FTS5 probes across every populated ring.
- **`V06-zero-orphan-source-md`**: Scan `content/sources/open-cards/` and `content/sources/digests/` against `data/observations/sources.jsonl` `local_path` → exact `0` orphans and `0` missing files.
- **`V07-zero-broken-relative-links`**: Scan ALL `.md` files across root docs and `content/` for broken relative file links → exact `0` broken links.
- **`V08-zero-encoding-and-control-chars`**: Scan ALL `data/` and authored `content/` files for `U+FFFD` replacement characters and disallowed control characters (`\x00-\x08\x0B\x0C\x0E-\x1F`) → exact `0` hits.
- **`V09-sha-and-provenance-hygiene`**: Verify `0` synthetic/placeholder SHAs, `0` Grade-D bare-root URLs (`pathname === '/'`) on curated sources/dockets, and `100%` disk SHA-256 parity on `full_markdown_snapshot` open-cards.
- **`V10-zero-unlinked-digests`**: Verify `0` digests under `content/sources/digests/` report `Total Linked Rows: 0` or fall below `200` bytes.
- **`V11-workspace-and-secret-hygiene`**: Verify `staging/` absent, `.env` absent, zero secret tokens leaked in `data/` or `content/`, and `git status` clean before recording.
- **`V12-fair-and-doc-version-sync`**: Verify `CITATION.cff`, `dist/croissant.json`, `README.md`, `SPEC.md`, `AGENTS.md`, `ROADMAP.md`, and `packages/cli/src/index.ts` agree on version (`0.<N>.0-phase<N>`), table/view counts, and headline canonical row counts.

#### 2. Mandatory Rotating Deep-Forensic Cross-Sectional Lenses (`L1–L5`)
In addition to `V01–V12`, EVERY round MUST execute **at least 2 deep manual forensic lenses below**, rotating strictly across rounds so consecutive `0`-flaw rounds NEVER just re-run the same lens (inspect `priorRoundsSummary` and deliberately probe lenses & defect classes NOT covered in the previous round!):
- **`L1-raw-cache-and-primary-truth`**: Open real cached files under `.cache/raw/` and real verbatim `content/sources/open-cards/*.md` frontmatter; check HTML `<title>` tags for soft-404s or login walls, verify SPDX licenses & primary-table sums verbatim against upstream rows, and verify `null`-SHA hosts are genuinely WAF/403 (not `404` dead links).
- **`L2-cross-ring-reconciliation-and-math`**: Cross-check numbers cited in `content/` dossiers, `data/synthesis/findings.jsonl`, `data/synthesis/mechanisms.yaml`, and `README`/`SPEC` 1:1 against SQLite aggregates; actively hunt double-counting (settlements, overlapping corpora, mixed annual vs. multi-year cash flows, off-balance-sheet SPVs, circular financing, unit/order-of-magnitude errors).
- **`L3-temporal-legal-security-goldwater`**: Hunt pre-release temporal anomalies (`observed_at < release_date`), verify metadata-only copyright/shadow-library compliance, defensive-only AI security compliance (zero exploit/jailbreak/CBRN artifacts), Goldwater Rule / anti-doxxing compliance on `data/people/` & `content/people/`, EEE anti-contamination, and bidirectional bull/bear falsification symmetry.
- **`L4-adapter-schema-and-validator-edges`**: Audit new adapters for refresh clobber bugs, check `preserveCanonicalSourceEnrichments()`, verify every new validator Pass has a failing negative unit test, check `.strict()` enforcement, and verify YAML comment integrity.
- **`L5-adversarial-epistemic-and-statistical-stress`**: Try to falsify our own `findings.jsonl` conclusions; audit `unreported` / `undisclosed_proprietary` cells in `inventory:phase<N>` to ensure zero lazy gap-hiding; check statistical sensitivity bounds, denominator consistency, and novel cross-phase edge cases absent from `priorRoundsSummary`.

#### 3. Root-Cause Remediation (Isolated Fixer Subagent) & Round Certification
1. **If `defects_found_count > 0`**:
   - Spawn a fresh subagent via `invoke_subagent(TypeName="self", Role="Phase <N> Red-Team R<r> Fixer", Prompt=...)` passing the complete structured defect list (`id`, `severity`, `category`, `file`, `detail`, `proposed_fix`).
   - Require the Fixer to resolve EVERY defect at its true root cause (NEVER weaken a validator/test to silence a real bug!), add regression tests where appropriate, refresh inventories (`--write`), clean staging (`runner:clean-staging`), and pass `bun run format && bun run ci`.
   - Re-verify `bun run ci` exits `0` (up to 2 retries; if unfixable on attempt 3, run `runner:rollback`, deliver `escalation` email, set `PAUSED_ESCALATION`, release lock, and stop).
2. Write the round record JSON to `.cache/phase-runner/tmp-round.json` (matching `RedteamRoundRecordSchema` minus `phase` & `consecutive_zero_rounds`, with `ci_passed: true` and all executed `V01–V12` + `L*` IDs in `checks_run`) and run:
   ```bash
   bun run runner:record-round --phase <N> --input .cache/phase-runner/tmp-round.json --json
   ```
   *(Mechanically enforces `>= 12` distinct `checks_run` on 0-defect rounds, updates `content/audits/convergence-logs/phase-<N>-convergence.{json,md}`, increments `consecutive_zero_rounds` on 0-flaw CI-passing rounds or resets to `0` on any flaw, and automatically advances `stage` → `"CHECKPOINT_2"` once `consecutive_zero_rounds >= 2` OR `round === 10`.)*
3. Commit both any root-cause fixes AND the updated `content/audits/convergence-logs/phase-<N>-convergence.{json,md}` cleanly in one atomic local commit:
   ```bash
   bun run runner:commit --message "auto(phase-<N>): red-team R<r> (<defects_found_count> found, <defects_fixed_count> fixed)" --branch auto/phases-4-8 --json
   ```
4. Append `history` via `runner:set-state`, release lock (`runner:unlock --lock-id <LOCK_ID>`), and finish.

---

### Branch F: `checkpoint_2` (Phase `N` Certified Complete — Flaws Found/Fixed Report & Automatic Phase Transition)

1. Render inline-CSS HTML Checkpoint 2 email summarizing all convergence waves, red-team rounds, flaws uncovered & root-cause fixes, final 0-gap certification, and transition to Phase `N + 1` (or Pre-`P8.14` Human Release Gate):
   ```bash
   bun run runner:render-email --kind checkpoint_2 --phase <N> --json
   ```
2. Deliver via the **Gmail Delivery Helper** below.
3. Advance state via `runner:set-state`:
   - Update `gmail_threads["<N>"]` (`checkpoint2_sent_at: "<ISO>"`, `delivery_mode`, `thread_id`).
   - If `phase < 8`: `active_phase: phase + 1, stage: "IMPLEMENTING", redteam_round: 1, consecutive_zero_rounds: 0`.
   - If `phase === 8`: `stage: "AWAITING_HUMAN_RELEASE_GATE"` (**HARD STOP before `P8.14`!**).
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
