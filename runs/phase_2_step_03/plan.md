# Implementation Plan — `P2.03` (Ingest Epoch AI Benchmarks & Epoch Capabilities Index (ECI))

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Phase / Unit**: Phase `2` · `phase_2_step_03`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_03.md`

## Goal Description
Pull `benchmark_data.zip` / `eci-public` evaluation matrices, preserve `source_type` and harness tags, and cross-verify ECI trajectories across Epochs 0–4.

## Locked Decisions From `grill.md`
- **Q1 (159 of the 292 models in Epoch's eciscores.csv (including)**: (Recommended) Auto-register unmatched models from `eci_scores.csv` / `model_metadata.csv` into `models_tier2` + `aliases.yaml` (mapping `GPT-6.1 Terra` → Tier-1 `openai/gpt-6.1-skydive` first) so we retain 100% of all 292 ECI trajectories and linked benchmark rows
- **Q2 (benchmark suites inside benchmarkdata.zip should epoch-benchmarks ingest into data/observations/evals.jsonl)**: (Recommended) Ingest ALL 59 ECI benchmarks from `processed_data_for_eci.csv` (enriched with raw per-CSV `stderr`, harness/agent, reasoning effort, cost, and `source_type`) PLUS Epoch's in-house `swe_bench_verified.csv` — mapping ~24 to existing `benchmarks.yaml` IDs and adding the remaining ~35 ECI benchmarks to `benchmarks.yaml` so `P5.08` can reproduce full Bayesian IRT ECI directly from `evals.jsonl`
- **Q3 (epoch-benchmarks classify sourcetype (independent vs. selfreported) and handle multiple)**: (Recommended) Classify `source_type` deterministically (`independent` for Epoch Inspect AI + verified 3rd-party leaderboards; `self_reported` for lab tech reports/model cards/announcements) AND preserve per-reasoning-effort variants (`_low`/`_medium`/`_high`/`_xhigh`/`_max`) on Epoch's flagship Inspect AI suites (`gpqa_diamond`, `frontiermath*`, `math_level_5`, `otis_mock_aime`, `simpleqa_verified`, `swe_bench_verified`) alongside the 59-benchmark ECI matrix so test-time compute scaling is di...

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### `P2.03` Implementation Plan — Ingest Epoch AI Benchmarks & Epoch Capabilities Index (ECI)

## Goal Description

Build the `epoch-benchmarks` production ingestion adapter to fetch and parse Epoch AI's CC BY 4.0 `https://epoch.ai/data/benchmark_data.zip` (`2.54 MB`, `95` files), populating:

1. **Epoch Capabilities Index Composites** ([composites.jsonl](data/observations/composites.jsonl)): All **`292` ECI scores** (`2023–2026`, ECI `49.29 → 177.25`) with exact Bayesian 95% credible intervals (`ci_low`, `ci_high`, `index_id: 'epoch_eci'`, `index_version: 'eci-2026-12'`).
2. **Full 59-Benchmark ECI Evaluation Matrix + Flagship Multi-Effort Inspect AI Suites** ([evals.jsonl](data/observations/evals.jsonl)):
   - All **`3,301` ECI matrix rows** across **`59` ECI benchmarks** (`processed_data_for_eci.csv`), enriched from individual raw CSVs with `stderr` → 95% CIs, exact `Agent`/`Harness`/`Scaffold` tags, `Reasoning effort` → `elicitation_mode`, `Cost per task` / `Tokens per task`, `Started at`/`Run date`, and deterministic `source_type` (`independent` vs. `self_reported` for `Δ_hype` auditing).
   - **Flagship Epoch Inspect AI multi-effort rows** (`gpqa_diamond.csv`, `frontiermath.csv`, `frontiermath_tiers_1_3_v2.csv`, `frontiermath_tier_4.csv`, `frontiermath_tier_4_v2.csv`, `math_level_5.csv`, `otis_mock_aime_2024_2025.csv`, `simpleqa_verified.csv`, `swe_bench_verified.csv` — `1,397` raw rows, `814` with explicit `_low`/`_medium`/`_high`/`_xhigh`/`_max` effort tags) so same-model test-time compute scaling curves are directly queryable in SQLite/Parquet.
