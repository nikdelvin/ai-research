# Taming Transformers for High-Resolution Image Synthesis

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-heidelberg-university-vqgan-plus-clip` |
| **Kind** | `paper` |
| **Authors / Organization** | Heidelberg University |
| **Published** | `2020-12-17` |
| **Canonical URL** | https://arxiv.org/abs/2012.09841 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `7ba2bf8e346601f7bc28f0853b6147264460e571b7991be6540f158b91ccc79e` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `heidelberg-university/vqgan-plus-clip` | VQGAN + CLIP | T2 | `2020-12-17` | `diffusion_media` | `vision_cnn` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | — | — | — |

## Grounded Factual Overview

- **VQGAN + CLIP** (`heidelberg-university/vqgan-plus-clip`): Designed to learn long-range interactions on sequential data, transformers continue to show state-of-the-art results on a wide variety of tasks. In contrast to CNNs, they contain no inductive bias that prioritizes local interactions. This makes them expressive, but also computationally infeasible for long sequences, such as high-resolution images. We demonstrate how combining the effectiveness of the inductive bias of CNNs with the expressivity of transformers enables them to model and thereby synthesize high-re...
