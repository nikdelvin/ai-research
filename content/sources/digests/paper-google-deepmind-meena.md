# Towards a Human-like Open-Domain Chatbot

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-meena` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2020-01-28` |
| **Canonical URL** | https://arxiv.org/abs/2001.09977 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `139b939fd1166dcf723f0252493e9b5cf0a16aaa432ac7f6669c0351d9719bb1` |
| **Scholarly Citations (OpenAlex CC0)** | 1,353 (128.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/meena` | Meena | T2 | `2020-01-28` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 2.6B | — | — |

## Grounded Factual Overview

- **Meena** (`google-deepmind/meena`): We present Meena, a multi-turn open-domain chatbot trained end-to-end on data mined and filtered from public domain social media conversations. This 2.6B parameter neural network is simply trained to minimize perplexity of the next token. We also propose a human evaluation metric called Sensibleness and Specificity Average (SSA), which captures key elements of a human-like multi-turn conversation. Our experiments show strong correlation between perplexity and SSA. The fact that the best perplexity end-to-end tra...

## Training Compute & Token Budgets

- **Meena** (`google-deepmind/meena`): `1.12e+23 FLOP` · `0.0533333T tokens`
