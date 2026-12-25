# Alias-Free Generative Adversarial Networks

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-nvidia-stylegan3-r` |
| **Kind** | `paper` |
| **Authors / Organization** | NVIDIA Corporation |
| **Published** | `2021-06-21` |
| **Canonical URL** | https://arxiv.org/abs/2106.12423 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `4f13e9d5cc1759807040ee6721cf2ba9d550fdbc6901a2127f52aad417f8cd36` |
| **Scholarly Citations (OpenAlex CC0)** | 2,453 (475.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `nvidia/stylegan3-r` | StyleGAN3-R | T2 | `2021-06-21` | `diffusion_media` | `vision_cnn` | `L1_open_weights_restricted` | `Non-Commercial-Research` | 0.00158B | — | — |
| `nvidia/stylegan3-t` | StyleGAN3-T | T2 | `2021-06-21` | `diffusion_media` | `vision_cnn` | `L1_open_weights_restricted` | `Non-Commercial-Research` | 0.00223B | — | — |

## Grounded Factual Overview

- **StyleGAN3-R** (`nvidia/stylegan3-r`): We observe that despite their hierarchical convolutional nature, the synthesis process of typical generative adversarial networks depends on absolute pixel coordinates in an unhealthy manner. This manifests itself as, e.g., detail appearing to be glued to image coordinates instead of the surfaces of depicted objects. We trace the root cause to careless signal processing that causes aliasing in the generator network. Interpreting all signals in the network as continuous, we derive generally applicable, small arch...
- **StyleGAN3-T** (`nvidia/stylegan3-t`): We observe that despite their hierarchical convolutional nature, the synthesis process of typical generative adversarial networks depends on absolute pixel coordinates in an unhealthy manner. This manifests itself as, e.g., detail appearing to be glued to image coordinates instead of the surfaces of depicted objects. We trace the root cause to careless signal processing that causes aliasing in the generator network. Interpreting all signals in the network as continuous, we derive generally applicable, small arch...

## Training Compute & Token Budgets

- **StyleGAN3-R** (`nvidia/stylegan3-r`): `2.43e+21 FLOP`
- **StyleGAN3-T** (`nvidia/stylegan3-t`): `1.70e+21 FLOP`
