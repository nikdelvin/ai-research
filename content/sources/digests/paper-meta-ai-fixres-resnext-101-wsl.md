# Fixing the train-test resolution discrepancy

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-meta-ai-fixres-resnext-101-wsl` |
| **Kind** | `paper` |
| **Authors / Organization** | Meta AI (Meta Platforms) |
| **Published** | `2019-06-14` |
| **Canonical URL** | https://arxiv.org/abs/1906.06423 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `de417f4b72f1dc9ac4d29a027716b115cc557f802cd1a3e411be1f7412848899` |
| **Scholarly Citations (OpenAlex CC0)** | 387 (41.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `meta-ai/fixres-resnext-101-wsl` | FixRes ResNeXt-101 WSL | T2 | `2019-06-14` | `scientific_domain` | `vision_cnn` | `L1_open_weights_restricted` | `Non-Commercial-Research` | 0.829B | — | — |

## Grounded Factual Overview

- **FixRes ResNeXt-101 WSL** (`meta-ai/fixres-resnext-101-wsl`): Data-augmentation is key to the training of neural networks for image classification. This paper first shows that existing augmentations induce a significant discrepancy between the typical size of the objects seen by the classifier at train and test time. We experimentally validate that, for a target test resolution, using a lower train resolution offers better classification at test time. We then propose a simple yet effective and efficient strategy to optimize the classifier performance when the train and tes...

## Empirical Evaluation Highlights

- **FixRes ResNeXt-101 WSL** (`meta-ai/fixres-resnext-101-wsl`): `bench/imagenet-1k`: **86.4** (2019-06-14)
