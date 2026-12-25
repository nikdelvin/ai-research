# Generating High Fidelity Images with Subscale Pixel Networks and Multidimensional Upscaling

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-spn-imagenet-128` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2018-12-04` |
| **Canonical URL** | https://arxiv.org/abs/1812.01608 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `46630eeeaa9ff4769f0cdeb4a29eb82e96c7a539622873346b9715d11da892f4` |
| **Scholarly Citations (OpenAlex CC0)** | 159 (10.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/spn-imagenet-128` | SPN (ImageNet 128) | T2 | `2018-12-04` | `diffusion_media` | `vision_cnn` | `L0_closed_api` | `Proprietary` | 0.25B | — | — |

## Grounded Factual Overview

- **SPN (ImageNet 128)** (`google-deepmind/spn-imagenet-128`): The unconditional generation of high fidelity images is a longstanding benchmark for testing the performance of image decoders. Autoregressive image models have been able to generate small images unconditionally, but the extension of these methods to large images where fidelity can be more readily assessed has remained an open problem. Among the major challenges are the capacity to encode the vast previous context and the sheer difficulty of learning a distribution that preserves both global semantic coherence a...