3. **Complete ECI Model Coverage** ([models-tier2.jsonl](data/registries/models-tier2.jsonl) + [aliases.yaml](data/registries/aliases.yaml)): Auto-register unmatched models from `eci_scores.csv` / `model_metadata.csv` (~`158` models including late-2026 frontier models `GPT-Ada`, `Claude Opus 5.6`, `Gemini Helium`, `Claude Opus 4.6`, `Gemini 3.1 Pro`, `Grok 4.6`, `Muse Spark Open`), while mapping `GPT-6.1 Terra` directly to Tier-1 `openai/gpt-6.1-skydive` and retaining 100% of all `292` ECI trajectories.
4. **Expanded Benchmark Catalog** ([benchmarks.yaml](data/registries/benchmarks.yaml)): Map `24` ECI benchmarks + `SWE-Bench verified` to `20` existing benchmark IDs (preserving distinct versions via `benchmark_version`) and add the remaining **`35` ECI benchmarks** cleanly (including unit-pure `bench/metr-horizon-score` on `pct` so `bench/metr-time-horizon` stays strictly `minutes` for `P2.11`).
5. **Primary Source Provenance** ([sources.jsonl](data/observations/sources.jsonl)): Pin `benchmark_data.zip` snapshot with SHA-256 hash from `.cache/raw/epoch-benchmarks/<YYYY-MM-DD>/`.

### Ingestion Dataflow

```mermaid
flowchart LR
    ZIP["benchmark_data.zip\n(CC BY 4.0, 2.54 MB, 95 files)"] --> HC["HttpCacheClient\n.cache/raw/epoch-benchmarks/YYYY-MM-DD/"]
    HC --> UZ["packages/pipeline/src/zip.ts\nPure-TS ZIP Extractor (node:zlib)"]
    UZ --> ECI["eci_scores.csv (292)\n+ model_metadata.csv (1,364)"]
    UZ --> PROC["processed_data_for_eci.csv (3,301)\n+ 59 ECI Raw CSVs"]
    UZ --> FLAG["9 Flagship Inspect AI CSVs (1,397)\n(incl. _low/_med/_high/_xhigh/_max + SWE-bench)"]
    ECI --> RES["Model & Alias Auto-Resolver\n(Tier-1 link + Tier-2 auto-mint)"]
    PROC & FLAG --> NORM["Harness + Effort + stderr CI +\nsource_type (independent vs self_reported)"]
    RES & NORM --> STG["staging/<run-id>/\nsources | models_tier2 | aliases\ncomposites | evals"]
    STG -- "Stage 3 Live Inspection\n+ bun run merge --apply" --> DATA["Canonical data/ + 4-Pass Validate"]
```

---

## User Review Required

> [!IMPORTANT]
> **Key Design Choices Locked During `/grill-me`**:
> 1. **100% ECI Model Retention**: Unmatched models in `eci_scores.csv` / `model_metadata.csv` (~`158` models not present in `notable_ai_models.csv`, plus `GPT-6.1 Terra` mapped to Tier-1 `openai/gpt-6.1-skydive`) are auto-registered into `models-tier2.jsonl` + `aliases.yaml` so zero ECI trajectories are dropped.
> 2. **Full 59-Benchmark ECI Matrix**: All `59` ECI benchmarks (+ Epoch's `swe_bench_verified.csv`) are mapped to `benchmarks.yaml` (using `benchmark_version` for versioned families like `FrontierMath` Tiers 1–3 vs. Tier 4, `OSWorld` v1 vs. v2, `WeirdML` v1 vs. v3, `CL-bench` vs. `CL-bench Life`, and unit-pure `bench/metr-horizon-score` for ECI's 0–100 average score) so `P5.08` (`analysis/irt_capability.py`) can reproduce Epoch's Bayesian IRT ECI directly from `dist/parquet/evals.parquet`.
> 3. **Dual Granularity & `source_type` Separation**: Every row is tagged deterministically as `independent` (Epoch Inspect AI or 3rd-party leaderboards) vs. `self_reported` (lab technical reports / model cards / announcements), and Epoch's 9 flagship Inspect AI suites preserve per-effort reasoning variants (`_low`, `_medium`, `_high`, `_xhigh`, `_max`) alongside the ECI matrix with zero duplicate `obs_id` collisions.

> [!NOTE]
> **Pure-TS Zero-Dependency ZIP Reader (`packages/pipeline/src/zip.ts`)**:
> Using `node:zlib`'s `inflateRawSync` (~65 lines of strict TypeScript parsing ZIP central directory entries) eliminates any external npm dependency or platform-specific `unzip` binary requirement and will also be reused by future ZIP-based adapters (`P4.03` Epoch Data Centers, `P4.04` Chip Sales, etc.).

