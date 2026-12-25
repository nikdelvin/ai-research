# Projected GANs Converge Faster

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-heidelberg-university-projected-gan` |
| **Kind** | `paper` |
| **Authors / Organization** | Heidelberg University |
| **Published** | `2021-11-01` |
| **Canonical URL** | https://proceedings.neurips.cc/paper/2021/hash/9219adc5c42107c4911e249155320648-Abstract.html |
| **License / Terms** | `Open-Weights-Unrestricted` |
| **Provenance SHA-256** | `ae1abf658f21a8b37924071d11f1567829f70f8cbdefddd2c87ce387230dce86` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `heidelberg-university/projected-gan` | Projected GAN | T2 | `2021-11-01` | `diffusion_media` | `vision_cnn` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | — | — | — |

## Grounded Factual Overview

- **Projected GAN** (`heidelberg-university/projected-gan`): Generative Adversarial Networks (GANs) produce high-quality images but are challenging to train. They need careful regularization, vast amounts of compute, and expensive hyper-parameter sweeps. We make significant headway on these issues by projecting generated and real samples into a fixed, pretrained feature space. Motivated by the finding that the discriminator cannot fully exploit features from deeper layers of the pretrained model, we propose a more effective strategy that mixes features across channels and...

## Training Compute & Token Budgets

- **Projected GAN** (`heidelberg-university/projected-gan`): `1.05e+19 FLOP`
