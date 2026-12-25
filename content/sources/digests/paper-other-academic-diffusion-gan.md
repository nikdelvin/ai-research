# Diffusion-GAN: Training GANs with Diffusion

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-academic-diffusion-gan` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Academic Institutions (Long Tail) |
| **Published** | `2022-06-05` |
| **Canonical URL** | https://arxiv.org/abs/2206.02262 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `f1ff549e5134a954c9890b5f8ab1726a41064d248d85fedd06e6c5140da3a921` |
| **Scholarly Citations (OpenAlex CC0)** | 458 (132.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-academic/diffusion-gan` | Diffusion-GAN | T2 | `2022-06-05` | `diffusion_media` | `diffusion` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | — | — | — |

## Grounded Factual Overview

- **Diffusion-GAN** (`other-academic/diffusion-gan`): Generative adversarial networks (GANs) are challenging to train stably, and a promising remedy of injecting instance noise into the discriminator input has not been very effective in practice. In this paper, we propose Diffusion-GAN, a novel GAN framework that leverages a forward diffusion chain to generate Gaussianmixture distributed instance noise. Diffusion-GAN consists of three components, including an adaptive diffusion process, a diffusion timestep-dependent discriminator, and a generator. Both the observe...
