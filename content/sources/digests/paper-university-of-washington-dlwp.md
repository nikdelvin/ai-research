# Sub-seasonal forecasting with a large ensemble of deep-learning weather prediction models

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-university-of-washington-dlwp` |
| **Kind** | `paper` |
| **Authors / Organization** | University of Washington |
| **Published** | `2021-02-09` |
| **Canonical URL** | https://arxiv.org/abs/2102.05107 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `59fd6e0e4b6187c074552391cc415f859651b1a11bea7f3c2225c77f084620bf` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `university-of-washington/dlwp` | DLWP | T2 | `2021-02-09` | `scientific_domain` | `dense` | `L0_closed_api` | `Proprietary` | 0.00267638B | — | — |

## Grounded Factual Overview

- **DLWP** (`university-of-washington/dlwp`): We present an ensemble prediction system using a Deep Learning Weather Prediction (DLWP) model that recursively predicts key atmospheric variables with six-hour time resolution. This model uses convolutional neural networks (CNNs) on a cubed sphere grid to produce global forecasts. The approach is computationally efficient, requiring just three minutes on a single GPU to produce a 320-member set of six-week forecasts at 1.4° resolution. Ensemble spread is primarily produced by randomizing the CNN training proces...

## Training Compute & Token Budgets

- **DLWP** (`university-of-washington/dlwp`): `5.68e+18 FLOP`
