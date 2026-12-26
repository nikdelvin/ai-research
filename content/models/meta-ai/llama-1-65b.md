# Model Dossier: LLaMA-1 (65B, 2023)

> **Canonical ID**: `meta-ai/llama-1-65b` · **Tier**: `1` · **Era**: `epoch-2-rlhf-chat` (2022–2024)  
> **Organization**: `meta-ai` (Meta AI / Meta Platforms, `frontier_lab`, `US`)  
> **Release Date**: `2023-02-24` *(arXiv paper `2023-02-27`)* · **Openness**: `L1_open_weights_restricted` (`Non-Commercial-Research`) · **Index**: [Wave A–B Model Dossiers](../README.md)

## 1. Executive Summary

`LLaMA-1 (65B)` (`arXiv:2302.13971`) ignited two simultaneous structural shifts in AI history:
1. **The Open-Weight & Local-Quantization Revolution**: Over-trained on **`1.4T` public tokens (`21.5 tok/param`)**, it ran on consumer hardware within **14 days** (`2023-03-10`, via `llama.cpp`/GGML quantization) after its weights leaked beyond approved researchers — seeding the entire open-weight ecosystem (`Alpaca`, `Vicuna`, `Mistral`, `Qwen`, `DeepSeek`).
2. **The Epistemic Opacity Cliff (`ms-2023-02-post-llama1-epistemic-opacity-cliff`)**: `LLaMA-1` Table 1 was the **final major commercial frontier model to publish exact `E1` pretraining corpus percentages**. Fifteen days later (`2023-03-14`), `GPT-4` dropped all architecture, parameter, compute, and data disclosures permanently.

## 2. Architecture & Lineage

| Attribute | Canonical Value | Verification Note |
| :--- | :--- | :--- |
| **Family ID** | `llama` | Parent: [`google-deepmind/chinchilla-70b`](../google-deepmind/chinchilla-70b.md) |
| **Architecture Type** | `dense` | Decoder-only causal Transformer (pre-norm RMSNorm, SwiGLU, RoPE) |
| **Total / Active Parameters** | `65.2B` / `65.2B` | Dense (`LLaMA-1` Table 1 / model card) |
| **Context Window** | `2,048` tokens | — |
| **Modalities (In → Out)** | `text, code` → `text, code` | `modality_class: llm_text` |
| **Post-Training Tags** | `pretrain_base` | Base LM (no SFT/RLHF) |
| **Consumer HW Runnable** | **`2023-03-10`** | **14 days post-release** (4-bit quantization ecosystem breakthrough) |
| **License / Openness** | `Non-Commercial-Research` / `L1_open_weights_restricted` | Research-only license; unapproved redistribution leaked weights globally |
| **Direct Children** | `huggingface/idefics-80b` (`2023-08-22`), [`mistral-ai/mixtral-8x7b`](../mistral-ai/mixtral-8x7b.md) (`2023-12-11`), `meta-ai/llama-3.1-405b` (`2024-07-23`) | — |
| **Canonical Aliases** | `epoch-models:LLaMA-65B`, `stanford-helm:LLaMA (65B)` | Milestones: `ms-2023-02-llama1-open-weight-catalyst`, `ms-2023-02-post-llama1-epistemic-opacity-cliff` |

## 3. Training Compute & Hardware Efficiency

| Field | Canonical Value (`comp-epoch-meta-ai-llama-1-65b`) | Source / Cross-Check Note |
| :--- | :--- | :--- |
| **Training FLOPs (Mid)** | `5.50e+23` (`low`/`high`: `null`) | `chinchilla_model`, `confidence: high` (`6 × 65.2B × 1.4T = 5.48e23` FLOP) |
| **Training Tokens** | **`1.4T`** (`21.47 tok/param`) | Multi-epoch resampling (`~1.05T–1.34T` unique epoch-adjusted est. in Epoch CSV) |
| **Hardware & Quantity** | `2,048 × NVIDIA A100` *(80GB per paper)* | Epoch CSV label `NVIDIA A100`; notes verify `80GB`, `380 tok/s/GPU` |
| **Training Time** | `500` hours (`20.8` days) | Matches paper *"approximately 21 days"* |
| **Estimated MFU** | **`0.4746` (`47.5%`)** | **`2.41×` higher** than `GPT-3 175B` (`0.1966`) |
| **Training Power Draw** | `1.6345 MW` | **`3.12×` LOWER** than `GPT-3 175B` (`5.10 MW`) |
| **Est. Cost (2023 USD)** | **`$578,026`** *(amortized upfront)* | Epoch CSV notes Azure ML cloud equivalent = **`$1,391,674`** (May 2023 USD, `$1.36/GPU-hr × 1,023,384 hr`; `$1.18M` in Jan 2020 USD) — still **`1.80×–3.66×` cheaper** than `GPT-3 175B` (`$2.12M`) despite **`1.75×` more FLOPs**! |

