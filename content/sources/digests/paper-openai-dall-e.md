# Zero-Shot Text-to-Image Generation

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-openai-dall-e` |
| **Kind** | `paper` |
| **Authors / Organization** | OpenAI |
| **Published** | `2021-01-05` |
| **Canonical URL** | https://arxiv.org/abs/2102.12092 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `3614b69af7bfcf93bf06b80ac417e3b3bf50ba5043fc09ea02742b790c696b3e` |
| **Scholarly Citations (OpenAlex CC0)** | 7,121 (1566.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `openai/dall-e` | DALL-E | T2 | `2021-01-05` | `diffusion_media` | `diffusion` | `L0_closed_api` | `Proprietary` | 12B | — | — |

## Grounded Factual Overview

- **DALL-E** (`openai/dall-e`): Text-to-image generation has traditionally focused on finding better modeling assumptions for training on a fixed dataset. These assumptions might involve complex architectures, auxiliary losses, or side information such as object part labels or segmentation masks supplied during training. We describe a simple approach for this task based on a transformer that autoregressively models the text and image tokens as a single stream of data. With sufficient data and scale, our approach is competitive with previous do...

## Training Compute & Token Budgets

- **DALL-E** (`openai/dall-e`): `4.70e+22 FLOP`
