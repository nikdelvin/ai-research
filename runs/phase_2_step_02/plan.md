# Implementation Plan — `P2.02` (Ingest Epoch AI Notable & All AI Models (`notable_ai_models.csv`, `all_ai_models.csv`))

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Phase / Unit**: Phase `2` · `phase_2_step_02`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_02.md`

## Goal Description
Populate Tier-2 model registry (~500–1,000+ models), training FLOPs/hardware/tokens bounds (`compute.jsonl`), and extract **Academic vs. Industry Frontier Share** (`Organization categorization`) for 2017–2026+. Inspect missing FLOPs and alias collisions.

## Locked Decisions From `grill.md`
- **Q1 (Epoch AI model inclusion scope should populate models-tier2.jsonl (targeting)**: (Recommended) Fetch and join BOTH CSVs; ingest `notable_ai_models` (2017+) ∪ `Frontier`/`Foundation` rows from `all_ai_models` (~840–870 curated high-signal models, excluding Tier-1 duplicates in `models.yaml` while linking them via `aliases.yaml` + `compute.jsonl`), enriched with `all_ai_models` FLOP bounds & estimation methods
- **Q2 (modelstier2 enforces required foreign keys on orgid -> orgs)**: (Recommended) Map Epoch org variants via `aliases.yaml` (`Google`/`DeepMind`/`Google Brain` → `google-deepmind`, `FAIR`/`Facebook` → `meta-ai`, `Z.ai (Zhipu AI)` → `zhipu-ai`, etc.), add recurring orgs (`>=3` notable models, ~35–45 orgs) + 4 explicit long-tail umbrella orgs (`other-academic`, `other-industry`, `other-government`, `other-collective`, preserving exact raw org names in `summary`), and expand `families.yaml` with major notable families + 5 domain catch-all families
- **Q3 (Only ~50.5% (419/829) of post-2017 Notable models have Training)**: (Recommended) Emit a `compute.jsonl` record for every ingested Tier-1 & Tier-2 model that has at least one empirical resource field (`FLOP`, training tokens, hardware, chip count, training power, or compute cost); keep `training_flops_low`/`high` strictly `null` unless Epoch explicitly publishes bounds (zero fabricated uncertainty intervals)
- **Q4 (we record Epoch AI's 2017–2026 Academic vs. Industry Frontier)**: (Recommended) Allow `'GLOBAL'` on `MetascienceTfpSeriesSchema.country_iso2` (matching `SociologyIndicatorSchema`), populate 2017–2026 `GLOBAL` rows in `data/history/metascience-tfp.jsonl` using Pure-Academic share of Notable AI models (34.5% in 2017 → 0.0% in 2026), and report Pure-Academic, Any-Academic (52.7% → 0.8%), Collaboration, and Strict-Frontier curves in our inspection report

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### `P2.02` Implementation Plan — Ingest Epoch AI Notable & All AI Models (`notable_ai_models.csv`, `all_ai_models.csv`)

## Goal Description

Build the first live production ingestion adapter (`epoch-models`) on top of the `P2.01` harness (`@ai-research/pipeline`) to ingest Epoch AI's CC BY 4.0 model catalogs (`notable_ai_models.csv` + `all_ai_models.csv`), populating:

1. **Tier-2 Model Registry** ([models-tier2.jsonl](data/registries/models-tier2.jsonl)): **~835 high-signal post-2017 models** (`notable_ai_models` 2017+ `n=829` ∪ `Frontier`/`Foundation` rows from `all_ai_models` 2017+ `n=25`, minus `19` models already canonical in Tier-1 `models.yaml`).
2. **Cross-Provider Aliases** ([aliases.yaml](data/registries/aliases.yaml)): Exact `epoch-models` model aliases for Tier-1 anchors (plus `epoch-models` org aliases collapsing `Google`/`DeepMind`/`Google Brain`/`Google Research` → `google-deepmind`, `Facebook`/`FAIR` → `meta-ai`, `Z.ai (Zhipu AI)` → `zhipu-ai`, etc.).
3. **Training Compute & Resource Records** ([compute.jsonl](data/observations/compute.jsonl)): Audited `TrainingComputeRecord` rows for every ingested Tier-1 and Tier-2 model that has at least one empirical resource metric (`FLOP`, unit-verified training tokens, hardware, chip count, training power MW, or compute cost), enriched with `all_ai_models.csv` explicit `lower`/`upper` FLOP bounds and estimation methods (zero fabricated uncertainty intervals).
4. **Primary Source Provenance** ([sources.jsonl](data/observations/sources.jsonl)): Canonical Epoch AI dataset snapshot `PrimarySource` entries pinned with live SHA-256 content hashes from `.cache/raw/epoch-models/<YYYY-MM-DD>/`.
5. **Academic vs. Industry Frontier Share** ([metascience-tfp.jsonl](data/history/metascience-tfp.jsonl)): Annual `GLOBAL` 2017–2026 series measuring Pure-Academic share of Epoch Notable AI models (`34.5%` in 2017 → `0.0%` in 2026), alongside full Pure-Academic, Any-Academic (`52.7%` → `0.8%`), Industry–Academia Collaboration, and Strict-Frontier (`n=58`) breakdowns during Stage 3 live inspection.

### Ingestion Dataflow

```mermaid
flowchart LR
    E1["notable_ai_models.csv\n(1,119 rows, CC BY 4.0)"] --> HC["HttpCacheClient\n.cache/raw/epoch-models/YYYY-MM-DD/"]
    E2["all_ai_models.csv\n(3,746 rows, CC BY 4.0)"] --> HC
    HC --> PARSE["RFC-4180 CSV Parser\n+ Left-Join by Model Name"]
    PARSE --> FILT["2017+ Filter\nnotable U Frontier U Foundation\n(854 rows, PRISMA-logged)"]
    FILT --> MAP["Org / Family / Tier-1 Resolver\n+ Unit-Safe Token & FLOP Mapper"]
    MAP --> STG["staging/<run-id>/\nsources | models_tier2 | aliases\ncompute | metascience_tfp"]
    STG -- "Stage 3 Live Inspection\n+ bun run merge --apply" --> DATA["Canonical data/ + 4-Pass Validate"]
