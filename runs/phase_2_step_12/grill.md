# `/grill-me` Design Interrogation — `P2.12` (`phase_2_step_12`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_12.md`
- **Phase / Unit**: Phase `2` · `P2.12` (`[DATA]`) — Ingest EvalEval Every Eval Ever (`EEE_datastore` — Aggregate Scores Only)
- **Prerequisites Verified**: `P2.02` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P2.12`), `packages/schema/src/`, `packages/pipeline/`, live SQLite state

---

## Q1: Live probing of evaleval/EEEdatastore uncovered two key facts: (1)
- **Question**: Live probing of evaleval/EEE_datastore uncovered two key facts: (1) viewer_parquets/*/dataset.parquet are capped at 100 preview rows per benchmark, while (2) EvalEval Coalition's companion evaleval/card_backend (CC BY 4.0, updated 2026-12-24, pinned directly to EEE_datastore commit 6b0e274266b3) ships a single 14.4MB ZSTD-compressed aggregate Parquet (eval_results_view.parquet, 339,447 rows, zero raw prompts) readable natively via hyparquet + node:zlib zstdDecompressSync. Which transport should evaleval-eee.ts use?
- **Options Considered**:
  - `(Recommended) Ingest official EvalEval Coalition CC-BY-4.0 warehouse snapshot (evaleval/card_backend/warehouse/latest/manifest.json + eval_results_view.parquet, 14.4MB, pinned to EEE_datastore SHA) via hyparquet + native node:zlib zstdDecompressSync — 1 fast download, 339K aggregate rows, zero raw prompts` **[CHOSEN]**
  - `Fetch evaleval/EEE_datastore flat/indexes/by_collection/*.jsonl + individual flat/objects/*.json files directly via HTTP (hundreds of requests, skipping *_samples.jsonl)`
  - `Ingest viewer_parquets/*/dataset.parquet directly despite the 100-row Hugging Face viewer preview cap per collection`
- **Chosen Option**: (Recommended) Ingest official EvalEval Coalition CC-BY-4.0 warehouse snapshot (evaleval/card_backend/warehouse/latest/manifest.json + eval_results_view.parquet, 14.4MB, pinned to EEE_datastore SHA) via hyparquet + native node:zlib zstdDecompressSync — 1 fast download, 339K aggregate rows, zero raw prompts
- **Reversibility**: `moderate`
- **Affected Files**: `packages/pipeline/src/adapters/evaleval-eee.ts`, `data/observations/evals.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.12` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: evalresultsview.parquet spans 176 source configs (339K rows), including both
- **Question**: eval_results_view.parquet spans 176 source configs (339K rows), including both independent multi-harness evaluations (lm-eval-harness, HELM, Inspect AI, HAL, TIGER-Lab, Vals.ai, OpenEval, tau-bench, RULER) and mirrors of sources we already ingest directly (Epoch, ARC, SWE-bench, Terminal-Bench, LMArena) or cover in P2.13/P3.14. Which collection allowlist should P2.12 ingest?
- **Options Considered**:
  - `(Recommended) Curated independent multi-harness allowlist: lm-evaluation-harness (hf-open-llm-v2), Stanford HELM, Inspect AI (Arcadia/Kensho/UK AISI), Princeton HAL, TIGER-Lab, Vals.ai, OpenEval, Sierra tau-bench, NVIDIA RULER, Scale SEAL HLE & LiveBench — strictly excluding already-ingested mirrors (Epoch/ARC/SWE/TB/Arena/PWC) and Artificial Analysis (P3.14), match-only against existing 1,236 canonical models` **[CHOSEN]**
  - `Restrict P2.12 strictly to multi-harness frameworks (lm-evaluation-harness, HELM, Inspect AI, HAL, TIGER-Lab, Vals.ai, OpenEval, tau-bench, RULER) and leave HLE, LiveBench, SciCode, and Cybench completely for P2.13`
  - `Also include artificial-analysis-llms rows from EvalEval warehouse (adding AA's HLE, SciCode, GPQA, MMLU-Pro, and LiveCodeBench scores without requiring an AA API key)`
- **Chosen Option**: (Recommended) Curated independent multi-harness allowlist: lm-evaluation-harness (hf-open-llm-v2), Stanford HELM, Inspect AI (Arcadia/Kensho/UK AISI), Princeton HAL, TIGER-Lab, Vals.ai, OpenEval, Sierra tau-bench, NVIDIA RULER, Scale SEAL HLE & LiveBench — strictly excluding already-ingested mirrors (Epoch/ARC/SWE/TB/Arena/PWC) and Artificial Analysis (P3.14), match-only against existing 1,236 canonical models
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/evaleval-eee.ts`, `data/observations/evals.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.12` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: Auditing exact metrics in evalresultsview.parquet surfaced two key split-hygiene
- **Question**: Auditing exact metrics in eval_results_view.parquet surfaced two key split-hygiene details: (1) IFEval is one of the richest 4-harness overlaps (lm-evaluation-harness, HELM, Inspect AI, OpenEval) but is not yet in benchmarks.yaml, and (2) hf-open-llm-v2::gpqa is GPQA Main (448Q), distinct from GPQA Diamond (198Q). How should we handle benchmarks.yaml for P2.12?
- **Options Considered**:
  - `(Recommended) Add bench/ifeval to benchmarks.yaml (unlocking a 4-harness overlap across lm-eval-harness, HELM, Inspect AI & OpenEval); keep bench/gpqa-diamond strictly Diamond-only (excluding GPQA Main); encode tau-bench pass^1..pass^4 and MATH full vs level-5 via benchmark_version` **[CHOSEN]**
  - `Add BOTH bench/ifeval and bench/gpqa-main to benchmarks.yaml so hf-open-llm-v2's GPQA Main (448Q) is also preserved alongside GPQA Diamond (198Q)`
  - `Zero changes to benchmarks.yaml: map strictly to the existing 97 canonical benchmark IDs only (dropping IFEval and GPQA Main)`
- **Chosen Option**: (Recommended) Add bench/ifeval to benchmarks.yaml (unlocking a 4-harness overlap across lm-eval-harness, HELM, Inspect AI & OpenEval); keep bench/gpqa-diamond strictly Diamond-only (excluding GPQA Main); encode tau-bench pass^1..pass^4 and MATH full vs level-5 via benchmark_version
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/evaleval-eee.ts`, `data/observations/evals.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.12` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | Live probing of evaleval/EEEdatastore uncovered two key facts: (1) | (Recommended) Ingest official EvalEval Coalition CC-BY-4.0 warehouse snapshot (evaleval/card_... | `moderate` | No |
| Q2 | evalresultsview.parquet spans 176 source configs (339K rows), including both | (Recommended) Curated independent multi-harness allowlist: lm-evaluation-harness (hf-open-llm... | `easy` | No |
| Q3 | Auditing exact metrics in evalresultsview.parquet surfaced two key split-hygiene | (Recommended) Add bench/ifeval to benchmarks.yaml (unlocking a 4-harness overlap across lm-ev... | `easy` | No |
