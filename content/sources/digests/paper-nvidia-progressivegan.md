# Progressive Growing of GANs for Improved Quality, Stability, and Variation

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-nvidia-progressivegan` |
| **Kind** | `paper` |
| **Authors / Organization** | NVIDIA Corporation |
| **Published** | `2017-10-27` |
| **Canonical URL** | https://arxiv.org/abs/1710.10196 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `3002832eece37445e327b42cc9c635c89096a199ce6a3a365282cdcf62436686` |
| **Scholarly Citations (OpenAlex CC0)** | 9,275 (1092.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `nvidia/progressivegan` | ProgressiveGAN | T2 | `2017-10-27` | `scientific_domain` | `—` | `L0_closed_api` | `Proprietary` | — | — | — |

## Grounded Factual Overview

- **ProgressiveGAN** (`nvidia/progressivegan`): We describe a new training methodology for generative adversarial networks. The key idea is to grow both the generator and discriminator progressively: starting from a low resolution, we add new layers that model increasingly fine details as training progresses. This both speeds the training up and greatly stabilizes it, allowing us to produce images of unprecedented quality, e.g., CelebA images at 1024^2. We also propose a simple way to increase the variation in generated images, and achieve a record inception...
