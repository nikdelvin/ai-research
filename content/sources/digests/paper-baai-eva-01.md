# EVA: Exploring the Limits of Masked Visual Representation Learning at Scale

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-baai-eva-01` |
| **Kind** | `paper` |
| **Authors / Organization** | Beijing Academy of Artificial Intelligence (BAAI) |
| **Published** | `2022-11-14` |
| **Canonical URL** | https://arxiv.org/abs/2211.07636 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `c1afa7561cc4433e194944603c0b50c4dee87b485800e6ade3588e87ecd5a68f` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `baai/eva-01` | EVA-01 | T2 | `2022-11-14` | `scientific_domain` | `vision_cnn` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 1.011B | — | — |

## Grounded Factual Overview

- **EVA-01** (`baai/eva-01`): We launch EVA, a vision-centric foundation model to explore the limits of visual representation at scale using only publicly accessible data. EVA is a vanilla ViT pre-trained to reconstruct the masked out image-text aligned vision features conditioned on visible image patches. Via this pretext task, we can efficiently scale up EVA to one billion parameters, and sets new records on a broad range of representative vision downstream tasks, such as image recognition, video action recognition, object detection, insta...

## Training Compute & Token Budgets

- **EVA-01** (`baai/eva-01`): `1.50e+22 FLOP`
