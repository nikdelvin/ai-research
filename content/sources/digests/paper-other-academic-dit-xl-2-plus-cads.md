# CADS: Unleashing the Diversity of Diffusion Models through Condition-Annealed Sampling

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-academic-dit-xl-2-plus-cads` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Academic Institutions (Long Tail) |
| **Published** | `2023-10-26` |
| **Canonical URL** | https://arxiv.org/abs/2310.17347 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `f7e10937b8151cf6234f46c186d8fdd6ec14ff159519e1a01fef7be5e3a96d41` |
| **Scholarly Citations (OpenAlex CC0)** | 195 (86.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-academic/dit-xl-2-plus-cads` | DiT-XL/2 + CADS | T2 | `2023-10-26` | `diffusion_media` | `diffusion` | `L0_closed_api` | `Proprietary` | 0.675B | — | — |

## Grounded Factual Overview

- **DiT-XL/2 + CADS** (`other-academic/dit-xl-2-plus-cads`): While conditional diffusion models are known to have good coverage of the data distribution, they still face limitations in output diversity, particularly when sampled with a high classifier-free guidance scale for optimal image quality or when trained on small datasets. We attribute this problem to the role of the conditioning signal in inference and offer an improved sampling strategy for diffusion models that can increase generation diversity, especially at high guidance scales, with minimal loss of sample qu...
