# Hungry Hungry Hippos: Towards Language Modeling with State Space Models

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-stanford-university-hybrid-h3-2-7b` |
| **Kind** | `paper` |
| **Authors / Organization** | Stanford University |
| **Published** | `2022-12-28` |
| **Canonical URL** | https://arxiv.org/abs/2212.14052 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `d9b44d1b909a220aa62d4c561d9990501162cb485871ae05280f28808f70bbeb` |
| **Scholarly Citations (OpenAlex CC0)** | 981 (333.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `stanford-university/hybrid-h3-2.7b` | Hybrid H3-2.7B | T2 | `2022-12-28` | `llm_text` | `dense` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 2.7B | — | — |

## Grounded Factual Overview

- **Hybrid H3-2.7B** (`stanford-university/hybrid-h3-2.7b`): State space models (SSMs) have demonstrated state-of-the-art sequence modeling performance in some modalities, but underperform attention in language modeling. Moreover, despite scaling nearly linearly in sequence length instead of quadratically, SSMs are still slower than Transformers due to poor hardware utilization. In this paper, we make progress on understanding the expressivity gap between SSMs and attention in language modeling, and on reducing the hardware barrier between SSMs and attention. First, we us...

## Training Compute & Token Budgets

- **Hybrid H3-2.7B** (`stanford-university/hybrid-h3-2.7b`): `6.48e+21 FLOP` · `0.4T tokens`
