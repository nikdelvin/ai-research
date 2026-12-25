# GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-gqa-8-xxl` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2023-12-23` |
| **Canonical URL** | https://arxiv.org/abs/2305.13245 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `6b507c6b91612b5d59a7abdb6912451cf2a6d2352502d33e1135ccbb18b0b539` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/gqa-8-xxl` | GQA-8-XXL | T2 | `2023-12-23` | `llm_text` | `encoder_decoder` | `L0_closed_api` | `Proprietary` | 11B | 512 | — |

## Grounded Factual Overview

- **GQA-8-XXL** (`google-deepmind/gqa-8-xxl`): Multi-query attention (MQA), which only uses a single key-value head, drastically speeds up decoder inference. However, MQA can lead to quality degradation, and moreover it may not be desirable to train a separate model just for faster inference. We (1) propose a recipe for uptraining existing multi-head language model checkpoints into models with MQA using 5% of original pre-training compute, and (2) introduce grouped-query attention (GQA), a generalization of multi-query attention which uses an intermediate (m...

## Training Compute & Token Budgets

- **GQA-8-XXL** (`google-deepmind/gqa-8-xxl`): `3.49e+22 FLOP`
