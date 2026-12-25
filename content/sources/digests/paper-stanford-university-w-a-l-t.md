# Photorealistic Video Generation with Diffusion Models

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-stanford-university-w-a-l-t` |
| **Kind** | `paper` |
| **Authors / Organization** | Stanford University |
| **Published** | `2023-12-11` |
| **Canonical URL** | https://arxiv.org/abs/2312.06662 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `af6fb3946e4e9d844a8fea740deee842ed3c498d70900a42bd6c99c996e7d028` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `stanford-university/w.a.l.t` | W.A.L.T | T2 | `2023-12-11` | `diffusion_media` | `diffusion` | `L0_closed_api` | `Proprietary` | 4.719B | — | — |

## Grounded Factual Overview

- **W.A.L.T** (`stanford-university/w.a.l.t`): We present W.A.L.T, a transformer-based approach for photorealistic video generation via diffusion modeling. Our approach has two key design decisions. First, we use a causal encoder to jointly compress images and videos within a unified latent space, enabling training and generation across modalities. Second, for memory and training efficiency, we use a window attention architecture tailored for joint spatial and spatiotemporal generative modeling. Taken together these design decisions enable us to achieve stat...
