# MaskGIT: Masked Generative Image Transformer

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-maskgit-imagenet` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2022-02-08` |
| **Canonical URL** | https://arxiv.org/abs/2202.04200 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `bf5cff8325e3097cac38849d608d25a6d3c20bd0b06a8f2efe8d92f566b14ed0` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/maskgit-imagenet` | MaskGIT (ImageNet) | T2 | `2022-02-08` | `diffusion_media` | `encoder_only` | `L0_closed_api` | `Proprietary` | 0.227B | — | — |

## Grounded Factual Overview

- **MaskGIT (ImageNet)** (`google-deepmind/maskgit-imagenet`): Generative transformers have experienced rapid popularity growth in the computer vision community in synthesizing high-fidelity and high-resolution images. The best generative transformer models so far, however, still treat an image naively as a sequence of tokens, and decode an image sequentially following the raster scan ordering (i.e. line-by-line). We find this strategy neither optimal nor efficient. This paper proposes a novel image synthesis paradigm using a bidirectional transformer decoder, which we term...
