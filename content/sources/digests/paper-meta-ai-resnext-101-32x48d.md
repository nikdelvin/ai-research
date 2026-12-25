# Exploring the Limits of Weakly Supervised Pretraining

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-meta-ai-resnext-101-32x48d` |
| **Kind** | `paper` |
| **Authors / Organization** | Meta AI (Meta Platforms) |
| **Published** | `2018-05-02` |
| **Canonical URL** | https://arxiv.org/abs/1805.00932 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `500c41b150d094f65a7ee7053ac5a4ef28aad1af888a81bd94f64bc633b99091` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `meta-ai/resnext-101-32x48d` | ResNeXt-101 32x48d | T2 | `2018-05-02` | `scientific_domain` | `vision_cnn` | `L1_open_weights_restricted` | `Non-Commercial-Research` | 0.829B | — | — |

## Grounded Factual Overview

- **ResNeXt-101 32x48d** (`meta-ai/resnext-101-32x48d`): State-of-the-art visual perception models for a wide range of tasks rely on supervised pretraining. ImageNet classification is the de facto pretraining task for these models. Yet, ImageNet is now nearly ten years old and is by modern standards "small". Even so, relatively little is known about the behavior of pretraining with datasets that are multiple orders of magnitude larger. The reasons are obvious: such datasets are difficult to collect and annotate. In this paper, we present a unique study of transfer lea...

## Empirical Evaluation Highlights

- **ResNeXt-101 32x48d** (`meta-ai/resnext-101-32x48d`): `bench/imagenet-1k`: **85.4** (2018-05-02)

## Training Compute & Token Budgets

- **ResNeXt-101 32x48d** (`meta-ai/resnext-101-32x48d`): `8.74e+21 FLOP`
