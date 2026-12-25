# Consistency Trajectory Models: Learning Probability Flow ODE Trajectory of Diffusion

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-stanford-university-ctm-cifar-10` |
| **Kind** | `paper` |
| **Authors / Organization** | Stanford University |
| **Published** | `2023-10-01` |
| **Canonical URL** | https://arxiv.org/abs/2310.02279 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `6ba916dbde8a8eda92900c7c0b2c492f884e0171f1e41373553fd8573905d0ca` |
| **Scholarly Citations (OpenAlex CC0)** | 569 (241.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `stanford-university/ctm-cifar-10` | CTM (CIFAR-10) | T2 | `2023-10-01` | `diffusion_media` | `diffusion` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | — | — | — |

## Grounded Factual Overview

- **CTM (CIFAR-10)** (`stanford-university/ctm-cifar-10`): Consistency Models (CM) (Song et al., 2023) accelerate score-based diffusion model sampling at the cost of sample quality but lack a natural way to trade-off quality for speed. To address this limitation, we propose Consistency Trajectory Model (CTM), a generalization encompassing CM and score-based models as special cases. CTM trains a single neural network that can -- in a single forward pass -- output scores (i.e., gradients of log-density) and enables unrestricted traversal between any initial and final time...
