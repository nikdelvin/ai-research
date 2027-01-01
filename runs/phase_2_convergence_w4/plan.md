# Implementation Plan — `P2-CW4` (Phase 2 Convergence Wave 4 — Zero-Gap Epistemic Resolution & 100% Local `.md` Coverage)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Phase / Unit**: Phase `2` · `phase_2_convergence_w4`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_waves4_5_zero_gaps.md`

## Goal Description
Achieve `0 / 18,030` `unfilled_gap` cells using the 5-state epistemic taxonomy and `1,202/1,202` (`100%`) local Markdown provenance coverage.

## Locked Decisions From `grill.md`
- **Q1 (we define the epistemic taxonomy so unreported stays scientifically)**: (Recommended) 5 states (`populated` | `not_applicable` | `undisclosed_proprietary` | `unreported` | `unfilled_gap`) with machine-readable `unreported_reason` metadata (distinguishing author-omitted specs/compute vs. not-scored-on-ingested-benchmarks vs. no-standalone-vendor-page) — achieves 0 `unfilled_gap` with full transparency
- **Q2 (Before tagging remaining un-scored models as unreported, how comprehensive)**: (Recommended) Full Multi-Source Wave 4: (1) HF Open LLM Leaderboard v1 + v2 Parquet, (2) Stanford CRFM HELM Capabilities v1.12 + Lite v1.13 JSON, (3) Verified Primary-Paper & Domain-Anchor Evals (Tier-1 classics Transformer/BERT/GPT-3/Chinchilla + VLMs/ImageNet/CASP14/MMMU/MathVista/GenEval/LIBERO + cached HF card/Epoch abstract eval tables), plus (4) Local Open-Card training-token mining (~24+ models) and closing the last 13 open-weight param/context gaps before tagging anything `unreported`
- **Q3 (Wave 5 resolve the 341 thin description stubs, 417)**: (Recommended) Mine cached OpenRouter descriptions + HF README intros first, synthesize strictly factual metadata-grounded summaries for any remaining thin stubs (zero speculation), mark verified one-off models `is_standalone_release: true` (`not_applicable` for `family_id`), and generate 1 original analytical Markdown digest per unique non-OSI primary source under `content/sources/digests/` (~830 small .md files, ~1.8 MB total -> 1,202/1,202 local .md)
- **Q4 (Wave 5 expose the upgraded 5-state epistemic status engine)**: (Recommended) Upgrade `v_model_coverage_inventory`, CLI, Markdown ledger, CSV/JSON & interactive HTML explorer to surface `modality_class`, `architecture_type`, `parent_model_id`, `citation_count`, per-cell 5-state epistemic statuses + `unreported_reason` codes, a top-level per-column 5-state summary table (`populated` | `not_applicable` | `undisclosed_proprietary` | `unreported` | `unfilled_gap` = 0), and interactive state/reason filters in HTML

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Waves 4 & 5 Implementation Plan — Multi-Source Benchmark Expansion, `100%` Local `.md` Digests & `0` `unfilled_gap` Epistemic Resolution

## Goal Description

Complete the final two waves of the **Full `1,202`-Model × `30+`-Column Inventory Completion Milestone** in `.`:

