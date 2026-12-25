# Efficient Content-Based Sparse Attention with Routing Transformers

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-routing-transformer-wt-103` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2020-03-12` |
| **Canonical URL** | https://arxiv.org/abs/2003.05997 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `f48dd48958f822315f803d23308070667452a4b9c4afd3aa903e6e5225757cf1` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/routing-transformer-wt-103` | Routing Transformer (WT-103) | T2 | `2020-03-12` | `llm_text` | `dense` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 0.0795B | — | — |

## Grounded Factual Overview

- **Routing Transformer (WT-103)** (`google-deepmind/routing-transformer-wt-103`): Self-attention has recently been adopted for a wide range of sequence modeling problems. Despite its effectiveness, self-attention suffers from quadratic compute and memory requirements with respect to sequence length. Successful approaches to reduce this complexity focused on attending to local sliding windows or a small set of locations independent of content. Our work proposes to learn dynamic sparse attention patterns that avoid allocating computation and memory to attend to content unrelated to the query of...

## Training Compute & Token Budgets

- **Routing Transformer (WT-103)** (`google-deepmind/routing-transformer-wt-103`): `0.000103T tokens`
