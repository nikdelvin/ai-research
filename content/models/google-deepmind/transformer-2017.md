# Model Dossier: Transformer (Vaswani et al., 2017)

> **Canonical ID**: `google-deepmind/transformer-2017` · **Tier**: `1` · **Era**: `epoch-0-foundations` (2017–2019)  
> **Organization**: `google-deepmind` *(historically Google Brain & Google Research, US — consolidated into Google DeepMind in 2023; `orgs.yaml` lists HQ `GB`)*  
> **Release Date**: `2017-06-12` · **Openness**: `L4_fully_open_science` (`Apache-2.0`) · **Index**: [Wave A–B Model Dossiers](../README.md)

## 1. Executive Summary

Introduced in *Attention Is All You Need* (`arXiv:1706.03762`), the Transformer replaced recurrent sequence-to-sequence networks (LSTMs/GRUs) with pure multi-head self-attention, enabling massive parallelization across GPU/TPU hardware. Although originally framed as a machine-translation architecture (trained in 3.5 days for `~$438` in 2023 USD), it became the direct architectural ancestor of **every** Tier-1 and frontier foundation model tracked in this repository — spawning encoder-only (`BERT`), decoder-only (`GPT-2` → `GPT-6.1`), compute-optimal (`Chinchilla`), open-science (`Pythia`, `OLMo`), and native multimodal (`Gemini 1.5 Pro`) branches.

## 2. Architecture & Lineage

| Attribute | Canonical Value | Verification Note |
| :--- | :--- | :--- |
| **Family ID** | `transformer` | Root architecture family (`parent_model_id: null`) |
| **Architecture Type** | `encoder_decoder` | Pure stacked self-attention + cross-attention + FFN |
| **Total / Active Parameters** | `0.213B` / `0.213B` | Dense *Transformer (big)* configuration (`Epoch AI` registry) |
| **Context Window** | `512` tokens | Canonical registry entry; sinusoidal positional encoding |
| **Modalities (In → Out)** | `text` → `text` | `modality_class: llm_text` |
| **Post-Training Tags** | `pretrain_base` | Supervised sequence-to-sequence MT training |
| **Consumer HW Runnable** | `2017-06-12` | Immediate (single-GPU inference; 8× P100 training) |
| **License / Openness** | `Apache-2.0` / `L4_fully_open_science` | Reference Tensor2Tensor implementation released publicly |
| **Canonical Aliases** | `epoch-models:Transformer` | Linked milestone: `ms-2017-06-transformer-architecture` |

**Direct Tier-1 Descendants (`models` table, `5` children)**:
- [`google-deepmind/bert-large`](./bert-large.md) (`2018-10-11`) — bidirectional encoder-only branch
- [`openai/gpt-2-xl`](../openai/gpt-2-xl.md) (`2019-11-05`) — autoregressive decoder-only branch
- [`google-deepmind/chinchilla-70b`](./chinchilla-70b.md) (`2022-03-29`) — compute-optimal scaling branch
- [`eleutherai/pythia-12b`](../eleutherai/pythia-12b.md) (`2023-04-03`) — open-science interpretability suite
- `google-deepmind/gemini-1.5-pro` (`2024-02-15`, pending `P4.02`) — sparse MoE multimodal long-context branch

## 3. Training Compute & Hardware Efficiency

| Field | Canonical Value (`comp-epoch-google-deepmind-transformer-2017`) | Source / Audit Note |
| :--- | :--- | :--- |
| **Training FLOPs (Mid)** | `7.4245e+18` (`low`/`high`: `null`) | `hardware_x_time`, `confidence: high` |
| **Training Tokens** | `0.000832T` (`832M` tokens) | Epoch AI notable CSV (`WMT14` dataset estimate) |
| **Hardware & Quantity** | `8 × NVIDIA P100` | Single 8-GPU node (`FP32` numerical format) |
| **Training Time** | `84` hours (`3.5` days) | `300,000` steps (Epoch CSV notes; base model was `12h` / `100k` steps) |
| **Assumed Utilization (MFU)** | `0.33` (assumed) | Epoch CSV hardware-time assumption (`9.3 TFLOP/s` FP32 P100 peak) |
| **Training Power Draw** | `0.00418 MW` (`4.18 kW`) | `4,771×` smaller than `GPT-4` (`19.94 MW`) |
| **Est. Cost (2023 USD)** | `$438` | `85,238×` smaller than `GPT-4` (`$37.33M`) |
| **FLOP Source** | `src-epoch-notable-ai-models-2026-12-24` | Verified against cached Epoch CSV |

