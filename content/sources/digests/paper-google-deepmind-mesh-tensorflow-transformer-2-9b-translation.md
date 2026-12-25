# Mesh-TensorFlow: Deep Learning for Supercomputers

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-mesh-tensorflow-transformer-2-9b-translation` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2018-11-05` |
| **Canonical URL** | https://arxiv.org/abs/1811.02084 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `14d0d6f04a0a7e2e6f1e604b4ce0d7722b25f54197fd6cf5533bd72aef2befa6` |
| **Scholarly Citations (OpenAlex CC0)** | 490 (59.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/mesh-tensorflow-transformer-2.9b-translation` | Mesh-TensorFlow Transformer 2.9B (translation) | T2 | `2018-11-05` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 2.9B | — | — |
| `google-deepmind/mesh-tensorflow-transformer-4.9b-language` | Mesh-TensorFlow Transformer 4.9B (language) | T2 | `2018-11-05` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 4.9B | — | — |

## Grounded Factual Overview

- **Mesh-TensorFlow Transformer 2.9B (translation)** (`google-deepmind/mesh-tensorflow-transformer-2.9b-translation`): Batch-splitting (data-parallelism) is the dominant distributed Deep Neural Network (DNN) training strategy, due to its universal applicability and its amenability to Single-Program-Multiple-Data (SPMD) programming. However, batch-splitting suffers from problems including the inability to train very large models (due to memory constraints), high latency, and inefficiency at small batch sizes. All of these can be solved by more general distribution strategies (model-parallelism). Unfortunately, efficient model-par...
- **Mesh-TensorFlow Transformer 4.9B (language)** (`google-deepmind/mesh-tensorflow-transformer-4.9b-language`): Batch-splitting (data-parallelism) is the dominant distributed Deep Neural Network (DNN) training strategy, due to its universal applicability and its amenability to Single-Program-Multiple-Data (SPMD) programming. However, batch-splitting suffers from problems including the inability to train very large models (due to memory constraints), high latency, and inefficiency at small batch sizes. All of these can be solved by more general distribution strategies (model-parallelism). Unfortunately, efficient model-par...

## Training Compute & Token Budgets

- **Mesh-TensorFlow Transformer 2.9B (translation)** (`google-deepmind/mesh-tensorflow-transformer-2.9b-translation`): `6.84e+19 FLOP` · `0.00155T tokens`
- **Mesh-TensorFlow Transformer 4.9B (language)** (`google-deepmind/mesh-tensorflow-transformer-4.9b-language`): `1.62e+20 FLOP` · `0.005T tokens`
