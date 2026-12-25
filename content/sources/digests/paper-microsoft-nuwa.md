# NÜWA: Visual Synthesis Pre-training for Neural visUal World creAtion

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-microsoft-nuwa` |
| **Kind** | `paper` |
| **Authors / Organization** | Microsoft Corporation |
| **Published** | `2021-11-24` |
| **Canonical URL** | https://arxiv.org/abs/2111.12417 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `3fbe4bbf8a5eafeb13513dd7abee4f4d034de7647982ce75ea66550ba19413ba` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `microsoft/nuwa` | NÜWA | T2 | `2021-11-24` | `omni_multimodal` | `dense` | `L0_closed_api` | `Proprietary` | 0.87B | — | — |

## Grounded Factual Overview

- **NÜWA** (`microsoft/nuwa`): This paper presents a unified multimodal pre-trained model called NÜWA that can generate new or manipulate existing visual data (i.e., images and videos) for various visual synthesis tasks. To cover language, image, and video at the same time for different scenarios, a 3D transformer encoder-decoder framework is designed, which can not only deal with videos as 3D data but also adapt to texts and images as 1D and 2D data, respectively. A 3D Nearby Attention (3DNA) mechanism is also proposed to consider the nature...

## Training Compute & Token Budgets

- **NÜWA** (`microsoft/nuwa`): `7.25e+21 FLOP` · `0.00554778T tokens`
