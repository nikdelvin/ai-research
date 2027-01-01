# `/grill-me` Design Interrogation — `P2.09` (`phase_2_step_09`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_09.md`
- **Phase / Unit**: Phase `2` · `P2.09` (`[DATA]`) — Ingest ARC Prize (ARC-AGI-1 & ARC-AGI-2) Score + Cost-Per-Task Data
- **Prerequisites Verified**: `P2.02` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P2.09`), `packages/schema/src/`, `packages/pipeline/`, live SQLite state

---

## Q1: json (404) and migrated to 3 pre-joined zero-auth JSONs:
- **Question**: Live probing showed ARC Prize retired evaluations.json (404) and migrated to 3 pre-joined zero-auth JSONs: v1.json (ARC-AGI-1, 350 rows w/ costPerTask), v2.json (ARC-AGI-2, 350 rows w/ costPerTask), and v3.json (ARC-AGI-3 interactive games, 190 rows split into 105 Standard Harness vs. 84 Provider Adapter Harness showing +17pp to +37pp harness jumps, e.g. GPT-6 Astra 62.7% -> 99.9%). Which versions and harnesses should P2.09 ingest?
- **Options Considered**:
  - `(Recommended) Ingest all 3 live JSONs (v1.json ARC-AGI-1, v2.json ARC-AGI-2, AND v3.json ARC-AGI-3), register bench/arc-agi-3 in benchmarks.yaml, update human_baseline (98 / 100), and preserve ARC-AGI-3 Standard vs Provider Adapter harnesses` **[CHOSEN]**
  - `Ingest ARC-AGI-1 (v1.json) and ARC-AGI-2 (v2.json) only, deferring ARC-AGI-3 to P2.13 (Frontier Suites)`
  - `Ingest all 3 (v1, v2, v3) but include ARC-AGI-3 Standard harness only (exclude Provider Adapter runs)`
- **Chosen Option**: (Recommended) Ingest all 3 live JSONs (v1.json ARC-AGI-1, v2.json ARC-AGI-2, AND v3.json ARC-AGI-3), register bench/arc-agi-3 in benchmarks.yaml, update human_baseline (98 / 100), and preserve ARC-AGI-3 Standard vs Provider Adapter harnesses
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/arc-prize.ts`, `data/observations/evals.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.09` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: ARC-AGI-1 and ARC-AGI-2 publish exact costPerTask ($0.001–$200/task), whereas ARC-AGI-3
- **Question**: ARC-AGI-1 and ARC-AGI-2 publish exact costPerTask ($0.001–$200/task), whereas ARC-AGI-3 Semi-Private publishes ONLY total suite cost (e.g. $7,697–$27,046 across all games, without a published n_games denominator in v3.json). Mixing suite cost into inference_cost_usd_per_task would corrupt cross-benchmark $/task queries by ~100x. How should we store ARC-AGI-3 cost?
- **Options Considered**:
  - `(Recommended) Add nullable inference_cost_usd_total to EvalObservationSchema so v1/v2 store exact inference_cost_usd_per_task and v3 stores exact inference_cost_usd_total (zero unit mixing)` **[CHOSEN]**
  - `Keep EvalObservationSchema untouched and leave inference_cost_usd_per_task = null on v3 semi-private rows (dropping v3 total suite cost)`
  - `Divide v3 total suite cost by an estimated semi-private game count to populate inference_cost_usd_per_task`
- **Chosen Option**: (Recommended) Add nullable inference_cost_usd_total to EvalObservationSchema so v1/v2 store exact inference_cost_usd_per_task and v3 stores exact inference_cost_usd_total (zero unit mixing)
- **Reversibility**: `moderate`
- **Affected Files**: `packages/pipeline/src/adapters/arc-prize.ts`, `data/observations/evals.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.09` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: Across v1/v2/v3 (890 rows), besides standard lab Base/CoT/Diffusion evaluations,
- **Question**: Across v1/v2/v3 (890 rows), besides standard lab Base/CoT/Diffusion evaluations, there are 4 Human rows (recorded in benchmarks.yaml human_baseline), 11 bespoke Kaggle/non-LLM architectures (Fields Model, Tufa Labs, NVARC, HRM, TRM — excluded via strict match-only), 7 third-party Refinement scaffolds wrapping canonical models (poetiq Gemini 3 Pro, johan_land GPT-5.2, j_berman/e_pang Grok 4), and 13 display=false archived rows (incl. historic Dec-2024 o3-preview-low at $200/task and Opus 4.5 1K/32K). How should we handle Refinement scaffolds and display=false rows?
- **Options Considered**:
  - `(Recommended) Strict match-only (exclude Human & bespoke Kaggle systems); INCLUDE 3rd-party Refinement scaffolds on canonical models (poetiq/johan_land/j_berman w/ exact harness_name) AND exclude display=false deprecated rows (hidden_leaderboard_row)` **[CHOSEN]**
  - `Same as above, EXCEPT also include display=false rows when they match canonical models (preserving historic Dec-2024 o3-preview-low at $200/task and Opus 4.5 1K/32K thinking points, tagged harness_version='archived-display-false')`
  - `Standard lab models only: exclude Human, bespoke Kaggle, 3rd-party Refinement scaffolds, AND display=false rows`
- **Chosen Option**: (Recommended) Strict match-only (exclude Human & bespoke Kaggle systems); INCLUDE 3rd-party Refinement scaffolds on canonical models (poetiq/johan_land/j_berman w/ exact harness_name) AND exclude display=false deprecated rows (hidden_leaderboard_row)
- **Reversibility**: `moderate`
- **Affected Files**: `packages/pipeline/src/adapters/arc-prize.ts`, `data/observations/evals.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.09` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | json (404) and migrated to 3 pre-joined zero-auth JSONs: | (Recommended) Ingest all 3 live JSONs (v1.json ARC-AGI-1, v2.json ARC-AGI-2, AND v3.json ARC-... | `easy` | No |
| Q2 | ARC-AGI-1 and ARC-AGI-2 publish exact costPerTask ($0.001–$200/task), whereas ARC-AGI-3 | (Recommended) Add nullable inference_cost_usd_total to EvalObservationSchema so v1/v2 store e... | `moderate` | No |
| Q3 | Across v1/v2/v3 (890 rows), besides standard lab Base/CoT/Diffusion evaluations, | (Recommended) Strict match-only (exclude Human & bespoke Kaggle systems); INCLUDE 3rd-party R... | `moderate` | No |
