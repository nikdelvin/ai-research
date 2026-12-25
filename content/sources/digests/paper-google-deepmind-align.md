# Scaling up visual and vision-language representation learning with noisy text supervision

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-align` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2021-06-11` |
| **Canonical URL** | https://arxiv.org/abs/2102.05918 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `7844e3b28c8ddceefc418853b084b7526fcf5fc18d0645441a94590fdc76dceb` |
| **Scholarly Citations (OpenAlex CC0)** | 7,431 (2129.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/align` | ALIGN | T2 | `2021-06-11` | `omni_multimodal` | `dense` | `L0_closed_api` | `Proprietary` | 0.82B | — | — |

## Grounded Factual Overview

- **ALIGN** (`google-deepmind/align`): Pre-trained representations are becoming crucial for many NLP and perception tasks. While representation learning in NLP has transitioned to training on raw text without human annotations, visual and vision-language representations still rely heavily on curated training datasets that are expensive or require expert knowledge. For vision applications, representations are mostly learned using datasets with explicit class labels such as ImageNet or OpenImages. For vision-language, popular datasets like Conceptual C...

## Training Compute & Token Budgets

- **ALIGN** (`google-deepmind/align`): `2.60e+22 FLOP` · `0.0018T tokens`
