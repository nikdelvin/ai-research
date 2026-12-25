# Rethinking Atrous Convolution for Semantic Image Segmentation

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-deeplabv3` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2017-06-17` |
| **Canonical URL** | https://arxiv.org/abs/1706.05587 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `2a38634d5fa153a48f649d05576c2bdf1d34639764241f09baa503e346ae855e` |
| **Scholarly Citations (OpenAlex CC0)** | 13,776 (1931.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/deeplabv3` | DeepLabV3 | T2 | `2017-06-17` | `scientific_domain` | `—` | `L0_closed_api` | `Proprietary` | — | — | — |

## Grounded Factual Overview

- **DeepLabV3** (`google-deepmind/deeplabv3`): In this work, we revisit atrous convolution, a powerful tool to explicitly adjust filter's field-of-view as well as control the resolution of feature responses computed by Deep Convolutional Neural Networks, in the application of semantic image segmentation. To handle the problem of segmenting objects at multiple scales, we design modules which employ atrous convolution in cascade or in parallel to capture multi-scale context by adopting multiple atrous rates. Furthermore, we propose to augment our previously pr...
