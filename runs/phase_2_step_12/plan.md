# Implementation Plan — `P2.12` (Ingest EvalEval Every Eval Ever (`EEE_datastore` — Aggregate Scores Only))

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Phase / Unit**: Phase `2` · `phase_2_step_12`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_12.md`

## Goal Description
Pull multi-harness aggregate evaluation scores (`lm-eval-harness`, HELM, Inspect AI) from `evaleval/EEE_datastore` while mechanically stripping/rejecting any per-instance raw prompts (anti-contamination compliance).

## Locked Decisions From `grill.md`
- **Q1 (Live probing of evaleval/EEEdatastore uncovered two key facts: (1))**: (Recommended) Ingest official EvalEval Coalition CC-BY-4.0 warehouse snapshot (evaleval/card_backend/warehouse/latest/manifest.json + eval_results_view.parquet, 14.4MB, pinned to EEE_datastore SHA) via hyparquet + native node:zlib zstdDecompressSync — 1 fast download, 339K aggregate rows, zero raw prompts
- **Q2 (evalresultsview.parquet spans 176 source configs (339K rows), including both)**: (Recommended) Curated independent multi-harness allowlist: lm-evaluation-harness (hf-open-llm-v2), Stanford HELM, Inspect AI (Arcadia/Kensho/UK AISI), Princeton HAL, TIGER-Lab, Vals.ai, OpenEval, Sierra tau-bench, NVIDIA RULER, Scale SEAL HLE & LiveBench — strictly excluding already-ingested mirrors (Epoch/ARC/SWE/TB/Arena/PWC) and Artificial Analysis (P3.14), match-only against existing 1,236 canonical models
- **Q3 (Auditing exact metrics in evalresultsview.parquet surfaced two key split-hygiene)**: (Recommended) Add bench/ifeval to benchmarks.yaml (unlocking a 4-harness overlap across lm-eval-harness, HELM, Inspect AI & OpenEval); keep bench/gpqa-diamond strictly Diamond-only (excluding GPQA Main); encode tau-bench pass^1..pass^4 and MATH full vs level-5 via benchmark_version

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan — `P2.12`: Ingest EvalEval Every Eval Ever (`EEE_datastore` — Aggregate Scores Only)

## Goal Description

Execute atomic roadmap step **`P2.12`** (`[DATA]` Ingest EvalEval Every Eval Ever (`EEE_datastore` — Aggregate Scores Only)) to populate [evals.jsonl](data/observations/evals.jsonl) with standardized multi-harness aggregate evaluation scores across **`lm-evaluation-harness`**, **Stanford `HELM`**, **`Inspect AI`** (`Arcadia Impact`, `Kensho wild`, `UK AISI`, `INESIA`), **Princeton `HAL`**, **`TIGER-Lab`**, **`Vals.ai`**, **`OpenEval`**, **`Sierra tau2-bench` (`pass^1`–`pass^4`)**, **`Scale SEAL HLE`**, **`LiveBench`**, **`Writer WASP`**, **`Swiss AI lm_eval`**, and **`NVIDIA RULER`** — enabling direct **same-model, same-benchmark cross-harness variance measurement** (Paper I & Paper V) while maintaining 100% mechanical anti-contamination compliance.

---

## Locked `/grill-me` Design Decisions

| Decision Area | Approved Resolution |
|---|---|
| **Upstream Transport** | Fetch the official EvalEval Coalition **CC BY 4.0** aggregate warehouse (`evaleval/card_backend/warehouse/latest/manifest.json` + `eval_results_view.parquet`, `14.4 MB`, pinned directly to `evaleval/EEE_datastore` commit SHA `6b0e274266b3...`) using existing `hyparquet` + Bun/Node built-in `node:zlib` `zstdDecompressSync` (**zero new dependencies**, **zero raw prompts**). |
| **Collection Allowlist & Deduplication** | Curated allowlist of independent multi-harness frameworks & suites (`lm-evaluation-harness` `hf-open-llm-v2`, Stanford `HELM`, `Inspect AI`, Princeton `HAL`, `TIGER-Lab`, `Vals.ai`, `OpenEval`, `Swiss AI lm_eval`, `Writer WASP`, `Sierra tau-bench`, `Scale SEAL HLE`, `LiveBench`, `NVIDIA RULER`), strictly **excluding** already-directly-ingested mirrors (`epoch-ai-benchmarking`, `arc-agi`, `swe-bench-verified-leaderboard`, `terminal-bench-2.0`, `chatbot_arena`, `paperswithcode`) and `artificial-analysis-llms` (`P3.14`), and strictly **match-only** against existing `models ∪ models_tier2` (`1,236` models; zero auto-minting). |
| **Benchmark & Split Hygiene** | Add canonical **`bench/ifeval`** to [benchmarks.yaml](data/registries/benchmarks.yaml) (`97 → 98` benchmarks, unlocking a 4-harness overlap across `lm-evaluation-harness`, `HELM`, `Inspect AI`, and `OpenEval`). Keep `bench/gpqa-diamond` strictly Diamond-only (excluding `hf-open-llm-v2`'s GPQA Main 448Q). Encode `tau-bench` `pass^1..pass^4` (`pass1`–`pass4`), `MATH` `full` vs. `level-5`, `HELM` suite splits (`helm-mmlu`/`helm-lite`/`helm-classic`), and `RULER` context windows (`4k`/`8k`/`16k`/`32k`) cleanly via `benchmark_version`. |

---

## User Review Required

> [!IMPORTANT]
> **Verified Live Upstream Quirks Built Into Our Design**:
> 1. **Why `evaleval/card_backend` Instead of `viewer_parquets`**: Live probing confirmed `evaleval/EEE_datastore/viewer_parquets/*/dataset.parquet` are Hugging Face Dataset Viewer previews capped at **100 rows per benchmark**, whereas EvalEval Coalition's companion `evaleval/card_backend/warehouse/latest/eval_results_view.parquet` (`CC BY 4.0`, updated `2026-12-24T18:09:15Z`, pinned to `EEE_datastore` commit `6b0e274266b3...`) ships all **`339,447`** deduplicated aggregate rows in one `14.4 MB` ZSTD-compressed Parquet file with **zero raw prompts**.
> 2. **Zero-Dep Native ZSTD Decompression**: `eval_results_view.parquet` uses ZSTD page compression; passing `compressors: { ZSTD: (input) => new Uint8Array(zstdDecompressSync(input)) }` from built-in `node:zlib` decodes it natively in `hyparquet` with zero new npm dependencies.
> 3. **Mixed Canonical Scale Guard (`RULER` vs. Proportions)**: While almost all allowlisted suites store `score_canonical` in `[0.0, 1.0]` (including `livebench`, `scale-seal-hle`, `vals-ai`, and `tau-bench` even when `metric_unit === 'percent'`), `NVIDIA/RULER` stores `score_canonical` already on `[0, 100]` (`27.55–72.28`). Every rule in our explicit mapping table specifies `scaleMode: 'proportion_to_pct' | 'already_pct'` so no 100× scaling corruption is possible.
> 4. **Metric Polarity Guard (`HarmBench`)**: `openeval | harmbench` includes both `attack-success-rate` (`lower_is_better: true`) and `harmbench-refusal-score` (`lower_is_better: false`). Our allowlist explicitly pins **`harmbench-refusal-score`** on both `helm-safety` and `openeval` so `bench/harmbench-strongreject` never mixes inverted ASR with refusal rate.

---

## Proposed Changes

### 1. Canonical Registries & Attribution

#### [MODIFY] [benchmarks.yaml](data/registries/benchmarks.yaml)
- Add canonical **`bench/ifeval`** (`IFEval — Instruction-Following Eval`, `domain: historical_saturated`, `field_ids: [field/general-multidisciplinary]`, `introduced_date: "2023-11-14"`, `metric_unit: pct`, `scale_min: 0`, `scale_max: 100`, `saturation_status: approaching_ceiling`, `contamination_risk: low`, `upstream_url: "https://arxiv.org/abs/2311.07911"`).

#### [MODIFY] [providers.yaml](data/registries/providers.yaml)
- Update `evaleval-eee` entry with `format: "Parquet (ZSTD) + JSON Manifest"`, `license_spdx: "CC-BY-4.0"`, `endpoint_or_url: "https://huggingface.co/datasets/evaleval/card_backend/resolve/main/warehouse/latest/eval_results_view.parquet"`, and verified caveats noting the `EEE_datastore` commit pin (`manifest.json`), native ZSTD decoding, strict anti-contamination aggregate-only ingestion, and curated multi-harness allowlist.

#### [MODIFY] [ATTRIBUTION.md](ATTRIBUTION.md)
- Update the **EvalEval — Every Eval Ever (`EEE_datastore` & `card_backend`)** row citing both `evaleval/EEE_datastore` (`MIT`) and `evaleval/card_backend` (`CC BY 4.0`, Avijit Ghosh et al., `arXiv:2606.09809`, *Evaluation Cards: An Interpretive Layer for AI Evaluation Reporting*).

---

### 2. Zero-Auth EvalEval Multi-Harness Parquet Adapter & Unit Tests

#### [NEW] [evaleval-eee.ts](packages/pipeline/src/adapters/evaleval-eee.ts)
- Exports `createEvalEvalEeeAdapter(options?)`, `evalevalEeeAdapter` (`id: 'evaleval-eee'`, `providerId: 'evaleval-eee'`, `ring: '1A'`, `paperId: 'paper_1'`), `EEE_ALLOWLIST_RULES`, and helper `reconcileEeeModel(...)`.
- Fetches:
  1. `https://huggingface.co/datasets/evaleval/card_backend/resolve/main/warehouse/latest/manifest.json` (extracts exact snapshot timestamp & pinned `EEE_datastore` commit SHA)
  2. `https://huggingface.co/datasets/evaleval/card_backend/resolve/main/warehouse/latest/eval_results_view.parquet` (reads ONLY aggregate score/metadata columns via `hyparquet` + `node:zlib` `zstdDecompressSync`; never touches `instance_*` fields).
- Emits 1 `PrimarySource` (`src-evaleval-eee-warehouse-<YYYY-MM-DD>`, `license_spdx: 'CC-BY-4.0'`, `storage_mode: 'structured_digest_only'`, exact Parquet SHA-256, title citing the pinned `EEE_datastore` commit SHA).
- **Explicit Curated Multi-Harness Allowlist (`38` exact `(composite_slug, benchmark_id, metric_id)` rules)**:
  - **Stanford `HELM`**: `helm-mmlu::mmlu`, `helm-lite::{mmlu,gsm8k,math,openbookqa}`, `helm-classic::{mmlu,hellaswag,openbookqa}`, `helm-capabilities::{mmlu-pro,ifeval}`, `helm-safety::harmbench` (`harmbench-refusal-score`).
  - **Hugging Face `lm-evaluation-harness`**: `hf-open-llm-v2::{mmlu-pro,bbh,math-level-5,ifeval}` (excludes GPQA Main).
  - **`Inspect AI`**: `Arcadia Impact` (`mmlu-pro`, `gaia`, `gpqa-diamond--arcadia-impact`, `ifeval--arcadia-impact` [`prompt-level-strict-accuracy`], `openai-humaneval`, `mbpp`, `cybench`); `Kensho wild` (`mmlu-pro`, `mmlu`, `bbh`, `gsm8k`, `hellaswag`, `math`, `piqa`, `winogrande`, `ifeval`, `bigcodebench`, `chembench`); `UK AISI` `aisi-inference-scaling::{swe-bench-pro,hle,frontiermath}`; `INESIA` `inesia-evaluations::gpqa-diamond`.
  - **Princeton `HAL`**: `hal::{gaia,scicode}`.
  - **Independent Suites & Open Leaderboards**: `mmlu-pro-leaderboard::mmlu-pro` (`TIGER-Lab`), `vals-ai::{mmlu-pro,gpqa-diamond}`, `wasp::gpqa-diamond` (`Writer`), `openeval::{mmlu-pro,gsm8k,openbookqa,ifeval,harmbench}` (`harmbench-refusal-score`), `swissai-apertus-evals::mmlu-pro` (`lm_eval`), `scale-seal-hle::hle`, `livebench::livebench`, `tau-bench::tau-bench` (`pass-at-1`, `pass-hat-2`, `pass-hat-3`, `pass-hat-4` with per-trajectory USD `cost-per-task` joined onto `pass1` when present), and `ruler::RULER classic {4K,8K,16K,32K}` (`already_pct`).
- **Strict Reconciliation & Provenance Normalization**:
  - Reconciles `model_id` / `model_key` / `model_info.name` strictly against existing `models ∪ models_tier2` (`1,236` models; leveraging existing `huggingface-hub`, `openrouter`, `models-dev`, `epoch-models`, `lmarena`, and `evaleval-eee` aliases plus deterministic normalized HF slug matching — zero auto-minting of fine-tunes/merges!).
  - Maps `evaluator_relationships` cleanly (`third_party` → `'independent'`, `first_party` only → `'self_reported'`, `collaborative` → `'reproduced'`).
  - Encodes exact `harness_name` (`<eval_library.name> (<evaluator_display_name>)`, e.g., `lm-evaluation-harness (Hugging Face)`, `helm (Stanford CRFM)`, `inspect_ai (Kensho)`, `inspect_ai (Arcadia Impact)`, `HAL (Princeton SAgE Team)`, `tau2-bench (Sierra)`) and `harness_version` (`<composite_slug>|<metric_id>[|ver]`).
  - Preserves canonical 95% CIs (`score_ci_lower_canonical`, `score_ci_upper_canonical`) when valid (`ci_low <= score <= ci_high` and `ci_low < ci_high`).
  - Parses `evaluation_timestamp` (ISO string or Unix epoch seconds) with fallback to model `release_date` / snapshot date.

#### [MODIFY] [index.ts](packages/pipeline/src/index.ts)
- Export `evaleval-eee.ts` & register `evalevalEeeAdapter` in `ADAPTER_REGISTRY`.

#### [NEW] [evaleval-eee.test.ts](packages/pipeline/test/evaleval-eee.test.ts)
- Generates a real Parquet fixture via `hyparquet-writer` (testing both uncompressed & `node:zlib` ZSTD paths) served over local `Bun.serve` with isolated `idPrefix: 'fixture-'`:
  - Verifies allowlist filtering (excludes `epoch-ai-benchmarking`, `hf-open-llm-v2::gpqa` Main, `openeval::harmbench` inverted ASR, and `is_slice: true` rows).
  - Verifies scale normalization (`proportion_to_pct` vs. `RULER` `already_pct`), `tau-bench` `pass^1`–`pass^4` + `cost-per-task` join, `harness_name` / `source_type` classification, strict `.strict()` anti-contamination compliance, and exact `0`-diff offline replay idempotency.

---

## Verification Plan

### Automated Tests
1. `bun run format && bun run typecheck && bun run lint && bun test` — verify all existing `52` tests plus new `evaleval-eee.test.ts` pass cleanly.

### Live Ingestion, Stage 3–5 Multi-Harness Variance Audit & Replay Verification
1. **Stage 2**: Run `bun run sync evaleval-eee` into `staging/` (raw caches strictly in `.cache/raw/evaleval-eee/<date>/`).
2. **Stage 3**: Inspect PRISMA funnel, top unmapped models in `unresolved-aliases.json` (confirm zero high-value canonical Frontier/Tier-1/Tier-2 models were missed by alias patterns!), check `0` inverted CIs, `0` out-of-range scores (`< 0` or `> 100`), and verify zero `RULER` or `HarmBench` scale/polarity bugs.
3. **Stage 4 (Cross-Harness Variance & `pass^k` Reliability Audit)**:
   - Measure **same-model, same-benchmark cross-harness score dispersion** across `lm-evaluation-harness` (`hf-open-llm-v2`), Stanford `HELM`, `Inspect AI` (`Kensho` / `Arcadia Impact`), `TIGER-Lab`, `Vals.ai`, `OpenEval`, and `Epoch AI` on **`MMLU-Pro`**, **`MMLU`**, **`GPQA Diamond`**, **`IFEval`**, **`BBH`**, and **`GSM8K`** (computing median & max cross-harness spreads on identical weight-frozen models!).
   - Quantify **`τ-bench` `pass^1 → pass^4` compounding consistency collapse** (`Sierra tau2-bench`) directly validating Blocker #4 (`blk/compounding-step-decay`)!
   - Cross-verify `EvalEval` `GPQA Diamond`, `MMLU`, `GSM8K`, `BBH`, and `HellaSwag` against our `P2.03` Epoch AI observations, plus `UK AISI SWE-bench Pro`, `Scale SEAL HLE`, `LiveBench`, `GAIA`, and `HarmBench`.
4. **Stage 5**: Append `1–2` verified high-signal empirical discoveries to [findings.jsonl](data/synthesis/findings.jsonl) anchored strictly to primary `source_ids`.
5. **Stage 6**: Merge staged run (`bun run merge <runId> --apply`), verify **exact `0`-diff offline replay** (`bun run sync evaleval-eee --offline --dry-run`), remove merged `staging/` dir, run `bun run ci` (exit `0`), and update [ROADMAP.md](ROADMAP.md) (`P2.12` `[x]`), [AGENTS.md](AGENTS.md), and `walkthrough.md`.

---

## Verification Plan
- Verified at original execution date (`2026-12-24`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
