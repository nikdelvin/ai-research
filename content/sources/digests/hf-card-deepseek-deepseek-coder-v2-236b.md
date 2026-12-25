# DeepSeek-Coder-V2 236B — Hugging Face Model Card Metadata Digest (deepseek-ai/DeepSeek-Coder-V2-Instruct)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-deepseek-deepseek-coder-v2-236b` |
| **Kind** | `model_card` |
| **Authors / Organization** | deepseek-ai |
| **Published** | `2024-06-17` |
| **Canonical URL** | https://huggingface.co/deepseek-ai/DeepSeek-Coder-V2-Instruct |
| **License / Terms** | `DeepSeek-Model-License` |
| **Provenance SHA-256** | `75b8d989dbbc12859e07244086061629b1d67a2dce90ce3553de99e2c697e8dc` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `deepseek/deepseek-coder-v2-236b` | DeepSeek-Coder-V2 236B | T2 | `2024-06-17` | `llm_code` | `moe` | `L1_open_weights_restricted` | `DeepSeek-Model-License` | 236B / 21B | 164k | — |

## Grounded Factual Overview

- **DeepSeek-Coder-V2 236B** (`deepseek/deepseek-coder-v2-236b`): We present DeepSeek-Coder-V2, an open-source Mixture-of-Experts (MoE) code language model that achieves performance comparable to GPT4-Turbo in code-specific tasks. Specifically, DeepSeek-Coder-V2 is further pre-trained from an intermediate checkpoint of DeepSeek-V2 with additional 6 trillion tokens. Through this continued pre-training, DeepSeek-Coder-V2 substantially enhances the coding and mathematical reasoning capabilities of DeepSeek-V2, while maintaining comparable performance in general language tasks. Co...

## Empirical Evaluation Highlights

- **DeepSeek-Coder-V2 236B** (`deepseek/deepseek-coder-v2-236b`): `bench/mmlu-pro`: **65.4** (2026-08-28) · `bench/livebench`: **46.2** (2026-09-27)

## Training Compute & Token Budgets

- **DeepSeek-Coder-V2 236B** (`deepseek/deepseek-coder-v2-236b`): `1.29e+24 FLOP` · `3.191T tokens`
