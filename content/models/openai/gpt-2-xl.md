# Model Dossier: GPT-2 XL (1.5B, 2019)

> **Canonical ID**: `openai/gpt-2-xl` · **Tier**: `1` · **Era**: `epoch-0-foundations` (2017–2019)  
> **Organization**: `openai` (OpenAI, `frontier_lab`, `US`)  
> **Release Date**: `2019-11-05` *(full 1.5B XL weights; paper published `2019-02-14`)* · **Openness**: `L2_open_weights_permissive` (`MIT` / Modified MIT) · **Index**: [Wave A–B Model Dossiers](../README.md)

## 1. Executive Summary

`GPT-2 XL (1.5B)` demonstrated that scaling a pure autoregressive **decoder-only** Transformer on diverse web prose (`WebText`, 40 GB) produces zero-shot multitask capabilities without task-specific fine-tuning or supervision. It also marked the **first major staged-release controversy** in modern AI governance: OpenAI withheld the 1.5B checkpoint for nearly nine months (`2019-02-14` → `2019-11-05`) citing dual-use synthetic-text risks before releasing full weights under a Modified MIT License — establishing the template later formalized into closed system cards and staged frontier rollouts.

## 2. Architecture & Lineage

| Attribute | Canonical Value | Verification Note |
| :--- | :--- | :--- |
| **Family ID** | `gpt` | Parent: `google-deepmind/transformer-2017` |
| **Architecture Type** | `dense` | Decoder-only causal Transformer (masked self-attention) |
| **Total / Active Parameters** | `1.5B` / `1.5B` | Dense (`48` layers, `1600` dim, `25` heads in Radford et al. 2019) |
| **Context Window** | `1,024` tokens | Byte-level BPE tokenizer, **`50,257` vocab** (`open-card`) |
| **Modalities (In → Out)** | `text` → `text` | `modality_class: llm_text`; causal LM objective |
| **Post-Training Tags** | `pretrain_base` | Zero-shot unsupervised LM (no SFT/RLHF) |
| **Consumer HW Runnable** | `2019-11-05` | Single consumer GPU (~3 GB FP16 / 6 GB FP32) |
| **License / Openness** | `MIT` / `L2_open_weights_permissive` | Modified MIT License on GitHub (`openai/gpt-2`) |
| **Direct Child (`models`)** | [`openai/gpt-3-175b`](./gpt-3-175b.md) (`2020-05-28`) | `116.7×` parameter scale jump in 6.7 months |
| **Canonical Aliases** | `epoch-models:GPT-2 (1.5B)`, `evaleval-eee:openai-community/gpt2-xl`, `huggingface-hub:openai-community/gpt2-xl`, `metr-horizon:gpt2` | Milestone: `ms-2019-11-gpt2-zero-shot-multitask` |

## 3. Training Compute & Hardware Efficiency

| Field | Canonical Value (`comp-epoch-openai-gpt-2-xl`) | Source / Audit Note |
| :--- | :--- | :--- |
| **Training FLOPs (Mid)** | `1.92e+21` (`low`/`high`: `null`) | **`chinchilla_model`**, **`confidence: low`** (epoch count undisclosed) |
| **Training Tokens** | `0.01067T` (`10.67B` unique est.) | `40 GB` WebText ≈ `8B` words ≈ `10.67B` tokens (`1/0.75`); multiple epochs unconfirmed |
| **Hardware & Time** | `32 × Google TPU v3` × `168` hrs (7 days) | Reported in HF `open-card` from author Reddit disclosure (`chip_count_est: null` in DB) |
| **Est. Cost (2023 USD)** | `$4,348` | Epoch CSV (`power_mw: null`) |

**Compute Uncertainty Flag**: OpenAI did **not** disclose exact training epoch count in Radford et al. (2019); Epoch CSV notes third-party estimates ranging from `12` to `20–100` epochs — making `1.92e+21` FLOP a low-confidence order-of-magnitude anchor.

## 4. Training Data Provenance (`E1`–`E4` Ledger)

| Tier | Source ID | Stage | Share (%) | Status | Citation & Scope |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `E1_DISCLOSED_EXACT` | `src/common-crawl` | `pretrain` | `100–100%` | `disclosed_open` | `src-paper-gpt2-radford-2019` — Sec. 2.1 **WebText**: `45M` external outbound URLs from Reddit posts with **`karma ≥ 3`**, scraped to **`8M` documents / `40 GB`** of text (explicitly *excluding* Wikipedia and Reddit comments). |

**Taxonomy Caveat**: WebText is mapped to `src/common-crawl` (`100%`) as a general web proxy, though it was actually a bespoke Reddit-link-curated outbound web crawl (`pre-Dec 2017` links) rather than raw Common Crawl dumps. Note also `src-paper-gpt2-radford-2019` is empirically **DOI-less and absent from OpenAlex** (`citation_count: null`, verified in Phase 3 Wave 2).

## 5. Release-Day vs. Independent Evaluations

### Paper Zero-Shot LM Baselines (`open-card` verbatim table — non-DB historical baselines)
- `LAMBADA`: `8.63 PPL` / `63.24% acc` · `CBT-CN`: `93.30%` · `CBT-NE`: `89.05%` · `WikiText2`: `18.34 PPL` · `WikiText103`: `17.48 PPL` · `PTB`: `35.76 PPL` · `enwiki8`: `0.93 BPB` · `text8`: `0.98 BPC` · `1BW`: `42.16 PPL`.

