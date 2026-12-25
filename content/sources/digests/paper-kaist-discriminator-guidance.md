# Refining Generative Process with Discriminator Guidance in Score-based Diffusion Models

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-kaist-discriminator-guidance` |
| **Kind** | `paper` |
| **Authors / Organization** | Korea Advanced Institute of Science and Technology (KAIST) |
| **Published** | `2022-11-28` |
| **Canonical URL** | https://arxiv.org/abs/2211.17091 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `15c15873a93594ec9dd818542800cc8ab29ae6c85a7a4b967c10e2328f5eb8ae` |
| **Scholarly Citations (OpenAlex CC0)** | 151 (39.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `kaist/discriminator-guidance` | Discriminator Guidance | T2 | `2022-11-28` | `diffusion_media` | `diffusion` | `L1_open_weights_restricted` | `Non-Commercial-Research` | — | — | — |
| `kaist/dit-xl-2-plus-discriminator-guidance` | DiT-XL/2 + Discriminator Guidance | T2 | `2022-11-28` | `diffusion_media` | `diffusion` | `L0_closed_api` | `Proprietary` | 0.675B | — | — |

## Grounded Factual Overview

- **Discriminator Guidance** (`kaist/discriminator-guidance`): The proposed method, Discriminator Guidance, aims to improve sample generation of pre-trained diffusion models. The approach introduces a discriminator that gives explicit supervision to a denoising sample path whether it is realistic or not. Unlike GANs, our approach does not require joint training of score and discriminator networks. Instead, we train the discriminator after score training, making discriminator training stable and fast to converge. In sample generation, we add an auxiliary term to the pre-trai...
- **DiT-XL/2 + Discriminator Guidance** (`kaist/dit-xl-2-plus-discriminator-guidance`): The proposed method, Discriminator Guidance, aims to improve sample generation of pre-trained diffusion models. The approach introduces a discriminator that gives explicit supervision to a denoising sample path whether it is realistic or not. Unlike GANs, our approach does not require joint training of score and discriminator networks. Instead, we train the discriminator after score training, making discriminator training stable and fast to converge. In sample generation, we add an auxiliary term to the pre-trai...

## Training Compute & Token Budgets

- **Discriminator Guidance** (`kaist/discriminator-guidance`): `2.16e+20 FLOP`
