# NVLM: Open Frontier-Class Multimodal LLMs

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-nvidia-nvlm-h-72b` |
| **Kind** | `paper` |
| **Authors / Organization** | NVIDIA Corporation |
| **Published** | `2024-10-22` |
| **Canonical URL** | https://arxiv.org/abs/2409.11402 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `e8fc2d830cf0c934a50e7c5abe6fc550ae74a8adbda741aa349a00dccdb029c2` |
| **Scholarly Citations (OpenAlex CC0)** | 204 (95.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `nvidia/nvlm-h-72b` | NVLM-H 72B | T2 | `2024-10-22` | `omni_multimodal` | `dense` | `L0_closed_api` | `Proprietary` | 72B | 128k | — |
| `nvidia/nvlm-x-72b` | NVLM-X 72B | T2 | `2024-10-22` | `omni_multimodal` | `dense` | `L0_closed_api` | `Proprietary` | 72B | 128k | — |

## Grounded Factual Overview

- **NVLM-H 72B** (`nvidia/nvlm-h-72b`): We introduce NVLM 1.0, a family of frontier-class multimodal large language models (LLMs) that achieve state-of-the-art results on vision-language tasks, rivaling the leading proprietary models (e.g., GPT-4o) and open-access models (e.g., Llama 3-V 405B and InternVL 2). Remarkably, NVLM 1.0 shows improved text-only performance over its LLM backbone after multimodal training. In terms of model design, we perform a comprehensive comparison between decoder-only multimodal LLMs (e.g., LLaVA) and cross-attention-base...
- **NVLM-X 72B** (`nvidia/nvlm-x-72b`): We introduce NVLM 1.0, a family of frontier-class multimodal large language models (LLMs) that achieve state-of-the-art results on vision-language tasks, rivaling the leading proprietary models (e.g., GPT-4o) and open-access models (e.g., Llama 3-V 405B and InternVL 2). Remarkably, NVLM 1.0 shows improved text-only performance over its LLM backbone after multimodal training. In terms of model design, we perform a comprehensive comparison between decoder-only multimodal LLMs (e.g., LLaVA) and cross-attention-base...

## Training Compute & Token Budgets

- **NVLM-H 72B** (`nvidia/nvlm-h-72b`): `3.02e+24 FLOP` · `0.125829T tokens`
- **NVLM-X 72B** (`nvidia/nvlm-x-72b`): `3.04e+24 FLOP` · `0.0458752T tokens`
