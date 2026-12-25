# M6-T: Exploring Sparse Expert Models and Beyond

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-alibaba-qwen-m6-t` |
| **Kind** | `paper` |
| **Authors / Organization** | Alibaba Cloud (Qwen) |
| **Published** | `2021-03-05` |
| **Canonical URL** | https://arxiv.org/abs/2105.15082 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `ad47b40608f6e722a8da65e047e435a08a425ea24bb589983912fe0177700887` |
| **Scholarly Citations (OpenAlex CC0)** | 77 (11.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `alibaba-qwen/m6-t` | M6-T | T2 | `2021-03-05` | `omni_multimodal` | `moe` | `L0_closed_api` | `Proprietary` | 1002.7B | — | — |

## Grounded Factual Overview

- **M6-T** (`alibaba-qwen/m6-t`): Mixture-of-Experts (MoE) models can achieve promising results with outrageous large amount of parameters but constant computation cost, and thus it has become a trend in model scaling. Still it is a mystery how MoE layers bring quality gains by leveraging the parameters with sparse activation. In this work, we investigate several key factors in sparse expert models. We observe that load imbalance may not be a significant problem affecting model quality, contrary to the perspectives of recent studies, while the n...

## Training Compute & Token Budgets

- **M6-T** (`alibaba-qwen/m6-t`): `5.50e+21 FLOP` · `0.1118T tokens`
