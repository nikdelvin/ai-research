# Model Dossier: Pythia-12B (2023)

> **Canonical ID**: `eleutherai/pythia-12b` · **Tier**: `1` · **Era**: `epoch-2-rlhf-chat` (2022–2024)  
> **Organization**: `eleutherai` (EleutherAI, `nonprofit_open`, `US` — *with Cambridge, Booz Allen, IIIT Delhi, Stability AI, Datasaur, U. Amsterdam collaborators in Epoch CSV*)  
> **Release Date**: `2023-04-03` · **Openness**: `L4_fully_open_science` (`Apache-2.0`) · **Index**: [Wave A–B Model Dossiers](../README.md)

## 1. Executive Summary

`Pythia-12B` (`arXiv:2304.01373`) is the **canonical `L4_fully_open_science` control instrument** of Epoch 2 — released **20 days after `GPT-4`** as a deliberate scientific counterweight to closed frontier reports. Spanning **8 model sizes (`70M`–`12B`)** × **2 data conditions** (*standard* vs. *globally deduplicated* `The Pile`) trained in the **exact same data order** with **`154` intermediate checkpoints per model**, Pythia made causal longitudinal studies of memorization, grokking, interpretability, and MIA temporal shift (`Duan et al., COLM 2024`) empirically possible.

## 2. Architecture & Lineage

| Attribute | Canonical Value | Verification Note |
| :--- | :--- | :--- |
| **Family ID** | `pythia` | Parent: [`google-deepmind/transformer-2017`](../google-deepmind/transformer-2017.md) |
| **Architecture Type** | `dense` | GPT-NeoX Transformer: **`36` layers, `5,120` hidden dim, `40` heads** (`open-card`) |
| **Total / Active Parameters** | `12.0B` / `12.0B` | `11,327,027,200` non-embedding params (`open-card` Table 1) |
| **Context Window** | `2,048` tokens | Batch size `2M` tokens, LR `1.2e-4` |
| **Modalities (In → Out)** | `text, code` → `text, code` | `modality_class: llm_text` |
| **Post-Training Tags** | `pretrain_base` | Deliberately unaligned for interpretability research |
| **Consumer HW Runnable** | `2023-04-03` | Immediate (`~24 GB` FP16 / `~7 GB` 4-bit) |
| **License / Openness** | `Apache-2.0` / `L4_fully_open_science` | Weights + 154 checkpoints + training code (`GPT-NeoX`) + exact data order (`The Pile`) |
| **Direct Children** | `databricks/dolly-2.0-12b` (`2023-04-11`), `allenai/olmo-7b` (`2024-02-01`, `P4.02`) | Milestone: `ms-2023-04-pythia-open-science-suite` |
| **Canonical Aliases** | `epoch-models:Pythia-12b`, `evaleval-eee:EleutherAI/pythia-12b`, `huggingface-hub:EleutherAI/pythia-12b` | — |

## 3. Training Compute & Hardware Efficiency

| Field | Canonical Value (`comp-epoch-eleutherai-pythia-12b`) | Source / Audit Note |
| :--- | :--- | :--- |
| **Training FLOPs (Mid)** | `2.159e+22` (`low`/`high`: `null`) | `chinchilla_model`, `confidence: high` (`6 × 12B × 299.89B = 2.159e22` exact!) |
| **Training Tokens** | **`0.2999T`** (`299,892,736,000` exact) | **`24.99` tokens/param** (`1.25×` Chinchilla) |
| **Hardware & Quantity** | `256 × NVIDIA A100 SXM4 40 GB` | `training_cost_usd_est: null` (Stability AI compute donation) |
| **Estimated MFU** | `0.2659` (`26.6%`) | Lower than `LLaMA-1 65B` (`0.4746`) — reflecting checkpointing & smaller batch/model |
| **Training Power Draw** | `0.2041 MW` (`204 kW`) | `8.0×` smaller than `LLaMA-1` (`1.63 MW`) |
| **Source Table** | `src-epoch-all-ai-models-2026-12-24` | *(In `all_ai_models.csv`, not `notable_ai_models.csv`)* |

## 4. Training Data Provenance (`E1`–`E4` Ledger — `The Pile`)

| Tier | Source ID | Corpus | Share (%) | Status | Citation & Scope |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `E1_DISCLOSED_EXACT` | `src/common-crawl` | `the-pile` | `14.23–18.11%` | `disclosed_open` | `src-arxiv-2304-01373` — Pile-CC is **`14.23%` GPT-2 tokens vs `18.11%` raw bytes** (`P3.07` `L_T/L_B` audit!) |
| `E1_DISCLOSED_EXACT` | `src/books3-historical` | `the-pile` | `10.26–12.07%` | `disclosed_open` | `src-arxiv-2101-00027` — **Books3** (`196,640` books, `1.5×` epochs; `10.26%` tokens / `12.07%` bytes) |
| `E4_EMPIRICAL_FORENSIC` | `src/common-crawl` | `the-pile` | `null` | `forensic_contested` | `src-arxiv-2310-20707` — *WIMBD* (Elazar et al., ICLR 2024): domain concentration, verbatim dupes & benchmark leakage inside `The Pile` |

**`P3.07` Byte-vs-Token Audit Finding**: Multiplying `The Pile` Table 1 GiB shares by Table 7 exact GPT-2 `L_T/L_B` ratios shifts `GitHub` **`+3.89pp`** (`7.59% → 11.48%`) and `DM Mathematics` `+2.21pp` (`1.24% → 3.45%`) while cutting `Pile-CC` `-3.88pp` (`18.11% → 14.23%`). **Legal Warning**: Because `The Pile` included `Books3`, later `L4` open-science suites (`OLMo`, `Common Pile / Comma`) stripped `Books3` entirely to eliminate third-party copyright exposure.

