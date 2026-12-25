# PermuteFormer: Efficient Relative Position Encoding for Long Sequences

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-peking-university-permuteformer` |
| **Kind** | `paper` |
| **Authors / Organization** | Peking University |
| **Published** | `2021-09-06` |
| **Canonical URL** | https://arxiv.org/abs/2109.02377 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `54f9d747463da4366224d4f1ade9ef424ade1d05b0b7d7dcb44b0502cb243c6a` |
| **Scholarly Citations (OpenAlex CC0)** | 4 (1.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `peking-university/permuteformer` | PermuteFormer | T2 | `2021-09-06` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.149697B | — | — |

## Grounded Factual Overview

- **PermuteFormer** (`peking-university/permuteformer`): A recent variation of Transformer, Performer, scales Transformer to longer sequences with a linear attention mechanism. However, it is not compatible with relative position encoding, which has advantages over absolute position encoding. In this paper, we discuss possible ways to add relative position encoding to Performer. Based on the analysis, we propose PermuteFormer, a Performer-based model with relative position encoding that scales linearly on long sequences. PermuteFormer applies position-dependent transf...

## Training Compute & Token Budgets

- **PermuteFormer** (`peking-university/permuteformer`): `2.78e+18 FLOP` · `0.000103T tokens`
