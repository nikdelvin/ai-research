# Improved Noisy Student Training for Automatic Speech Recognition

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-contextnet-plus-noisy-student` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2020-01-19` |
| **Canonical URL** | https://arxiv.org/abs/2005.09629 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `8e669ccb9395522fbd71c1883e2aaa333451e7cfd201381c8d4c649311e6597b` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/contextnet-plus-noisy-student` | ContextNet + Noisy Student | T2 | `2020-01-19` | `diffusion_media` | `encoder_only` | `L0_closed_api` | `Proprietary` | — | — | — |

## Grounded Factual Overview

- **ContextNet + Noisy Student** (`google-deepmind/contextnet-plus-noisy-student`): Recently, a semi-supervised learning method known as "noisy student training" has been shown to improve image classification performance of deep networks significantly. Noisy student training is an iterative self-training method that leverages augmentation to improve network performance. In this work, we adapt and improve noisy student training for automatic speech recognition, employing (adaptive) SpecAugment as the augmentation method. We find effective methods to filter, balance and augment the data generated...

## Training Compute & Token Budgets

- **ContextNet + Noisy Student** (`google-deepmind/contextnet-plus-noisy-student`): `8.16e+21 FLOP`
