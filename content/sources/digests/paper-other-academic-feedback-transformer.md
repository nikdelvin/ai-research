# Addressing Some Limitations of Transformers with Feedback Memory

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-academic-feedback-transformer` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Academic Institutions (Long Tail) |
| **Published** | `2020-02-21` |
| **Canonical URL** | https://arxiv.org/abs/2002.09402 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `fa9ba981f4abddddde5bd021daef9f16574b5d5560750a4dca3e455f57e03c89` |
| **Scholarly Citations (OpenAlex CC0)** | 137 (28.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-academic/feedback-transformer` | Feedback Transformer | T2 | `2020-02-21` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.126B | — | — |

## Grounded Factual Overview

- **Feedback Transformer** (`other-academic/feedback-transformer`): Transformers have been successfully applied to sequential, auto-regressive tasks despite being feedforward networks. Unlike recurrent neural networks, Transformers use attention to capture temporal relations while processing input tokens in parallel. While this parallelization makes them computationally efficient, it restricts the model from fully exploiting the sequential nature of the input. The representation at a given layer can only access representations from lower layers, rather than the higher level repr...

## Training Compute & Token Budgets

- **Feedback Transformer** (`other-academic/feedback-transformer`): `7.69e+18 FLOP` · `0.000103T tokens`
