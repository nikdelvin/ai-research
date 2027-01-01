# Implementation Plan — `P2-CW3` (Phase 2 Convergence Wave 3 — Full 1,202-Model × 30-Column Inventory Completion)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Phase / Unit**: Phase `2` · `phase_2_convergence_w3`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_full_inventory_completion.md`

## Goal Description
Close verifiable eval, family, parameter, context, and summary gaps across Waves 1–3.5 with 3 new zero-auth adapters (`hf-open-llm`, `stanford-helm`, `paper-evals`).

## Locked Decisions From `grill.md`
- **Q1 (we treat structurally non-applicable cells (e.g. LLM context/ECI on)**: (Recommended) Keep numeric fields strictly null (zero guesses) and add an explicit epistemic status per cell (populated / undisclosed_proprietary / not_applicable / unfilled_gap) so we measure 100% epistemic resolution cleanly
- **Q2 (For local Markdown cards (currently 512/1,202 = 42.6%) and)**: (Recommended) Full 1,202/1,202 local .md coverage: keep verbatim OSI open-cards in open-cards/ and generate grounded, primary-sourced analytical digests in digests/ for every remaining model (~600 concise ~1–2 KB digests, ~750 KB total) + upgrade all 347 thin stubs into rich summaries
- **Q3 (758/1,202 models currently have 0 eval observations (516 LLMs/VLMs)**: (Recommended) Automated open leaderboards + primary-paper/card extraction: ingest HF Open LLM Leaderboard v1/v2, Stanford HELM, HF model-index YAML evals, and verified paper/model-card scores (strictly tagged self_reported_paper vs independent_audited) across all LLMs/VLMs — plus domain-native anchor benchmarks (e.g. ImageNet/CASP/VLM) where verified, marking truly unevaluated models cleanly
- **Q4 (we close the 703 missing familyid cells and 404)**: (Recommended) Expand families.yaml to cover every real multi-model lineage (extending architecture_lineage for diffusion/vision/science/RL/robotics/audio), mark true one-off papers cleanly as not_applicable (standalone), and backfill params_active_b = params_total_b ONLY for confirmed non-MoE dense models (verified via HF config.json / architecture / paper, never guessing MoE active counts)
- **Q5 (This is a substantial 5-wave enrichment milestone (Cache mining)**: (Recommended) Structured 5-wave plan with 1 mid-point data inspection checkpoint after Waves 1–3 (Local Cache + HF/arXiv/OpenAlex APIs + Deep Web Grade D/E & Spec Closure) before launching Wave 4–5 (Multi-Leaderboard Evals + 100% Digests + Epistemic Status Engine)

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Full 1,202-Model × 30-Column Inventory Completion Plan

## Goal Description

Drive every single one of our **`1,202` canonical models** (`22` Tier-1 + `1,180` Tier-2) across all **`30` inventory columns** toward **100% epistemic resolution** — maximizing real, primary-source-verified fill rates across provenance, local Markdown cards/digests, descriptions, families, parameter counts, context windows, compute specs, benchmarks/evaluations, citations, and pricing, while cleanly separating genuinely **undisclosed proprietary secrets** and **structurally non-applicable (`N/A`)** cells from **unfilled research gaps** (with **zero fabricated numbers**).

### Baseline vs. Milestone Targets (Audited From Live `dist/ai-research.sqlite`)

| Column / Dimension | Current Baseline (`1,202` Models) | Milestone Target (Post Waves 1–5) | Primary Closing Mechanism |
| :--- | :---: | :---: | :--- |
| **Dedicated 1-to-1 / Official Provenance (Grades `A–C`)** | `983` (`81.8%`) `A+B` · `1,140` (`94.8%`) `A–C` · **`62` (`5.2%`) `D+E` gaps** | **`> 98–99%` Official (`A–C`)**; every upgradeable Grade `D`/`E` upgraded & verified | Wave 3 deep web search across all `62` Grade `D`/`E` URLs + HF/GH discovery |
| **Local Markdown Card / Digest (`open-cards/` + `digests/`)** | `512 / 1,202` (`42.6%`: `252` open-card + `260` digest) | **`1,202 / 1,202` (`100.0%`)** (`open-cards/` OSI + grounded original `digests/`) | Wave 2 arXiv/OpenAlex/HF/Epoch enrichment + Wave 5 deterministic digest generator |
| **Description Quality (`0` thin stubs)** | `347 / 1,202` (`28.8%`) thin auto-stubs | **`0 / 1,202` (`0.0%`) thin stubs** (`100%` grounded abstracts/prose) | Wave 1 Epoch `Abstract` (`941` notable / `3,190` all) + Wave 2 arXiv/OpenAlex/HF + Wave 3 web |
| **`family_id` & `parent_model_id`** | `499 / 1,202` (`41.5%`) | **`100%` resolved**: every multi-model lineage linked; true one-offs tagged `not_applicable` | Wave 1 expanded `families.yaml` (+6 non-LLM lineages) + Epoch `Base model` (`144`–`711` links) |
| **`params_total_b`** | `756 / 1,202` (`62.9%`; `42` open-weight missing) | **`~100%` of open-weight & disclosed models**; closed lab secrets tagged `undisclosed_proprietary` | Wave 2 HF `config.json`/safetensors + Wave 3 deep web search (`42` open + closed disclosures) |
| **`params_active_b`** | `353 / 1,202` (`29.4%`; `404` have total but null active) | **`~95–100%` of disclosed-param models** (dense confirmed `active == total`, MoE verified) | Wave 1 Epoch `Parameters notes` + Wave 2 HF `config.json` (`num_local_experts`) + Wave 3 |
| **`context_window_tokens`** | `349 / 1,202` (`29.0%` overall; `36.4%` of `960` LLMs) | **`> 85–95%` of applicable `960` LLMs/VLMs** (`242` non-LLMs tagged `not_applicable`) | Wave 1 cached LiteLLM/Models.dev (`+108`) + Wave 2 HF `config.json` (`+258`) + Wave 3 web (`132` ECI + closed) |
| **Compute (`flops`, `tokens`, `power`, `hardware`, `cost`)** | `437` FLOPs · `313` tokens · `212` power | All unmined Epoch `Hardware`/`Cost`/`Post-training` + paper disclosures; closed secrets tagged | Wave 1 Epoch CSV mining + Wave 2/3 paper & card extraction |
| **Evaluations & Benchmarks (`eval_count > 0`)** | `444 / 1,202` (`36.9%`; `758` at `0`) | **Major expansion across LLMs, VLMs, Tier-1 classics & domain anchors** (`self_reported_paper` vs `independent_audited`) | Wave 4 adapters: HF Open LLM v1/v2, Stanford HELM, HF `model-index`, verified primary-paper tables |
| **Citations (`citation_count`, `citation_velocity_per_yr`)** | `26` arXiv papers enriched | **`~350+` academic papers** (`309` arXiv + Nature/Science/bioRxiv/ACL/OpenReview via OpenAlex CC0) | Wave 2 bulk arXiv Atom XML + OpenAlex CC0 batch harvest |
| **Epistemic Cell Resolution (All 30 Cols × 1,202 Models)** | Unclassified `NULL`s conflate gaps, secrets & N/A | **100% explicit 4-state cell classification** (`populated` \| `undisclosed_proprietary` \| `not_applicable` \| `unfilled_gap`) | Wave 5 upgraded `v_model_coverage_inventory`, CLI, Markdown & interactive HTML explorer |

---

## Architecture & 5-Wave Execution Flow (With Mid-Point Checkpoint)

```mermaid
flowchart TD
    W1["Wave 1: Schema & Local Cache Goldmine\n(Epoch Abstract/BaseModel/Hardware/Cost,\nLiteLLM/Models.dev context, +6 family lineages,\nconfirmed-dense params_active_b)"]
    W2["Wave 2: Zero-Auth Bulk API Harvesting\n(410 HF config.json + model-index YAML,\n309+ arXiv Atom XML + OpenAlex CC0 citations)"]
    W3["Wave 3: Deep Web Search & Curated Enrichment\n(All 62 Grade D/E URLs, 42 open missing params,\n132 ECI missing context, pulled/unlinked HF/GH repos)"]
    CP{{"MID-POINT CHECKPOINT\nInspect live Wave 1-3 data deltas,\nanomalies & remaining gaps with User"}}
    W4["Wave 4: Multi-Leaderboard & Paper Evals\n(HF Open LLM v1/v2, Stanford HELM,\nHF model-index, verified paper tables & domain anchors)"]
    W5["Wave 5: 100% Local .md Digests, Zero Stubs,\n4-State Epistemic Status Engine & Full CI\n(1,202/1,202 local .md, Ring 1A recalibration, 0-diff replay)"]

    W1 --> W2 --> W3 --> CP --> W4 --> W5
```

---

## User Review Required

> [!IMPORTANT]
> **Mid-Point Inspection Gate (After Waves 1–3)**: Per your choice, execution pauses right after Waves 1–3 (`bun run ci` green + updated inventory snapshot) so you can inspect the exact live before/after numbers, every upgraded Grade `D`/`E` URL, every dense/MoE/context backfill, and any upstream contradictions before we launch Wave 4 (new leaderboard adapters & domain benchmarks) and Wave 5 (`100%` local `.md` digests & epistemic cell-status engine).

> [!NOTE]
> **Zero Fabrication & Copyright Guardrails Remain Mechanically Enforced**:
> - Closed-lab withheld numbers (`GPT-4o`, `o3`, `Claude 4`, `Gemini 2.5+` parameter counts / FLOPs) remain strictly `null` numerically and are classified `undisclosed_proprietary` in the epistemic status layer — never guessed or filled with rumors.
> - Verbatim snapshots under `content/sources/open-cards/` remain restricted strictly to `PERMISSIVE_SNAPSHOT_LICENSES` (Pass `4a` SHA-256 verified); all other `~690` models receive grounded, original analytical Markdown digests under `content/sources/digests/` (Pass `4a.2` path-isolated).
> - Every single new backfill & deep-web fact is stored in a deterministic, primary-source-cited adapter/ledger so **`100%` of adapters replay offline with exact `0` diffs**.

---

## Proposed Changes

### Wave 1 — Schema Extensions, Expanded Family Taxonomy & Local Cache Goldmine

#### [MODIFY] [core.ts](packages/schema/src/core.ts)
- Extend `ModelFamilySchema.architecture_lineage` enum to cover all non-LLM lineages present in our `1,202` models:
  ```ts
  architecture_lineage: z.enum([
    'decoder_dense',
    'decoder_moe',
    'encoder',
    'encoder_decoder',
    'hybrid_ssm',
    'omni_multimodal',
    'diffusion_flow',
    'vision_cnn_vit',
    'scientific_domain',
    'rl_search',
    'robotics_vla',
    'speech_audio'
  ])
  ```
- Extend `ModelReleaseSchema` with optional `architecture_type: z.enum(['dense', 'moe', 'hybrid_ssm', 'diffusion', 'encoder_only', 'encoder_decoder', 'vision_cnn', 'rl_policy', 'other']).nullable().default(null)` and `is_standalone_release: z.boolean().default(false)` so confirmed dense vs. MoE and true one-off papers vs. missing family assignments are mechanically distinguishable in Zod and SQLite!

#### [MODIFY] [families.yaml](data/registries/families.yaml)
- Expand from `49` to `~115–140` genuine multi-model families spanning all major lineages currently missing from `families.yaml` (e.g., `alphazero`, `alphageometry`, `graphcast`, `rosettafold`, `veo`, `lyria`, `imagen`, `whisper`, `clip`, `vit`, `dino`, `sam`, `yolo`, `resnet`, `roberta`, `bart`, `electra`, `albert`, `deberta`, `xlnet`, `codet5`, `blip`, `llava`, `internvl`, `cogvlm`, `pixtral`, `devstral`, `codestral`, `sonar`, `solar`, `step`, `seed-vla`, `rt-vla`, `openvla`, `octo`, `muse`, `mimo`, `ling`, `longcat`, `intellect`, `inkling`, `gpt-oss`, `reka`, `vicuna`, `alpaca`, `mpt`, `redpajama`, `cerebras-gpt`, `xgen`, `chatglm`, `codegeex`, `telechat`, `motif`, `kandinsky`, `sd`, `ideogram`, `kling`, `runway`, `pika`, `luma`, `bark`, `musicgen`, `audiocraft`, `wav2vec`).

#### [MODIFY] [epoch-models.ts](packages/pipeline/src/adapters/epoch-models.ts)
- Mine currently-unused verified columns from cached `notable_ai_models.csv` (`941` abstracts, `715` param notes, `371` hardware, `258` chip counts, `180` USD costs, `144` base models, `624` citations) & `all_ai_models.csv` (`3,190` abstracts, `711` base models, `1,199` hardware, `699` HF dev IDs):
  - Populate rich `summary` from Epoch's `Abstract` (concise primary prose, replacing `Org: ... | Domain: ...` templates whenever an abstract exists, while preserving curated Tier-1 prose).
  - Resolve `parent_model_id` from Epoch `Base model` wherever the base model exists in canonical `models ∪ models_tier2` (strictly acyclic via validator Pass 3).
  - Populate `hardware_type`, `chip_count_est`, and `training_cost_usd_est` on `TrainingComputeRecord` where present in Epoch CSVs.
  - Infer expanded `family_id` from the expanded `families.yaml` ruleset + resolve confirmed dense `params_active_b = params_total_b` ONLY when `Parameters notes`, `architecture_lineage`, and model name confirm non-MoE dense architecture (explicitly skipping any model matching `moe|mixture|experts|a\d+b|\dx\d+b|sparse|switch|glam|mixtral|deepseek-v[234]|qwen3.*-a|gpt-4|gemini|claude|grok`).

#### [MODIFY] [models-dev.ts](packages/pipeline/src/adapters/models-dev.ts) & [litellm-history.ts](packages/pipeline/src/adapters/litellm-history.ts)
- Mine `limit.context` (`models-dev`) and `max_input_tokens` (latest quarter in `litellm-history`) to backfill `context_window_tokens` on the **`108` already-matched models** currently `NULL` (preserving existing non-null curated values and guaranteeing `0`-diff offline replay).

---

### Wave 2 — Zero-Auth Bulk Official API Harvesting (`HF config.json` + `arXiv` + `OpenAlex CC0`)

#### [MODIFY] [hf-cards.ts](packages/pipeline/src/adapters/hf-cards.ts)
- Fetch and cache `https://huggingface.co/<repo>/raw/main/config.json` (uses HF's generous `3,000 req / 300s` `"resolvers"` bucket — zero API rate-limit contention!) across all `410` official HF repos in `.cache/raw/huggingface-hub/<date>/configs/`:
  - Extract exact **`context_window_tokens`** from `max_position_embeddings` / `text_config.max_position_embeddings` / `n_positions` / `seq_length` / `max_sequence_length` / `sliding_window` (closing up to **`+258`** open-weight context gaps with primary weights-config precision!).
  - Confirm **MoE vs. Dense architecture** directly from `config.json` (`num_local_experts`, `n_routed_experts`, `num_experts`, `num_experts_per_tok`, `moe_intermediate_size`):
    - If confirmed dense (`!isMoE` + `params_total_b !== null`): set `architecture_type = 'dense'` and backfill `params_active_b = params_total_b`.
    - If confirmed MoE: set `architecture_type = 'moe'` and preserve/compute verified `params_active_b` (never falsely equating active = total!).
  - Extract any missing `params_total_b` from `safetensors.total`, `config.json` (`hidden_size`, `num_hidden_layers`, `vocab_size` sanity check), or card YAML metadata.
  - Parse structured **`model-index` YAML frontmatter** from cached HF `README.md` cards into a clean cached manifest for Wave 4 evaluation ingestion.

#### [MODIFY] [arxiv.ts](packages/pipeline/src/adapters/arxiv.ts)
- Expand from `30` curated papers to **all `~309+` `arxiv.org` primary sources** across `data/observations/sources.jsonl` (batching `id_list=` up to `50` IDs per Atom XML call at `<= 1 req / 3s`, cached strictly under `.cache/raw/arxiv-api/<date>/`):
  - Capture official publication titles, authors, dates, and **full paper abstracts** (cached for Wave 5 digests + rich model summaries).
- Add bulk **OpenAlex CC0** (`https://api.openalex.org/works?filter=doi:...` / `ids.openalex` / title search in batches of `50` — zero auth!) enrichment across **all academic papers** (`arxiv.org`, `nature.com`, `science.org`, `biorxiv.org`, `aclanthology.org`, `openreview.net`) to populate exact `citation_count`, `citation_velocity_per_yr`, and open-license abstract reconstruction (`abstract_inverted_index`)!

---

### Wave 3 — Deep Web Search & Curated Primary-Source Closure

#### [NEW] [model-enrichment.ts](packages/pipeline/src/adapters/model-enrichment.ts) & [enrichment-registry.ts](packages/pipeline/src/adapters/enrichment-registry.ts)
- Register Adapter #19 **`model-enrichment`** in [index.ts](packages/pipeline/src/index.ts), [providers.yaml](data/registries/providers.yaml), and [ATTRIBUTION.md](ATTRIBUTION.md), backed by live web search + direct official URL verification cached under `.cache/raw/model-enrichment/<date>/`:
  1. **All `62` Grade `D` & `E` Weak-Provenance Models**:
     - Deep web search every single one of the `41` Grade `D` generic hubs/changelogs (`openai/gpt-6.1-skydive`, `google-deepmind/gemini-helium`, `xai/grok-4.20`/`4.3-beta`, `gpt-4o-{aug,nov}-2024`, `perplexity/sonar*`, `upstage/solar-*`, `sakana-ai/*`, `alibaba-qwen/qwen-plus*`, `amazon/nova-2-lite-v1`, `baidu/ernie-light-dt-1.0-intl`, `bytedance/doubao-seed-evolving-nov-2026`, `01-ai/yi-large`, `midjourney/midjourney-v1`, etc.) and `21` Grade `E` OpenRouter fallbacks (`aion-labs/*`, `scaledown/*`, `kt/midm-k-3.0-pro`, `morph/*`, `perceptron/*`, `relace/*`, `inference-net/schematron-v2-*`, `subquadratic/subq-savant-1.5`, `particle-ai/particle-1`, `elorian/glimpse`, `juice/juice-1`).
     - Upgrade every model with a live verifiable official blog post, model card, technical report, arXiv paper, or HF/GitHub repo to Grade `A`/`B`/`C` (with SHA-256 verification and `source_id` linking); explicitly mark genuinely API-only/no-public-card models so they are transparently audited.
  2. **All `42` Open-Weight Models Missing `params_total_b`**:
     - Resolve every open-weight parameter count via official papers, HF/GitHub repos, and quantization parent inheritance (e.g., `meta-ai/muse-glimmer-1.5-int4` = `29.78B`, `microsoft/wizardlm-2-8x22b` = `141B / 39B`, `stability-ai/stable-beluga-2` = `70B`, `shanghai-ai-lab/internlm-20b` = `20B`, `internlm-7b` = `7B`, `google-deepmind/graphcast` = `36.7M`, `rosettafold-all-atom`, `peptidebert`, `manigaussian`, etc.).
  3. **`132` ECI-Scored & Closed Frontier Models Missing `context_window_tokens` / `params_total_b` / `training_compute`**:
     - Verify official documented context windows from OpenAI, Anthropic, Google DeepMind, xAI, Alibaba Qwen, DeepSeek, Moonshot, Zhipu, Cohere, Mistral, Amazon AWS, and ByteDance documentation pages (each entry pinned to its exact `source_id` + canonical URL).
  4. **Unlinked Open-Weight Models (`116` models without official HF/GH card)**:
     - Deep-search official GitHub & Hugging Face repositories for open-weight models missed by author-catalog heuristics (e.g., university labs, standalone project orgs like `Stability-AI`, `facebookresearch`, `google-research`, `CompVis`, `NVlabs`, `salesforce`, `allenai`, `EleutherAI`, `bigscience`) — mirroring verbatim OSI `README.md` files into `content/sources/open-cards/` wherever OSI-permissive!

---

### --- MID-POINT DATA INSPECTION CHECKPOINT (PAUSE AFTER WAVES 1–3) ---

Before starting Wave 4, we run `bun run ci && bun run inventory:models --write`, inspect live SQL deltas across all `30` columns, and present a concise Wave 1–3 Verification Report to the user showing:
- Exact Grade `A–F` shift (including every upgraded Grade `D`/`E` model and any un-upgradeable API-only exceptions),
- Exact fill-rate jumps on `params_total_b`, `params_active_b`, `context_window_tokens`, `family_id`, `parent_model_id`, `training_compute`, `citations`, and `summary`,
- Any discovered upstream anomalies or contradictions requiring review before proceeding to Wave 4–5.

---

### Wave 4 — Multi-Leaderboard & Primary-Paper Benchmark/Evaluation Expansion

#### [MODIFY] [benchmarks.yaml](data/registries/benchmarks.yaml)
- Register canonical domain-native & classic benchmark definitions where not yet present (e.g., `bench/glue`, `bench/squad-v2`, `bench/truthfulqa`, `bench/bbh`, `bench/musr`, `bench/mmmu`, `bench/mathvista`, `bench/imagenet-1k`, `bench/casp14-gdt`, `bench/geneval`, `bench/libero`, `bench/wmt14-en-de`), all schema-validated with `introduced_date`, `scale_min/max`, `human_baseline`, `field_ids`, and `upstream_url`.

#### [NEW] [hf-open-llm.ts](packages/pipeline/src/adapters/hf-open-llm.ts)
- Adapter #20: Zero-auth ingestion of **Hugging Face Open LLM Leaderboard v2** (`datasets-server.huggingface.co` / `open-llm-leaderboard/contents` Parquet) + **v1 archive** (`open-llm-leaderboard-old/results`), strictly joined via verified official `huggingface-hub` aliases (`410+` repos) → backfilling hundreds of `independent_audited` scores across `IFEval`, `BBH`, `MATH Lvl 5`, `GPQA`, `MuSR`, `MMLU-Pro`, `ARC-Challenge`, `HellaSwag`, `MMLU`, `TruthfulQA`, `WinoGrande`, and `GSM8K` (deduplicating cleanly against existing `evaleval-eee` rows!).

#### [NEW] [helm.ts](packages/pipeline/src/adapters/helm.ts)
- Adapter #21: Zero-auth ingestion of **Stanford CRFM HELM** public JSON releases (`Lite`, `Classic`, `Capabilities`, `MMLU` / `GSM8K` / `MATH` / `NarrativeQA` / `OpenBookQA` / `LegalBench` / `MedQA`) covering 2022–2025 closed & open models that predate Epoch ECI and EvalEval EEE.

#### [NEW] [paper-evals.ts](packages/pipeline/src/adapters/paper-evals.ts)
- Adapter #22: Deterministic ingestion combining:
  1. Structured **`model-index` YAML evaluations** parsed from our cached official HF `README.md` cards (`source_type: self_reported_paper`, matched strictly to registered `benchmarks.yaml` IDs and unit-normalized).
  2. Verified **primary-paper / system-card Table 1–4 benchmark scores** (`source_type: self_reported_paper`) closing key gaps on Tier-1 historical anchors (`google-deepmind/transformer-2017` `WMT14 EN-DE`, `google-deepmind/bert-large` `GLUE`/`SQuAD v2`, `openai/gpt-3-175b` `HellaSwag`/`PIQA`/`WinoGrande`/`TriviaQA`, `google-deepmind/chinchilla-70b` `MMLU`), major VLMs (`MMMU`/`MathVista`), diffusion models (`GenEval`), robotics VLAs (`LIBERO`), and scientific milestones (`AlphaFold 2` `CASP14`, `ViT`/`ConvNeXt`/`ResNet` `ImageNet-1k`).
  - Strictly preserves `source_type: self_reported_paper` vs. `independent_audited` (never conflating them, directly empowering Ring 4 `Δ_hype` audits!).

---

### Wave 5 — 100% Local `.md` Digests, Zero Thin Stubs, 4-State Epistemic Engine & Full Verification

#### [MODIFY] [model-cards.ts](packages/pipeline/src/adapters/model-cards.ts)
- Expand original analytical digest generation under `content/sources/digests/` from `187` Tier-1/ECI files to **every remaining non-open-card primary source** (`~600` additional grounded `.md` digests enriched with arXiv abstracts, OpenAlex citations, Epoch abstracts/compute, HF `config.json` architecture, verified benchmarks, and canonical URL + SHA-256) → **`1,202 / 1,202` (`100.0%`)** local Markdown coverage (`open-cards/` + `digests/`, Pass `4a` & `4a.2` verified, zero orphans!).
- Upgrade all remaining thin auto-stubs (`epoch_bench_stub` + `openrouter_api_stub`) into concise, factual, source-grounded summaries → **`0 / 1,202` thin stubs**.

#### [MODIFY] [db-builder.ts](packages/cli/src/db-builder.ts) & [model-inventory.ts](packages/cli/src/model-inventory.ts)
- Upgrade `v_model_coverage_inventory`, CSV/JSON exports, `content/audits/model-coverage-inventory.md`, and interactive `model_coverage_inventory.html` with the **4-State Epistemic Resolution Classifier** across every spec/observation column (`populated` | `undisclosed_proprietary` | `not_applicable` | `unfilled_gap`):
  - **`not_applicable` rules (explicit & auditable)**:
    - `context_window_tokens`, `eci_score`, `lmarena`: `not_applicable` for `modality_class IN ('scientific_domain', 'diffusion_media', 'robotics_vla')` (and `eci_score` `not_applicable` for pre-2023 historical baselines never scored by Epoch ECI).
    - `pricing_points`: `not_applicable` for `openness_level != 'L0_closed_api'` models with no hosted commercial API or pre-2023 academic research checkpoints (`release_date < '2022-11-01'`).
    - `family_id`: `not_applicable` when `is_standalone_release = true` (verified single-paper release).
  - **`undisclosed_proprietary` rules (explicit & auditable)**:
    - `params_total_b`, `params_active_b`, `training_flops_mid`, `training_tokens_trillions`, `training_power_mw`: `undisclosed_proprietary` when `openness_level = 'L0_closed_api'` AND primary source is audited Grade `A`/`B`/`C` (lab actively withholds parameter/compute figures).
  - **`unfilled_gap`**: Anything remaining `NULL` that IS applicable and NOT a verified proprietary secret!
- Add live **Epistemic Resolution Dashboard** (`Populated %` + `Undisclosed %` + `N/A %` vs. `True Remaining Gaps %`) to `bun run inventory:models`, [model-coverage-inventory.md](content/audits/model-coverage-inventory.md), and the interactive HTML explorer (adding a filter for `True Unfilled Gaps Only`!).

#### [MODIFY] Docs & Ring 1A Recalibration
- Re-run `bun run analyze:ring1a` to capture any sharpened Lag 2 / compute / saturation metrics unlocked by newly backfilled params, compute, and evals.
- Update [README.md](README.md), [ROADMAP.md](ROADMAP.md), [SPEC.md](SPEC.md), [AGENTS.md](AGENTS.md), [ATTRIBUTION.md](ATTRIBUTION.md), [epoch-0-to-4-validation.md](content/eras/epoch-0-to-4-validation.md), and `walkthrough.md`.

---

## Verification Plan

### Automated Tests (At Mid-Point Checkpoint & Final Completion)
1. **New Unit & Integration Tests**:
   - `packages/pipeline/test/model-enrichment.test.ts` (Grade `D`/`E` upgrades, dense `params_active_b` safety guard against MoE corruption, HF `config.json` context/expert parsing, offline 0-diff replay).
   - `packages/pipeline/test/hf-open-llm.test.ts` & `packages/pipeline/test/helm.test.ts` & `packages/pipeline/test/paper-evals.test.ts` (score bounds, `self_reported_paper` vs. `independent_audited` tagging, deduplication, offline 0-diff replay).
   - Extended `packages/cli/test/model-inventory.test.ts` verifying 4-state epistemic partitioning (`populated + undisclosed_proprietary + not_applicable + unfilled_gap === 1,202` per column), `1,202/1,202` local `.md` coverage, and `0` broken disk paths.
2. **Full CI Gate**: `bun run format && bun run ci` — must exit `0` (`tsc --noEmit`, `biome check .`, all `bun test` suites, `bun run validate` Pass `1–3e + 4a/4a.2–4g` with `0` errors, `bun run build:db`, `bun run export:parquet`).
3. **100% Offline Replay Parity**: Every adapter (`22/22` after Waves 1–4) must exit `0` with exact `0` added/updated/conflicts under `--offline --dry-run`.
4. **Link & Integrity Audit**: `0` broken local Markdown links across all docs + `content/audits/model-coverage-inventory.md`, `0` orphan files in `content/sources/open-cards/` or `content/sources/digests/`, `100%` SHA-256 disk parity on all verbatim open-cards.

### Manual Verification
- **At Mid-Point Checkpoint (Post Waves 1–3)**: Inspect live delta tables for every upgraded Grade `D`/`E` model, newly extracted HF `config.json` context windows & MoE/dense classifications, OpenAlex citations, and any contradictions before proceeding.
- **At Final Completion (Post Waves 4–5)**: Inspect the regenerated interactive `model_coverage_inventory.html` and [model-coverage-inventory.md](content/audits/model-coverage-inventory.md) filtering for `True Unfilled Gaps Only` to confirm near-zero remaining fillable gaps across all `1,202` models.

---

## Verification Plan
- Verified at original execution date (`2026-12-25`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
