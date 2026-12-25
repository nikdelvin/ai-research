# EfficientNetV2: Smaller Models and Faster Training

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-efficientnetv2-xl` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2021-06-23` |
| **Canonical URL** | https://arxiv.org/abs/2104.00298 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `d84b7ce6b684f5dc9645d96c04a7fc7b5880e3161af666fe4b3e009208391979` |
| **Scholarly Citations (OpenAlex CC0)** | 7,193 (2072.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/efficientnetv2-xl` | EfficientNetV2-XL | T2 | `2021-06-23` | `scientific_domain` | `vision_cnn` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 0.208B | — | — |

## Grounded Factual Overview

- **EfficientNetV2-XL** (`google-deepmind/efficientnetv2-xl`): This paper introduces EfficientNetV2, a new family of convolutional networks that have faster training speed and better parameter efficiency than previous models. To develop this family of models, we use a combination of training-aware neural architecture search and scaling, to jointly optimize training speed and parameter efficiency. The models were searched from the search space enriched with new ops such as Fused-MBConv. Our experiments show that EfficientNetV2 models train much faster than state-of-the-art m...

## Empirical Evaluation Highlights

- **EfficientNetV2-XL** (`google-deepmind/efficientnetv2-xl`): `bench/imagenet-1k`: **87.3** (2021-06-23)

## Training Compute & Token Budgets

- **EfficientNetV2-XL** (`google-deepmind/efficientnetv2-xl`): `9.56e+19 FLOP`