## 4. Training Data Provenance (`E1`–`E4` Ledger & Litigation Record)

| Tier | Source ID | Corpus | Share (%) | Status | Citation & Scope |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `E1_DISCLOSED_EXACT` | `src/common-crawl` | `redpajama-v1` | `82.0%` | `disclosed_open` | Touvron et al. Table 1: CCNet (`67%`, `3.3 TB`, `1.10×`) + C4 (`15%`, `783 GB`, `1.06×`) |
| `E1_DISCLOSED_EXACT` | `src/github` | `redpajama-v1` | `4.5%` | `disclosed_open` | Google BigQuery GitHub (`328 GB` Apache/BSD/MIT, `0.64×`) |
| `E1_DISCLOSED_EXACT` | `src/books3-historical` | `redpajama-v1` | `4.5%` | `disclosed_open` | Books3 + Project Gutenberg (`85 GB`, `2.23×` upsampled) |
| `E1_DISCLOSED_EXACT` | `src/arxiv` | `redpajama-v1` | `2.5%` | `disclosed_open` | arXiv LaTeX (`92 GB`, `1.06×`); notes also record **Wikipedia `4.5%` (`2.45×`)** & **StackExchange `2.0%` (`1.03×`)** → **`100.0%` exact** |
| `E3_LEGAL_REGULATORY_RECORD` | `src/books3-historical` | `null` | `null` | `fair_use_training_upheld` | *Kadrey v. Meta* (`N.D. Cal. 3:23-cv-03417`, filed `2023-07-07`; SJ order `2025-06-25`) |

- **Exact Table 1 Sum**: `67 + 15 + 4.5 + 4.5 + 4.5 + 2.5 + 2.0 = 100.0%`. This recipe was immediately replicated openly by `RedPajama-v1` (`P3.07` note: Hugging Face later removed `Books 26B` from its mirror, leaving `1,184B` vs. paper `1,210B`).
- **Judicial Split Precedent**: In *Kadrey v. Meta* (`3:23-cv-03417`), Judge Chhabria granted summary judgment upholding **training fair use** on plaintiffs' failure to prove market dilution (`2025-06-25`), **while explicitly warning** that rigorous market-dilution evidence in future cases could reverse that outcome — and unsealed `Llama 3` BitTorrent discovery (`2025-02-05`, `~333 TiB` downloaded / `~81.7 TiB` seeded) kept distribution claims alive.

## 5. Release-Day vs. Independent Evaluations (`19` Rows, `14` Benchmarks)

| Benchmark | Version | Self-Reported | Independent (Source) | Delta (`Self - Indep`) |
| :--- | :--- | :---: | :---: | :---: |
| `bench/mmlu` | `mmlu-5-shot` / `v1` / `helm-lite-5subj` | **63.40%** (`paper`) / **51.20%** (`Epoch`) | **58.37%** (`HELM Lite 5-subj`, `2026-12-25`*) | `+5.03pp` (paper vs 5-subj) |
| `bench/hellaswag` | `0-shot` / `v1` | **84.20%** (`paper`) | **78.93%** (`external`, `2023-02-24`) | **`+5.27pp`** |
| `bench/gsm8k` | `v1` / `helm-lite-v1.13.0` | **54.40%** (`Epoch`) | **48.90%** (`HELM Lite`, `2026-12-25`*) | **`+5.50pp`** |
| `bench/arc-challenge` | `0-shot` / `challenge` | **56.00%** (`paper`) / **59.33%** (`Epoch`) | — | — |
| `bench/winogrande` | `v1` | — | **54.00%** (`external`, `2023-02-24`) | — |
| `bench/legalbench` | `helm-lite-v1.13.0` | — | **48.03%** (`HELM Lite`) | — |
| `bench/medqa` | `helm-lite-v1.13.0` | — | **50.70%** (`HELM Lite`) | — |
| `bench/math` | `helm-lite-v1.13.0` | — | **25.74%** (`HELM Lite`, all levels) | — |
| `bench/wmt14-5pair-en` | `helm-lite-v1.13.0` | — | **18.90** (`BLEU-4`, 5-pair X→EN) | — |
| `bench/triviaqa` / `lambada` / `piqa` / `openbookqa` / `bbh` | `v1` | **86.00%** / **77.70%** / **65.60%** / **46.93%** / **44.53%** | — | — |

