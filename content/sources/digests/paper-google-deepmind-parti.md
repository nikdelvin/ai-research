# Scaling Autoregressive Models for Content-Rich Text-to-Image Generation

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-parti` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2022-06-22` |
| **Canonical URL** | https://arxiv.org/abs/2206.10789 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `fa022ba03d2f296facebb0bf35c9228fdfe64ce445e74c78a75053f17bcefa38` |
| **Scholarly Citations (OpenAlex CC0)** | 1,960 (515.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/parti` | Parti | T2 | `2022-06-22` | `diffusion_media` | `encoder_decoder` | `L0_closed_api` | `Proprietary` | 20B | — | — |

## Grounded Factual Overview

- **Parti** (`google-deepmind/parti`): We present the Pathways Autoregressive Text-to-Image (Parti) model, which generates high-fidelity photorealistic images and supports content-rich synthesis involving complex compositions and world knowledge. Parti treats text-to-image generation as a sequence-to-sequence modeling problem, akin to machine translation, with sequences of image tokens as the target outputs rather than text tokens in another language. This strategy can naturally tap into the rich body of prior work on large language models, which hav...

## Training Compute & Token Budgets

- **Parti** (`google-deepmind/parti`): `5.10e+23 FLOP`
