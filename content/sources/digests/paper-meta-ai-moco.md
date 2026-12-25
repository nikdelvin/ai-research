# Momentum Contrast for Unsupervised Visual Representation Learning

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-meta-ai-moco` |
| **Kind** | `paper` |
| **Authors / Organization** | Meta AI (Meta Platforms) |
| **Published** | `2019-11-13` |
| **Canonical URL** | https://arxiv.org/abs/1911.05722 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `e9e0c1b0a979fff13a5ced6bb5cd7ea5e978e41a080e7cfcc8da39473fecff6d` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `meta-ai/moco` | MoCo | T2 | `2019-11-13` | `diffusion_media` | `vision_cnn` | `L1_open_weights_restricted` | `Non-Commercial-Research` | 0.375B | — | — |

## Grounded Factual Overview

- **MoCo** (`meta-ai/moco`): We present Momentum Contrast (MoCo) for unsupervised visual representation learning. From a perspective on contrastive learning as dictionary look-up, we build a dynamic dictionary with a queue and a moving-averaged encoder. This enables building a large and consistent dictionary on-the-fly that facilitates contrastive unsupervised learning. MoCo provides competitive results under the common linear protocol on ImageNet classification. More importantly, the representations learned by MoCo transfer well to downstr...
