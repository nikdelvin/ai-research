# Input Perturbation Reduces Exposure Bias in Diffusion Models

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-academic-ddpm-ip-celeba` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Academic Institutions (Long Tail) |
| **Published** | `2023-01-27` |
| **Canonical URL** | https://arxiv.org/abs/2301.11706 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `2b6d263cfc526a03dd0998a6d7f085754bf934f85a66f0cdb8a535bdf2d65ba9` |
| **Scholarly Citations (OpenAlex CC0)** | 151 (54.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-academic/ddpm-ip-celeba` | DDPM-IP (CelebA) | T2 | `2023-01-27` | `diffusion_media` | `diffusion` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 0.295B | — | — |

## Grounded Factual Overview

- **DDPM-IP (CelebA)** (`other-academic/ddpm-ip-celeba`): Denoising Diffusion Probabilistic Models have shown an impressive generation quality, although their long sampling chain leads to high computational costs. In this paper, we observe that a long sampling chain also leads to an error accumulation phenomenon, which is similar to the exposure bias problem in autoregressive text generation. Specifically, we note that there is a discrepancy between training and testing, since the former is conditioned on the ground truth samples, while the latter is conditioned on the...

## Training Compute & Token Budgets

- **DDPM-IP (CelebA)** (`other-academic/ddpm-ip-celeba`): `3.50e+20 FLOP`
