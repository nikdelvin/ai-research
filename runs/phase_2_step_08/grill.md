# `/grill-me` Design Interrogation — `P2.08` (`phase_2_step_08`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_08.md`
- **Phase / Unit**: Phase `2` · `P2.08` (`[DATA]`) — Ingest SWE-bench & Terminal-Bench Leaderboards (Harness-Tagged Coding Autonomy)
- **Prerequisites Verified**: `P2.02` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P2.08`), `packages/schema/src/`, `packages/pipeline/`, live SQLite state

---

## Q1: Live inspection shows SWE-bench leaderboards.json has 5 splits (323
- **Question**: Live inspection shows SWE-bench leaderboards.json has 5 splits (323 rows: Verified 180 incl. 47 mini-SWE-agent Bash-Only w/ per-task cost, Lite 84, Test 24, Multimodal 22, Multilingual 13 w/ cost) and Terminal-Bench spans 6 releases (~374 rows: TB 1.0 in GitHub data.ts + TB 2.0, 2.1, 3.0, 4.0, 4.1 live via Harbor Hub's zero-auth leaderboard-read API, with per-trial cost, tokens & 95% CIs on TB 2.1–4.1). How should splits and versions map into benchmarks.yaml and evals.jsonl?
- **Options Considered**:
  - `(Recommended) All 5 SWE-bench splits as distinct benchmark IDs (swe-bench-verified, -lite, -full, -multimodal, -multilingual; Bash-Only tagged via harness_name="mini-SWE-agent") + all 6 Terminal-Bench releases (1.0–4.1) under bench/terminal-bench pinned by benchmark_version` **[CHOSEN]**
  - `Active frontier splits only: SWE-bench Verified + Multilingual, and Terminal-Bench 2.0–4.1 (skip legacy SWE-bench Lite/Test/Multimodal and TB 1.0)`
  - `Separate benchmark_id per Terminal-Bench major release (bench/terminal-bench-1..4) in addition to separate SWE-bench split IDs`
- **Chosen Option**: (Recommended) All 5 SWE-bench splits as distinct benchmark IDs (swe-bench-verified, -lite, -full, -multimodal, -multilingual; Bash-Only tagged via harness_name="mini-SWE-agent") + all 6 Terminal-Bench releases (1.0–4.1) under bench/terminal-bench pinned by benchmark_version
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/swebench.ts`, `packages/pipeline/src/adapters/terminal-bench.ts`, `data/observations/evals.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.08` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: Terminal-Bench 2.1–4.1 evaluates the exact same model+harness at up
- **Question**: Terminal-Bench 2.1–4.1 evaluates the exact same model+harness at up to 5 concurrent reasoning efforts (none, low, medium, high, xhigh, max — e.g. GPT-6 Astra + Codex has 5 separate rows), and SWE-bench reports medium/high. Currently EvalObservationSchema has elicitation_mode (stopping at ttc_high) and no reasoning_effort field. How should we model scaffold vs. reasoning effort?
- **Options Considered**:
  - `(Recommended) Add nullable reasoning_effort (none|low|medium|high|xhigh|max) + 'ttc_max' to EvalObservationSchema; tag all SWE-bench/Terminal-Bench runs elicitation_mode='agent_scaffold' with exact reasoning_effort orthogonal` **[CHOSEN]**
  - `Add nullable reasoning_effort + 'ttc_max', but set elicitation_mode to ttc_low/ttc_med/ttc_high/ttc_max whenever effort is non-none (matching P2.03 Epoch conventions) and 'agent_scaffold' otherwise`
  - `Keep EvalObservationSchema untouched (no reasoning_effort field; fold xhigh/max into ttc_high and encode effort only in obs_id/harness_version)`
