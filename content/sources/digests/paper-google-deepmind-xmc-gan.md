# Cross-Modal Contrastive Learning for Text-to-Image Generation

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-xmc-gan` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2022-04-14` |
| **Canonical URL** | https://arxiv.org/abs/2101.04702 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `8da9e8865e6c8f5c0affa8c8bc763a4846a34946c40bc5afa6b1b7aebc01e359` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/xmc-gan` | XMC-GAN | T2 | `2022-04-14` | `diffusion_media` | `vision_cnn` | `L0_closed_api` | `Proprietary` | — | — | — |

## Grounded Factual Overview

- **XMC-GAN** (`google-deepmind/xmc-gan`): The output of text-to-image synthesis systems should be coherent, clear, photo-realistic scenes with high semantic fidelity to their conditioned text descriptions. Our Cross-Modal Contrastive Generative Adversarial Network (XMC-GAN) addresses this challenge by maximizing the mutual information between image and text. It does this via multiple contrastive losses which capture inter-modality and intra-modality correspondences. XMC-GAN uses an attentional self-modulation generator, which enforces strong text-image...