1. **Wave 4 — Exhaustive Multi-Source Benchmark Harvest, Open-Card Token Mining & Residual Spec Closure**:
   - Close the last `13` actionable core-spec gaps (`3` open-weight `params_total_b`, `4` `params_active_b`, `6` `context_window_tokens`) and mine disclosed **`training_tokens_trillions`** straight from our `252` cached verbatim HF `open-cards/`.
   - Register missing classic & domain-native benchmarks in `data/registries/benchmarks.yaml` (`bench/truthfulqa`, `bench/musr`, `bench/gpqa-main`, `bench/math-level-5`, `bench/wildbench`, `bench/omni-math`, `bench/legalbench`, `bench/medqa`, `bench/wmt14-en-de`, `bench/imagenet-1k`, `bench/casp14-gdt`, `bench/mmmu`, `bench/mathvista`, `bench/geneval`, `bench/libero`, checking existing IDs first so zero duplicates occur).
   - Build and merge three deterministic, zero-auth, offline-replayable Wave 4 adapters (`#20`–`#22`):
     - **Adapter #20 `hf-open-llm`**: Official Hugging Face Open LLM Leaderboard **v1** (`open-llm-leaderboard-old/contents`, `1.37 MB` Parquet: `ARC-Challenge`, `HellaSwag`, `MMLU`, `TruthfulQA`, `WinoGrande`, `GSM8K`) and **v2** (`open-llm-leaderboard/contents`, `1.11 MB` Parquet: raw unnormalized `IFEval`, `BBH`, `MATH Lvl 5`, `GPQA Main`, `MuSR`, `MMLU-Pro`), joined strictly via verified `huggingface-hub` aliases (`source_type: independent_audited`), rejecting `Flagged`/`Merged` runs and avoiding duplicate metric collisions with `evaleval-eee`.
     - **Adapter #21 `stanford-helm`**: Official Stanford CRFM **HELM Capabilities `v1.12.0`** (`61` models: `MMLU-Pro`, `GPQA`, `IFEval`, `WildBench`, `Omni-MATH`) and **HELM Lite `v1.13.0`** (`91` models: `MMLU`, `MATH`, `GSM8K`, `LegalBench`, `MedQA`, `WMT 2014`) via live zero-auth GCS JSON (`crfm-helm-public`), tagged `source_type: independent_audited`.
     - **Adapter #22 `paper-evals`**: Verified primary-paper & model-card benchmark extraction (`source_type: self_reported_paper`) combining (a) structured YAML `model-index` / verified open-card eval tables, (b) Tier-1 classics (`Transformer 2017` WMT14, `BERT-Large` GLUE/SQuAD 2.0, `GPT-3 175B` HellaSwag/MMLU, `Chinchilla 70B` MMLU, `LLaMA-1 65B`, `Pythia-12B`, `OLMo-7B`), and (c) domain-native anchors across vision (`ImageNet-1K`), structural biology (`CASP14` AlphaFold 2/3, RoseTTAFold), multimodal (`MMMU`, `MathVista`), diffusion (`GenEval`), and robotics (`LIBERO` π0/OpenVLA/RT-2), plus open-card `training_tokens_trillions` enrichment on `compute`.
2. **Wave 5 — `1,202 / 1,202` Local `.md` Digests, `0` Thin Stubs & Universal 5-State Epistemic Cell-Status Engine (`unfilled_gap = 0`)**:
   - Eliminate all `341` thin description stubs (`epoch_bench_stub=179`, `openrouter_api_stub=99`, `epoch_structured_template=63`) by mining our cached **`489 / 489` OpenRouter official descriptions** + HF README lead paragraphs first, and generating strictly factual metadata-grounded descriptions (org, date, modality, architecture, params, context, evals, primary source title — zero speculation) for any remaining stubs.
   - Complete `family_id` taxonomy: link any remaining multi-release families and set `is_standalone_release: true` on verified one-off models so `family_id` resolves cleanly to `not_applicable`.
   - Expand `model-cards.ts` to render **1 grounded, original analytical Markdown digest per unique non-OSI primary source** under `content/sources/digests/<slug>.md` (~`830` small `.md` files, ~`1.8 MB` total) → **`1,202 / 1,202` (`100.0%`) local `.md` coverage** (Pass `4a` SHA-256 + Pass `4a.2` path isolation verified, `0` orphans).
   - Implement the **Universal 5-State Epistemic Cell-Status Engine** (`populated` | `not_applicable` | `undisclosed_proprietary` | `unreported` | `unfilled_gap`) with machine-readable **`unreported_reason`** metadata across `v_model_coverage_inventory`, `model-inventory.ts`, Markdown ledger, CSV/JSON exports, and the interactive HTML explorer, surfacing `modality_class`, `architecture_type`, `parent_model_id`, and `citation_count` and mechanically asserting **`unfilled_gap === 0` across all `36,060+` cells**!

---

## Architecture & Execution Flow

