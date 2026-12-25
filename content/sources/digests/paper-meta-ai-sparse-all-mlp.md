# Efficient Language Modeling with Sparse all-MLP

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-meta-ai-sparse-all-mlp` |
| **Kind** | `paper` |
| **Authors / Organization** | Meta AI (Meta Platforms) |
| **Published** | `2022-04-14` |
| **Canonical URL** | https://arxiv.org/abs/2203.06850 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `9d030c5f9985d1b226bd807ad0e5b970b54e3b6c8f6a007016c2c703db8ec766` |
| **Scholarly Citations (OpenAlex CC0)** | 23 (6.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `meta-ai/sparse-all-mlp` | Sparse all-MLP | T2 | `2022-04-14` | `llm_text` | `moe` | `L0_closed_api` | `Proprietary` | 9.41B | — | — |

## Grounded Factual Overview

- **Sparse all-MLP** (`meta-ai/sparse-all-mlp`): All-MLP architectures have attracted increasing interest as an alternative to attention-based models. In NLP, recent work like gMLP shows that all-MLPs can match Transformers in language modeling, but still lag behind in downstream tasks. In this work, we analyze the limitations of MLPs in expressiveness, and propose sparsely activated MLPs with mixture-of-experts (MoEs) in both feature and input (token) dimensions. Such sparse all-MLPs significantly increase model capacity and expressiveness while keeping the c...

## Training Compute & Token Budgets

- **Sparse all-MLP** (`meta-ai/sparse-all-mlp`): `5.32e+20 FLOP` · `0.1T tokens`
