# `/grill-me` Design Interrogation — `P2.13` (`phase_2_step_13`)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_13.md`
- **Phase / Unit**: Phase `2` · `P2.13` (`[DATA]`) — Ingest Frontier Holdouts & AI R&D / RSI Suites
- **Prerequisites Verified**: `P2.02` confirmed `[x]` in `ROADMAP.md`
- **Active User Override**: None (all recommended options accepted)
- **Codebase & Artifact Scope**: `AGENTS.md`, `ROADMAP.md` (`P2.13`), `packages/schema/src/`, `packages/pipeline/`, live SQLite state

---

## Q1: 5 of the 10 P2.13 suites already have canonical
- **Question**: 5 of the 10 P2.13 suites already have canonical coverage (FrontierMath 427 rows to Dec 2026, LiveBench 177, SimpleBench 104 to Dec 2026, HLE 56, Cybench 27), while 5 are at 0 rows (LiveCodeBench, PaperBench, MLE-bench, KernelBench, FrontierRSI — all verified live zero-auth). Which suite scope should P2.13's `frontier-suites` adapter ingest?
- **Options Considered**:
  - `(Recommended) Ingest the 5 currently empty suites (LiveCodeBench, PaperBench, MLE-bench, KernelBench, FrontierRSI) + official LiveBench dated CSVs (up to 2026-06-25), avoiding duplication of FrontierMath/SimpleBench/HLE/Cybench already populated in P2.03 & P2.12` **[CHOSEN]**
  - `Ingest ONLY the 5 currently empty suites (LiveCodeBench, PaperBench, MLE-bench, KernelBench, FrontierRSI) and leave LiveBench solely on P2.12 EEE`
  - `Ingest all 5 empty suites + LiveBench dated CSVs + also add official Cybench/SimpleBench HTML scrapes for cross-verification against Epoch/EEE`
- **Chosen Option**: (Recommended) Ingest the 5 currently empty suites (LiveCodeBench, PaperBench, MLE-bench, KernelBench, FrontierRSI) + official LiveBench dated CSVs (up to 2026-06-25), avoiding duplication of FrontierMath/SimpleBench/HLE/Cybench already populated in P2.03 & P2.12
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/frontier-suites.ts`, `data/observations/evals.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.13` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q2: How granular should the benchmarkversion splits be across the
- **Question**: How granular should the benchmark_version splits be across the 6 ingested suites?
- **Options Considered**:
  - `(Recommended) Store headline + scientifically diagnostic splits cleanly pinned in benchmark_version: LiveCodeBench (v5, v6, and strictly post-cutoff v6-post-cutoff to measure contamination deltas), MLE-bench (all + low/medium/high), PaperBench (full + code-dev), KernelBench (L1/L2/L3 fast_1 over PyTorch eager & torch.compile + iterative G+E+P), FrontierRSI (overall + 4 domain splits pretrain/posttrain/inference/kernels with exact suite USD cost), and LiveBench (dated snapshots 2024-11-25, 2025-05-30, 2025-11-25, 2026-06-25 overall)` **[CHOSEN]**
  - `Headline scores only per suite (e.g. LiveCodeBench v5/v6 overall, MLE-bench All only, KernelBench L1-L3 eager only, FrontierRSI overall only, LiveBench 2026-06-25 overall only)`
  - `Store every single historical LiveBench monthly CSV (all 10 CSVs x 23 subtasks) and every individual FrontierRSI task score (18 x 27 tasks) as separate EvalObservation rows`
- **Chosen Option**: (Recommended) Store headline + scientifically diagnostic splits cleanly pinned in benchmark_version: LiveCodeBench (v5, v6, and strictly post-cutoff v6-post-cutoff to measure contamination deltas), MLE-bench (all + low/medium/high), PaperBench (full + code-dev), KernelBench (L1/L2/L3 fast_1 over PyTorch eager & torch.compile + iterative G+E+P), FrontierRSI (overall + 4 domain splits pretrain/posttrain/inference/kernels with exact suite USD cost), and LiveBench (dated snapshots 2024-11-25, 202...
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/frontier-suites.ts`, `data/observations/evals.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.13` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

## Q3: All 18 FrontierRSI models already match canonical IDs 100%,
- **Question**: All 18 FrontierRSI models already match canonical IDs 100%, and MLE-bench's README has 28 main rows (mix of OpenAI baselines, open-code PRs, and closed-code PRs with verified grading reports) plus 2 separate 'Test-set feedback' rows. How should we handle MLE-bench provenance/exclusions and LiveCodeBench post-cutoff minimum sample sizes?
- **Options Considered**:
  - `(Recommended) Exclude MLE-bench non-standard 'Test-set feedback' rows, undisclosed models, and multi-model ensembles; include single-LLM rows with source_type='independent' for OpenAI original baselines (AIDE/OpenHands/MLAB) and 'self_reported' for external PR submissions (tagging harness_version with hours + open/closed code status); for LiveCodeBench v6-post-cutoff require >= 30 post-release problems so noisy tiny-tail models are omitted` **[CHOSEN]**
  - `Include ONLY open-source-code MLE-bench submissions (excluding closed-source Famou-Agent 2.0 / AIBuildAI / CAIR MARS+ even though OpenAI verified their grading reports)`
  - `Include ALL MLE-bench rows including the 2 'Test-set feedback' rows tagged under a separate benchmark_version='test-feedback'`
- **Chosen Option**: (Recommended) Exclude MLE-bench non-standard 'Test-set feedback' rows, undisclosed models, and multi-model ensembles; include single-LLM rows with source_type='independent' for OpenAI original baselines (AIDE/OpenHands/MLAB) and 'self_reported' for external PR submissions (tagging harness_version with hours + open/closed code status); for LiveCodeBench v6-post-cutoff require >= 30 post-release problems so noisy tiny-tail models are omitted
- **Reversibility**: `easy`
- **Affected Files**: `packages/pipeline/src/adapters/frontier-suites.ts`, `data/observations/evals.jsonl`
- **Rationale**: Confirmed during the original interactive `/grill-me` interview for `P2.13` aligning with `AGENTS.md` guardrails and `SPEC.md` methodology.

---

## Locked Decision Summary (Passed Directly to `plan.md`)
| ID | Topic | Chosen Option | Reversibility | Override Applied |
| :---: | :--- | :--- | :---: | :---: |
| Q1 | 5 of the 10 P2.13 suites already have canonical | (Recommended) Ingest the 5 currently empty suites (LiveCodeBench, PaperBench, MLE-bench, Kern... | `easy` | No |
| Q2 | How granular should the benchmarkversion splits be across the | (Recommended) Store headline + scientifically diagnostic splits cleanly pinned in benchmark_v... | `easy` | No |
| Q3 | All 18 FrontierRSI models already match canonical IDs 100%, | (Recommended) Exclude MLE-bench non-standard 'Test-set feedback' rows, undisclosed models, an... | `easy` | No |
