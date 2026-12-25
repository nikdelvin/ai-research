# PointNet++: Deep Hierarchical Feature Learning on Point Sets in a Metric Space

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-stanford-university-pointnet-plus-plus` |
| **Kind** | `paper` |
| **Authors / Organization** | Stanford University |
| **Published** | `2017-06-07` |
| **Canonical URL** | https://arxiv.org/abs/1706.02413 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `2a871fd559dff3f3e2774ab6889115b107a14f9e2a9886403bdf9413b723a5f8` |
| **Scholarly Citations (OpenAlex CC0)** | 17,668 (3458.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `stanford-university/pointnet-plus-plus` | PointNet++ | T2 | `2017-06-07` | `scientific_domain` | `—` | `L0_closed_api` | `Proprietary` | — | — | — |

## Grounded Factual Overview

- **PointNet++** (`stanford-university/pointnet-plus-plus`): Few prior works study deep learning on point sets. PointNet by Qi et al. is a pioneer in this direction. However, by design PointNet does not capture local structures induced by the metric space points live in, limiting its ability to recognize fine-grained patterns and generalizability to complex scenes. In this work, we introduce a hierarchical neural network that applies PointNet recursively on a nested partitioning of the input point set. By exploiting metric space distances, our network is able to learn loc...
