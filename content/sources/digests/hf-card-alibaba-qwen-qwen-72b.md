# Qwen-72B — Hugging Face Model Card Metadata Digest (Qwen/Qwen-72B)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-alibaba-qwen-qwen-72b` |
| **Kind** | `model_card` |
| **Authors / Organization** | Qwen |
| **Published** | `2023-11-30` |
| **Canonical URL** | https://huggingface.co/Qwen/Qwen-72B |
| **License / Terms** | `Qwen-License` |
| **Provenance SHA-256** | `09d2d0b70c761cf175e128a82fd8d2152e0bd0bcd87f107e74aa00c61a6b94ac` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `alibaba-qwen/qwen-72b` | Qwen-72B | T2 | `2023-11-30` | `llm_text` | `dense` | `L1_open_weights_restricted` | `Qwen-License` | 72B | 33k | — |

## Grounded Factual Overview

- **Qwen-72B** (`alibaba-qwen/qwen-72b`): Qwen-72B is the 72B-parameter version of the large language model series, Qwen (abbr. Tongyi Qianwen), proposed by Alibaba Cloud. Qwen-72B is a Transformer-based large language model, which is pretrained on a large volume of data, including web texts, books, codes, etc. Additionally, based on the pretrained Qwen-72B, we release Qwen-72B-Chat, a large-model-based AI assistant, which is trained with alignment techniques.

## Empirical Evaluation Highlights

- **Qwen-72B** (`alibaba-qwen/qwen-72b`): `bench/hellaswag`: **85.9** (2023-12-07) · `bench/winogrande`: **82.5** (2023-12-07) · `bench/mmlu`: **77.4** (2023-12-07) · `bench/gsm8k`: **70.4** (2023-12-07) · `bench/arc-challenge`: **65.2** (2023-12-07) · `bench/truthfulqa`: **60.2** (2023-12-07)

## Training Compute & Token Budgets

- **Qwen-72B** (`alibaba-qwen/qwen-72b`): `1.30e+24 FLOP` · `3T tokens`
