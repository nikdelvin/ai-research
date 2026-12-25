# A Style-Based Generator Architecture for Generative Adversarial Networks

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-nvidia-stylegan` |
| **Kind** | `paper` |
| **Authors / Organization** | NVIDIA Corporation |
| **Published** | `2018-12-12` |
| **Canonical URL** | https://arxiv.org/abs/1812.04948 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `a6d876998bad57e420ed879b3eea59315722cc8eaaf2db0832790308719bd3d4` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `nvidia/stylegan` | StyleGAN | T2 | `2018-12-12` | `diffusion_media` | `vision_cnn` | `L1_open_weights_restricted` | `Non-Commercial-Research` | 0.0262B | — | — |

## Grounded Factual Overview

- **StyleGAN** (`nvidia/stylegan`): We propose an alternative generator architecture for generative adversarial networks, borrowing from style transfer literature. The new architecture leads to an automatically learned, unsupervised separation of high-level attributes (e.g., pose and identity when trained on human faces) and stochastic variation in the generated images (e.g., freckles, hair), and it enables intuitive, scale-specific control of the synthesis. The new generator improves the state-of-the-art in terms of traditional distribution quali...

## Training Compute & Token Budgets

- **StyleGAN** (`nvidia/stylegan`): `3.93e+16 FLOP`
