# Model soups: averaging weights of multiple fine-tuned models improves accuracy without increasing inference time

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-university-of-washington-vit-g-model-soup` |
| **Kind** | `paper` |
| **Authors / Organization** | University of Washington |
| **Published** | `2022-03-10` |
| **Canonical URL** | https://arxiv.org/abs/2203.05482 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `a8e3b8ea8689117ac7a325bbc43a3f11b7cfc09fbf3c02ea742d3a4e834de277` |
| **Scholarly Citations (OpenAlex CC0)** | 2,439 (839.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `university-of-washington/vit-g-model-soup` | ViT-G (model soup) | T2 | `2022-03-10` | `scientific_domain` | `vision_cnn` | `L1_open_weights_restricted` | `Non-Commercial-Research` | 1.843B | — | — |

## Grounded Factual Overview

- **ViT-G (model soup)** (`university-of-washington/vit-g-model-soup`): The conventional recipe for maximizing model accuracy is to (1) train multiple models with various hyperparameters and (2) pick the individual model which performs best on a held-out validation set, discarding the remainder. In this paper, we revisit the second step of this procedure in the context of fine-tuning large pre-trained models, where fine-tuned models often appear to lie in a single low error basin. We show that averaging the weights of multiple models fine-tuned with different hyperparameter configur...

## Training Compute & Token Budgets

- **ViT-G (model soup)** (`university-of-washington/vit-g-model-soup`): `3.40e+21 FLOP`
