# Llama 2-7B — Hugging Face Model Card Metadata Digest (meta-llama/Llama-2-7b)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-meta-ai-llama-2-7b` |
| **Kind** | `model_card` |
| **Authors / Organization** | meta-llama |
| **Published** | `2023-07-18` |
| **Canonical URL** | https://huggingface.co/meta-llama/Llama-2-7b |
| **License / Terms** | `Llama-2-Community` |
| **Provenance SHA-256** | `5ba157fcc7a8df5bf30eb7d6a5dbb6cebc8613eb8fb8ee173f80f7ca4742c1df` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `meta-ai/llama-2-7b` | Llama 2-7B | T2 | `2023-07-18` | `llm_text` | `dense` | `L1_open_weights_restricted` | `Llama-2-Community` | 7B | 4k | 81.9 |

## Grounded Factual Overview

- **Llama 2-7B** (`meta-ai/llama-2-7b`): In this work, we develop and release Llama 2, a collection of pretrained and fine-tuned large language models (LLMs) ranging in scale from 7 billion to 70 billion parameters. Our fine-tuned LLMs, called Llama 2-Chat, are optimized for dialogue use cases. Our models outperform open-source chat models on most benchmarks we tested, and based on our human evaluations for helpfulness and safety, may be a suitable substitute for closedsource models. We provide a detailed description of our approach to fine-tuning and...

## Empirical Evaluation Highlights

- **Llama 2-7B** (`meta-ai/llama-2-7b`): `bench/triviaqa`: **73.7** (2023-07-18) · `bench/lambada`: **73.3** (2023-07-18) · `bench/hellaswag`: **69.6** (2023-07-18) · `bench/piqa`: **57.6** (2023-07-18) · `bench/openbookqa`: **54.4** (2026-04-30) · `bench/legalbench`: **50.2** (2026-12-25) · `bench/mmlu`: **45.8** (2026-04-30) · `bench/ifeval`: **39.9** (2026-03-19)

## Training Compute & Token Budgets

- **Llama 2-7B** (`meta-ai/llama-2-7b`): `8.40e+22 FLOP` · `2T tokens`
