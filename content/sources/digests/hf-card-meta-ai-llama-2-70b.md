# Llama 2-70B — Hugging Face Model Card Metadata Digest (meta-llama/Llama-2-70b)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-meta-ai-llama-2-70b` |
| **Kind** | `model_card` |
| **Authors / Organization** | meta-llama |
| **Published** | `2023-07-18` |
| **Canonical URL** | https://huggingface.co/meta-llama/Llama-2-70b |
| **License / Terms** | `Llama-2-Community` |
| **Provenance SHA-256** | `45c77ea42e7e4f87c8f4b9b2ca29d9829bd3cca286b831111c531d585f3d464a` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `meta-ai/llama-2-70b` | Llama 2-70B | T2 | `2023-07-18` | `llm_text` | `dense` | `L1_open_weights_restricted` | `Llama-2-Community` | 70B | 4k | 104.6 |

## Grounded Factual Overview

- **Llama 2-70B** (`meta-ai/llama-2-70b`): In this work, we develop and release Llama 2, a collection of pretrained and fine-tuned large language models (LLMs) ranging in scale from 7 billion to 70 billion parameters. Our fine-tuned LLMs, called Llama 2-Chat, are optimized for dialogue use cases. Our models outperform open-source chat models on most benchmarks we tested, and based on our human evaluations for helpfulness and safety, may be a suitable substitute for closedsource models. We provide a detailed description of our approach to fine-tuning and...

## Empirical Evaluation Highlights

- **Llama 2-70B** (`meta-ai/llama-2-70b`): `bench/triviaqa`: **87.6** (2023-07-18) · `bench/openbookqa`: **83.8** (2026-04-30) · `bench/hellaswag`: **80.4** (2023-07-18) · `bench/lambada`: **78.9** (2023-07-18) · `bench/arc-challenge`: **71.1** (2023-07-18) · `bench/gsm8k`: **69.6** (2023-07-18) · `bench/mmlu`: **69.5** (2026-04-30) · `bench/legalbench`: **67.3** (2026-12-25)

## Training Compute & Token Budgets

- **Llama 2-70B** (`meta-ai/llama-2-70b`): `8.10e+23 FLOP` · `2T tokens`
