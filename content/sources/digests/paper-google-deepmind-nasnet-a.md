# Learning Transferable Architectures for Scalable Image Recognition

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-nasnet-a` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2017-07-21` |
| **Canonical URL** | https://arxiv.org/abs/1707.07012 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `b5953e8353d6a3f25c7708d0a92e442ed1d516533f2b554715a6f38a69b3b4d2` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/nasnet-a` | NASNet-A | T2 | `2017-07-21` | `scientific_domain` | `vision_cnn` | `L0_closed_api` | `Proprietary` | 0.089B | — | — |

## Grounded Factual Overview

- **NASNet-A** (`google-deepmind/nasnet-a`): Developing neural network image classification models often requires significant architecture engineering. In this paper, we study a method to learn the model architectures directly on the dataset of interest. As this approach is expensive when the dataset is large, we propose to search for an architectural building block on a small dataset and then transfer the block to a larger dataset. The key contribution of this work is the design of a new search space (the "NASNet search space") which enables transferabili...