---

## Proposed Changes

### Component 1: Curated Registry Updates (`orgs.yaml`, `aliases.yaml`, `benchmarks.yaml`)

#### [MODIFY] [data/registries/orgs.yaml](data/registries/orgs.yaml)
- Add 2 missing ECI organizations (`databricks`, `cerebras`) so ECI open-weight 2023 baselines (`Dolly 2.0-12b`, `Cerebras-GPT-13B`, `MPT-*`) map cleanly to real organizations instead of `other-industry`.

#### [MODIFY] [data/registries/aliases.yaml](data/registries/aliases.yaml)
- Add org aliases for `Databricks`, `MosaicML` (→ `databricks`), `Cerebras Systems` (→ `cerebras`).
- Add verified Tier-1 model alias `GPT-6.1 Terra` → `openai/gpt-6.1-skydive` (`provider_id: epoch-models`) so Epoch's ECI and Inspect AI scores for `GPT-6.1 Terra` attach cleanly to our Tier-1 anchor model without duplicating it into Tier-2.

#### [MODIFY] [data/registries/benchmarks.yaml](data/registries/benchmarks.yaml)
- Add the **`35` new canonical benchmark definitions** needed to cover all `59` ECI benchmarks cleanly (with verified `introduced_date` from Epoch's `benchmark_metadata.csv`, domain, `field_ids`, `metric_unit: pct` or `score_0_100`, `saturation_status`, `contamination_risk`, `construct_validity_notes`, and `upstream_url`):
  - Historical / saturated NLP bridges (`5`): `bench/anli`, `bench/lambada`, `bench/openbookqa`, `bench/piqa`, `bench/triviaqa`
  - Reasoning, math & science (`6`): `bench/proofbench`, `bench/critpt`, `bench/dtbench`, `bench/lmca`, `bench/vpct`, `bench/surface-evolver-bench`
  - Coding, SWE & AI R&D (`6`): `bench/mirrorcode`, `bench/frontiercode`, `bench/frontierswe`, `bench/gso-bench`, `bench/posttrainbench`, `bench/exploitbench`
  - Agentic, work & economic value (`8`): `bench/apex-agents`, `bench/deepresearch-bench`, `bench/the-agent-company`, `bench/remote-labor-index`, `bench/gdpval`, `bench/balrog`, `bench/cl-bench`, `bench/metr-horizon-score`
  - Fluid, ML, spatial, puzzles & long-context (`10`): `bench/weirdml`, `bench/chess-puzzles`, `bench/ebr-bench`, `bench/mystery-game-puzzles`, `bench/furniture-assembly`, `bench/spireclimb`, `bench/mazebench`, `bench/cadeval`, `bench/geobench`, `bench/fiction-livebench`

---

### Component 2: Pure-TS ZIP Extractor & `epoch-benchmarks` Adapter

#### [NEW] [packages/pipeline/src/zip.ts](packages/pipeline/src/zip.ts)
- `extractZipEntries(bytes: Uint8Array): Map<string, Uint8Array>` using `DataView` + `node:zlib`'s `inflateRawSync`, supporting Stored (`0`) and Deflate (`8`) entries, directory skipping, and strict signature/bounds checks.

#### [NEW] [packages/pipeline/src/adapters/epoch-benchmarks.ts](packages/pipeline/src/adapters/epoch-benchmarks.ts)
- Exports `createEpochBenchmarksAdapter(urls?)` and `epochBenchmarksAdapter: SyncAdapter` (`id: 'epoch-benchmarks'`, `providerId: 'epoch-benchmarks'`, `ring: '1A'`, `paperId: 'paper_1'`).
- **Fetch & Cache**:
  - Fetches `https://epoch.ai/data/benchmark_data.zip` via `ctx.http.fetch(...)` into `.cache/raw/epoch-benchmarks/<YYYY-MM-DD>/` with SHA-256 verification.
  - Emits one `PrimarySource` record (`src-epoch-benchmark-data-<YYYY-MM-DD>`, `license_spdx: 'CC-BY-4.0'`, `storage_mode: 'metadata_only'`, pinned `content_sha256`).
- **Model Resolution & Auto-Registration**:
  - Parses `epoch_capabilities_index/eci_scores.csv` (`292` rows) and `model_metadata.csv` (`1,364` rows) to build a lookup table `model_version → { modelName, displayName, org, date, accessibility }`.
  - Resolves every Epoch `Model` name first against `epoch-models` aliases (`ctx.aliases.lookup('model', 'epoch-models', name)`) and `epoch-benchmarks` aliases, falling back to normalized canonical match.
  - For unmatched models appearing in `eci_scores.csv` or the ingested benchmark rows (with valid `YYYY-MM-DD` date): deterministically mints a `ModelRelease` (`tier: 2`, reusing `sanitizeModelSlug`, `inferFamilyId`, `inferEraId`, `inferOpenness` shared helpers from `epoch-models.ts`) + an `epoch-models` `EntityAlias` so future adapters (`P2.04`–`P2.13`) resolve them cleanly too.
  - Skips any row whose model lacks a resolvable `YYYY-MM-DD` release date (logging under PRISMA `invalid_publication_date`).
- **Composite Index Ingestion (`composites.jsonl`)**:
  - Emits one `CompositeIndexPoint` per ECI row:
    - `point_id`: `sanitizeSlug('eci-' + canonicalModelId.replace('/', '-') + '-' + indexVersion, 110)`
    - `index_id: 'epoch_eci'`, `index_version`: derived from snapshot month (e.g. `eci-2026-12`)
    - `value`: `round2(eci)`, `ci_low`: `round2(eci_ci_low)`, `ci_high`: `round2(eci_ci_high)`
    - `observed_at`: `date` (`YYYY-MM-DD`)
- **Evaluation Observation Ingestion (`evals.jsonl`)**:
  - **Pass A — Flagship Epoch Inspect AI CSVs (`9` files, multi-effort preserved)**:
    - Parses `gpqa_diamond.csv`, `frontiermath.csv`, `frontiermath_tiers_1_3_v2.csv`, `frontiermath_tier_4.csv`, `frontiermath_tier_4_v2.csv`, `math_level_5.csv`, `otis_mock_aime_2024_2025.csv`, `simpleqa_verified.csv`, `swe_bench_verified.csv`.
    - Uses `Best score (across scorers)` (fallback `mean_score`) scaled to `0–100` (`* 100`), computes `ci_low`/`ci_high` from `± 1.96 * stderr * 100` clamped to `[0, 100]`, sets `harness_name: 'epoch-inspect-ai'`, `source_type: 'independent'`, maps `_low`/`_medium`/`_high`/`_xhigh`/`_max` suffix on `Model version` → `elicitation_mode` (`ttc_low`, `ttc_med`, `ttc_high`, else `zero_shot`), and sets `observed_at` from `Started at` (fallback model `Release date`).
    - Deterministic `obs_id` keyed on `(benchmarkId, benchmarkVersion, modelVersionSlug)` so multi-effort variants of the same model coexist cleanly without colliding!
  - **Pass B — Remaining ECI Matrix Benchmarks (`processed_data_for_eci.csv`, `51` non-flagship benchmarks + any flagship ECI row absent from Pass A)**:
    - Joins each row back to its raw CSV (via `benchmark_metadata.csv` `source_file` + `model_version`) to enrich `stderr`/`Score 95% CI`, `Agent`/`Harness`/`Scaffold`, `Reasoning effort`/`Reasoning level`, `Shots`, `Cost per task`, `Tokens per task`, `Run date`/`Started at`, and raw `Source`.
    - Scales `performance` (`0..1`) × `100` (rounded to 2 decimals) onto uniform `0–100` scale.
    - Classifies `source_type` deterministically:
      - Non-`_external` CSVs or verified 3rd-party leaderboard/eval URLs & names (`leaderboard`, `vals.ai`, `arcprize`, `conceptualreasoning`, `weirdml`, `aider`, `tbench`, `simple-bench`, `crfm`, `balrog`, `frontierswe`, `frontiercode`, `geobench`, `osworld`, `gso-bench`, `theagentcompany`, `metr`, `futuresearch`, `lmcouncil`, `cognition`, `cybench`, `cadeval`, `mazebench`, `vpct`, `fiction.live`, `surface-evolver`) → `'independent'`
      - Lab technical reports, model cards, and release announcements (`technical report`, `model card`, `report`, `announcement`, `blog`, `model family`, `open models`, `open foundation`, `mixtral of experts`, `textbooks are all you need`, `falcon series`, `baichuan 2`) → `'self_reported'`
    - Sets `harness_name` from `Agent`/`Harness`/`Scaffold` when present, else `'epoch-inspect-ai'` (for Epoch-run CSVs), `'external-leaderboard'` (`independent`), or `'lab-self-report'` (`self_reported`).
  - **Strict Anti-Contamination Compliance**: Never stores `Logs` URLs or raw eval prompts/items — strictly aggregate scores, confidence bounds, harness/effort metadata, and cost-per-task (`EvalObservationSchema.strict()` verified!).
- **PRISMA-AI Funnel**: Logs exact `n_identified`, `n_deduplicated`, `n_screened`, `n_excluded_by_reason` (`invalid_score`, `missing_release_date`, `unmapped_model_version`), and `n_included` cleanly.

#### [MODIFY] [packages/pipeline/src/index.ts](packages/pipeline/src/index.ts)
- Register `epochBenchmarksAdapter` in `ADAPTER_REGISTRY` and export `zip.ts` + `adapters/epoch-benchmarks.ts`.

---

### Component 3: Unit Tests, Live Ingestion & Stage 3–6 Scientific Verification

#### [NEW] [packages/pipeline/test/epoch-benchmarks.test.ts](packages/pipeline/test/epoch-benchmarks.test.ts)
- Deterministic unit tests covering:
  - Pure-TS ZIP reader (`extractZipEntries`) on Deflate-compressed multi-file ZIP archives built in-memory via `node:zlib` `deflateRawSync`.
  - Deterministic `source_type` classifier (`independent` vs. `self_reported`) and `elicitation_mode` / `harness_name` extraction (`_xhigh`/`_max` → `ttc_high`, `Agent` → `agent_scaffold`, `Shots: 5` → `few_shot`).
  - Full `runAdapter(epochBenchmarksAdapter, ...)` against an in-memory fixture ZIP served by local `Bun.serve` verifying: ECI composite ingestion (`ci_low <= value <= ci_high`), multi-effort GPQA/FrontierMath preservation, auto-registration of unmatched ECI models (`GPT-Ada`) without colliding with Tier-1 `openai/gpt-6.1-skydive`, and clean `mergeStagedRun`.

#### Live Execution & Stage 3–6 Scientific Loop
1. Run `bun run sync epoch-benchmarks --run-id 20261224_epoch-benchmarks` into `.cache/raw/epoch-benchmarks/` and `staging/20261224_epoch-benchmarks/`.
2. **Stage 3 Live Inspection**: Report exact counts (`composites`, `evals` by benchmark / `source_type` / `elicitation_mode`, auto-registered `models_tier2`), check for out-of-range scores, `ci_low > score` anomalies, `source_type` edge cases, and inspect top/bottom ECI trajectories across **Epochs 2–4 (`2023–2026`)** plus same-model test-time compute jumps (`_low` → `_max` on `FrontierMath` & `GPQA Diamond`)!
3. **Stage 4 Cross-Verification**: Cross-verify ECI trajectories and landmark benchmark scores (`GPT-4`, `Claude 3.5 Sonnet`, `o1`, `DeepSeek-R1`, `o3`, `Claude Sonnet 4`, `GPT-6.2/6.3`, `Claude Opus 5.6`) against Epoch's published ECI range and independent priors (`Δ_hype` contrast between `self_reported` and `independent` rows on `MMLU`/`GSM8K`/`HellaSwag`).
4. **Stage 6 Merge, CI & Roadmap**: Run `bun run merge 20261224_epoch-benchmarks --apply`, verify `--offline --dry-run` idempotency (`0` added/updated/conflicts), run full `bun run ci` (`0` errors across all tables, SQLite FTS5, and Parquet exports), and check off `P2.03` in [ROADMAP.md](ROADMAP.md).

---

## Verification Plan

### Automated Tests
1. `bun run format && bun run ci` — full typecheck, Biome lint, all unit & integration tests, 4-pass dataset validation, SQLite FTS5 compile, and Parquet round-trip verification.
2. `bun run sync epoch-benchmarks --offline --dry-run` — confirms 100% deterministic offline idempotency (`0` added/updated/conflicts).

### Manual Verification
- Live SQL queries via `bun run query` against `dist/ai-research.sqlite`:
  - ECI frontier progression by year (`2023–2026`) and top-15 models by `epoch_eci`.
  - `evals` count breakdown by `source_type`, `elicitation_mode`, and top-15 benchmarks.
  - Same-model test-time compute scaling delta (`ttc_low` vs `ttc_high`) on `bench/frontiermath` and `bench/gpqa-diamond`.
- Confirm clean `git status -s` with zero `.cache/` or `staging/` artifacts committed and no `git commit`/`git push`.

---

## Verification Plan
- Verified at original execution date (`2026-12-24`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
