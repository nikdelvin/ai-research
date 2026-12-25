# EfficientNet: Rethinking Model Scaling for Convolutional Neural Networks

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-efficientnet-l2` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2019-05-28` |
| **Canonical URL** | https://arxiv.org/abs/1905.11946 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `08bf2310765e2f60e6929229783de9304d0957e26380f3462c0753fa65abc627` |
| **Scholarly Citations (OpenAlex CC0)** | 35,860 (7499.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/efficientnet-l2` | EfficientNet-L2 | T2 | `2019-05-28` | `scientific_domain` | `vision_cnn` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 0.48B | — | — |

## Grounded Factual Overview

- **EfficientNet-L2** (`google-deepmind/efficientnet-l2`): Convolutional Neural Networks (ConvNets) are commonly developed at a fixed resource budget, and then scaled up for better accuracy if more resources are available. In this paper, we systematically study model scaling and identify that carefully balancing network depth, width, and resolution can lead to better performance. Based on this observation, we propose a new scaling method that uniformly scales all dimensions of depth/width/resolution using a simple yet highly effective compound coefficient. We demonstrat...

## Empirical Evaluation Highlights

- **EfficientNet-L2** (`google-deepmind/efficientnet-l2`): `bench/imagenet-1k`: **88.4** (2019-05-28)
