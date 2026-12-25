# CLIP (ViT L/14@336px) — Hugging Face Model Card Metadata Digest (openai/clip-vit-large-patch14-336)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-openai-clip-vit-l-14-336px` |
| **Kind** | `model_card` |
| **Authors / Organization** | openai |
| **Published** | `2021-01-05` |
| **Canonical URL** | https://huggingface.co/openai/clip-vit-large-patch14-336 |
| **License / Terms** | `Custom-Open-Weights` |
| **Provenance SHA-256** | `baa3b0ad4f027e3a6058d064f4798f2e6d88f11cbdb69e91b41e76db48840793` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `openai/clip-vit-l-14-336px` | CLIP (ViT L/14@336px) | T2 | `2021-01-05` | `omni_multimodal` | `encoder_only` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 0.37B | 77 | — |

## Grounded Factual Overview

- **CLIP (ViT L/14@336px)** (`openai/clip-vit-l-14-336px`): State-of-the-art computer vision systems are trained to predict a fixed set of predetermined object categories. This restricted form of supervision limits their generality and usability since additional labeled data is needed to specify any other visual concept. Learning directly from raw text about images is a promising alternative which leverages a much broader source of supervision. We demonstrate that the simple pre-training task of predicting which caption goes with which image is an efficient and scalable...

## Empirical Evaluation Highlights

- **CLIP (ViT L/14@336px)** (`openai/clip-vit-l-14-336px`): `bench/imagenet-1k`: **76.2** (2021-01-05)

## Training Compute & Token Budgets

- **CLIP (ViT L/14@336px)** (`openai/clip-vit-l-14-336px`): `1.05e+22 FLOP` · `0.0004T tokens`