```mermaid
flowchart TD
    W4A["Wave 4A: Close Last 13 Core-Spec Gaps\n& Register Classic/Domain Benchmarks\n(benchmarks.yaml + providers.yaml)"]
    W4B["Wave 4B: Adapter #20 hf-open-llm\n(HF Open LLM v1 + v2 Parquet,\nindependent_audited, zero-auth)"]
    W4C["Wave 4C: Adapter #21 stanford-helm\n(HELM Capabilities v1.12 + Lite v1.13 JSON,\nindependent_audited, zero-auth)"]
    W4D["Wave 4D: Adapter #22 paper-evals\n(Tier-1 classics, VLM/Vision/Bio/Diffusion/Robotics\nprimary papers, HF open-card token mining)"]
    W5A["Wave 5A: Zero Thin Stubs & Standalone Families\n(OpenRouter 489 cached descriptions + HF intros\n+ factual metadata summaries + is_standalone_release)"]
    W5B["Wave 5B: 1,202 / 1,202 Local .md Digests\n(model-cards.ts -> ~830 digests under\ncontent/sources/digests/, Pass 4a + 4a.2)"]
    W5C["Wave 5C: Universal 5-State Epistemic Engine\n(populated | not_applicable | undisclosed_proprietary\n| unreported + unreported_reason | unfilled_gap = 0)\nin SQLite view, CLI, MD, CSV, JSON, HTML"]
    W5D["Wave 5D: Ring 1A Recalibration, Docs Sync,\nFull CI & 22/22 0-Diff Offline Replay"]

    W4A --> W4B --> W4C --> W4D --> W5A --> W5B --> W5C --> W5D
```

---

## User Review Required

> [!IMPORTANT]
> **Universal 5-State Epistemic Taxonomy + Machine-Readable `unreported_reason` Contract**:
> Every nullable inventory cell across all `1,202` models is deterministically classified into one of five mutually exclusive states (enforced by unit tests: `sum === 1,202` per column, `unfilled_gap === 0`):
> - **`populated`**: Verified primary-source value present (`> 0` for count columns).
> - **`not_applicable`**: Structurally inapplicable by verified modality, architecture, or lifecycle:
>   - `family_id`: `is_standalone_release === true` (verified one-off model).
>   - `context_window_tokens`: non-LLM (`scientific_domain`, `diffusion_media`, `robotics_vla`) or pre-Transformer recurrent/non-windowed architectures (LSTM/QRNN/ConvS2S/RNN).
>   - `training_tokens_trillions`: non-LLM modalities (`scientific_domain`, `diffusion_media`, `robotics_vla`).
>   - `eci_score`: non-LLM modalities or pre-Nov-2022 models outside Epoch ECI's evaluation window.
>   - `pricing_points`: non-LLM modalities, pre-Nov-2022 models, academic papers (`primary_source_kind === 'paper'`), open-weight checkpoints without commercial API hosting, or research/internal/non-token-priced models.
> - **`undisclosed_proprietary`**: Strictly `openness_level === 'L0_closed_api'` commercial non-paper lab releases whose vendor withholds internal architecture/parameter/compute/context specs.
> - **`unreported`** *(renamed universally from `unreported_in_paper`)*: Exhaustively audited primary sources or upstream leaderboards where public data does not exist — **ALWAYS paired with an explicit `unreported_reason` code**:
>   - `author_omitted_spec`: Academic paper or open-weight card omits scalar `params_total_b`, `params_active_b`, or `context_window_tokens`.
>   - `author_omitted_compute`: Academic paper or open-weight card/blog omits `training_flops_mid`, `training_tokens_trillions`, or `training_power_mw`.
>   - `not_scored_by_epoch_eci`: Post-Nov-2022 LLM not evaluated by Epoch AI's ECI suite.
>   - `no_public_benchmark_score_found`: Model not covered by any of the 12+ ingested independent leaderboards or primary-paper benchmark tables after Wave 4 exhaustive harvest.
>   - `no_standalone_vendor_page`: Official vendor hosts only a catalog/version hub (`Midjourney v1`, `ERNIE Light DT 1.0`, `Doubao Seed Evolving`).
>   - `no_public_api_pricing_sku`: Commercial closed model with no public per-token API pricing table tracked across OpenRouter/LiteLLM/Models.dev.
> - **`unfilled_gap`**: Actionable missing cells that SHOULD be populated (`local_card_path = null`, thin description stubs, unresolved non-standalone `family_id`, un-audited specs) — mechanically verified at **`0`** after Waves 4 & 5.

