# Synthesizing Coherent Story with Auto-Regressive Latent Diffusion Models

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-alibaba-qwen-ar-ldm` |
| **Kind** | `paper` |
| **Authors / Organization** | Alibaba Cloud (Qwen) |
| **Published** | `2022-11-20` |
| **Canonical URL** | https://arxiv.org/abs/2211.10950 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `bfd68bd5d09a2c7e081a861ed3b95c3ffdd8a062dced0359e889de9c372e7248` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `alibaba-qwen/ar-ldm` | AR-LDM | T2 | `2022-11-20` | `diffusion_media` | `diffusion` | `L0_closed_api` | `Proprietary` | 1.5B | — | — |

## Grounded Factual Overview

- **AR-LDM** (`alibaba-qwen/ar-ldm`): Conditioned diffusion models have demonstrated state-of-the-art text-to-image synthesis capacity. Recently, most works focus on synthesizing independent images; While for real-world applications, it is common and necessary to generate a series of coherent images for story-stelling. In this work, we mainly focus on story visualization and continuation tasks and propose AR-LDM, a latent diffusion model auto-regressively conditioned on history captions and generated images. Moreover, AR-LDM can generalize to new ch...

## Training Compute & Token Budgets

- **AR-LDM** (`alibaba-qwen/ar-ldm`): `5.10e+20 FLOP`
