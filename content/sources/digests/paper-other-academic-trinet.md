# In Defense of the Triplet Loss for Person Re-Identification

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-academic-trinet` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Academic Institutions (Long Tail) |
| **Published** | `2017-11-21` |
| **Canonical URL** | https://arxiv.org/abs/1703.07737 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `181415fd15801fe3fb2ae8d7a2c4119ecc5e42a64d1bcf7843508a75912605a6` |
| **Scholarly Citations (OpenAlex CC0)** | 4,131 (449.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-academic/trinet` | TriNet | T2 | `2017-11-21` | `diffusion_media` | `vision_cnn` | `L0_closed_api` | `Proprietary` | — | — | — |

## Grounded Factual Overview

- **TriNet** (`other-academic/trinet`): In the past few years, the field of computer vision has gone through a revolution fueled mainly by the advent of large datasets and the adoption of deep convolutional neural networks for end-to-end learning. The person re-identification subfield is no exception to this. Unfortunately, a prevailing belief in the community seems to be that the triplet loss is inferior to using surrogate losses (classification, verification) followed by a separate metric learning step. We show that, for models trained from scratch...