> [!NOTE]
> **Strict Anti-Contamination, License & Provenance Guardrails**:
> - Every Wave 4 eval observation conforms to `EvalObservationSchema.strict()` (aggregate scores & harness metadata only; zero raw prompts/answers) and strictly separates `source_type: 'independent_audited'` (`hf-open-llm`, `stanford-helm`) from `source_type: 'self_reported_paper'` (`paper-evals`).
> - `content/sources/open-cards/` remains strictly restricted to `PERMISSIVE_SNAPSHOT_LICENSES` (Pass `4a` byte-for-byte SHA-256 verified); all `~830` analytical Markdown digests live strictly under `content/sources/digests/` (Pass `4a.2` path-isolated, zero copyrighted verbatim copies).
> - Zero `git commit` / `git push` will be executed unless explicitly requested.

---

## Proposed Changes

### Wave 4A — Registries, Residual Core-Spec Closure & Attribution

#### [MODIFY] [benchmarks.yaml](data/registries/benchmarks.yaml)
- Add any missing Wave 4 benchmarks (checking existing `98` IDs first to avoid duplicates):
  - `bench/truthfulqa`, `bench/musr`, `bench/gpqa-main` (strictly distinct from `bench/gpqa-diamond`!), `bench/math-level-5`, `bench/wildbench`, `bench/omni-math`, `bench/legalbench`, `bench/medqa`, `bench/wmt14-en-de`, `bench/imagenet-1k`, `bench/casp14-gdt`, `bench/mmmu`, `bench/mathvista`, `bench/geneval`, `bench/libero`.

#### [MODIFY] [providers.yaml](data/registries/providers.yaml) & [ATTRIBUTION.md](ATTRIBUTION.md)
- Register `hf-open-llm` (Hugging Face Open LLM Leaderboard v1 & v2, Apache-2.0 / ODC-By, zero-auth Parquet), `stanford-helm` (Stanford CRFM HELM Capabilities & Lite, Apache-2.0, zero-auth GCS JSON), and `paper-evals` (Primary-Paper & Model-Card Verified Benchmark Ledger).

#### [MODIFY] [enrichment-registry.ts](packages/pipeline/src/adapters/enrichment-registry.ts)
- Close the last `6` open-weight context-window gaps (`nvidia/nvila-15b`, `nvidia/vila1.5-13b`, `google-deepmind/funsearch`, `stanford-university/s4`, `other-academic/zidong-taichu`, `meta-ai/retrieval-augmented-generator`) via verified primary-paper lookup (`search_web` during Wave 4A) and confirm paper-linked status for `chai-1`, `gencast`, `multiband-diffusion`.

---

### Wave 4B — Adapter #20: Hugging Face Open LLM Leaderboard v1 & v2

