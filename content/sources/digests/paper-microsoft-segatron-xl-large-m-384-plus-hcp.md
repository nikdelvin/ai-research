# Better Language Model with Hypernym Class Prediction

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-microsoft-segatron-xl-large-m-384-plus-hcp` |
| **Kind** | `paper` |
| **Authors / Organization** | Microsoft Corporation |
| **Published** | `2022-03-21` |
| **Canonical URL** | https://arxiv.org/abs/2203.10692 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `c8bdff4b46acf331b4a1c21d5374ed994ce1e20c654f862a5b9860d24775ed9a` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `microsoft/segatron-xl-large-m-384-plus-hcp` | Segatron-XL large, M=384 + HCP | T2 | `2022-03-21` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.257B | — | — |

## Grounded Factual Overview

- **Segatron-XL large, M=384 + HCP** (`microsoft/segatron-xl-large-m-384-plus-hcp`): Class-based language models (LMs) have been long devised to address context sparsity in n-gram LMs. In this study, we revisit this approach in the context of neural LMs. We hypothesize that class-based prediction leads to an implicit context aggregation for similar words and thus can improve generalization for rare words. We map words that have a common WordNet hypernym to the same class and train large neural LMs by gradually annealing from predicting the class to token prediction during training. Empirically,...

## Training Compute & Token Budgets

- **Segatron-XL large, M=384 + HCP** (`microsoft/segatron-xl-large-m-384-plus-hcp`): `2.65e+19 FLOP` · `0.000103T tokens`
