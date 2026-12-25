# Train your classifier first: Cascade Neural Networks Training from upper layers to lower layers

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-university-of-edinburgh-top-down-frozen-classifier` |
| **Kind** | `paper` |
| **Authors / Organization** | University of Edinburgh |
| **Published** | `2021-02-09` |
| **Canonical URL** | https://arxiv.org/abs/2102.04697 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `2c8a4f06f6847f27281f9538baf78fceb475732918ed46fa7d1e6a82f2317d00` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `university-of-edinburgh/top-down-frozen-classifier` | top-down frozen classifier | T2 | `2021-02-09` | `diffusion_media` | `encoder_only` | `L0_closed_api` | `Proprietary` | — | — | — |

## Grounded Factual Overview

- **top-down frozen classifier** (`university-of-edinburgh/top-down-frozen-classifier`): Although the lower layers of a deep neural network learn features which are transferable across datasets, these layers are not transferable within the same dataset. That is, in general, freezing the trained feature extractor (the lower layers) and retraining the classifier (the upper layers) on the same dataset leads to worse performance. In this paper, for the first time, we show that the frozen classifier is transferable within the same dataset. We develop a novel top-down training method which can be viewed a...