#### [NEW] [hf-open-llm.ts](packages/pipeline/src/adapters/hf-open-llm.ts)
- Fetches and caches `https://huggingface.co/api/datasets/open-llm-leaderboard/contents/parquet/default/train/0.parquet` (`v2`, `1.11 MB`) and `https://huggingface.co/api/datasets/open-llm-leaderboard-old/contents/parquet/default/train/0.parquet` (`v1`, `1.37 MB`), parsed natively via `hyparquet` (+ `node:zlib` ZSTD support if needed).
- Joins `fullname` strictly against canonical `huggingface-hub` aliases in `data/registries/aliases.yaml` (case-insensitive exact match on official HF repo IDs — zero fuzzy drift).
- Excludes rows with `Flagged === true` or `Merged === true`, deduplicates multi-precision submissions per `(fullname, suite)` preferring `bfloat16 > float16 > float32 > 8bit > 4bit`, and skips `(model_id, benchmark_id)` pairs already present from `evaleval-eee`'s `hf-open-llm-v2` import to eliminate duplicate counts.
- Maps **v2** raw unnormalized accuracy (`* 100` where `[0, 1]`): `IFEval Raw -> bench/ifeval`, `BBH Raw -> bench/bbh`, `MATH Lvl 5 Raw -> bench/math-level-5`, `GPQA Raw -> bench/gpqa-main` (never `gpqa-diamond`!), `MUSR Raw -> bench/musr`, `MMLU-PRO Raw -> bench/mmlu-pro`.
- Maps **v1** (`[0, 100]`): `ARC -> bench/arc-challenge`, `HellaSwag -> bench/hellaswag`, `MMLU -> bench/mmlu`, `TruthfulQA -> bench/truthfulqa`, `Winogrande -> bench/winogrande`, `GSM8K -> bench/gsm8k`.
- Stamps `source_type: 'independent_audited'`, `harness_version: 'lm-evaluation-harness (hf-open-llm-v1|v2)'`, and validated `eval_date >= model.release_date` (clamped cleanly or using `Submission Date`/`date` so Pass 4 temporal checks pass with `0` errors).

#### [NEW] [hf-open-llm.test.ts](packages/pipeline/test/hf-open-llm.test.ts)
- Unit tests verifying `Flagged`/`Merged` exclusion, precision ranking, `GPQA Raw -> bench/gpqa-main` guard, `[0, 1] -> [0, 100]` raw scale normalization, dedupe against `evaleval-eee`, and `0`-diff offline replay.

---

### Wave 4C — Adapter #21: Stanford CRFM HELM (Capabilities & Lite)

#### [NEW] [stanford-helm.ts](packages/pipeline/src/adapters/stanford-helm.ts)
- Fetches and caches:
  - `https://storage.googleapis.com/crfm-helm-public/capabilities/benchmark_output/releases/v1.12.0/groups/core_scenarios.json` (`61` models)
  - `https://storage.googleapis.com/crfm-helm-public/lite/benchmark_output/releases/v1.13.0/groups/core_scenarios.json` (`91` models)
- Resolves HELM model display names deterministically via explicit curated alias map + `ctx.aliases.resolve` against canonical `models ∪ models_tier2` (strictly rejecting unmapped snapshots cleanly via PRISMA exclusions).
- Maps verified columns (`[0, 1] -> [0, 100]` pct; BLEU-4 kept on exact scale):
  - **Capabilities `v1.12.0`**: `MMLU-Pro -> bench/mmlu-pro`, `GPQA -> bench/gpqa-diamond` (verify exact HELM Capabilities GPQA split before mapping!), `IFEval -> bench/ifeval`, `WildBench -> bench/wildbench`, `Omni-MATH -> bench/omni-math`.
  - **Lite `v1.13.0`**: `MMLU -> bench/mmlu`, `MATH -> bench/math`, `GSM8K -> bench/gsm8k`, `LegalBench -> bench/legalbench`, `MedQA -> bench/medqa`, `WMT 2014 -> bench/wmt14-en-de`.
- Emits `source_type: 'independent_audited'`, `harness_version: 'crfm-helm-capabilities-v1.12.0'` / `'crfm-helm-lite-v1.13.0'`, and canonical `aliases` for `stanford-helm`.

#### [NEW] [stanford-helm.test.ts](packages/pipeline/test/stanford-helm.test.ts)
- Unit tests verifying HELM table JSON parsing, score bounds `[0, 100]`, unmapped model PRISMA accounting, and `0`-diff offline replay.

---

### Wave 4D — Adapter #22: Verified Primary-Paper Evals & Local Open-Card Token Mining

