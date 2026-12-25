# GPipe: Efficient Training of Giant Neural Networks using Pipeline Parallelism

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-gpipe-transformer` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2018-11-16` |
| **Canonical URL** | https://arxiv.org/abs/1811.06965 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `c51310eb3fc23f73ad8bf1499efa1b7da962cde1e88ce9a32e941fa6f90692d9` |
| **Scholarly Citations (OpenAlex CC0)** | 2,214 (432.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/gpipe-transformer` | GPipe (Transformer) | T2 | `2018-11-16` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 6B | — | — |

## Grounded Factual Overview

- **GPipe (Transformer)** (`google-deepmind/gpipe-transformer`): Scaling up deep neural network capacity has been known as an effective approach to improving model quality for several different machine learning tasks. In many cases, increasing model capacity beyond the memory limit of a single accelerator has required developing special algorithms or infrastructure. These solutions are often architecture-specific and do not transfer to other tasks. To address the need for efficient and task-independent model parallelism, we introduce GPipe, a pipeline parallelism library that...

## Training Compute & Token Budgets

- **GPipe (Transformer)** (`google-deepmind/gpipe-transformer`): `1.45T tokens`
