# Improving Image Generation with Better Captions

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-lab-blog-openai-dall-e-3` |
| **Kind** | `lab_blog` |
| **Authors / Organization** | OpenAI |
| **Published** | `2023-10-19` |
| **Canonical URL** | https://cdn.openai.com/papers/dall-e-3.pdf |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `92d9fd1a0ef33eeb0c6f3d4853ae59f042a9832ca1991f000f7bb856ea625446` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `openai/dall-e-3` | DALL·E 3 | T2 | `2023-10-19` | `diffusion_media` | `diffusion` | `L0_closed_api` | `Proprietary` | — | — | — |

## Grounded Factual Overview

- **DALL·E 3** (`openai/dall-e-3`): We show that prompt following abilities of text-to-image models can be substantially improved by training on highly descriptive generated image captions. Existing text-to-image models struggle to follow detailed image descriptions and often ignore words or confuse the meaning of prompts. We hypothesize that this issue stems from noisy and inaccurate image captions in the training dataset. We address this by training a bespoke image captioner and use it to recaption the training dataset. We then train several tex...

## Empirical Evaluation Highlights

- **DALL·E 3** (`openai/dall-e-3`): `bench/geneval`: **67.0** (2024-02-22)