- **Chosen Option**: (Recommended) Add nullable reasoning_effort (none|low|medium|high|xhigh|max) + 'ttc_max' to EvalObservationSchema; tag all SWE-bench/Terminal-Bench runs elicitation_mode='agent_scaffold' with exact reasoning_effort orthogonal
- **Reversibility**: `moderate`
- **Affected Files**: `packages/pipeline/src/adapters/swebench.ts`, `packages/pipeline/src/adapters/terminal-bench.ts`, `data/observations/evals.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.08` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: Both leaderboards contain non-single-model entries: SWE-bench has 50 Undisclosed-model
- **Question**: Both leaderboards contain non-single-model entries: SWE-bench has 50 Undisclosed-model rows, 33 'Multiple' rows, and 36 rows with >1 'Model:' tag (e.g. Claude 4 Sonnet + o3-mini + o4-mini), while Terminal-Bench has ~10 multi-model rows plus TB 4.1 #1 (71.21%) which is GitHub's dynamic router 'Copilot Fusion' (is_router: true). How should we handle these?
- **Options Considered**:
  - `(Recommended) Strict single-model attribution: exclude Undisclosed, multi-model ensembles (>1 base model, incl. SWE-bench rows with multiple Model: tags), and dynamic routers (is_router: true like Copilot Fusion) w/ explicit PRISMA reason codes` **[CHOSEN]**
  - `Exclude Undisclosed, Multiple, and routers, but include SWE-bench rows where model_display names one primary model even when tags list secondary helper models (e.g. Claude 4 Sonnet + o3-mini)`
  - `Mint synthetic Tier-2 model entries for named multi-model routers (e.g. github/copilot-fusion) so TB 4.1 Rank #1 enters evals.jsonl`
- **Chosen Option**: (Recommended) Strict single-model attribution: exclude Undisclosed, multi-model ensembles (>1 base model, incl. SWE-bench rows with multiple Model: tags), and dynamic routers (is_router: true like Copilot Fusion) w/ explicit PRISMA reason codes
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/swebench.ts`, `packages/pipeline/src/adapters/terminal-bench.ts`, `data/observations/evals.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.08` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q4: 1's frontier models are already in models ∪ modelstier2,
- **Question**: Good news: ~98% of TB 4.1's frontier models are already in models ∪ models_tier2, so strict match-only (zero auto-minting) gives high coverage cleanly. Both leaderboards also flag maintainer-checked vs. unverified community runs (SWE-bench: 139 checked / 184 unchecked; TB 2.0: 73 verified / 69 unverified; TB 2.1–4.1: all Harbor-audited). How should we filter and tag source_type?
- **Options Considered**:
  - `(Recommended) Ingest both verified & unverified single-model runs (match-only against existing models, zero auto-minting): maintainer-run (mini-SWE-agent, Harbor TB 2.1–4.1) -> 'independent', maintainer-audited external (checked/verified=true) -> 'reproduced', unchecked/unverified -> 'self_reported'` **[CHOSEN]**
  - `Ingest both verified & unverified single-model runs using binary provenance: checked/verified=true & TB 2.1–4.1 -> 'independent', unchecked/unverified -> 'self_reported'`
  - `Ingest verified/checked runs ONLY (drop SWE-bench checked=false and TB 1.0/2.0 verified=false via PRISMA 'unverified_submission')`
- **Chosen Option**: (Recommended) Ingest both verified & unverified single-model runs (match-only against existing models, zero auto-minting): maintainer-run (mini-SWE-agent, Harbor TB 2.1–4.1) -> 'independent', maintainer-audited external (checked/verified=true) -> 'reproduced', unchecked/unverified -> 'self_reported'
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/swebench.ts`, `packages/pipeline/src/adapters/terminal-bench.ts`, `data/observations/evals.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.08` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | Live inspection shows SWE-bench leaderboards.json has 5 splits (323 | (Recommended) All 5 SWE-bench splits as distinct benchmark IDs (swe-bench-verified, -lite, -f... | `easy` | No |
| Q2 | Terminal-Bench 2.1–4.1 evaluates the exact same model+harness at up | (Recommended) Add nullable reasoning_effort (none/low/medium/high/xhigh/max) + 'ttc_max' to E... | `moderate` | No |
| Q3 | Both leaderboards contain non-single-model entries: SWE-bench has 50 Undisclosed-model | (Recommended) Strict single-model attribution: exclude Undisclosed, multi-model ensembles (>1... | `easy` | No |
| Q4 | 1's frontier models are already in models ∪ modelstier2, | (Recommended) Ingest both verified & unverified single-model runs (match-only against existin... | `easy` | No |
