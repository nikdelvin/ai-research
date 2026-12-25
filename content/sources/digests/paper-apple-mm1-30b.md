# MM1: Methods, Analysis & Insights from Multimodal LLM Pre-training

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-apple-mm1-30b` |
| **Kind** | `paper` |
| **Authors / Organization** | Apple Inc. |
| **Published** | `2024-03-14` |
| **Canonical URL** | https://arxiv.org/abs/2403.09611 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `74da48fc1e0ad8884ac189a23e785908fc5f2a6f00f393d970123ac6ff2c26a6` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `apple/mm1-30b` | MM1-30B | T2 | `2024-03-14` | `omni_multimodal` | `dense` | `L0_closed_api` | `Proprietary` | 30B | — | — |

## Grounded Factual Overview

- **MM1-30B** (`apple/mm1-30b`): In this work, we discuss building performant Multimodal Large Language Models (MLLMs). In particular, we study the importance of various architecture components and data choices. Through careful and comprehensive ablations of the image encoder, the vision language connector, and various pre-training data choices, we identified several crucial design lessons. For example, we demonstrate that for large-scale multimodal pre-training using a careful mix of image-caption, interleaved image-text, and text-only data is...

## Training Compute & Token Budgets

- **MM1-30B** (`apple/mm1-30b`): `4.86e+23 FLOP`
