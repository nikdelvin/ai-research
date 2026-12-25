# StarGAN v2: Diverse Image Synthesis for Multiple Domains

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-naver-stargan-v2` |
| **Kind** | `paper` |
| **Authors / Organization** | NAVER Cloud / AI Lab |
| **Published** | `2019-12-04` |
| **Canonical URL** | https://arxiv.org/abs/1912.01865 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `c586ee0d49e5acca8ac45bbbc914eec3991d31ad96ede7f83f7130d807c8d788` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `naver/stargan-v2` | StarGAN v2 | T2 | `2019-12-04` | `diffusion_media` | `vision_cnn` | `L1_open_weights_restricted` | `Non-Commercial-Research` | 0.0877B | — | — |

## Grounded Factual Overview

- **StarGAN v2** (`naver/stargan-v2`): A good image-to-image translation model should learn a mapping between different visual domains while satisfying the following properties: 1) diversity of generated images and 2) scalability over multiple domains. Existing methods address either of the issues, having limited diversity or multiple models for all domains. We propose StarGAN v2, a single framework that tackles both and shows significantly improved results over the baselines. Experiments on CelebA-HQ and a new animal faces dataset (AFHQ) validate ou...
