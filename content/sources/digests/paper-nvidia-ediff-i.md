# eDiff-I: Text-to-Image Diffusion Models with an Ensemble of Expert Denoisers

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-nvidia-ediff-i` |
| **Kind** | `paper` |
| **Authors / Organization** | NVIDIA Corporation |
| **Published** | `2022-11-02` |
| **Canonical URL** | https://arxiv.org/abs/2211.01324 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `119892c50ac9432de8d6af736fea12788a14228a3a6e410426d5070679d6f268` |
| **Scholarly Citations (OpenAlex CC0)** | 1,344 (344.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `nvidia/ediff-i` | eDiff-I | T2 | `2022-11-02` | `diffusion_media` | `diffusion` | `L0_closed_api` | `Proprietary` | 9.1B | — | — |

## Grounded Factual Overview

- **eDiff-I** (`nvidia/ediff-i`): Large-scale diffusion-based generative models have led to breakthroughs in text-conditioned high-resolution image synthesis. Starting from random noise, such text-to-image diffusion models gradually synthesize images in an iterative fashion while conditioning on text prompts. We find that their synthesis behavior qualitatively changes throughout this process: Early in sampling, generation strongly relies on the text prompt to generate text-aligned content, while later, the text conditioning is almost entirely ig...

## Training Compute & Token Budgets

- **eDiff-I** (`nvidia/ediff-i`): `5.46e+19 FLOP`
