# SPHINX: The Joint Mixing of Weights, Tasks, and Visual Embeddings for Multi-modal Large Language Models

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-shanghai-ai-lab-sphinx-llama-2-13b` |
| **Kind** | `paper` |
| **Authors / Organization** | Shanghai AI Laboratory |
| **Published** | `2023-11-13` |
| **Canonical URL** | https://arxiv.org/abs/2311.07575 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `4e7e22c92b83c3180deedc2caefca81b66397e752c99a8cf0c4722e44e71533f` |
| **Scholarly Citations (OpenAlex CC0)** | 412 (135.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `shanghai-ai-lab/sphinx-llama-2-13b` | SPHINX (Llama 2 13B) | T2 | `2023-11-13` | `omni_multimodal` | `dense` | `L1_open_weights_restricted` | `Open-Weights-Restricted` | 19.9B | 4k | — |

## Grounded Factual Overview

- **SPHINX (Llama 2 13B)** (`shanghai-ai-lab/sphinx-llama-2-13b`): We present SPHINX, a versatile multi-modal large language model (MLLM) with a joint mixing of model weights, tuning tasks, and visual embeddings. First, for stronger vision-language alignment, we unfreeze the large language model (LLM) during pre-training, and introduce a weight mix strategy between LLMs trained by real-world and synthetic data. By directly integrating the weights from two domains, the mixed LLM can efficiently incorporate diverse semantics with favorable robustness. Then, to enable multi-purpos...

## Training Compute & Token Budgets

- **SPHINX (Llama 2 13B)** (`shanghai-ai-lab/sphinx-llama-2-13b`): `3.04e+22 FLOP`
