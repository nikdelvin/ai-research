# Adaptive Input Representations for Neural Language Modeling

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-meta-ai-transformer-adaptive-input-embeddings-wt103` |
| **Kind** | `paper` |
| **Authors / Organization** | Meta AI (Meta Platforms) |
| **Published** | `2018-09-28` |
| **Canonical URL** | https://arxiv.org/abs/1809.10853 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `e65a0b284d1155942a788dfe8b8415cbca073f64d2af1fd8632e486daaf4c3a3` |
| **Scholarly Citations (OpenAlex CC0)** | 490 (48.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `meta-ai/transformer-adaptive-input-embeddings-wt103` | Transformer (Adaptive Input Embeddings) WT103 | T2 | `2018-09-28` | `llm_text` | `dense` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 0.247B | — | — |

## Grounded Factual Overview

- **Transformer (Adaptive Input Embeddings) WT103** (`meta-ai/transformer-adaptive-input-embeddings-wt103`): We introduce adaptive input representations for neural language modeling which extend the adaptive softmax of Grave et al. (2017) to input representations of variable capacity. There are several choices on how to factorize the input and output layers, and whether to model words, characters or sub-word units. We perform a systematic comparison of popular choices for a self-attentional architecture. Our experiments show that models equipped with adaptive embeddings are more than twice as fast to train than the pop...

## Training Compute & Token Budgets

- **Transformer (Adaptive Input Embeddings) WT103** (`meta-ai/transformer-adaptive-input-embeddings-wt103`): `4.47e+19 FLOP` · `0.0001T tokens`
