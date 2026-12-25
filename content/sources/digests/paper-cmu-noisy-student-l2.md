# Self-training with Noisy Student improves ImageNet classification

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-cmu-noisy-student-l2` |
| **Kind** | `paper` |
| **Authors / Organization** | Carnegie Mellon University (CMU) |
| **Published** | `2019-11-11` |
| **Canonical URL** | https://arxiv.org/abs/1911.04252 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `b4f12bd4e6ecb177cb7d9f55a2d5cb24bae602ee9b98c369ba4a7050c01c0e51` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `cmu/noisy-student-l2` | Noisy Student (L2) | T2 | `2019-11-11` | `scientific_domain` | `dense` | `L0_closed_api` | `Proprietary` | 0.48B | — | — |

## Grounded Factual Overview

- **Noisy Student (L2)** (`cmu/noisy-student-l2`): We present Noisy Student Training, a semi-supervised learning approach that works well even when labeled data is abundant. Noisy Student Training achieves 88.4% top-1 accuracy on ImageNet, which is 2.0% better than the state-of-the-art model that requires 3.5B weakly labeled Instagram images. On robustness test sets, it improves ImageNet-A top-1 accuracy from 61.0% to 83.7%, reduces ImageNet-C mean corruption error from 45.7 to 28.3, and reduces ImageNet-P mean flip rate from 27.8 to 12.2. Noisy Student Training...

## Training Compute & Token Budgets

- **Noisy Student (L2)** (`cmu/noisy-student-l2`): `2.61e+22 FLOP`
