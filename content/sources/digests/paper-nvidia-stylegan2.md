# Analyzing and Improving the Image Quality of StyleGAN

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-nvidia-stylegan2` |
| **Kind** | `paper` |
| **Authors / Organization** | NVIDIA Corporation |
| **Published** | `2019-12-03` |
| **Canonical URL** | https://arxiv.org/abs/1912.04958 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `fab14c0c948d042619882820d32915841e6fed5b65fe18c4fa9a9b303ac0a5fc` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `nvidia/stylegan2` | StyleGAN2 | T2 | `2019-12-03` | `diffusion_media` | `vision_cnn` | `L1_open_weights_restricted` | `Open-Weights-Restricted` | 0.03B | — | — |

## Grounded Factual Overview

- **StyleGAN2** (`nvidia/stylegan2`): The style-based GAN architecture (StyleGAN) yields state-of-the-art results in data-driven unconditional generative image modeling. We expose and analyze several of its characteristic artifacts, and propose changes in both model architecture and training methods to address them. In particular, we redesign the generator normalization, revisit progressive growing, and regularize the generator to encourage good conditioning in the mapping from latent codes to images. In addition to improving image quality, this pat...
