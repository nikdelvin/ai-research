# Transformer-XL: Attentive Language Models Beyond a Fixed-Length Context

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-cmu-transformer-xl-257m` |
| **Kind** | `paper` |
| **Authors / Organization** | Carnegie Mellon University (CMU) |
| **Published** | `2019-01-09` |
| **Canonical URL** | https://arxiv.org/abs/1901.02860 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `33a05cf16b89e2171276b1230200fcc87ce99be612f8a1cc30ab1045d656232a` |
| **Scholarly Citations (OpenAlex CC0)** | 1,987 (239.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `cmu/transformer-xl-257m` | Transformer-XL (257M) | T2 | `2019-01-09` | `llm_text` | `dense` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 0.257B | — | — |

## Grounded Factual Overview

- **Transformer-XL (257M)** (`cmu/transformer-xl-257m`): Transformers have a potential of learning longer-term dependency, but are limited by a fixed-length context in the setting of language modeling. We propose a novel neural architecture Transformer-XL that enables learning dependency beyond a fixed length without disrupting temporal coherence. It consists of a segment-level recurrence mechanism and a novel positional encoding scheme. Our method not only enables capturing longer-term dependency, but also resolves the context fragmentation problem. As a result, Tran...

## Training Compute & Token Budgets

- **Transformer-XL (257M)** (`cmu/transformer-xl-257m`): `3.78e+20 FLOP` · `0.000103T tokens`
