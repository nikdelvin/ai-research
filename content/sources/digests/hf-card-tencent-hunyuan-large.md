# Hunyuan-Large — Hugging Face Model Card Metadata Digest (tencent/Tencent-Hunyuan-Large)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-tencent-hunyuan-large` |
| **Kind** | `model_card` |
| **Authors / Organization** | tencent |
| **Published** | `2024-11-06` |
| **Canonical URL** | https://huggingface.co/tencent/Tencent-Hunyuan-Large |
| **License / Terms** | `Tencent-Hunyuan-License` |
| **Provenance SHA-256** | `0bfd68ba1dbe959194a73ae86abd570e6bfbfe4771b07b9f089ce7c5e9080b8e` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `tencent/hunyuan-large` | Hunyuan-Large | T2 | `2024-11-06` | `llm_text` | `moe` | `L1_open_weights_restricted` | `Tencent-Hunyuan-License` | 389B / 52B | 256k | — |

## Grounded Factual Overview

- **Hunyuan-Large** (`tencent/hunyuan-large`): In this paper, we introduce Hunyuan-Large, which is currently the largest open-source Transformer-based mixture of experts model, with a total of 389 billion parameters and 52 billion activation parameters, capable of handling up to 256K tokens. We conduct a thorough evaluation of Hunyuan-Large's superior performance across various benchmarks including language understanding and generation, logical reasoning, mathematical problem-solving, coding, long-context, and aggregated tasks, where it outperforms LLama3.1-...

## Empirical Evaluation Highlights

- **Hunyuan-Large** (`tencent/hunyuan-large`): `bench/mmlu-pro`: **60.2** (2026-08-13)

## Training Compute & Token Budgets

- **Hunyuan-Large** (`tencent/hunyuan-large`): `3.49e+24 FLOP` · `7T tokens`
