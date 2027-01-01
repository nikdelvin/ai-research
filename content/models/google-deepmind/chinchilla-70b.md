# Model Dossier: Chinchilla (70B, 2022)

> **Canonical ID**: `google-deepmind/chinchilla-70b` · **Tier**: `1` · **Era**: `epoch-1-scaling-laws` (2020–2022)  
> **Organization**: `google-deepmind` *(DeepMind, `GB`)*  
> **Release Date**: `2022-03-29` · **Openness**: `L0_closed_api` *(strictly unreleased internal research weights; `Proprietary`)* · **Index**: [Wave A–B Model Dossiers](../README.md)

## 1. Executive Summary

`Chinchilla (70B)` (*Training Compute-Optimal Large Language Models*, `arXiv:2203.15556`) overturned two years of parameter-heavy scaling orthodoxy derived from Kaplan et al. (2020). Trained at the **exact same FLOP budget as DeepMind's `Gopher (280B)`** (`5.76 × 10²³` FLOP) but with **`4×` fewer parameters and `4×` more tokens (`1.4T`, `20.0 tok/param`)**, Chinchilla decisively outperformed `Gopher (280B)`, `GPT-3 (175B)`, and `Megatron-Turing NLG (530B)` — triggering the **Wave 1 global training-data acquisition race** that directly culminated in the `2023–2026` book/copyright litigation wave.

## 2. Architecture & Lineage

| Attribute | Canonical Value | Verification Note |
| :--- | :--- | :--- |
| **Family ID** | `chinchilla` | Parent: [`google-deepmind/transformer-2017`](./transformer-2017.md) |
| **Architecture Type** | `dense` | Decoder-only causal Transformer (Gopher-family design) |
| **Total / Active Parameters** | `70B` / `70B` | Dense (`0.40×` `GPT-3` parameters) |
| **Context Window** | `2,048` tokens | — |
| **Modalities (In → Out)** | `text` → `text` | `modality_class: llm_text` |
| **Post-Training Tags** | `pretrain_base` | Base LM; weights **never released** or served via public API |
| **Consumer HW Runnable** | `null` | Unreleased (`~140 GB` FP16) |
| **License / Openness** | `Proprietary` / `L0_closed_api` | Epoch CSV records `Unreleased` (no external API; mapped to `L0` in schema) |
| **Direct Children** | `google-deepmind/flamingo` (`2022-04-29`), `google-deepmind/sparrow` (`2022-09-28`), [`meta-ai/llama-1-65b`](../meta-ai/llama-1-65b.md) (`2023-02-24`) | Milestone: `ms-2022-03-chinchilla-compute-optimal` |
| **Canonical Aliases** | `epoch-models:Chinchilla` | — |

## 3. Training Compute & Hardware Efficiency

| Field | Canonical Value (`comp-epoch-google-deepmind-chinchilla-70b`) | Source / Audit Note |
| :--- | :--- | :--- |
| **Training FLOPs (Mid)** | `5.76e+23` (`low`/`high`: `null`) | `disclosed_exact`, `confidence: high` (Table 3; matched to `Gopher 280B`) |
| **Training Tokens** | **`1.4T`** | **`20.00` tokens/param exact** (`4.67×` vs. primary-paper `GPT-3` `comp-paper-openai-gpt-3-175b` `0.300T` added in W1; `5.88×` vs. preserved Epoch subset `comp-epoch-openai-gpt-3-175b` `0.238T`) |
| **Hardware & Precision** | `Google TPU v4, Google TPU v3` · `BF16` | Chip count, training hours, power MW, and USD cost undisclosed (`null`) |
| **FLOP vs. `GPT-3 175B`** | **`1.83×`** | Yet **`2.5×` smaller** at inference time — slashing serving VRAM and cost |

## 4. Training Data Provenance (`E1`–`E4` Ledger — MassiveText Table A1)

