# Convolutional Sequence to Sequence Learning

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-meta-ai-convs2s-ensemble-of-8-models` |
| **Kind** | `paper` |
| **Authors / Organization** | Meta AI (Meta Platforms) |
| **Published** | `2017-07-25` |
| **Canonical URL** | https://arxiv.org/abs/1705.03122 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `83a07072c43dda7ddb93b8d86be56b3a254295698249e42cfecdb0de231964bb` |
| **Scholarly Citations (OpenAlex CC0)** | 4,234 (285.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `meta-ai/convs2s-ensemble-of-8-models` | ConvS2S (ensemble of 8 models) | T2 | `2017-07-25` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | — | — |

## Grounded Factual Overview

- **ConvS2S (ensemble of 8 models)** (`meta-ai/convs2s-ensemble-of-8-models`): The prevalent approach to sequence to sequence learning maps an input sequence to a variable length output sequence via recurrent neural networks. We introduce an architecture based entirely on convolutional neural networks. Compared to recurrent models, computations over all elements can be fully parallelized during training and optimization is easier since the number of non-linearities is fixed and independent of the input length. Our use of gated linear units eases gradient propagation and we equip each decod...

## Training Compute & Token Budgets

- **ConvS2S (ensemble of 8 models)** (`meta-ai/convs2s-ensemble-of-8-models`): `5.64e+19 FLOP` · `0.00118333T tokens`
