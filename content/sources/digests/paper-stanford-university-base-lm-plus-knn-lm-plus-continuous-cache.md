# Generalization through Memorization: Nearest Neighbor Language Models

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-stanford-university-base-lm-plus-knn-lm-plus-continuous-cache` |
| **Kind** | `paper` |
| **Authors / Organization** | Stanford University |
| **Published** | `2019-11-01` |
| **Canonical URL** | https://arxiv.org/abs/1911.00172 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `62a848c8f56ce4cbdaac0b514295a332c485a5565afb43e4aacade5014306395` |
| **Scholarly Citations (OpenAlex CC0)** | 1,421 (348.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `stanford-university/base-lm-plus-knn-lm-plus-continuous-cache` | Base LM + kNN LM + Continuous Cache | T2 | `2019-11-01` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.247B | — | — |

## Grounded Factual Overview

- **Base LM + kNN LM + Continuous Cache** (`stanford-university/base-lm-plus-knn-lm-plus-continuous-cache`): We introduce kNN-LMs, which extend a pre-trained neural language model (LM) by linearly interpolating it with a k-nearest neighbors (kNN) model. The nearest neighbors are computed according to distance in the pre-trained LM embedding space, and can be drawn from any text collection, including the original LM training data. Applying this augmentation to a strong Wikitext-103 LM, with neighbors drawn from the original training set, our kNN-LM achieves a new state-of-the-art perplexity of 15.79 - a 2.9 point improv...

## Training Compute & Token Budgets

- **Base LM + kNN LM + Continuous Cache** (`stanford-university/base-lm-plus-knn-lm-plus-continuous-cache`): `3.05e+19 FLOP` · `0.000103T tokens`
