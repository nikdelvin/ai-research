# Trellis Networks for Sequence Modeling

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-cmu-trellisnet` |
| **Kind** | `paper` |
| **Authors / Organization** | Carnegie Mellon University (CMU) |
| **Published** | `2018-10-15` |
| **Canonical URL** | https://arxiv.org/abs/1810.06682 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `ada2e7a5a79b6b37b0754cdcbbcbc2ac929b36f7f6fccba0482a6f5a58b4b3fd` |
| **Scholarly Citations (OpenAlex CC0)** | 175 (16.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `cmu/trellisnet` | TrellisNet | T2 | `2018-10-15` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.18B | — | — |

## Grounded Factual Overview

- **TrellisNet** (`cmu/trellisnet`): We present trellis networks, a new architecture for sequence modeling. On the one hand, a trellis network is a temporal convolutional network with special structure, characterized by weight tying across depth and direct injection of the input into deep layers. On the other hand, we show that truncated recurrent networks are equivalent to trellis networks with special sparsity structure in their weight matrices. Thus trellis networks with general weight matrices generalize truncated recurrent networks. We leverag...

## Training Compute & Token Budgets

- **TrellisNet** (`cmu/trellisnet`): `2.78e+18 FLOP` · `0.000103T tokens`
