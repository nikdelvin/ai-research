# Diffusion Models Beat GANs on Image Synthesis

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-openai-adm` |
| **Kind** | `paper` |
| **Authors / Organization** | OpenAI |
| **Published** | `2021-05-11` |
| **Canonical URL** | https://arxiv.org/abs/2105.05233 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `5d1f6c32e909759309f37803603f2dd78bbecd659fbc6149f4091f6895e390fb` |
| **Scholarly Citations (OpenAlex CC0)** | 7,011 (2095.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `openai/adm` | ADM | T2 | `2021-05-11` | `diffusion_media` | `diffusion` | `L1_open_weights_restricted` | `Non-Commercial-Research` | 0.559B | — | — |

## Grounded Factual Overview

- **ADM** (`openai/adm`): We show that diffusion models can achieve image sample quality superior to the current state-of-the-art generative models. We achieve this on unconditional image synthesis by finding a better architecture through a series of ablations. For conditional image synthesis, we further improve sample quality with classifier guidance: a simple, compute-efficient method for trading off diversity for fidelity using gradients from a classifier. We achieve an FID of 2.97 on ImageNet 128×128, 4.59 on ImageNet 256×256, and 7....

## Training Compute & Token Budgets

- **ADM** (`openai/adm`): `6.20e+21 FLOP`