> **Scale Context**: Over the **5.75 years** from `Transformer (2017)` to `GPT-4 (March 2023)`, Wave A frontier training compute expanded **`2.83 × 10⁶×`** (`7.42 × 10¹⁸` → `2.10 × 10²⁵` FLOP).

## 4. Training Data Provenance (`E1`–`E4` Ledger)

| Tier | Source ID | Stage | Share (%) | Status | Citation & Scope |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `E1_DISCLOSED_EXACT` | `src/common-crawl` | `pretrain` | `100–100%` | `disclosed_open` | `src-arxiv-1706-03762` — Vaswani et al. Sec. 5.1 exact public WMT 2014 EN–DE (`4.5M` sentence pairs; shared `~37k` BPE vocab) & EN–FR (`36M` sentence pairs; `32k` WordPiece vocab) parallel corpora combining web-crawled Giga-fren/Common Crawl, News Commentary, Europarl, and UN texts. |

**Data Hygiene Caveat**: Mapping the entire WMT 2014 parallel mix solely to `src/common-crawl` (`100%`) reflects the coarseness of the macro training-source taxonomy for Epoch 0 supervised MT corpora; WMT 2014 also included institutional parliamentary/UN/news parallel texts (`Europarl`, `UN`, `News Commentary`) that predate modern scraped web piles.

## 5. Release-Day vs. Independent Evaluations

| Benchmark | Version | Score | Unit | Provenance | Harness | Observed | Source |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- |
| `bench/wmt14-en-de` | `wmt14-en-de-newstest2014` | **28.4** | `score_0_100` (BLEU) | `self_reported` | `primary-paper-vaswani-2017` | `2017-06-12` | `src-arxiv-1706-03762` |

- **Independent / Composite Coverage**: `0` independent `evals`, `0` `composites` (`epoch_eci`, `lmarena_*`, `metr_horizon_*`), and `0` API `pricing_perf` rows. Because `Transformer (2017)` is a task-specific encoder-decoder MT checkpoint (not an autoregressive general LM), modern zero-shot/prompted suites (`MMLU`, `GSM8K`, `HELM`, `ARC-AGI`) are non-comparable and rightly absent.
- **Benchmark Caveat**: `bench/wmt14-en-de` (BLEU on `EN→DE`) is strictly separated from `bench/wmt14-5pair-en` (Stanford HELM Lite 5-pair `X→EN` BLEU-4) used by later Wave A models (`LLaMA-1`, `Mixtral 8x7B`).

## 6. Cross-Ring Epistemic Significance & Counter-Evidence

- **Scholarly Impact (`OpenAlex CC0`)**: **`137,305`** cumulative citations (**`28,563.0/yr`** trailing velocity) — #2 among all 26 audited foundational AI papers behind `BERT` (`162,282`). See `find-industrial-scale-vs-open-science-citation-asymmetry-2026`.
- **Institutional Origin Anomaly (`orgs.yaml`)**: Both `Transformer (2017)` and `BERT-Large (2018)` were authored inside **Google Brain / Google Research (US)** (`Organization` column in Epoch CSV explicitly reads `"Google Research,Google Brain"`). Their attribution to `google-deepmind` (`GB`) reflects the April 2023 Google Brain + DeepMind merger rather than their 2017–2018 geographic lab origin.
- **Counter-Evidence / Nuance**: While `Transformer (2017)` catalyzed the scaling era, its canonical `213M` model was **not** a scaling-law demonstration or open-ended pretraining model; pure-attention dominance required subsequent systems/data innovations (`BERT` MLM, `GPT-2/3` decoder scaling, `FlashAttention` IO awareness, `RoPE`/`SwiGLU`/`RMSNorm`, and `RLHF`/`RLVR`). Its **`34.55%`** pure-academic epoch baseline (`2017`) collapsed to **`0.00%`** by `2026` (`find-academic-frontier-collapse-2017-2026`).

## 7. Primary Sources & Local Provenance

| Source ID | Kind | License | Mode | Citations (Vel/yr) | Local Artifact |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `src-arxiv-1706-03762` | `paper` | `arXiv-Non-Exclusive-Distribution` | `structured_digest_only` | `137,305` (`28,563.0/yr`) | [arxiv-1706-03762.md](../../sources/digests/arxiv-1706-03762.md) |
| `src-epoch-notable-ai-models-2026-12-24` | `dataset` | `CC-BY-4.0` | `metadata_only` | — | Upstream CSV (`sha256: 0f6f82dbd88f…`) |

- **Related Synthesis**: [Epoch 0–4 Validation](../../eras/epoch-0-to-4-validation.md) · [Training Usage Evidence Ledger](../../corpora/training-usage-evidence-ledger.md)
