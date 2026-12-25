# Focal loss for dense object detection

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-meta-ai-retinanet-r101` |
| **Kind** | `paper` |
| **Authors / Organization** | Meta AI (Meta Platforms) |
| **Published** | `2017-08-07` |
| **Canonical URL** | https://arxiv.org/abs/1708.02002 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `0bbb333bd990eebe7b2accca05668dc61016866dd656a4ef7a72636f22939b8c` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `meta-ai/retinanet-r101` | RetinaNet-R101 | T2 | `2017-08-07` | `scientific_domain` | `vision_cnn` | `L0_closed_api` | `Proprietary` | 0.053B | — | — |
| `meta-ai/retinanet-r50` | RetinaNet-R50 | T2 | `2017-08-07` | `scientific_domain` | `vision_cnn` | `L0_closed_api` | `Proprietary` | 0.034B | — | — |

## Grounded Factual Overview

- **RetinaNet-R101** (`meta-ai/retinanet-r101`): The highest accuracy object detectors to date are based on a two-stage approach popularized by R-CNN, where a classifier is applied to a sparse set of candidate object locations. In contrast, one-stage detectors that are applied over a regular, dense sampling of possible object locations have the potential to be faster and simpler, but have trailed the accuracy of two-stage detectors thus far. In this paper, we investigate why this is the case. We discover that the extreme foreground-background class imbalance e...
- **RetinaNet-R50** (`meta-ai/retinanet-r50`): The highest accuracy object detectors to date are based on a two-stage approach popularized by R-CNN, where a classifier is applied to a sparse set of candidate object locations. In contrast, one-stage detectors that are applied over a regular, dense sampling of possible object locations have the potential to be faster and simpler, but have trailed the accuracy of two-stage detectors thus far. In this paper, we investigate why this is the case. We discover that the extreme foreground-background class imbalance e...

## Training Compute & Token Budgets

- **RetinaNet-R101** (`meta-ai/retinanet-r101`): `2.07e+18 FLOP`
