# CogView: Mastering Text-to-Image Generation via Transformers

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-tsinghua-university-cogview` |
| **Kind** | `paper` |
| **Authors / Organization** | Tsinghua University |
| **Published** | `2021-05-26` |
| **Canonical URL** | https://arxiv.org/abs/2105.13290 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `30f9a2893efa0dff2d18bf1e827a82db7ecbc7a9946a3f72ddf4da0545531967` |
| **Scholarly Citations (OpenAlex CC0)** | 1,140 (227.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `tsinghua-university/cogview` | CogView | T2 | `2021-05-26` | `diffusion_media` | `diffusion` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 4B | — | — |

## Grounded Factual Overview

- **CogView** (`tsinghua-university/cogview`): Text-to-Image generation in the general domain has long been an open problem, which requires both a powerful generative model and cross-modal understanding. We propose CogView, a 4-billion-parameter Transformer with VQ-VAE tokenizer to advance this problem. We also demonstrate the finetuning strategies for various downstream tasks, e.g. style learning, super-resolution, text-image ranking and fashion design, and methods to stabilize pretraining, e.g. eliminating NaN losses. CogView achieves the state-of-the-art...

## Training Compute & Token Budgets

- **CogView** (`tsinghua-university/cogview`): `2.68e+22 FLOP` · `0.9648T tokens`
