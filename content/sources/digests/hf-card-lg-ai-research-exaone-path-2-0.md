# EXAONE Path 2.0 — Hugging Face Model Card Metadata Digest (LGAI-EXAONE/EXAONE-Path-2.0)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-lg-ai-research-exaone-path-2-0` |
| **Kind** | `model_card` |
| **Authors / Organization** | LGAI-EXAONE |
| **Published** | `2025-07-09` |
| **Canonical URL** | https://huggingface.co/LGAI-EXAONE/EXAONE-Path-2.0 |
| **License / Terms** | `exaonepath` |
| **Provenance SHA-256** | `80f17754734984c7846b5b1e34c3473a66415a21403efd269d51b623d556bd45` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `lg-ai-research/exaone-path-2.0` | EXAONE Path 2.0 | T2 | `2025-07-09` | `scientific_domain` | `dense` | `L1_open_weights_restricted` | `Non-Commercial-Research` | 0.175B | — | — |

## Grounded Factual Overview

- **EXAONE Path 2.0** (`lg-ai-research/exaone-path-2.0`): In digital pathology, whole-slide images (WSIs) are often difficult to handle due to their gigapixel scale, so most approaches train patch encoders via self-supervised learning (SSL) and then aggregate the patch-level embeddings via multiple instance learning (MIL) or slide encoders for downstream tasks. However, patch-level SSL may overlook complex domain-specific features that are essential for biomarker prediction, such as mutation status and molecular characteristics, as SSL methods rely only on basic augmen...
