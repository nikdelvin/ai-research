# `/grill-me` Design Interrogation — `P2.11` (`phase_2_step_11`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_11.md`
- **Phase / Unit**: Phase `2` · `P2.11` (`[DATA]`) — Ingest METR Time Horizon (50%/80%), RE-Bench & OSS Developer RCTs
- **Prerequisites Verified**: `P2.02` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P2.11`), `packages/schema/src/`, `packages/pipeline/`, live SQLite state

---

## Q1: Live probes verified official zero-auth METR assets: benchmarkresults{10,11}.yaml (33
- **Question**: Live probes verified official zero-auth METR assets: benchmark_results_{1_0,1_1}.yaml (33 v1.0 + 26 v1.1 models through Claude Mythos Preview at 17.4h p50), eval-analysis-public runs.jsonl (containing 33 v1.0 + 20 v1.1 models' audited RE-Bench scores + USD generation costs, zero raw prompts), Measuring-Early-2025-AI-on-Exp-OSS-Devs/data_complete.csv (246 tasks), plus METR's Feb 2026 Late-2025 RCT update and Nov 2026 fixed-task uplift pilot. Meanwhile, cross-domain-horizon uses heuristic slope_method: guess extrapolations across external benchmarks. Which ingestion scope do you want for P2.11?
- **Options Considered**:
  - `(Recommended) Ingest TH v1.0 & v1.1 (p50 + p80) + RE-Bench audited runs.jsonl (v1.0 & v1.1) + Early/Late-2025 & Nov-2026 METR RCTs; use cross-domain-horizon strictly for Stage 4 cross-verification` **[CHOSEN]**
  - `Also extend CompositeIndexPointSchema to ingest cross-domain-horizon synthetic domain horizons (slope_method: guess) into composites.jsonl`
  - `Minimal scope: ingest TH v1.0 & v1.1 YAMLs + Early/Late-2025 OSS Dev RCTs only (skip RE-Bench runs.jsonl aggregation)`
- **Chosen Option**: (Recommended) Ingest TH v1.0 & v1.1 (p50 + p80) + RE-Bench audited runs.jsonl (v1.0 & v1.1) + Early/Late-2025 & Nov-2026 METR RCTs; use cross-domain-horizon strictly for Stage 4 cross-verification
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/metr.ts`, `data/observations/composites.jsonl`, `data/observations/evals.jsonl`, `data/observations/real-world-rcts.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.11` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: In METR's audited eval-analysis-public runs.jsonl (1,676 RE-Bench v1.0 runs
- **Question**: In METR's audited eval-analysis-public runs.jsonl (1,676 RE-Bench v1.0 runs across 7 tasks + 545 v1.1 runs across 5 Inspect tasks), every run records both score_cont (strictly in [0.0, 1.0]; human 8h baseline = 70.3 in v1.0 / 73.8 in v1.1) and score_binarized (% beating human threshold; human = 51.6% / 54.9%). How should we represent RE-Bench in evals.jsonl?
- **Options Considered**:
  - `(Recommended) Record score_cont * 100 as canonical score (matching benchmarks.yaml metric_unit: score_0_100, strictly [0, 100], w/ 95% CI & mean USD cost/run), pinning benchmark_version to th1.0-7tasks vs th1.1-5tasks, and audit score_binarized pass rates in Stage 4` **[CHOSEN]**
  - `Record score_binarized * 100 (% pass rate vs human threshold) as canonical score and change benchmarks.yaml metric_unit to pct`
  - `Ingest BOTH metrics under bench/re-bench using distinct benchmark_version suffixes (th1.0-7tasks-cont / th1.0-7tasks-bin)`
- **Chosen Option**: (Recommended) Record score_cont * 100 as canonical score (matching benchmarks.yaml metric_unit: score_0_100, strictly [0, 100], w/ 95% CI & mean USD cost/run), pinning benchmark_version to th1.0-7tasks vs th1.1-5tasks, and audit score_binarized pass rates in Stage 4
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/metr.ts`, `data/observations/composites.jsonl`, `data/observations/evals.jsonl`, `data/observations/real-world-rcts.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.11` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: P2.11 will populate data/observations/real-world-rcts.jsonl for the first time (0
- **Question**: P2.11 will populate data/observations/real-world-rcts.jsonl for the first time (0 rows today). Locking one sign convention now prevents inverted signs across future clinical/legal/coding RCTs. Which sign convention and METR RCT row scope do you want?
- **Options Considered**:
  - `(Recommended) Standardize positive '+' = productivity speedup / faster completion and negative '-' = slowdown across real-world-rcts.jsonl; log Early-2025 (-18.8%, perceived +20%), Late-2025 Returning (+18.0%) & New (+4.0%), plus Nov-2026 Fable 5 vs Opus 4.6 pilot (+80.0% / 1.8x) with exact raw time-ratio definitions in caveats` **[CHOSEN]**
  - `Use raw completion-time change sign ('+' = slower/longer, '-' = faster/shorter) to match METR regression.py directly across those 4 rows`
  - `Use positive '+' = speedup, but log ONLY the 3 AI-vs-No-AI OSS Developer RCT rows (Early-2025 + Late-2025 Returning & New) and cover the n=14 Nov-2026 model-vs-model pilot in Stage 4 audit prose only`
- **Chosen Option**: (Recommended) Standardize positive '+' = productivity speedup / faster completion and negative '-' = slowdown across real-world-rcts.jsonl; log Early-2025 (-18.8%, perceived +20%), Late-2025 Returning (+18.0%) & New (+4.0%), plus Nov-2026 Fable 5 vs Opus 4.6 pilot (+80.0% / 1.8x) with exact raw time-ratio definitions in caveats
- **Reversibility**: `easy`
- **Affected Files**: `data/observations/real-world-rcts.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.11` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | Live probes verified official zero-auth METR assets: benchmarkresults{10,11}.yaml (33 | (Recommended) Ingest TH v1.0 & v1.1 (p50 + p80) + RE-Bench audited runs.jsonl (v1.0 & v1.1) +... | `easy` | No |
| Q2 | In METR's audited eval-analysis-public runs.jsonl (1,676 RE-Bench v1.0 runs | (Recommended) Record score_cont * 100 as canonical score (matching benchmarks.yaml metric_uni... | `easy` | No |
| Q3 | P2.11 will populate data/observations/real-world-rcts.jsonl for the first time (0 | (Recommended) Standardize positive '+' = productivity speedup / faster completion and negativ... | `easy` | No |
