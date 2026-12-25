# Scaling Rectified Flow Transformers for High-Resolution Image Synthesis

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-stability-ai-stable-diffusion-3` |
| **Kind** | `paper` |
| **Authors / Organization** | Stability AI |
| **Published** | `2024-02-22` |
| **Canonical URL** | https://arxiv.org/abs/2403.03206 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `ee3bc6688ed6ecb1040a166ce23e502e23407f096e4a49e53734b6c269d9478d` |
| **Scholarly Citations (OpenAlex CC0)** | 6,544 (3103.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `stability-ai/stable-diffusion-3` | Stable Diffusion 3 | T2 | `2024-02-22` | `diffusion_media` | `diffusion` | `L0_closed_api` | `Proprietary` | 8B | — | — |

## Grounded Factual Overview

- **Stable Diffusion 3** (`stability-ai/stable-diffusion-3`): Diffusion models create data from noise by inverting the forward paths of data towards noise and have emerged as a powerful generative modeling technique for high-dimensional, perceptual data such as images and videos. Rectified flow is a recent generative model formulation that connects data and noise in a straight line. Despite its better theoretical properties and conceptual simplicity, it is not yet decisively established as standard practice. In this work, we improve existing noise sampling techniques for t...

## Empirical Evaluation Highlights

- **Stable Diffusion 3** (`stability-ai/stable-diffusion-3`): `bench/geneval`: **74.0** (2024-02-22)

## Training Compute & Token Budgets

- **Stable Diffusion 3** (`stability-ai/stable-diffusion-3`): `5.00e+22 FLOP`