```

---

## User Review Required

> [!IMPORTANT]
> **Pre-Release Schema Improvements (Clean Single Source of Truth)**:
> Since the repository is pre-release, we can tighten four schemas directly rather than working around Phase 1 stubs:
> 1. **`CountryOrGlobalSchema`** ([common.ts](packages/schema/src/common.ts)): Define one reusable `z.union([CountryIso2Schema, z.literal('GLOBAL')])` and apply it uniformly to `OrganizationSchema`, `MetascienceTfpSeriesSchema`, and `SociologyIndicatorSchema`.
> 2. **Nullable `family_id` on `ModelReleaseSchema`** ([core.ts](packages/schema/src/core.ts) & [manifest.ts](packages/schema/src/manifest.ts)): Allow `family_id: SlugIdSchema.nullable().default(null)` (`nullable: true` FK). Known model lines map to real entries in `families.yaml`, while standalone one-off models stay `null` — eliminating synthetic `other-*` placeholder rows in `families.yaml`.
> 3. **Collaboration Share in `MetascienceTfpSeriesSchema`** ([history.ts](packages/schema/src/history.ts)): Add `industry_academic_collab_share_pct: z.number().min(0).max(100).nullable().default(null)` alongside `academic_share_of_frontier_ai_pct` (Pure Academia %) so both Pure-Academic (`34.5% → 0.0%`) and Industry–Academia Collaboration (`18.2% → 0.8%`) are stored cleanly in `metascience-tfp.jsonl`.
> 4. **FTS5 Search on `models_tier2`** ([manifest.ts](packages/schema/src/manifest.ts)): Add `searchFields` to `models_tier2` so all ~835 ingested Epoch models are immediately searchable via `bun run search`.

> [!WARNING]
> **Two Upstream Epoch AI Data Hazards Caught During Live Probe (Handled Mechanically)**:
> 1. **FLOP Bound Rounding Inversion**: Upstream `ConvS2S (ensemble of 8 models)` has `Training compute lower bound = 5.65000000001e19 > Training compute (FLOP) = 5.64e19`. Rather than silently altering `mid` or crashing `TrainingComputeRecordSchema.superRefine` (`low <= mid <= high`), the adapter sets an inverted `low`/`high` bound to `null` and surfaces the exact raw upstream anomaly in Stage 3 inspection.
> 2. **`Training dataset size (total)` Non-Token Units**: Non-language models store pathology slides (`EXAONE Path 2.0`: `144,450`), image/video frames (`Movie Gen Video`: `3.4B`), or ball states (`Table Tennis Agent`: `2.4B`) in `Training dataset size (total)`. The adapter populates `training_tokens_trillions` **strictly** when `Domain` includes `Language` OR `Dataset size notes` explicitly specifies `token(s)` (e.g. `ESM3` biological tokens) — never mislabeling images/frames/slides as tokens.

---

## Proposed Changes

### Component 1: Clean Pre-Release Schema Updates

#### [MODIFY] [packages/schema/src/common.ts](packages/schema/src/common.ts)
- Export `CountryOrGlobalSchema = z.union([CountryIso2Schema, z.literal('GLOBAL')])`.

#### [MODIFY] [packages/schema/src/core.ts](packages/schema/src/core.ts)
- Use `CountryOrGlobalSchema` on `OrganizationSchema.country_iso2`.
- Make `ModelReleaseSchema.family_id` `SlugIdSchema.nullable().default(null)`.

#### [MODIFY] [packages/schema/src/history.ts](packages/schema/src/history.ts)
- Use `CountryOrGlobalSchema` on `MetascienceTfpSeriesSchema.country_iso2` and `SociologyIndicatorSchema.country_iso2`.
- Add `industry_academic_collab_share_pct: z.number().min(0).max(100).nullable().default(null)` to `MetascienceTfpSeriesSchema`.

#### [MODIFY] [packages/schema/src/manifest.ts](packages/schema/src/manifest.ts)
- Set `nullable: true` on `family_id` FK for `models` and `models_tier2`.
- Add `searchFields: { title: 'name', body: ['org_id', 'openness_level', 'modality_class', 'summary'] }` on `models_tier2`.

---

### Component 2: Curated Registry Expansion (`orgs.yaml`, `families.yaml`, `aliases.yaml`)

#### [MODIFY] [data/registries/orgs.yaml](data/registries/orgs.yaml)
- Add the **~32 recurring organizations (`>= 3` models in the 854-model Epoch union)** not yet seeded:
  - Frontier labs & industry: `bytedance`, `baidu`, `tencent`, `lg-ai-research`, `salesforce`, `thinking-machines`, `xiaomi`, `naver`, `ibm`, `minimax`, `character-ai`, `stability-ai`, `01-ai`, `inflection-ai`, `runway`, `huawei`, `sensetime`, `midjourney`, `ai21-labs`
  - Major academic / research institutes: `tsinghua-university`, `cmu`, `stanford-university`, `university-of-washington`, `uc-berkeley`, `university-of-oxford`, `shanghai-ai-lab`, `baai`, `kaist`, `mit`, `tu-munich`, `heidelberg-university`, `peking-university`, `university-of-edinburgh`, `ttic`
- Add **4 explicit long-tail umbrella organizations** (`country_iso2: GLOBAL`) for 1–2 model institutions (preserving exact raw `Organization` string in each Tier-2 model's `summary`):
  - `other-academic` (`org_type: academic`)
  - `other-industry` (`org_type: frontier_lab`)
  - `other-government` (`org_type: sovereign`)
  - `other-collective` (`org_type: open_collective`)

#### [MODIFY] [data/registries/families.yaml](data/registries/families.yaml)
- Add **only real** major notable model families (~25 entries): `phi`, `nemotron`, `command`, `nova`, `falcon`, `yi`, `internlm`, `baichuan`, `ernie`, `hunyuan`, `doubao`, `bloom`, `opt`, `starcoder`, `granite`, `jamba`, `exaone`, `minimax`, `stable-diffusion`, `flux`, `dall-e`, `sora`, `whisper`, `alphafold`, `esm`, `megatron`. Standalone single-paper models stay `family_id: null` (zero synthetic catch-all families!).

#### [MODIFY] [data/registries/aliases.yaml](data/registries/aliases.yaml)
- Seed deterministic `epoch-models` organization aliases (`Google`, `DeepMind`, `Google Research`, `Google Brain` → `google-deepmind`; `Facebook`, `Facebook AI`, `Facebook AI Research`, `Meta AI` → `meta-ai`; `Microsoft Research` → `microsoft`; `Alibaba` → `alibaba-qwen`; `Z.ai (Zhipu AI)` → `zhipu-ai`; `Moonshot` → `moonshot-ai`; `Allen Institute for AI` → `allenai`; `Nvidia` → `nvidia`; `Salesforce Research`, `Salesforce` → `salesforce`; etc.).
- Seed verified `epoch-models` model aliases for the **19 Tier-1 anchor models** present in the 854-model union (plus `Pythia-12b` in `all_ai_models.csv`), ensuring zero cross-tier collisions while linking their `compute.jsonl` records directly to Tier-1 IDs:
  - `Transformer` → `google-deepmind/transformer-2017`
  - `BERT-Large` → `google-deepmind/bert-large`
  - `GPT-2 (1.5B)` → `openai/gpt-2-xl`
  - `GPT-3 175B (davinci)` → `openai/gpt-3-175b`
  - `Chinchilla` → `google-deepmind/chinchilla-70b`
  - `GPT-3.5 Turbo` → `openai/gpt-3.5-turbo`
  - `LLaMA-65B` → `meta-ai/llama-1-65b`
  - `GPT-4 (Mar 2023)` → `openai/gpt-4-0314`
  - `Pythia-12b` → `eleutherai/pythia-12b`
  - `Mixtral 8x7B` → `mistral-ai/mixtral-8x7b`
  - `Gemini 1.5 Pro` → `google-deepmind/gemini-1.5-pro`
  - `GPT-4o` → `openai/gpt-4o-2024-05`
  - `Claude 3.5 Sonnet` → `anthropic/claude-3.5-sonnet-2024-06`
  - `Llama 3.1-405B` → `meta-ai/llama-3.1-405b`
  - `o1-preview` → `openai/o1-preview`
  - `Qwen2.5-72B` → `alibaba-qwen/qwen-2.5-72b`
  - `DeepSeek-V3` → `deepseek/deepseek-v3`
  - `DeepSeek-R1` → `deepseek/deepseek-r1`
  - `o3` → `openai/o3`
  - `Claude Sonnet 4` → `anthropic/claude-4-sonnet`

---

### Component 3: RFC-4180 CSV Utility & `epoch-models` Adapter

#### [NEW] [packages/pipeline/src/csv.ts](packages/pipeline/src/csv.ts)
- Lean, zero-dependency RFC-4180 CSV parser handling multiline quoted fields (Epoch `Abstract`, `Training compute notes`, and multi-institution `Organization` strings contain embedded newlines), escaped `""` quotes, BOM stripping, and typed header-keyed row records.

#### [NEW] [packages/pipeline/src/adapters/epoch-models.ts](packages/pipeline/src/adapters/epoch-models.ts)
- Exports `epochModelsAdapter: SyncAdapter` (`id: 'epoch-models'`, `providerId: 'epoch-models'`, `ring: '1A'`, `paperId: 'paper_1'`).
- **Fetch & Join**:
  - Fetches `https://epoch.ai/data/notable_ai_models.csv` and `https://epoch.ai/data/all_ai_models.csv` via `ctx.http.fetch(...)` into `.cache/raw/epoch-models/<YYYY-MM-DD>/` with SHA-256 verification.
  - Emits two `PrimarySource` records (`src-epoch-notable-ai-models-<YYYY-MM-DD>` and `src-epoch-all-ai-models-<YYYY-MM-DD>`, `license_spdx: 'CC-BY-4.0'`, `storage_mode: 'metadata_only'`, pinned `content_sha256`).
  - Left-joins `all_ai_models.csv` rows onto `notable_ai_models.csv` by exact `Model` name, keeping the **2017+ union**: `inNotable || Frontier model || Foundation model` (plus any Tier-1 aliased model like `Pythia-12b` for compute enrichment!).
  - Records exact PRISMA-AI funnel (`n_identified` = total rows in `all_ai_models.csv`, `n_excluded_by_reason`: `out_of_timeframe`, `non_notable_or_ablation`, `invalid_publication_date`, `n_included` = canonical models + Tier-1 compute links).
