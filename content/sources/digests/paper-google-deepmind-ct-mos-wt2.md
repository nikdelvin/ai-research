# Contextual Temperature for Language Modeling

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-ct-mos-wt2` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2020-12-25` |
| **Canonical URL** | https://arxiv.org/abs/2012.13575 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `cd9970b207ad5fb2c51f23c421109ee342a8c12e7cf676a5c28e0fa175095915` |
| **Scholarly Citations (OpenAlex CC0)** | 56 (16.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/ct-mos-wt2` | CT-MoS (WT2) | T2 | `2020-12-25` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.045B | — | — |

## Grounded Factual Overview

- **CT-MoS (WT2)** (`google-deepmind/ct-mos-wt2`): Temperature scaling has been widely used as an effective approach to control the smoothness of a distribution, which helps the model performance in various tasks. Current practices to apply temperature scaling assume either a fixed, or a manually-crafted dynamically changing schedule. However, our studies indicate that the individual optimal trajectory for each class can change with the context. To this end, we propose contextual temperature, a generalized approach that learns an optimal temperature trajectory f...

## Training Compute & Token Budgets

- **CT-MoS (WT2)** (`google-deepmind/ct-mos-wt2`): `5.40e+17 FLOP` · `0.000002T tokens`
