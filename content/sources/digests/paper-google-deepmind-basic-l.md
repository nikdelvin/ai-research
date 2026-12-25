# Combined Scaling for Zero-shot Transfer Learning

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-basic-l` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2021-11-19` |
| **Canonical URL** | https://arxiv.org/abs/2111.10050 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `bfbe040636d4aa5ddaca0305c14c8199ac8e5c937e10c4d462e1734f8a9b986b` |
| **Scholarly Citations (OpenAlex CC0)** | 171 (8.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/basic-l` | BASIC-L | T2 | `2021-11-19` | `scientific_domain` | `dense` | `L0_closed_api` | `Proprietary` | 3.07B | — | — |

## Grounded Factual Overview

- **BASIC-L** (`google-deepmind/basic-l`): We present a combined scaling method - named BASIC - that achieves 85.7% top-1 accuracy on the ImageNet ILSVRC-2012 validation set without learning from any labeled ImageNet example. This accuracy surpasses best published similar models - CLIP and ALIGN - by 9.3%. Our BASIC model also shows significant improvements in robustness benchmarks. For instance, on 5 test sets with natural distribution shifts such as ImageNet-{A,R,V2,Sketch} and ObjectNet, our model achieves 84.3% top-1 average accuracy, only a small dr...

## Training Compute & Token Budgets

- **BASIC-L** (`google-deepmind/basic-l`): `4.12e+22 FLOP`