- **Deterministic Field Mappings**:
  - **Era (`era_id`)**: Maps `release_date` + reasoning/computer-use cues (`2017–2019` → `epoch-0-foundations`, `2020–2022-11-29` → `epoch-1-scaling-laws`, `2022-11-30–2023-12-31` → `epoch-2-rlhf-chat`, `2024` → `epoch-3-omni-open-convergence`, `2025+` or `o1`/`o3`/`R1` reasoning models from Sept 2024+ → `epoch-4-rlvr-agents-computer-use`).
  - **Organization (`org_id`)**: Resolves primary `Organization` via `ctx.aliases.resolve('org', 'epoch-models', primaryOrg)` → fallback umbrella org derived from `Organization categorization` (`Academia` → `other-academic`, `Government` → `other-government`, `Research collective` → `other-collective`, default → `other-industry`). Preserves full raw `Organization` string + `Notability criteria` in `summary`.
  - **Model ID (`id`)**: If `ctx.aliases.resolve('model', 'epoch-models', row.Model)` matches a Tier-1 model in `models.yaml`, skips `models_tier2` (zero cross-tier collision) and uses the Tier-1 canonical ID for `compute.jsonl`. Otherwise mints `<org_id>/<sanitized-model-slug>` (resolving any rare slug collisions deterministically by appending `-${year}` or `-${index}`), AND emits an `epoch-models` `EntityAlias` record mapping the raw Epoch `Model` string → canonical Tier-2 ID so downstream adapters (`P2.03` Epoch Benchmarks!) resolve every model with 100% accuracy!
  - **Family (`family_id`)**: Deterministic prefix/regex matcher against curated `families.yaml` entries; returns `null` cleanly for standalone models without a named family.
  - **Modality (`modality_class`, `input_modalities`, `output_modalities`)**: Maps Epoch's `Domain` tags (`Language`, `Multimodal`, `Vision`, `Image generation`, `Video`, `Audio`, `Speech`, `Biology`, `Earth science`, `Robotics`, `Games`, etc.) cleanly to our Zod enums.
  - **Openness (`openness_level`, `license_spdx`)**:
    - `Open weights (unrestricted)` → `L2_open_weights_permissive` (`Open-Weights-Unrestricted`)
    - `Open weights (restricted use)` / `Open weights (non-commercial)` → `L1_open_weights_restricted` (`Open-Weights-Restricted` / `Non-Commercial-Research`)
    - `API access` / `Hosted access (no API)` / `Unreleased` / `Limited access` / empty → `L0_closed_api` (`Proprietary`)
  - **Compute (`TrainingComputeRecord`)**:
    - Emitted whenever at least one of `{ FLOP, unit-verified tokens, hardware_type, chip_count_est, training_power_mw, training_cost_usd_est }` is non-null.
    - `training_flops_low` / `mid` / `high`: exact positive finite numbers from Epoch; drops inverted bound (`low > mid` or `high < mid`) to `null` and records anomaly metadata.
    - `training_tokens_trillions`: `Number(Training dataset size (total)) / 1e12` ONLY when `Domain` includes `Language` OR `Dataset size notes` mentions `token`.
    - `training_power_mw`: `Number(Training power draw (W)) / 1e6` (watts → megawatts).
    - `training_cost_usd_est`: prefers `Training compute cost (2023 USD)`, fallback `Training compute cost (cloud)` / `Training compute cost (upfront)`.
    - `estimation_method`: maps Epoch's `Training compute estimation method` (`Reported` → `disclosed_exact`, `Hardware` → `hardware_x_time`, `Operation counting` → `chinchilla_model`, fallback → `epoch_estimate`).
    - `confidence`: `Confident` → `high`, `Likely` → `medium`, `Speculative`/`Unknown`/empty → `low`.
  - **Academic vs. Industry Frontier Share (`metascience_tfp`)**:
    - Aggregates all `2017–2026` rows in `notable_ai_models.csv` with non-empty `Organization categorization`, emitting 10 annual `GLOBAL` records (`epoch-acad-share-global-2017`..`2026`) with `academic_share_of_frontier_ai_pct` = Pure-Academic % and `industry_academic_collab_share_pct` = Industry–Academia Collaboration % (rounded to 2 decimals).