## 5. Release-Day vs. Independent Evaluations (`14` Rows, `11` Benchmarks)

| Benchmark | Version | Score | Unit | Harness | Observed | Source |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| `bench/hellaswag` | `hf-open-llm-v1` | **68.82** | `pct` | `hf-open-llm-v1 (fp16)` | `2023-09-09` | `src-hf-open-llm-v1-2026-12-25` |
| `bench/winogrande` | `hf-open-llm-v1` | **64.17** | `pct` | `hf-open-llm-v1 (fp16)` | `2023-09-09` | `src-hf-open-llm-v1-2026-12-25` |
| `bench/arc-challenge` | `hf-open-llm-v1` | **39.59** | `pct` | `hf-open-llm-v1 (fp16)` | `2023-09-09` | `src-hf-open-llm-v1-2026-12-25` |
| `bench/truthfulqa` | `hf-open-llm-v1` | **31.85** | `pct` | `hf-open-llm-v1 (fp16)` | `2023-09-09` | `src-hf-open-llm-v1-2026-12-25` |
| `bench/mmlu` | `helm-classic` / `hf-v1` | **27.40 / 26.76** | `pct` | `HELM Classic` / `hf-open-llm-v1` | `2026-04-30`* / `2023-09-09` | `EEE` / `hf-open-llm-v1` |
| `bench/bbh` | `v1` | **31.80** | `pct` | `lm-eval-harness (HF v2)` | `2026-03-19`* | `src-evaleval-eee-warehouse-2026-12-24` |
| `bench/musr` | `hf-open-llm-v2-raw` | **36.47** | `pct` | `hf-open-llm-v2 (fp16)` | `2024-06-12` | `src-hf-open-llm-v2-2026-12-25` |
| `bench/gpqa-main` | `hf-open-llm-v2-raw` | **24.66** | `pct` | `hf-open-llm-v2 (fp16)` | `2024-06-12` | `src-hf-open-llm-v2-2026-12-25` |
| `bench/ifeval` | `strict` | **24.71** | `pct` | `lm-eval-harness (HF v2)` | `2026-03-19`* | `src-evaleval-eee-warehouse-2026-12-24` |
| `bench/gsm8k` | `hf-open-llm-v1` | **1.74** | `pct` | `hf-open-llm-v1 (fp16)` | `2023-09-09` | `src-hf-open-llm-v1-2026-12-25` |
| `bench/math` *(dup)* | `level-5` | **1.66** | `pct` | `lm-eval-harness (HF v2)` | `2026-03-19`* | `src-evaleval-eee-warehouse-2026-12-24` |
| `bench/math-level-5` *(dup)* | `hf-open-llm-v2-raw` | **1.66** | `pct` | `hf-open-llm-v2 (fp16)` | `2024-06-12` | `src-hf-open-llm-v2-2026-12-25` |
| `bench/mmlu-pro` | `v1` | **11.09** | `pct` | `lm-eval-harness (HF v2)` | `2026-03-19`* | `src-evaleval-eee-warehouse-2026-12-24` |

*\*`EEE` retrieval date (`2026`), not original run date. Note duplicate `bench/math [level-5]` vs `bench/math-level-5` (`1.66%` — same HF Open LLM v2 run; flagged for Wave 1 deduplication). Zero `self_reported` rows and zero `composites`/`pricing_perf`.*

## 6. Cross-Ring Epistemic Significance & Counter-Evidence

- **The `21.7×` Citation-Velocity Asymmetry (`P2.14`)**: `Pythia-12B` provides **exact reproducibility** (`154` checkpoints, code, data order, weights) yet earns **`2,769` cumulative citations (`970.0/yr`)** — **`21.7×` fewer/yr than zero-disclosure `GPT-4` (`21,038.5/yr`)** and **`10.3×` fewer/yr than `LLaMA-1` (`10,021.0/yr`)**. Note the **counter-evidence**: Pythia's citations disproportionately power *causal mechanistic science* (e.g., `Duan et al. 2024` refuting naive MIAs across `Pythia 160M–12B`), whereas frontier model citations are dominated by benchmark-baseline mentions.
- **Note on `pythia_v0` Retraining**: Per HF `open-card`, EleutherAI retrained the entire suite once to fix hyperparameter discrepancies (appendix B), archiving early checkpoints under `pythia_v0`.

## 7. Primary Sources & Local Provenance

| Source ID | Kind | License | Mode | Citations (Vel/yr) | Local Artifact |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `src-arxiv-2304-01373` | `paper` | `arXiv-Non-Exclusive-Distribution` | `structured_digest_only` | `2,769` (`970.0/yr`) | [arxiv-2304-01373.md](../../sources/digests/arxiv-2304-01373.md) |
| `src-hf-card-eleutherai-pythia-12b` | `model_card` | `Apache-2.0` | `full_markdown_snapshot` | — | [eleutherai-pythia-12b.md](../../sources/open-cards/eleutherai-pythia-12b.md) |
| `src-arxiv-2101-00027` | `paper` *(The Pile)* | `arXiv-Non-Exclusive-Distribution` | `structured_digest_only` | — | [arxiv-2101-00027.md](../../sources/digests/arxiv-2101-00027.md) |
| `src-arxiv-2310-20707` | `paper` *(WIMBD)* | `arXiv-Non-Exclusive-Distribution` | `structured_digest_only` | — | [arxiv-2310-20707.md](../../sources/digests/arxiv-2310-20707.md) |

- **Related Synthesis**: [Epoch 0–4 Validation](../../eras/epoch-0-to-4-validation.md) · [Training Usage Evidence Ledger](../../corpora/training-usage-evidence-ledger.md)