*\*`HELM Lite v1.13.0` `observed_at: 2026-12-25` reflects ingestion snapshot date of Stanford CRFM's public JSON archive; `helm-lite-v1.13.0-5subj` is a **5-subject subset** of MMLU, not the full 57-subject suite.*

**Consistent `+5pp` Self-vs-Independent Gap**: Across all three overlapping benchmarks (`MMLU`, `HellaSwag`, `GSM8K`), LLaMA-1's lab-reported peaks sit `+5.0pp` to `+5.5pp` above independent evaluations — matching `P2.08` & `P2.12` harness-sensitivity findings.

## 6. Composites & Pricing

- **`epoch_eci [eci-2026-12]`**: **`100.69`** (`95% CI [91.85, 108.37]`, `2023-02-24`, `src-epoch-benchmark-data-2026-12-24`) — establishing a crisp open-weight Epoch 2 anchor **`22.08` ECI points below `GPT-4 (0314)` (`122.77`)**.
- **`pricing_perf`**: `0` rows (self-hosted non-commercial research weights).

## 7. Cross-Ring Epistemic Significance & Counter-Evidence

- **Scholarly Impact (`OpenAlex CC0`)**: **`31,205`** citations (**`10,021.0/yr`**) — `10.3×` `Pythia-12B`'s citation velocity (`970/yr`) despite restricted non-commercial licensing (`L1` vs `L4`).
- **The Transparency Inversion**: `LLaMA-1` is the **pivotal historical evidence** that copyright litigation, not scientific secrecy norms, killed commercial `E1` data tables: *Kadrey v. Meta* (`2023-07-07`) directly cited Meta's own Table 1 (`Books3`), incentivizing every subsequent commercial lab (including Meta in `Llama 2` and `Llama 3`!) to stop publishing dataset percentages.
- **Steelmanned Counter-Evidence**: Open-science labs (`EleutherAI Pythia/Comma`, `Ai2 OLMo/OLMo 2`, `BigCode Stack v2`) responded by *raising* `E1` transparency above `LLaMA-1`'s baseline, proving transparency remained viable for non-proprietary research even after commercial labs closed ranks.

## 8. Primary Sources & Local Provenance

| Source ID | Kind | License | Mode | Citations (Vel/yr) | Local Artifact |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `src-arxiv-2302-13971` | `paper` | `arXiv-Non-Exclusive-Distribution` | `structured_digest_only` | `31,205` (`10,021.0/yr`) | [arxiv-2302-13971.md](../../sources/digests/arxiv-2302-13971.md) |
| `src-e3-kadrey-v-meta-ndcal-2025-2026` | `court_docket` | `Public-Record` | `structured_digest_only` | — | [e3-kadrey-v-meta-ndcal-2025-2026.md](../../sources/digests/e3-kadrey-v-meta-ndcal-2025-2026.md) |
| `src-epoch-notable-ai-models-2026-12-24` | `dataset` | `CC-BY-4.0` | `metadata_only` | — | Upstream CSV |

- **Related Synthesis**: [Training Usage Evidence Ledger](../../corpora/training-usage-evidence-ledger.md) · [Copyright Litigation & Licensing Moats](../../corpora/copyright-litigation-and-licensing-moats.md) · [Epoch 0–4 Validation](../../eras/epoch-0-to-4-validation.md)