#### [MODIFY] [packages/pipeline/src/index.ts](packages/pipeline/src/index.ts)
- Register `epochModelsAdapter` in `ADAPTER_REGISTRY` (so `bun run sync --list` and `bun run sync epoch-models` work out of the box).

---

### Component 4: Unit Tests, Live Ingestion & Stage 3–6 Scientific Execution

#### [NEW] [packages/pipeline/test/epoch-models.test.ts](packages/pipeline/test/epoch-models.test.ts)
- Deterministic unit tests covering:
  - RFC-4180 multiline CSV parsing (`csv.ts`) with embedded quotes, commas, and newlines.
  - Tier-1 deduplication (`GPT-4 (Mar 2023)`, `DeepSeek-R1`, `Transformer` link to Tier-1 `compute.jsonl`, NOT duplicated into `models_tier2`).
  - Unit-safe `training_tokens_trillions` guard (Language + explicit-token Biology converted; Vision/Robotics pathology slides & ball states left `null`).
  - Inverted FLOP bound guard (`ConvS2S`: `low > mid` safely drops `low` to `null` without failing Zod `superRefine`).
  - Academic vs. Industry annual share math (Pure Academia vs. mixed Industry–Academia collaborations).
  - Full `runAdapter(epochModelsAdapter, ...)` against fixture CSVs served by in-process `Bun.serve` + `mergeStagedRun`.

