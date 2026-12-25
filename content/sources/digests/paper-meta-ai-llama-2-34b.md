# Llama 2: Open Foundation and Fine-Tuned Chat Models

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-meta-ai-llama-2-34b` |
| **Kind** | `paper` |
| **Authors / Organization** | Meta AI (Meta Platforms) |
| **Published** | `2023-07-18` |
| **Canonical URL** | https://arxiv.org/abs/2307.09288 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `db0ced3f122bc8602b19b786f45ea156437bc5cb119e1ae9a80b8a4877a7234b` |
| **Scholarly Citations (OpenAlex CC0)** | 25,710 (7916.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `meta-ai/llama-2-34b` | Llama 2-34B | T2 | `2023-07-18` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 34B | 4k | 93.1 |

## Grounded Factual Overview

- **Llama 2-34B** (`meta-ai/llama-2-34b`): In this work, we develop and release Llama 2, a collection of pretrained and fine-tuned large language models (LLMs) ranging in scale from 7 billion to 70 billion parameters. Our fine-tuned LLMs, called Llama 2-Chat, are optimized for dialogue use cases. Our models outperform open-source chat models on most benchmarks we tested, and based on our human evaluations for helpfulness and safety, may be a suitable substitute for closed-source models. We provide a detailed description of our approach to fine-tuning and...

## Empirical Evaluation Highlights

- **Llama 2-34B** (`meta-ai/llama-2-34b`): `bench/triviaqa`: **84.6** (2023-07-18) · `bench/piqa`: **63.8** (2023-07-18) · `bench/winogrande`: **53.4** (2023-07-18) · `bench/mmlu`: **50.1** (2023-07-18) · `bench/openbookqa`: **44.3** (2023-07-18) · `bench/gsm8k`: **42.2** (2023-07-18) · `bench/arc-challenge`: **39.3** (2023-07-18) · `bench/bbh`: **25.5** (2023-07-18)
