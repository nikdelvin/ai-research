# PowerNorm: Rethinking Batch Normalization in Transformers

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-uc-berkeley-tensor-transformer-1core-plus-pn-wt103` |
| **Kind** | `paper` |
| **Authors / Organization** | University of California, Berkeley |
| **Published** | `2020-03-17` |
| **Canonical URL** | https://arxiv.org/abs/2003.07845 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `2dfc691a610a2c5abd4210653d8e991692ad16d6d01b93a424344fa0b9c41236` |
| **Scholarly Citations (OpenAlex CC0)** | 107 (13.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `uc-berkeley/tensor-transformer-1core-plus-pn-wt103` | Tensor-Transformer(1core)+PN (WT103) | T2 | `2020-03-17` | `llm_text` | `dense` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 0.0853B | — | — |

## Grounded Factual Overview

- **Tensor-Transformer(1core)+PN (WT103)** (`uc-berkeley/tensor-transformer-1core-plus-pn-wt103`): The standard normalization method for neural network (NN) models used in Natural Language Processing (NLP) is layer normalization (LN). This is different than batch normalization (BN), which is widely-adopted in Computer Vision. The preferred use of LN in NLP is principally due to the empirical observation that a (naive/vanilla) use of BN leads to significant performance degradation for NLP tasks; however, a thorough understanding of the underlying reasons for this is not always evident. In this paper, we perfor...

## Training Compute & Token Budgets

- **Tensor-Transformer(1core)+PN (WT103)** (`uc-berkeley/tensor-transformer-1core-plus-pn-wt103`): `1.58e+18 FLOP` · `0.000103T tokens`
