# Scaling Vision Transformers to 22 Billion Parameters

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-vit-22b` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2023-02-10` |
| **Canonical URL** | https://arxiv.org/abs/2302.05442 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `ef3f80ea06c0ba33837b7cdc64c756a946763d949fa8975c5a19c56d94b24ef4` |
| **Scholarly Citations (OpenAlex CC0)** | 1,174 (366.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/vit-22b` | ViT-22B | T2 | `2023-02-10` | `scientific_domain` | `dense` | `L0_closed_api` | `Proprietary` | 21.743B | — | — |

## Grounded Factual Overview

- **ViT-22B** (`google-deepmind/vit-22b`): The scaling of Transformers has driven breakthrough capabilities for language models. At present, the largest large language models (LLMs) contain upwards of 100B parameters. Vision Transformers (ViT) have introduced the same architecture to image and video modelling, but these have not yet been successfully scaled to nearly the same degree; the largest dense ViT contains 4B parameters (Chen et al., 2022). We present a recipe for highly efficient and stable training of a 22B-parameter ViT (ViT-22B) and perform a...

## Empirical Evaluation Highlights

- **ViT-22B** (`google-deepmind/vit-22b`): `bench/imagenet-1k`: **89.5** (2023-02-10)

## Training Compute & Token Budgets

- **ViT-22B** (`google-deepmind/vit-22b`): `1.93e+23 FLOP`
