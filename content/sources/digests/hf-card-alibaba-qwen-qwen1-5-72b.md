# Qwen1.5-72B — Hugging Face Model Card Metadata Digest (Qwen/Qwen1.5-72B)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-alibaba-qwen-qwen1-5-72b` |
| **Kind** | `model_card` |
| **Authors / Organization** | Qwen |
| **Published** | `2024-02-04` |
| **Canonical URL** | https://huggingface.co/Qwen/Qwen1.5-72B |
| **License / Terms** | `Qwen-License` |
| **Provenance SHA-256** | `f0be79c49c78c31b2611a4ca06c4fc4bc252d1c56a1ea6f97c2c96ce292db531` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `alibaba-qwen/qwen1.5-72b` | Qwen1.5-72B | T2 | `2024-02-04` | `llm_text` | `dense` | `L1_open_weights_restricted` | `Qwen-License` | 72B | 33k | — |

## Grounded Factual Overview

- **Qwen1.5-72B** (`alibaba-qwen/qwen1.5-72b`): In recent months, our focus has been on developing a “good” model while optimizing the developer experience. As we progress towards Qwen1.5, the next iteration in our Qwen series, this update arrives just before the Chinese New Year. With Qwen1.5, we are open-sourcing base and chat models across six sizes: 0.5B, 1.8B, 4B, 7B, 14B, and 72B. In line with tradition, we’re also providing quantized models, including Int4 and Int8 GPTQ models, as well as AWQ and GGUF quantized models. To enhance the developer experien...

## Empirical Evaluation Highlights

- **Qwen1.5-72B** (`alibaba-qwen/qwen1.5-72b`): `bench/openbookqa`: **93.0** (2026-04-30) · `bench/hellaswag`: **86.0** (2024-02-18) · `bench/winogrande`: **83.0** (2024-02-18) · `bench/gsm8k`: **79.9** (2026-04-30) · `bench/mmlu`: **77.4** (2026-04-30) · `bench/legalbench`: **69.4** (2026-12-25) · `bench/math`: **68.3** (2026-12-25) · `bench/medqa`: **67.0** (2026-12-25)

## Training Compute & Token Budgets

- **Qwen1.5-72B** (`alibaba-qwen/qwen1.5-72b`): `1.30e+24 FLOP` · `3T tokens`
