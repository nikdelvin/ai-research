# Zero-Shot Transfer with Locked-image Text Tuning

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-vit-g-14-lit` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2021-11-15` |
| **Canonical URL** | https://arxiv.org/abs/2111.07991 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `b0b45883435953a60d47cbd9350f81d669ca4c468d0545d58aad67a03c177314` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/vit-g-14-lit` | ViT-G/14 (LiT) | T2 | `2021-11-15` | `scientific_domain` | `vision_cnn` | `L0_closed_api` | `Proprietary` | 3.005B | — | — |

## Grounded Factual Overview

- **ViT-G/14 (LiT)** (`google-deepmind/vit-g-14-lit`): This paper presents contrastive-tuning, a simple method employing contrastive training to align image and text models while still taking advantage of their pre-training. In our empirical study we find that locked pre-trained image models with unlocked text models work best. We call this instance of contrastive-tuning "Locked-image Tuning" (LiT), which just teaches a text model to read out good representations from a pre-trained image model for new tasks. A LiT model gains the capability of zero-shot transfer to...
