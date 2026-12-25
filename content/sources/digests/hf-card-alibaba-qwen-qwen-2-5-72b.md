# Qwen 2.5 72B — Hugging Face Model Card Metadata Digest (Qwen/Qwen2.5-72B-Instruct)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-alibaba-qwen-qwen-2-5-72b` |
| **Kind** | `model_card` |
| **Authors / Organization** | Qwen |
| **Published** | `2024-09-19` |
| **Canonical URL** | https://huggingface.co/Qwen/Qwen2.5-72B-Instruct |
| **License / Terms** | `Qwen-License` |
| **Provenance SHA-256** | `30be0eb67503b4e09eeb7407c1abca24fc237b1f6834de0a31900d630e0f3d09` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `alibaba-qwen/qwen-2.5-72b` | Qwen 2.5 72B | T1 | `2024-09-19` | `llm_code` | `dense` | `L1_open_weights_restricted` | `Qwen-License` | 72.7B | 131k | 127.6 |
| `alibaba-qwen/qwen2.5-instruct-72b` | Qwen2.5 Instruct (72B) | T2 | `2024-09-19` | `llm_text` | `dense` | `L1_open_weights_restricted` | `Qwen-License` | 72.7B | 33k | — |

## Grounded Factual Overview

- **Qwen 2.5 72B** (`alibaba-qwen/qwen-2.5-72b`): Trained on 18T tokens, establishing high-efficiency open-weight leadership in coding and mathematics.
- **Qwen2.5 Instruct (72B)** (`alibaba-qwen/qwen2.5-instruct-72b`): Qwen2.5 is the latest series of Qwen large language models. For Qwen2.5, we release a number of base language models and instruction-tuned language models ranging from 0.5 to 72 billion parameters. Qwen2.5 brings the following improvements upon Qwen2: Significantly more knowledge and has greatly improved capabilities in coding and mathematics, thanks to our specialized expert models in these domains. Significant improvements in instruction following, generating long texts (over 8K tokens), understanding structur...

## Empirical Evaluation Highlights

- **Qwen 2.5 72B** (`alibaba-qwen/qwen-2.5-72b`): `bench/openbookqa`: **96.2** (2026-04-30) · `bench/gsm8k`: **94.3** (2026-05-07) · `bench/piqa`: **93.7** (2026-05-07) · `bench/arc-challenge`: **92.7** (2024-09-19) · `bench/hellaswag`: **90.8** (2026-05-07) · `bench/math`: **88.4** (2026-04-30) · `bench/ifeval`: **86.4** (2026-03-19) · `bench/mmlu`: **86.2** (2026-05-07)

## Training Compute & Token Budgets

- **Qwen 2.5 72B** (`alibaba-qwen/qwen-2.5-72b`): `7.80e+24 FLOP` · `18T tokens`
- **Qwen2.5 Instruct (72B)** (`alibaba-qwen/qwen2.5-instruct-72b`): `7.85e+24 FLOP`
