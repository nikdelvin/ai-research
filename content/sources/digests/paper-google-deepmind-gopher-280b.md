# "Scaling Language Models: Methods, Analysis & Insights from Training Gopher"

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-gopher-280b` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2021-12-08` |
| **Canonical URL** | https://arxiv.org/abs/2112.11446 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `eb4aee7fd8fd0b2b1d3bedfb1dc2c30d54b1c81ae010f4a391a356e4a6e15844` |
| **Scholarly Citations (OpenAlex CC0)** | 1,993 (401.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/gopher-280b` | Gopher (280B) | T2 | `2021-12-08` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 280B | 2k | — |

## Grounded Factual Overview

- **Gopher (280B)** (`google-deepmind/gopher-280b`): We enhance auto-regressive language models by conditioning on document chunks retrieved from a large corpus, based on local similarity with preceding tokens. With a 2 trillion token database, our Retrieval-Enhanced Transformer (RETRO) obtains comparable performance to GPT-3 and Jurassic-1 on the Pile, despite using 25× fewer parameters. After fine-tuning, RETRO performance translates to downstream knowledge-intensive tasks such as question answering. RETRO combines a frozen Bert retriever, a differentiable encod...

## Training Compute & Token Budgets

- **Gopher (280B)** (`google-deepmind/gopher-280b`): `6.31e+23 FLOP` · `0.3T tokens`
