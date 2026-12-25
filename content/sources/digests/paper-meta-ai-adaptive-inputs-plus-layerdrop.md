# Reducing Transformer Depth on Demand with Structured Dropout

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-meta-ai-adaptive-inputs-plus-layerdrop` |
| **Kind** | `paper` |
| **Authors / Organization** | Meta AI (Meta Platforms) |
| **Published** | `2019-09-25` |
| **Canonical URL** | https://arxiv.org/abs/1909.11556 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `14e196617217b73c5f1384dfb81fd936c99a4f48c2ac56d997bd9009b86a34b2` |
| **Scholarly Citations (OpenAlex CC0)** | 824 (143.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `meta-ai/adaptive-inputs-plus-layerdrop` | Adaptive Inputs + LayerDrop | T2 | `2019-09-25` | `llm_text` | `dense` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 0.423B | — | — |

## Grounded Factual Overview

- **Adaptive Inputs + LayerDrop** (`meta-ai/adaptive-inputs-plus-layerdrop`): Overparameterized transformer networks have obtained state of the art results in various natural language processing tasks, such as machine translation, language modeling, and question answering. These models contain hundreds of millions of parameters, necessitating a large amount of computation and making them prone to overfitting. In this work, we explore LayerDrop, a form of structured dropout, which has a regularization effect during training and allows for efficient pruning at inference time. In particular,...

## Training Compute & Token Budgets

- **Adaptive Inputs + LayerDrop** (`meta-ai/adaptive-inputs-plus-layerdrop`): `0.000103T tokens`
