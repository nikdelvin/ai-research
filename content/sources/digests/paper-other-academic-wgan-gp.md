# Improved Training of Wasserstein GANs

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-academic-wgan-gp` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Academic Institutions (Long Tail) |
| **Published** | `2017-03-31` |
| **Canonical URL** | https://arxiv.org/abs/1704.00028 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `0274c0df898553594a605e35e3a1f407e7a40f193da5aeb2ce887c71d7c70360` |
| **Scholarly Citations (OpenAlex CC0)** | 12,983 (1558.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-academic/wgan-gp` | WGAN-GP | T2 | `2017-03-31` | `diffusion_media` | `vision_cnn` | `L0_closed_api` | `Proprietary` | — | — | — |

## Grounded Factual Overview

- **WGAN-GP** (`other-academic/wgan-gp`): Generative Adversarial Networks (GANs) are powerful generative models, but suffer from training instability. The recently proposed Wasserstein GAN (WGAN) makes progress toward stable training of GANs, but sometimes can still generate only low-quality samples or fail to converge. We find that these problems are often due to the use of weight clipping in WGAN to enforce a Lipschitz constraint on the critic, which can lead to undesired behavior. We propose an alternative to clipping weights: penalize the norm of gr...