#### [NEW] [paper-evals.ts](packages/pipeline/src/adapters/paper-evals.ts)
- **Part 1 — Curated Primary-Paper & Domain-Anchor Eval Ledger (`source_type: 'self_reported_paper'`)**:
  - Every record cites an existing canonical primary paper/model-card `source_id` already in `data/observations/sources.jsonl` (zero uncited numbers):
    - **Tier-1 Classic Anchors**: `google-deepmind/transformer-2017` (`WMT14 EN-DE` BLEU `28.4`), `google-deepmind/bert-large` (`GLUE` `80.5`, `SQuAD 2.0` F1 `83.1`), `openai/gpt-2-xl` (`HellaSwag` / zero-shot), `openai/gpt-3-175b` (`HellaSwag` `78.9`, `MMLU` `43.9`, `SuperGLUE` `71.8`), `google-deepmind/chinchilla-70b` (`MMLU` `67.5`, `HellaSwag` `80.8`), `meta-ai/llama-1-65b` (`MMLU` `63.4`, `HellaSwag` `84.2`, `ARC-Challenge` `56.0`), `eleutherai/pythia-12b` (`HellaSwag`, `ARC-Challenge`), `allenai/olmo-7b` (`HellaSwag`, `ARC-Challenge`, `MMLU`).
    - **Multimodal & VLM Anchors (`MMMU`, `MathVista`)**: Frontier & open-weight VLMs (`GPT-4V`, `GPT-4o`, `Claude 3.5 Sonnet`, `Gemini 1.5 Pro`, `Qwen2-VL`/`Qwen2.5-VL`/`Qwen3-VL`, `LLaVA`, `InternVL`, `Pixtral`, `PaLI-3`/`PaLI-X`, `NVLM-D-72B`, `BLIP-2`, `CogVLM`).
    - **Vision / Science / Diffusion / Robotics Domain Anchors**:
      - `ImageNet-1K` Top-1 (`ViT-H/14`, `ConvNeXt`, `EfficientNet`, `CLIP`, `DINOv2`, `BEIT-3`, `ResNeXt`).
      - `CASP14` GDT-TS (`AlphaFold 2` `92.4`, `RoseTTAFold`, `ESM-2`/`ESMFold`).
      - `GenEval` (`FLUX`, `Stable Diffusion 3`, `SDXL`, `DALL-E 3`, `Imagen 3`, `GPT Image`).
      - `LIBERO` (`π0`, `OpenVLA`, `Octo`, `GR00T`).
