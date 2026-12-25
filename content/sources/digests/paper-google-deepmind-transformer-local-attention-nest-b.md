# Nested Hierarchical Transformer: Towards Accurate, Data-Efficient and Interpretable Visual Understanding

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-transformer-local-attention-nest-b` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2021-05-26` |
| **Canonical URL** | https://arxiv.org/abs/2105.12723 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `23750b020b9cd72cfab6a40e266109b35f5240250552f21d8f3f7023f9a3f4e5` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/transformer-local-attention-nest-b` | Transformer local-attention (NesT-B) | T2 | `2021-05-26` | `scientific_domain` | `dense` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 0.0901B | — | — |

## Grounded Factual Overview

- **Transformer local-attention (NesT-B)** (`google-deepmind/transformer-local-attention-nest-b`): Hierarchical structures are popular in recent vision transformers, however, they require sophisticated designs and massive datasets to work well. In this paper, we explore the idea of nesting basic local transformers on non-overlapping image blocks and aggregating them in a hierarchical way. We find that the block aggregation function plays a critical role in enabling cross-block non-local information communication. This observation leads us to design a simplified architecture that requires minor code changes up...

## Training Compute & Token Budgets

- **Transformer local-attention (NesT-B)** (`google-deepmind/transformer-local-attention-nest-b`): `2.41e+19 FLOP`
