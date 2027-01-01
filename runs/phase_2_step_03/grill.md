# `/grill-me` Design Interrogation — `P2.03` (`phase_2_step_03`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_03.md`
- **Phase / Unit**: Phase `2` · `P2.03` (`[DATA]`) — Ingest Epoch AI Benchmarks & Epoch Capabilities Index (ECI)
- **Prerequisites Verified**: `P2.02` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P2.03`), `packages/schema/src/`, `packages/pipeline/`, live SQLite state

---

## Q1: 159 of the 292 models in Epoch's eciscores.csv (including
- **Question**: 159 of the 292 models in Epoch's `eci_scores.csv` (including late-2026 frontier releases) were not in `notable_ai_models.csv`, and `evals`/`composites` enforce a required FK on `model_id`. How should `epoch-benchmarks` handle unmatched models?
- **Options Considered**:
  - `(Recommended) Auto-register unmatched models from 'eci_scores.csv' / 'model_metadata.csv' into 'models_tier2' + 'aliases.yaml' (mapping 'GPT-6.1 Terra' → Tier-1 'openai/gpt-6.1-skydive' first) so we retain 100% of all 292 ECI trajectories and linked benchmark rows` **[CHOSEN]**
  - `Strictly skip models not already in 'models.yaml' / 'models-tier2.jsonl' (drops 159/292 = 54.5% of ECI models, including GPT-Ada, Claude Opus 5.6, Claude Opus 4.6, Gemini 3.1 Pro, and Grok 4.6)`
  - `Auto-register unmatched models ONLY if they appear in 'eci_scores.csv' (the 159 ECI models), skipping models that appear exclusively in external per-benchmark CSVs`
- **Chosen Option**: (Recommended) Auto-register unmatched models from `eci_scores.csv` / `model_metadata.csv` into `models_tier2` + `aliases.yaml` (mapping `GPT-6.1 Terra` → Tier-1 `openai/gpt-6.1-skydive` first) so we retain 100% of all 292 ECI trajectories and linked benchmark rows
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/epoch-benchmarks.ts`, `data/observations/evals.jsonl`, `data/observations/composites.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.03` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: benchmark suites inside benchmarkdata.zip should epoch-benchmarks ingest into data/observations/evals.jsonl
- **Question**: Which benchmark suites inside `benchmark_data.zip` should `epoch-benchmarks` ingest into `data/observations/evals.jsonl`?
- **Options Considered**:
  - `(Recommended) Ingest ALL 59 ECI benchmarks from 'processed_data_for_eci.csv' (enriched with raw per-CSV 'stderr', harness/agent, reasoning effort, cost, and 'source_type') PLUS Epoch's in-house 'swe_bench_verified.csv' — mapping ~24 to existing 'benchmarks.yaml' IDs and adding the remaining ~35 ECI benchmarks to 'benchmarks.yaml' so 'P5.08' can reproduce full Bayesian IRT ECI directly from 'evals.jsonl'` **[CHOSEN]**
  - `Ingest ONLY the ~24 benchmarks already seeded in 'benchmarks.yaml' (keeps 'evals.jsonl' smaller at ~1,500 rows, but 'P5.08' cannot reproduce full ECI from 'evals.jsonl' alone)`
  - `Ingest ONLY Epoch's in-house Inspect AI runs ('gpqa_diamond', 'frontiermath*', 'math_level_5', 'otis_mock_aime', 'simpleqa_verified', 'swe_bench_verified') plus 'eci_scores.csv', skipping all '*_external.csv' rows inside 'benchmark_data.zip'`
- **Chosen Option**: (Recommended) Ingest ALL 59 ECI benchmarks from `processed_data_for_eci.csv` (enriched with raw per-CSV `stderr`, harness/agent, reasoning effort, cost, and `source_type`) PLUS Epoch's in-house `swe_bench_verified.csv` — mapping ~24 to existing `benchmarks.yaml` IDs and adding the remaining ~35 ECI benchmarks to `benchmarks.yaml` so `P5.08` can reproduce full Bayesian IRT ECI directly from `evals.jsonl`
- **Reversibility**: `easy`
- **Affected Files**: `data/observations/evals.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.03` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: epoch-benchmarks classify sourcetype (independent vs. selfreported) and handle multiple
- **Question**: How should `epoch-benchmarks` classify `source_type` (`independent` vs. `self_reported`) and handle multiple reasoning-effort variants (`_low`/`_medium`/`_high`/`_xhigh`/`_max`) per model?
- **Options Considered**:
  - `(Recommended) Classify 'source_type' deterministically ('independent' for Epoch Inspect AI + verified 3rd-party leaderboards; 'self_reported' for lab tech reports/model cards/announcements) AND preserve per-reasoning-effort variants ('_low'/'_medium'/'_high'/'_xhigh'/'_max') on Epoch's flagship Inspect AI suites ('gpqa_diamond', 'frontiermath*', 'math_level_5', 'otis_mock_aime', 'simpleqa_verified', 'swe_bench_verified') alongside the 59-benchmark ECI matrix so test-time compute scaling is directly measurable on the same model` **[CHOSEN]**
  - `Classify 'source_type' ('independent' vs 'self_reported'), but ingest strictly the 1-row-per-(model, benchmark) 'processed_data_for_eci.csv' matrix (+ 'swe_bench_verified.csv') without multi-effort reasoning variants`
  - `Mark every row from 'benchmark_data.zip' as 'source_type: independent' without separating lab technical reports from independent evaluations`
- **Chosen Option**: (Recommended) Classify `source_type` deterministically (`independent` for Epoch Inspect AI + verified 3rd-party leaderboards; `self_reported` for lab tech reports/model cards/announcements) AND preserve per-reasoning-effort variants (`_low`/`_medium`/`_high`/`_xhigh`/`_max`) on Epoch's flagship Inspect AI suites (`gpqa_diamond`, `frontiermath*`, `math_level_5`, `otis_mock_aime`, `simpleqa_verified`, `swe_bench_verified`) alongside the 59-benchmark ECI matrix so test-time compute scaling is di...
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/epoch-benchmarks.ts`, `data/observations/evals.jsonl`, `data/observations/composites.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.03` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | 159 of the 292 models in Epoch's eciscores.csv (including | (Recommended) Auto-register unmatched models from `eci_scores.csv` / `model_metadata.csv` int... | `easy` | No |
| Q2 | benchmark suites inside benchmarkdata.zip should epoch-benchmarks ingest into data/observations/evals.jsonl | (Recommended) Ingest ALL 59 ECI benchmarks from `processed_data_for_eci.csv` (enriched with r... | `easy` | No |
| Q3 | epoch-benchmarks classify sourcetype (independent vs. selfreported) and handle multiple | (Recommended) Classify `source_type` deterministically (`independent` for Epoch Inspect AI + ... | `easy` | No |
