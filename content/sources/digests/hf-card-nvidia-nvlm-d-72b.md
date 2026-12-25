# NVLM-D 72B — Hugging Face Model Card Metadata Digest (nvidia/NVLM-D-72B)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-nvidia-nvlm-d-72b` |
| **Kind** | `model_card` |
| **Authors / Organization** | nvidia |
| **Published** | `2024-10-22` |
| **Canonical URL** | https://huggingface.co/nvidia/NVLM-D-72B |
| **License / Terms** | `CC-BY-NC-4.0` |
| **Provenance SHA-256** | `9b946c1f52d248c23731ad65e6828fa4ddc6b712a3979c928cf0c20497e411e8` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `nvidia/nvlm-d-72b` | NVLM-D 72B | T2 | `2024-10-22` | `omni_multimodal` | `dense` | `L1_open_weights_restricted` | `Non-Commercial-Research` | 72B | 33k | — |

## Grounded Factual Overview

- **NVLM-D 72B** (`nvidia/nvlm-d-72b`): We introduce NVLM 1.0, a family of frontier-class multimodal large language models (LLMs) that achieve state-of-the-art results on vision-language tasks, rivaling the leading proprietary models (e.g., GPT-4o) and open-access models (e.g., Llama 3-V 405B and InternVL 2). Remarkably, NVLM 1.0 shows improved text-only performance over its LLM backbone after multimodal training. In terms of model design, we perform a comprehensive comparison between decoder-only multimodal LLMs (e.g., LLaVA) and cross-attention-base...

## Empirical Evaluation Highlights

- **NVLM-D 72B** (`nvidia/nvlm-d-72b`): `bench/mathvista`: **65.2** (2024-10-22) · `bench/mmmu`: **59.7** (2024-10-22)

## Training Compute & Token Budgets

- **NVLM-D 72B** (`nvidia/nvlm-d-72b`): `3.02e+24 FLOP` · `0.0570163T tokens`
