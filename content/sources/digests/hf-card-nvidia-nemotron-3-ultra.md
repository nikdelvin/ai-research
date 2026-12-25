# Nemotron 3 Ultra — Hugging Face Model Card Metadata Digest (nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-nvidia-nemotron-3-ultra` |
| **Kind** | `model_card` |
| **Authors / Organization** | nvidia |
| **Published** | `2026-06-04` |
| **Canonical URL** | https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16 |
| **License / Terms** | `openmdw-1.1` |
| **Provenance SHA-256** | `38dd95289b2ba3cc161bbd774a302ddcbfd53bc727f256eb9820eb1bf4f1c25f` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `nvidia/nemotron-3-ultra` | Nemotron 3 Ultra | T2 | `2026-06-04` | `llm_text` | `moe` | `L1_open_weights_restricted` | `openmdw-1.1` | 550B / 55B | 262k | 146.8 |

## Grounded Factual Overview

- **Nemotron 3 Ultra** (`nvidia/nemotron-3-ultra`): We introduce Nemotron 3 Ultra, a 550 billion total and 55 billion active parameter Mixture-of-Experts Hybrid Mamba-Attention language model. We pre-trained Nemotron 3 Ultra on 20 trillion text tokens, then extended the context length to 1M tokens, and post-trained using Supervised Fine Tuning (SFT), Reinforcement Learning (RL), and Multi-teacher On-Policy Distillation (MOPD). Nemotron 3 Ultra is our most capable model yet, employing multiple key technologies - LatentMoE, Multi Token Prediction (MTP), NVFP4 pre-t...

## Empirical Evaluation Highlights

- **Nemotron 3 Ultra** (`nvidia/nemotron-3-ultra`): `bench/aime-2025`: **86.7** (2026-08-10) · `bench/gpqa-diamond`: **86.1** (2026-09-10) · `bench/mmlu-pro`: **85.8** (2026-09-10) · `bench/dtbench`: **83.5** (2026-08-12) · `bench/livebench`: **51.9** (2026-09-27) · `bench/weirdml`: **43.5** (2026-06-04) · `bench/lmca`: **43.4** (2026-08-12) · `bench/simplebench`: **30.0** (2026-06-04)

## Training Compute & Token Budgets

- **Nemotron 3 Ultra** (`nvidia/nemotron-3-ultra`): `6.60e+24 FLOP`
