# Implementation Plan — `P2.13` (Ingest Frontier Holdouts & AI R&D / RSI Suites)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Phase / Unit**: Phase `2` · `phase_2_step_13`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_13.md`

## Goal Description
Consolidate verified observations for LiveBench, LiveCodeBench, FrontierMath, HLE, PaperBench, MLE-bench, KernelBench, Cybench, SimpleBench, and RSI-Bench with contamination-risk and elicitation-effort metadata.

## Locked Decisions From `grill.md`
- **Q1 (5 of the 10 P2.13 suites already have canonical)**: (Recommended) Ingest the 5 currently empty suites (LiveCodeBench, PaperBench, MLE-bench, KernelBench, FrontierRSI) + official LiveBench dated CSVs (up to 2026-06-25), avoiding duplication of FrontierMath/SimpleBench/HLE/Cybench already populated in P2.03 & P2.12
- **Q2 (How granular should the benchmarkversion splits be across the)**: (Recommended) Store headline + scientifically diagnostic splits cleanly pinned in benchmark_version: LiveCodeBench (v5, v6, and strictly post-cutoff v6-post-cutoff to measure contamination deltas), MLE-bench (all + low/medium/high), PaperBench (full + code-dev), KernelBench (L1/L2/L3 fast_1 over PyTorch eager & torch.compile + iterative G+E+P), FrontierRSI (overall + 4 domain splits pretrain/posttrain/inference/kernels with exact suite USD cost), and LiveBench (dated snapshots 2024-11-25, 202...
- **Q3 (All 18 FrontierRSI models already match canonical IDs 100%,)**: (Recommended) Exclude MLE-bench non-standard 'Test-set feedback' rows, undisclosed models, and multi-model ensembles; include single-LLM rows with source_type='independent' for OpenAI original baselines (AIDE/OpenHands/MLAB) and 'self_reported' for external PR submissions (tagging harness_version with hours + open/closed code status); for LiveCodeBench v6-post-cutoff require >= 30 post-release problems so noisy tiny-tail models are omitted

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan — Step `P2.13`: Frontier Holdouts & AI R&D / RSI Suites

## Goal Description

Consolidate verified, zero-auth primary observations for the 10 frontier holdout and AI R&D / RSI benchmark suites specified in `ROADMAP.md` (`P2.13`), filling all 5 currently unpopulated suites (**`bench/livecodebench`**, **`bench/paperbench`**, **`bench/mle-bench`**, **`bench/kernelbench`**, **`bench/rsi-bench`**) and adding version-pinned official dated snapshots for **`bench/livebench`** through `2026-06-25` — while avoiding redundant mirroring of the 4 suites already freshly populated by `P2.03` & `P2.12` (`FrontierMath` 427 rows to Dec 2026, `SimpleBench` 104 rows to Dec 2026, `HLE` 56 rows, `Cybench` 27 rows).

Every source is strictly aggregate-only (zero raw prompts, test cases, or solution code persisted; `EvalObservationSchema` `.strict()` anti-contamination compliant) and cached under gitignored `.cache/raw/frontier-suites/<date>/` with SHA-256 provenance and `0`-diff offline replay.

---

## Locked Design Decisions (from `/grill-me`)

1. **Suite Scope (Zero Redundancy)**:
   - Ingest all **5 currently empty suites** (`LiveCodeBench`, `PaperBench`, `MLE-bench`, `KernelBench`, `FrontierRSI`) + **4 dated official `LiveBench` CSV snapshots** (`2024-11-25`, `2025-05-30`, `2025-11-25`, `2026-06-25`).
   - Do **not** duplicate `FrontierMath`, `SimpleBench`, `HLE`, or `Cybench` (already verified fresh in canonical `data/observations/evals.jsonl`).
2. **Diagnostic `benchmark_version` Splits**:
   - **`bench/livecodebench`**: `v5` (880 problems, `2023-05..2025-01`), `v6` (1,055 problems, `2023-05..2025-04`), and **`v6-post-cutoff`** (strictly `problem.date > model.release_date`, requiring `n >= 30` post-release problems) to directly measure live pre- vs. post-cutoff contamination deltas.
   - **`bench/paperbench`**: `full` (20 ICML 2024 papers end-to-end replication ± SE, `BasicAgent` vs. `IterativeAgent` 24h/36h) and `code-dev` (`Code-Dev` rubric subset).
   - **`bench/mle-bench`**: `all` (75 Kaggle competitions Any-Medal % ± SE) + `low` (`Lite`), `medium`, and `high` difficulty splits.
   - **`bench/kernelbench`**: `l1-eager`, `l2-eager`, `l3-eager`, `l1-compile`, `l2-compile`, `l3-compile` (single-attempt `fast_1` over PyTorch Eager and `torch.compile`, Table 1 of `arXiv:2502.10517v1`) + `l1-eager-iter-gep`, `l2-eager-iter-gep`, `l3-eager-iter-gep` (iterative refinement w/ execution + profiling feedback `G+E+P`, Table 2).
   - **`bench/rsi-bench`** (`FrontierRSI` by Abundant AI): `frontierrsi-overall` (mean `avg@4` across all 27 open-ended tasks with exact `inference_cost_usd_total` `$114–$5,952`, `harness`, `reasoning_effort`, and 95% CI from 4-trial suite averages) + 4 domain splits (`frontierrsi-pretrain`, `frontierrsi-posttrain`, `frontierrsi-inference`, `frontierrsi-kernels`).
   - **`bench/livebench`**: Version-pinned official Apache-2.0 global averages (`2024-11-25`, `2025-05-30`, `2025-11-25`, `2026-06-25`, computed as the official unweighted mean of category means from `categories_<date>.json`).
3. **Provenance & Exclusion Rules**:
   - **`MLE-bench`**: Exclude OpenAI's separate non-standard **Test-set feedback** rows (`PR #118`, `PR #119`), `undisclosed` models, and multi-model ensembles (`o3 + GPT-4.1`, `Ensemble`). Tag OpenAI original baselines (`AIDE`, `OpenHands`, `MLAB`) as `source_type: 'independent'` and community PR submissions (with OpenAI-verified grading reports `✓`) as `source_type: 'self_reported'`, encoding `<hours>h|<open-code|closed-code>` in `harness_version`.
   - **Strict Match-Only Reconciliation**: Reconcile strictly against existing canonical `models ∪ models_tier2` (`1,236` models; zero auto-minting; verified 18/18 `FrontierRSI` models already exist canonically).

---

## Live-Verified Upstream Sources & Architecture

```mermaid
flowchart LR
  LCB["LiveCodeBench GitHub JSON<br/>(v5.json + performances_generation.json)"] --> AD["frontier-suites.ts<br/>(SyncAdapter)"]
  PB["OpenAI frontier-evals<br/>paperbench/README.md (MIT)"] --> AD
  MLE["OpenAI mle-bench<br/>README.md (MIT)"] --> AD
  KB["Stanford KernelBench<br/>arXiv:2502.10517v1 HTML"] --> AD
  RSI["Abundant AI FrontierRSI<br/>frontier-rsi.org/data.js"] --> AD
  LB["LiveBench GitHub<br/>table + categories (4 dates, Apache-2.0)"] --> AD
  AD --> ST["staging/<runId>/<br/>sources + aliases + evals + prisma"]
  ST --> MERGE["bun run merge --apply<br/>+ 0-diff offline replay"]
```

| Suite | Canonical `benchmark_id` | Live Zero-Auth Endpoint(s) | License | Expected Scope |
| :--- | :--- | :--- | :--- | :--- |
| **LiveCodeBench** | `bench/livecodebench` | `LiveCodeBench/livecodebench.github.io/main/build/{v5,performances_generation}.json` | `MIT` | ~28–36 models × `v5`, `v6`, `v6-post-cutoff` (`n >= 30`), w/ effort tiers |
| **PaperBench** | `bench/paperbench` | `openai/frontier-evals/main/project/paperbench/README.md` | `MIT` | `11` official runs (`10` `full` + `1` `code-dev`) w/ 95% CIs (`± 1.96*SE`), harness & hour cap |
| **MLE-bench** | `bench/mle-bench` | `openai/mle-bench/main/README.md` | `MIT` | `~24` valid single-LLM rows × `4` splits (`all`, `low`, `medium`, `high`) w/ SE CIs & open/closed code tag |
| **KernelBench** | `bench/kernelbench` | `https://arxiv.org/html/2502.10517v1` (Tables 1 & 2) | `arXiv-Attribution` | `7` models × `6` single-attempt `fast_1` cells + `3` models × `3` iterative `G+E+P` cells (`51` rows) |
| **FrontierRSI** | `bench/rsi-bench` | `https://frontier-rsi.org/data.js` (`window.FRSI` JSON) | `Public-Leaderboard-Attribution` | `18/18` canonical models × `5` splits (`overall` w/ `inference_cost_usd_total` + `4` domain splits = `90` rows) |
| **LiveBench** | `bench/livebench` | `LiveBench/livebench.github.io/main/public/{table,categories}_{2024_11_25,2025_05_30,2025_11_25,2026_06_25}.{csv,json}` | `Apache-2.0` | `4` official dated snapshots (`~25–90` matched models per snapshot) w/ effort extraction |

---

## Proposed Changes

### Registries & Attribution

#### [MODIFY] [providers.yaml](data/registries/providers.yaml)
- Add `frontier-suites` umbrella provider (or register individual Tier `A1` zero-auth providers `livecodebench`, `paperbench`, `mle-bench`, `kernelbench`, `frontier-rsi` alongside existing `livebench`, plus `frontier-suites` as the composite `providerId` matching the adapter). Keeping a single `frontier-suites` provider entry for the composite adapter plus updating `livebench` keeps `providers.yaml` clean and satisfies FK `aliases.provider_id -> providers.id` cleanly.

#### [MODIFY] [ATTRIBUTION.md](ATTRIBUTION.md)
- Document exact primary URLs, licenses (`MIT` for LiveCodeBench, PaperBench, MLE-bench; `Apache-2.0` for LiveBench; `arXiv-Attribution` for Stanford KernelBench `arXiv:2502.10517v1`; `Public-Leaderboard-Attribution` for Abundant AI `FrontierRSI`), and strict aggregate-only / zero-prompt anti-contamination compliance.

---

### Pipeline Adapter & Unit Tests

#### [NEW] [frontier-suites.ts](packages/pipeline/src/adapters/frontier-suites.ts)
- Exports `createFrontierSuitesAdapter(options)` and `frontierSuitesAdapter` (`id: 'frontier-suites'`, `providerId: 'frontier-suites'`, `ring: '1A'`, `paperId: 'paper_1'`).
- Exports pure, unit-testable parsers for all 6 sources:
  1. `parseLiveCodeBenchJson(raw, versionLabel, minPostCutoffProblems = 30)`: Aggregates per-model `pass@1` across all problems (discarding raw problem IDs/solutions) and computes strictly post-cutoff `pass@1` (`problem.date > model.release_date`) when `count >= 30`; parses effort suffixes `(Low)`, `(Med)`, `(High)`, `(Thinking)`.
  2. `parsePaperBenchReadme(md)`: Parses `### PaperBench Results` and `### PaperBench Code-Dev Results` Markdown tables, extracting `agent` (`BasicAgent` / `IterativeAgent`), time limit (`24h` / `36h`), model slug, `effort`, `score ± SE` (`ci_low`/`ci_high` via `± 1.96 * SE`), and date.
  3. `parseMleBenchReadme(md)`: Parses ONLY the main leaderboard table (stops before any non-standard/test-set-feedback table), strips footnote tags `[^3]`/`[^4]`, filters `undisclosed` & multi-model (`+`, `Ensemble`) entries, classifies `AIDE`/`OpenHands`/`MLAB` baseline rows as `independent` vs. external PRs as `self_reported`, and emits `all`, `low`, `medium`, `high` splits with `± 1.96 * SE` CIs and `<hours>h|<open-code|closed-code>` in `harness_version`.
  4. `parseKernelBenchArxivHtml(html)`: Deterministically parses HTML Table #1 (`fast_1` over PyTorch Eager & `torch.compile`, Levels 1–3) and Table #2 (`Iterative Refinement w G+E+P`, Levels 1–3) from `arXiv:2502.10517v1` without regex fragility or hardcoded scores.
  5. `parseFrontierRsiDataJs(jsText)`: Strips `window.FRSI =` wrapper cleanly (`JSON.parse`, zero `eval`), computes unweighted mean of task `avg` (`* 100`) across all 27 tasks (`overall`) and each of the 4 categories (`pretrain`, `posttrain`, `inference`, `kernels`), computes 95% CI from the 4 per-trial suite means (`avg_trial_0..3`), extracts `harness`, `effort`, `release` date, and attaches `cost.total_usd` as `inference_cost_usd_total` on `frontierrsi-overall` ONLY (preventing double-counting across category splits).
  6. `parseLiveBenchSnapshot(csvText, categoriesJsonText, releaseDate)`: Uses our existing RFC-4180 `parseCsv()` (`csv.ts`) and official `categories_<date>.json` to compute unweighted mean of category means (matching LiveBench's official leaderboard formula), preserving orthogonal reasoning effort (`low`/`medium`/`high`/`xhigh`/`none`) extracted from model suffixes.
- Strict match-only reconciliation against `models ∪ models_tier2` + existing `aliases.yaml`, emitting bare model aliases only (never mapping effort-tagged configs to base model IDs).
- Deterministic `obs_id` construction (`obs-fs-<suite>-...`), zero `eval`, zero new dependencies.

#### [MODIFY] [index.ts](packages/pipeline/src/index.ts)
- Register `frontierSuitesAdapter` in `ADAPTER_REGISTRY` and `export * from './adapters/frontier-suites.ts'`.

#### [NEW] [frontier-suites.test.ts](packages/pipeline/test/frontier-suites.test.ts)
- Unit tests for all 6 parsers (contamination post-cutoff split, MLE-bench Test-set feedback & ensemble exclusions, PaperBench SE → 95% CI, KernelBench HTML table parsing, FrontierRSI JSON + 4-trial CI + cost attachment, LiveBench category-mean computation).
- Full end-to-end local `Bun.serve` fixture sync → staging → `mergeStagedRun` → `--offline` `0`-diff replay idempotency test.

---

### Stage 3–6 Empirical Audit, Findings & Docs

- **Stage 3 Live Audit**: Inspect every staged row count, score range, CI validity (`0` inverted CIs), date range, and unresolved aliases across all 6 suites; refine model slug mappings if any legitimate canonical models missed.
- **Stage 4 Cross-Verification & Counter-Evidence**:
  1. **LiveCodeBench Contamination Audit**: Measure exact pre-cutoff vs. post-cutoff (`problem.date > model.release_date`) `pass@1` deltas across models to test whether static coding benchmarks suffer measurable contamination inflation.
  2. **AI R&D Autonomy vs. General Coding Gap**: Contrast `PaperBench` (`21%–26%` vs. `41.4%` human PhD), `KernelBench` single-attempt `fast_1` (`0%–36%`) vs. iterative `G+E+P` (`72%`), `MLE-bench` (`17% → 64.4%` w/ closed-source vs. open-source scaffold gap), and `FrontierRSI` (`13.5%–32.5%` across `$114–$5,952` total suite cost) against saturated coding benchmarks (`SWE-bench` / `RE-Bench`) — testing Blocker #5 (`blk/ood-algorithmic-novelty`) and Blocker #4 (`blk/compounding-step-decay`).
  3. **LiveBench Cross-Check**: Cross-verify official `LiveBench` dated CSV global averages against `P2.12` EEE `livebench` rows.
- **Stage 5–6**: Merge via `bun run merge <runId> --apply`, verify exact `0`-diff offline replay, append `1–2` verified findings to `data/synthesis/findings.jsonl`, update `AGENTS.md` Section 6, mark `P2.13` `[x]` in `ROADMAP.md`, update `walkthrough.md`, and pass full `bun run ci` (`0` errors).

---

## Verification Plan

### Automated Tests
1. `bun run format && bun run typecheck && bun run lint && bun test packages/pipeline/test/frontier-suites.test.ts`
2. `bun run sync frontier-suites` → Stage 3/4 inspection & tuning → `bun run merge <runId> --apply`
3. `bun run sync frontier-suites --offline --dry-run` (must report **`0` added, `0` updated, `0` conflicts, `0` schema errors**)
4. `bun run ci` (full `typecheck && lint && test && validate && build:db && export:parquet`, must exit `0`)

### Manual Verification
- Confirm via SQLite query that all **10 `P2.13` benchmarks** (`bench/frontiermath`, `bench/livebench`, `bench/livecodebench`, `bench/hle`, `bench/paperbench`, `bench/mle-bench`, `bench/kernelbench`, `bench/cybench`, `bench/simplebench`, `bench/rsi-bench`) are now populated (`> 0` rows each) with clean `harness_name`, `harness_version`, `reasoning_effort`, and cost/CI provenance.
- Confirm `staging/` has zero residual directories and `git status -s` contains zero `.cache/` artifacts (no git commit unless requested).

---

## Verification Plan
- Verified at original execution date (`2026-12-24`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