### Canonical Modern Independent Benchmarks (`evals`: `8` rows, `0` self-reported)

| Benchmark | Version | Score | Unit | Harness | Observed | Source |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| `bench/bbh` | `v1` | **30.09** | `pct` | `lm-eval-harness (HF v2)` | `2026-03-19` | `src-evaleval-eee-warehouse-2026-12-24` |
| `bench/gpqa-main` | `hf-open-llm-v2-raw` | **25.84** | `pct` | `hf-open-llm-v2 (bf16)` | `2024-06-12` | `src-hf-open-llm-v2-2026-12-25` |
| `bench/ifeval` | `strict` | **20.39** | `pct` | `lm-eval-harness (HF v2)` | `2026-03-19` | `src-evaleval-eee-warehouse-2026-12-24` |
| `bench/math` *(dup)* | `level-5` | **0.98** | `pct` | `lm-eval-harness (HF v2)` | `2026-03-19` | `src-evaleval-eee-warehouse-2026-12-24` |
| `bench/math-level-5` *(dup)* | `hf-open-llm-v2-raw` | **0.98** | `pct` | `hf-open-llm-v2 (bf16)` | `2024-06-12` | `src-hf-open-llm-v2-2026-12-25` |
| `bench/mmlu-pro` | `v1` | **11.31** | `pct` | `lm-eval-harness (HF v2)` | `2026-03-19` | `src-evaleval-eee-warehouse-2026-12-24` |
| `bench/musr` | `hf-open-llm-v2-raw` | **37.10** | `pct` | `hf-open-llm-v2 (bf16)` | `2024-06-12` | `src-hf-open-llm-v2-2026-12-25` |
| `bench/re-bench` | `th1.0-7tasks` | **0.00** | `score_0_100` | `METR Vivaria (n=7, bin=0%)` | `2024-11-22` | `src-metr-rebench-th1-0-2026-12-24` |

> **Duplicate-ID Audit Note**: `bench/math [level-5]` (`EEE`, `observed_at: 2026-03-19`) and `bench/math-level-5 [hf-open-llm-v2-raw]` (`2024-06-12`) record the **same underlying `0.98%` HF Open LLM v2 run** under two benchmark IDs (flagged for Phase 4 Convergence Wave 1 deduplication). Similarly, `25.84%` on 4-choice `GPQA Main` and `11.31%` on 10-choice `MMLU-Pro` reflect near-chance floor behavior (`25%` / `10%`).

## 6. Composites & Historical Horizon Baseline

| Index | Version | Value | 95% CI | Observed | Source |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `metr_horizon_50` | `v1.0` / `v1.1` | **0.0538 min** (`3.2 sec`) | `[0.0100, 0.1418]` | `2019-02-14` | `src-metr-horizon-v1-{0,1}-2026-12-24` |
| `metr_horizon_80` | `v1.0` / `v1.1` | **0.0128 min** (`0.8 sec`) | `[0.0016, 0.0686]` | `2019-02-14` | `src-metr-horizon-v1-{0,1}-2026-12-24` |

*(No `epoch_eci`, `lmarena_*`, or API `pricing_perf` rows. `GPT-2 XL` anchors the bottom of the 2019–2026 METR autonomous time-horizon curve — rising **`>19,400×`** at `p50` to `Claude Mythos Preview`'s `17.41 hr` in April 2026.)*

## 7. Cross-Ring Epistemic Significance & Counter-Evidence

- **Staged-Release Governance Precedent**: GPT-2 was the prototype for safety-framed weight withholding (`2019-02-14` → `2019-11-05`). **Counter-evidence / retrospective verdict**: While OpenAI cited mass disinformation risks, full release of `1.5B` weights caused minimal autonomous misuse in 2019–2021 — a frequent historical Exhibit A invoked by open-weight advocates against preemptive capability locks, though defenders counter that `1.5B` was orders of magnitude below post-2024 cyber/CBRN thresholds.
- **Data-Curation Breakthrough**: `WebText`'s human-upvoted Reddit-link filter (`karma ≥ 3`) pioneered quality-weighted web curation before `CCNet`/`FineWeb`/`Dolma` automated classifiers took over.

## 8. Primary Sources & Local Provenance

| Source ID | Kind | License | Mode | Local Artifact |
| :--- | :--- | :--- | :--- | :--- |
| `src-paper-gpt2-radford-2019` | `paper` | `Proprietary` | `structured_digest_only` | [paper-gpt2-radford-2019.md](../../sources/digests/paper-gpt2-radford-2019.md) |
| `src-hf-card-openai-gpt-2-xl` | `model_card` | `MIT` | `full_markdown_snapshot` | [openai-gpt-2-xl.md](../../sources/open-cards/openai-gpt-2-xl.md) |
| `src-epoch-notable-ai-models-2026-12-24` | `dataset` | `CC-BY-4.0` | `metadata_only` | Upstream CSV |

- **Related Synthesis**: [Epoch 0–4 Validation](../../eras/epoch-0-to-4-validation.md) · [Training Usage Evidence Ledger](../../corpora/training-usage-evidence-ledger.md)
