# Qwen2-72B — Hugging Face Model Card Metadata Digest (Qwen/Qwen2-72B)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-alibaba-qwen-qwen2-72b` |
| **Kind** | `model_card` |
| **Authors / Organization** | Qwen |
| **Published** | `2024-06-07` |
| **Canonical URL** | https://huggingface.co/Qwen/Qwen2-72B |
| **License / Terms** | `Qwen-License` |
| **Provenance SHA-256** | `1cf3f9487f1013f1f6a80b6fe6e1fdd4b9d204d6744c35358e9b1d64212faf91` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `alibaba-qwen/qwen2-72b` | Qwen2-72B | T2 | `2024-06-07` | `llm_text` | `dense` | `L1_open_weights_restricted` | `Qwen-License` | 72.71B | 33k | 122.7 |

## Grounded Factual Overview

- **Qwen2-72B** (`alibaba-qwen/qwen2-72b`): After months of efforts, we are pleased to announce the evolution from Qwen1.5 to Qwen2. This time, we bring to you: - Pretrained and instruction-tuned models of 5 sizes, including Qwen2-0.5B, Qwen2-1.5B, Qwen2-7B, Qwen2-57B-A14B, and Qwen2-72B; - Having been trained on data in 27 additional languages besides English and Chinese; - State-of-the-art performance in a large number of benchmark evaluations; - Significantly improved performance in coding and mathematics; - Extended context length support up to 128K t...

## Empirical Evaluation Highlights

- **Qwen2-72B** (`alibaba-qwen/qwen2-72b`): `bench/openbookqa`: **95.4** (2026-04-30) · `bench/gsm8k`: **92.5** (2026-05-07) · `bench/piqa`: **92.3** (2026-05-07) · `bench/hellaswag`: **91.3** (2026-05-07) · `bench/winogrande`: **84.7** (2026-05-07) · `bench/mmlu`: **83.8** (2024-06-09) · `bench/ifeval`: **82.5** (2026-11-28) · `bench/math`: **79.0** (2026-04-30)

## Training Compute & Token Budgets

- **Qwen2-72B** (`alibaba-qwen/qwen2-72b`): `3.02e+24 FLOP` · `7T tokens`
