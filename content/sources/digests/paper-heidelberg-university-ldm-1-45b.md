# High-Resolution Image Synthesis with Latent Diffusion Models

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-heidelberg-university-ldm-1-45b` |
| **Kind** | `paper` |
| **Authors / Organization** | Heidelberg University |
| **Published** | `2021-12-20` |
| **Canonical URL** | https://arxiv.org/abs/2112.10752 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `ed7a8f0d75945ad819e2267072944d0215d77fb3852f3dd1b3909532f489a4e5` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `heidelberg-university/ldm-1.45b` | LDM-1.45B | T2 | `2021-12-20` | `diffusion_media` | `diffusion` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 1.45B | — | — |

## Grounded Factual Overview

- **LDM-1.45B** (`heidelberg-university/ldm-1.45b`): By decomposing the image formation process into a sequential application of denoising autoencoders, diffusion models (DMs) achieve state-of-the-art synthesis results on image data and beyond. Additionally, their formulation allows for a guiding mechanism to control the image generation process without retraining. However, since these models typically operate directly in pixel space, optimization of powerful DMs often consumes hundreds of GPU days and inference is expensive due to sequential evaluations. To enabl...