#### Live Execution & Scientific Inspection (Stages 2–6)
1. Run `bun run sync epoch-models` (caching raw CSVs to gitignored `.cache/raw/epoch-models/<YYYY-MM-DD>/` and staging diffs to `staging/<run-id>/`).
2. **Stage 3 Live Inspection**: Inspect real staged row counts, distributions by year/era/org/openness/modality, missing FLOP rate by year (especially 2024–2026 disclosure collapse!), FLOP bound anomalies, alias collisions, and full Pure-Academic vs. Any-Academic vs. Collaboration vs. Strict-Frontier table — and share real live query outputs directly with the user before/during canonical merge.
3. **Stage 4 Cross-Verification**: Cross-verify key landmark FLOPs (`GPT-3 175B` ≈ `3.14e23`, `Chinchilla 70B` ≈ `5.76e23`, `Llama 3.1 405B` ≈ `3.8e25`, `DeepSeek-V3` ≈ `3.4e24`) and Epoch's published Academic vs. Industry trend against `SPEC.md` priors.
4. **Stage 6 Merge & CI**: Run `bun run merge <run-id> --apply`, run `bun run ci` (`0` errors across `typecheck`, `lint`, `test`, `validate`, `build:db`, `export:parquet`), run live SQL queries on `dist/ai-research.sqlite`, and mark `P2.02` `[x]` in [ROADMAP.md](ROADMAP.md).

---

## Verification Plan

### Automated Tests
1. `bun run format && bun run ci` — full workspace typecheck, Biome lint, all unit + integration tests (`schema`, `pipeline`, `cli`), 4-pass validation across all 45 tables, SQLite FTS5 build, and Parquet round-trip export.
2. `bun run sync --list` — confirms `epoch-models` registered and ready (`zero` required env vars).
3. `bun run sync epoch-models --offline --dry-run` — confirms deterministic offline replay from `.cache/raw/epoch-models/` produces zero diffs after merge (`unchanged` idempotency check!).

### Manual Verification
- Live SQL inspection via `bun run query` against `dist/ai-research.sqlite`:
  - Row counts in `models_tier2`, `compute`, `aliases`, `sources`, and `metascience_tfp`.
  - Top-15 models by `training_flops_mid`, FLOP missingness % by release year (`2017–2026`), and `metascience_tfp` Academic vs. Industry trend.
- Verify `git status -s` contains zero `.cache/` or `staging/` files committed, and no `git commit`/`git push` executed.

---

## Verification Plan
- Verified at original execution date (`2026-12-24`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
