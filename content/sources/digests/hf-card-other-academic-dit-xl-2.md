# DiT-XL/2 — Hugging Face Model Card Metadata Digest (facebook/DiT-XL-2-256)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-other-academic-dit-xl-2` |
| **Kind** | `model_card` |
| **Authors / Organization** | facebook |
| **Published** | `2023-03-02` |
| **Canonical URL** | https://huggingface.co/facebook/DiT-XL-2-256 |
| **License / Terms** | `CC-BY-NC-4.0` |
| **Provenance SHA-256** | `2639d4537e535e2fca2194647479eab43aea40ecbd8f948d2490b2601bf757ba` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-academic/dit-xl-2` | DiT-XL/2 | T2 | `2023-03-02` | `diffusion_media` | `diffusion` | `L1_open_weights_restricted` | `Non-Commercial-Research` | 0.675B | — | — |

## Grounded Factual Overview

- **DiT-XL/2** (`other-academic/dit-xl-2`): We explore a new class of diffusion models based on the transformer architecture. We train latent diffusion models of images, replacing the commonly-used U-Net backbone with a transformer that operates on latent patches. We analyze the scalability of our Diffusion Transformers (DiTs) through the lens of forward pass complexity as measured by Gflops. We find that DiTs with higher Gflops -- through increased transformer depth/width or increased number of input tokens -- consistently have lower FID. In addition to...

## Training Compute & Token Budgets

- **DiT-XL/2** (`other-academic/dit-xl-2`): `6.00e+20 FLOP`
