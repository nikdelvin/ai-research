# Megatron-LM: Training Multi-Billion Parameter Language Models Using Model Parallelism

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-nvidia-megatron-bert` |
| **Kind** | `paper` |
| **Authors / Organization** | NVIDIA Corporation |
| **Published** | `2019-09-17` |
| **Canonical URL** | https://arxiv.org/abs/1909.08053 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `1e6ce9af42dcec2fc19d73f1e1e8f30cff54bd86108f6ce4908698c944be05a0` |
| **Scholarly Citations (OpenAlex CC0)** | 4,319 (1278.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `nvidia/megatron-bert` | Megatron-BERT | T2 | `2019-09-17` | `llm_text` | `encoder_only` | `L0_closed_api` | `Proprietary` | 3.9B | 512 | — |
| `nvidia/megatron-lm-1.2b` | Megatron-LM (1.2B) | T2 | `2019-09-17` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 1.2B | 1k | — |
| `nvidia/megatron-lm-8.3b` | Megatron-LM (8.3B) | T2 | `2019-09-17` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 8.3B | 1k | — |

## Grounded Factual Overview

- **Megatron-BERT** (`nvidia/megatron-bert`): Recent work in language modeling demonstrates that training large transformer models advances the state of the art in Natural Language Processing applications. However, very large models can be quite difficult to train due to memory constraints. In this work, we present our techniques for training very large transformer models and implement a simple, efficient intra-layer model parallel approach that enables training transformer models with billions of parameters. Our approach does not require a new compiler or...
- **Megatron-LM (1.2B)** (`nvidia/megatron-lm-1.2b`): Recent work in language modeling demonstrates that training large transformer models advances the state of the art in Natural Language Processing applications. However, very large models can be quite difficult to train due to memory constraints. In this work, we present our techniques for training very large transformer models and implement a simple, efficient intra-layer model parallel approach that enables training transformer models with billions of parameters. Our approach does not require a new compiler or...
- **Megatron-LM (8.3B)** (`nvidia/megatron-lm-8.3b`): Recent work in language modeling demonstrates that training large transformer models advances the state of the art in Natural Language Processing applications. However, very large models can be quite difficult to train due to memory constraints. In this work, we present our techniques for training very large transformer models and implement a simple, efficient intra-layer model parallel approach that enables training transformer models with billions of parameters. Our approach does not require a new compiler or...

## Training Compute & Token Budgets

- **Megatron-BERT** (`nvidia/megatron-bert`): `2.20e+22 FLOP` · `0.00696T tokens`
- **Megatron-LM (1.2B)** (`nvidia/megatron-lm-1.2b`): `1.13e+21 FLOP` · `0.157T tokens`
- **Megatron-LM (8.3B)** (`nvidia/megatron-lm-8.3b`): `9.10e+21 FLOP` · `0.0464T tokens`
