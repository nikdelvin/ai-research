# Encoder-Decoder with Atrous Separable Convolution for Semantic Image Segmentation

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-deeplabv3-plus` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2018-02-07` |
| **Canonical URL** | https://arxiv.org/abs/1802.02611 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `6b018bde0b8cfc5f46369b9a0740651f0d95060d512bf2c49b74f7665594473b` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/deeplabv3-plus` | DeepLabV3+ | T2 | `2018-02-07` | `scientific_domain` | `—` | `L0_closed_api` | `Proprietary` | — | — | — |

## Grounded Factual Overview

- **DeepLabV3+** (`google-deepmind/deeplabv3-plus`): Spatial pyramid pooling module or encode-decoder structure are used in deep neural networks for semantic segmentation task. The former networks are able to encode multi-scale contextual information by probing the incoming features with filters or pooling operations at multiple rates and multiple effective fields-of-view, while the latter networks can capture sharper object boundaries by gradually recovering the spatial information. In this work, we propose to combine the advantages from both methods. Specificall...
