# MegaScale: Scaling Large Language Model Training to More Than 10,000 GPUs

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-bytedance-megascale-production` |
| **Kind** | `paper` |
| **Authors / Organization** | ByteDance |
| **Published** | `2024-02-23` |
| **Canonical URL** | https://arxiv.org/abs/2402.15627 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `b2e9641c074261fdc2161df32f463a97b2d0cc443a7d33ed6b3dc53ef3d4cf0b` |
| **Scholarly Citations (OpenAlex CC0)** | 433 (184.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `bytedance/megascale-production` | MegaScale (Production) | T2 | `2024-02-23` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 530B | — | — |

## Grounded Factual Overview

- **MegaScale (Production)** (`bytedance/megascale-production`): We present the design, implementation and engineering experience in building and deploying MegaScale, a production system for training large language models (LLMs) at the scale of more than 10,000 GPUs. Training LLMs at this scale brings unprecedented challenges to training efficiency and stability. We take a full-stack approach that co-designs the algorithmic and system components across model block and optimizer design, computation and communication overlapping, operator optimization, data pipeline, and networ...

## Training Compute & Token Budgets

- **MegaScale (Production)** (`bytedance/megascale-production`): `3.90e+24 FLOP`
