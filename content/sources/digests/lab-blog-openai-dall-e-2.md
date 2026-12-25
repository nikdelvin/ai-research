# Hierarchical Text-Conditional Image Generation with CLIP Latents

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-lab-blog-openai-dall-e-2` |
| **Kind** | `lab_blog` |
| **Authors / Organization** | OpenAI |
| **Published** | `2022-04-06` |
| **Canonical URL** | https://cdn.openai.com/papers/dall-e-2.pdf |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `5e1560f85a148d17918fa1d3525a4e4d131eeb2b361ee6ace2ff95ce39d359ab` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `openai/dall-e-2` | DALL·E 2 | T2 | `2022-04-06` | `diffusion_media` | `diffusion` | `L0_closed_api` | `Proprietary` | 3.5B | — | — |

## Grounded Factual Overview

- **DALL·E 2** (`openai/dall-e-2`): Contrastive models like CLIP have been shown to learn robust representations of images that capture both semantics and style. To leverage these representations for image generation, we propose a two-stage model: a prior that generates a CLIP image embedding given a text caption, and a decoder that generates an image conditioned on the image embedding. We show that explicitly generating image representations improves image diversity with minimal loss in photorealism and caption similarity. Our decoders conditione...

## Training Compute & Token Budgets

- **DALL·E 2** (`openai/dall-e-2`): `3.37e+23 FLOP`
