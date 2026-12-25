# Stable Diffusion (LDM-KL-8-G) — Hugging Face Model Card Metadata Digest (CompVis/stable-diffusion-v1-4)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-runway-stable-diffusion-ldm-kl-8-g` |
| **Kind** | `model_card` |
| **Authors / Organization** | CompVis |
| **Published** | `2022-04-13` |
| **Canonical URL** | https://huggingface.co/CompVis/stable-diffusion-v1-4 |
| **License / Terms** | `CreativeML-OpenRAIL-M` |
| **Provenance SHA-256** | `b51af4d8d21c112a48aa71aaae16b1b41aa6721781b026d27b2d6e8260b288b1` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `runway/stable-diffusion-ldm-kl-8-g` | Stable Diffusion (LDM-KL-8-G) | T2 | `2022-04-13` | `diffusion_media` | `diffusion` | `L1_open_weights_restricted` | `CreativeML-OpenRAIL-M` | 1.45B | — | — |

## Grounded Factual Overview

- **Stable Diffusion (LDM-KL-8-G)** (`runway/stable-diffusion-ldm-kl-8-g`): By decomposing the image formation process into a sequential application of denoising autoencoders, diffusion models (DMs) achieve state-of-the-art synthesis results on image data and beyond. Additionally, their formulation allows for a guiding mechanism to control the image generation process without retraining. However, since these models typically operate directly in pixel space, optimization of powerful DMs often consumes hundreds of GPU days and inference is expensive due to sequential evaluations. To enabl...

## Empirical Evaluation Highlights

- **Stable Diffusion (LDM-KL-8-G)** (`runway/stable-diffusion-ldm-kl-8-g`): `bench/geneval`: **43.0** (2023-10-17)

## Training Compute & Token Budgets

- **Stable Diffusion (LDM-KL-8-G)** (`runway/stable-diffusion-ldm-kl-8-g`): `5.00e+22 FLOP`