- **Part 2 — Deterministic Local Open-Card `model-index` & `training_tokens_trillions` Mining**:
  - Scans our cached `content/sources/open-cards/*.md` with strict precision guards (`/(?:pre[- ]?trained|trained)\s+on\s+(?:over\s+|approximately\s+|~|more than\s+)?(\d+(?:\.\d+)?)\s*(T|trillion)\s+(?:[a-z0-9-]+\s+){0,3}tokens/i`, rejecting model-name false positives like `"Ling-1T"`) to backfill missing `training_tokens_trillions` on `compute` records (cited directly to each model's verified `src-hf-card-*` source ID!).
  - Extracts YAML `model-index` benchmark scores where mapped cleanly to registered benchmarks (`source_type: 'self_reported_paper'`).

#### [NEW] [paper-evals.test.ts](packages/pipeline/test/paper-evals.test.ts) & [MODIFY] [index.ts](packages/pipeline/src/index.ts)
- Register Adapters `#20` (`hf-open-llm`), `#21` (`stanford-helm`), and `#22` (`paper-evals`) in `ADAPTER_REGISTRY` (total **`22` adapters**).

---

### Wave 5A & 5B — Zero Thin Description Stubs, Complete `family_id` Taxonomy & `1,202 / 1,202` Local `.md` Digests

#### [MODIFY] [openrouter.ts](packages/pipeline/src/adapters/openrouter.ts) & [model-enrichment.ts](packages/pipeline/src/adapters/model-enrichment.ts)
- **Eliminate all `341` thin stubs (`0 / 1,202`)**:
  1. In `model-enrichment.ts`, load cached `.cache/raw/openrouter/*/models-*.json` descriptions (`489 / 489` models have `>= 40`-char official descriptions!) and replace every `openrouter_api_stub` and matching `epoch_bench_stub` cleanly (truncating cleanly at sentence boundary `<= 420` chars, stripping markdown links/newlines).
  2. For open-weight models with a local `content/sources/open-cards/*.md` still holding a thin stub, extract the first clean non-badge, non-heading factual prose paragraph (`40`–`420` chars).
  3. For any remaining thin stub (e.g., Epoch benchmark-only effort variants like `GPT-5.2 (xhigh)` or legacy papers without abstracts), synthesize a deterministic, strictly factual single-sentence summary derived exclusively from canonical DB fields (org name, release date, modality/architecture, disclosed params/context/parent/ECI, primary source title — zero speculation, never matching stub regexes!).
- **Resolve all `417` missing `family_id`s (`0` `unfilled_gap`)**:
  - Audit remaining models with `family_id === null` for any missed genuine multi-model lineages (`>= 2` releases) and add them to `families.yaml` + `inferFamilyId`.
  - Mark every verified one-off model with `is_standalone_release: true` in `model-enrichment.ts` (and preserve `is_standalone_release` across `epoch-models.ts` / `hf-cards.ts` / `openrouter.ts` replays — already preserved in `epoch-models.ts` line 868!).

#### [MODIFY] [model-cards.ts](packages/pipeline/src/adapters/model-cards.ts)
- Remove the `tier !== 1 && eciScore === null` restriction and obsolete `append_only` skip in Step 3 (`generateDigests`) so `model-cards.ts` generates a grounded, original analytical Markdown digest under `content/sources/digests/<slug>.md` for **every non-open-card primary source linked to all `1,202` canonical models** (~`830` total digest `.md` files).
- Upgrade `renderAnalyticalDigestMarkdown` to include:
  - Provenance metadata table (`source_id`, `source_kind`, `authors_or_org`, `published_at`, `canonical_url`, `license_spdx`, `content_sha256`, `citation_count` / `citation_velocity_per_yr` when present),
  - Linked canonical model table (exact params, active params, architecture, modality, context, training FLOPs/tokens, ECI, verified summary),
  - Verified empirical benchmark snapshot (top evals across independent & primary-paper suites),
  - Copyright & provenance boundary statement (`structured_digest_only`, original analytical synthesis, zero verbatim copy of proprietary text).
- Verify `0` orphan files under `content/sources/digests/` and `content/sources/open-cards/`, and `0` drift on replay across `hf-cards`, `arxiv`, `model-cards`, and `model-enrichment`.

---

### Wave 5C — Universal 5-State Epistemic Cell-Status Engine (`unfilled_gap === 0`)

#### [MODIFY] [db-builder.ts](packages/cli/src/db-builder.ts)
- Upgrade `v_model_coverage_inventory` to:
  - Expose newly enriched columns: `modality_class`, `architecture_type`, `is_standalone_release`, `parent_model_id`, `citation_count`.
  - Recognize Wave 4 eval sources (`hf-open-llm`, `stanford-helm`, `paper-evals`) in `present_sources` and `model_non_dataset_sources` exclusion filters.
  - Keep `eval_count`, `distinct_benchmarks`, `eci_score`, `pricing_points`, compute metrics, and provenance grades cleanly aligned.

#### [MODIFY] [model-inventory.ts](packages/cli/src/model-inventory.ts)
- Implement exported pure classifier `classifyInventoryCell(column, row): { state: EpistemicCellState; reason: UnreportedReason | null }` with exact 5-state enum:
  ```ts
  export type EpistemicCellState =
    | 'populated'
    | 'not_applicable'
    | 'undisclosed_proprietary'
    | 'unreported'
    | 'unfilled_gap'

  export type UnreportedReason =
    | 'author_omitted_spec'
    | 'author_omitted_compute'
    | 'not_scored_by_epoch_eci'
    | 'no_public_benchmark_score_found'
    | 'no_standalone_vendor_page'
    | 'no_public_api_pricing_sku'
  ```
- Extend `ModelCoverageInventoryReport` with:
  - `epistemicByColumn`: per-column exact counts & percentages across all 5 states + `unreportedByReason` breakdown,
  - `epistemicTotals`: grand total across all inventory cells (verifying **`unfilled_gap === 0`**!),
  - Per-row `cell_statuses`, `unfilled_gap_count` (`0`), and `unreported_reasons`.
- Upgrade generated **`content/audits/model-coverage-inventory.md`**, **`dist/views/model-coverage-inventory.{json,csv}`**, and interactive **`model_coverage_inventory.html`**:
  - Top-level **Universal 5-State Epistemic Matrix** table (all columns, proving `sum === 1,202` and `unfilled_gap === 0`),
  - Dedicated **`unreported` Breakdown by `unreported_reason`** table (full transparency on every non-populated cell),
  - Interactive HTML filters for **Epistemic State** (`All` / `Has Unfilled Gaps (0)` / `Has Unreported` / `Has Undisclosed Proprietary` / `100% Populated Core`), **Unreported Reason**, **Modality**, and **Architecture Type**, plus subtle color-coded badges (`N/A`, `Proprietary`, `Unreported`) in empty cells with hover tooltips showing the exact `unreported_reason`!

#### [MODIFY] [model-inventory.test.ts](packages/cli/test/model-inventory.test.ts)
- Add strict invariant tests verifying:
  - Every column's 5-state partition sums to `totalModels` (`1,202`),
  - Every `unreported` cell carries a valid non-null `unreported_reason`,
  - Zero `L1`/`L2`/`L4` open-weight or `paper` cells are ever mis-tagged `undisclosed_proprietary`,
  - Live canonical `dist/ai-research.sqlite` achieves **`unfilled_gap === 0`**, **`local_card_path === 1,202 / 1,202`**, and **`thin_stubs === 0`**!

---

### Wave 5D — Ring 1A Recalibration, Documentation Sync & Final Full Verification

#### [MODIFY] [README.md](README.md), [ROADMAP.md](ROADMAP.md), [SPEC.md](SPEC.md), [AGENTS.md](AGENTS.md), [epoch-0-to-4-validation.md](content/eras/epoch-0-to-4-validation.md)
- Re-run `bun run analyze:ring1a` so Ring 1A validation metrics reflect the expanded Wave 4 multi-leaderboard + primary-paper benchmark coverage.
- Update verified dataset totals, adapter count (`22`), Wave 4–5 upstream quirks in `AGENTS.md`, and final inventory milestones across all docs.
- Update `walkthrough.md` with live Waves 4 & 5 empirical results.

---

## Verification Plan

### Automated Tests & Hard Gates
1. **Unit & Integration Tests**:
   ```bash
   bun test packages/pipeline/test/hf-open-llm.test.ts packages/pipeline/test/stanford-helm.test.ts packages/pipeline/test/paper-evals.test.ts packages/pipeline/test/model-enrichment.test.ts packages/cli/test/model-inventory.test.ts
   ```
2. **Full Repository CI Gate (`0` errors required)**:
   ```bash
   bun run format && bun run ci
   ```
   Covers `tsc --noEmit`, `biome check .`, full `bun test` suite, 4-pass `validate` (incl. Pass `4a` SHA-256 open-cards + Pass `4a.2` digests isolation + Pass `4` eval temporal/bounds checks), `build:db`, and `export:parquet`.
3. **22 / 22 Adapter Exact `0`-Diff Offline Replay**:
   Run every registered adapter in `ADAPTER_REGISTRY` in `offline` `dryRun` mode and assert `drift === 0` (`added === 0`, `updated === 0`, `conflicts === 0`, `schemaErrors === 0`).
4. **Epistemic Zero-Gap & Broken-Link Verification**:
   - Run `bun run inventory:models --write --html <redacted-local-path>` and assert:
     - `totalUnfilledGaps === 0` across all `1,202` models × all columns,
     - `local_card_path === 1,202 / 1,202 (100.0%)`,
     - `thinDescriptionStubs === 0`,
     - `0` broken local Markdown links across `README.md`, `ROADMAP.md`, `AGENTS.md`, `content/audits/model-coverage-inventory.md`, and `content/sources/digests/`.
5. **Ring 1A Empirical Recalibration**:
   ```bash
   bun run analyze:ring1a
   ```
   Inspect live eval counts, Pareto frontier, and doubling times after Wave 4 additions.

---

## Verification Plan
- Verified at original execution date (`2026-12-25`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
