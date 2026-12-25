# IMAGEBIND: One Embedding Space To Bind Them All

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-meta-ai-imagebind` |
| **Kind** | `paper` |
| **Authors / Organization** | Meta AI (Meta Platforms) |
| **Published** | `2023-05-09` |
| **Canonical URL** | https://arxiv.org/abs/2305.05665 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `db5c8ff705542641e112c9c21aa0837c0526454e27045d9eaf5501464b898d1c` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `meta-ai/imagebind` | ImageBind | T2 | `2023-05-09` | `omni_multimodal` | `encoder_only` | `L1_open_weights_restricted` | `Non-Commercial-Research` | 0.932B | 77 | — |

## Grounded Factual Overview

- **ImageBind** (`meta-ai/imagebind`): We present ImageBind, an approach to learn a joint embedding across six different modalities - images, text, audio, depth, thermal, and IMU data. We show that all combinations of paired data are not necessary to train such a joint embedding, and only image-paired data is sufficient to bind the modalities together. ImageBind can leverage recent large scale vision-language models, and extends their zero-shot capabilities to new modalities just by using their natural pairing with images. It enables novel emergent a...
