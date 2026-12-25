# Incoder-6.7B — Hugging Face Model Card Metadata Digest (facebook/incoder-6B)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-meta-ai-incoder-6-7b` |
| **Kind** | `model_card` |
| **Authors / Organization** | facebook |
| **Published** | `2023-04-09` |
| **Canonical URL** | https://huggingface.co/facebook/incoder-6B |
| **License / Terms** | `CC-BY-NC-4.0` |
| **Provenance SHA-256** | `16e7847f63938f2c306e00b7122312846f2f342968e1bb5f902dab6a312a3287` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `meta-ai/incoder-6.7b` | Incoder-6.7B | T2 | `2023-04-09` | `llm_text` | `dense` | `L1_open_weights_restricted` | `Non-Commercial-Research` | 6.7B | 2k | — |

## Grounded Factual Overview

- **Incoder-6.7B** (`meta-ai/incoder-6.7b`): Code is seldom written in a single left-to-right pass and is instead repeatedly edited and refined. We introduce InCoder, a unified generative model that can perform program synthesis (via left-to-right generation) as well as editing (via infilling). InCoder is trained to generate code files from a large corpus of permissively licensed code, where regions of code have been randomly masked and moved to the end of each file, allowing code infilling with bidirectional context. Our model is the first generative mode...

## Training Compute & Token Budgets

- **Incoder-6.7B** (`meta-ai/incoder-6.7b`): `3.00e+21 FLOP` · `0.052T tokens`
