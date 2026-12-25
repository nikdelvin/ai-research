# GLU Variants Improve Transformer

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-ffn-swiglu` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2020-02-14` |
| **Canonical URL** | https://arxiv.org/abs/2002.05202 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `3b3b05803acd5d879b253b8a092cdaada87d6176a5941575ea8eb520823be0f5` |
| **Scholarly Citations (OpenAlex CC0)** | 3,566 (1398.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/ffn-swiglu` | FFN SwiGLU | T2 | `2020-02-14` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.22B | — | — |

## Grounded Factual Overview

- **FFN SwiGLU** (`google-deepmind/ffn-swiglu`): Gated Linear Units (arXiv:1612.08083) consist of the component-wise product of two linear projections, one of which is first passed through a sigmoid function. Variations on GLU are possible, using different nonlinear (or even linear) functions in place of sigmoid. We test these variants in the feed-forward sublayers of the Transformer (arXiv:1706.03762) sequence-to-sequence model, and find that some of them yield quality improvements over the typically-used ReLU or GELU activations.

## Training Compute & Token Budgets

- **FFN SwiGLU** (`google-deepmind/ffn-swiglu`): `3.37e+19 FLOP` · `0.0506001T tokens`
