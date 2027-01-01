# RT-2: Vision-Language-Action Models Transfer Web Knowledge to Robotic Control

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-rt-2` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2023-07-28` |
| **Canonical URL** | https://arxiv.org/abs/2307.15818 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `9792023270649ffc0b0767e3b2c1439ab5cb98b699fc5221826e599442bed3a2` |
| **Scholarly Citations (OpenAlex CC0)** | 4,744 (2084.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/rt-2` | RT-2 | T2 | `2023-07-28` | `robotics_vla` | `dense` | `L0_closed_api` | `Proprietary` | 55B | — | — |

## Grounded Factual Overview

- **RT-2** (`google-deepmind/rt-2`): We study how vision-language models trained on Internet-scale data can be incorporated directly into end-to-end robotic control to boost generalization and enable emergent semantic reasoning. Our goal is to enable a single end-to-end trained model to both learn to map robot observations to actions and enjoy the benefits of large-scale pretraining on language and vision-language data from the web. To this end, we propose to co-fine-tune state-of-the-art vision-language models on both robotic trajectory data and I...