| Tier | Source ID | Share (%) | Corpus Detail (Hoffmann et al. Table A1) |
| :--- | :--- | :---: | :--- |
| `E1_DISCLOSED_EXACT` | `src/common-crawl` | `55–65%` | MassiveWeb `45%` (`1.24×` epochs) + C4 `10%` (`0.77×`) + News `10%` (`0.21×`) = `65%` |
| `E1_DISCLOSED_EXACT` | `src/google-search-youtube-books` | `27–30%` | MassiveText Books: `4M` books (`2.1 TB`, `0.75` epochs; `30%` Chinchilla vs `27%` Gopher) |
| `E1_DISCLOSED_EXACT` | `src/github` | `3–4%` | MassiveText GitHub: `142M` files (`3.1 TB`, `0.13` epochs; `4%` Chinchilla vs `3%` Gopher) |

**Accounting Note**: The three tracked rows span `85–99%` (`65% + 30% + 4% = 99%` for Chinchilla; remaining `~1%` corresponds to Wikipedia / residual MassiveText subsets). **Crucial Ring 1B Connection**: Chinchilla's **`30%` Books weighting** (`~420B` book-token exposures) accelerated lab demand for digitized book corpora — colliding head-on with the `~3.3T–4.4T` digitized/shadow-library book ceiling documented in `P3.08` (`find-book-and-shadow-library-supply-ceilings-vs-frontier-demand-2026`).

## 5. Release-Day vs. Independent Evaluations

| Benchmark | Version | Score | Unit | Provenance | Harness | Observed | Source |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| `bench/hellaswag` | `hellaswag-0-shot` | **80.8** | `pct` | `self_reported` | `primary-paper-hoffmann-2022` | `2022-03-29` | `src-arxiv-2203-15556` |
| `bench/mmlu` | `mmlu-5-shot` | **67.5** | `pct` | `self_reported` | `primary-paper-hoffmann-2022` | `2022-03-29` | `src-arxiv-2203-15556` |

- **Jump vs. `GPT-3 175B`**: **`+23.6pp` on MMLU 5-shot** (`43.9%` → `67.5%`) and `+1.9pp` on HellaSwag (`78.9%` → `80.8%`) with **`2.5×` fewer parameters**.
- **Independent / Composite Coverage**: `0` independent `evals`, `0` `composites`, `0` `pricing_perf` (unreleased weights prevent external verification).

## 6. Cross-Ring Epistemic Significance & Counter-Evidence

- **Scholarly Impact (`OpenAlex CC0`)**: **`8,301`** cumulative citations (**`2,919.5/yr`**) — modest absolute volume relative to `GPT-3`/`GPT-4`, yet **disproportionately causal** in redirecting global AI CapEx from parameter bloat toward trillion-token data pipelines.
- **Steelmanned Counter-Evidence — Two Revisions to Pure "Chinchilla Optimality"**:
  1. **Inference-Cost Over-Training** (*LLaMA-1*, *Llama 3*, *Qwen 2.5*): Chinchilla minimizes loss *for fixed training FLOPs*, **ignoring deployment inference FLOPs**. For models serving billions of queries, labs deliberately **over-train `10×–20×` beyond Chinchilla** (`15T–36T` tokens on `8B–70B` models) to minimize lifetime serving cost.
  2. **2024 Parametric Fit Revision** (*Besiroglu et al., 2024*): Re-analysis of Hoffmann et al.'s Approach 3 fit identified minor estimation bias, though the qualitative `~20 tok/param` training-optimal order of magnitude survived intact.
  3. **Data-Exhaustion Ceiling**: Even training `20 tok/param` breaks down when frontier models outgrow clean public text (`~35T–69T` non-overlapping Wave 1 mid stock, `P3.11`), forcing multi-epoch reuse (*Data-Constrained LMs*, `2023-05-29`), Wave 2 RLVR, and Wave 3 telemetry.

## 7. Primary Sources & Local Provenance

| Source ID | Kind | License | Mode | Citations (Vel/yr) | Local Artifact |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `src-arxiv-2203-15556` | `paper` | `arXiv-Non-Exclusive-Distribution` | `structured_digest_only` | `8,301` (`2,919.5/yr`) | [arxiv-2203-15556.md](../../sources/digests/arxiv-2203-15556.md) |
| `src-epoch-notable-ai-models-2026-12-24` | `dataset` | `CC-BY-4.0` | `metadata_only` | — | Upstream CSV |

- **Related Synthesis**: [Epoch 0–4 Validation](../../eras/epoch-0-to-4-validation.md) · [Training Usage Evidence Ledger](../../corpora/training-usage-evidence-ledger.md)
