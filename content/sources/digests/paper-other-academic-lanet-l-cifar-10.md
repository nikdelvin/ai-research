# Sample-Efficient Neural Architecture Search by Learning Action Space

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-academic-lanet-l-cifar-10` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Academic Institutions (Long Tail) |
| **Published** | `2019-06-17` |
| **Canonical URL** | https://arxiv.org/abs/1906.06832 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `684e2656f399b6e2f3985849290ce9b43f67fa3d58b7effc1a075f26be76eca8` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-academic/lanet-l-cifar-10` | LaNet-L (CIFAR-10) | T2 | `2019-06-17` | `scientific_domain` | `vision_cnn` | `L1_open_weights_restricted` | `Non-Commercial-Research` | 0.0441B | — | — |

## Grounded Factual Overview

- **LaNet-L (CIFAR-10)** (`other-academic/lanet-l-cifar-10`): Neural Architecture Search (NAS) has emerged as a promising technique for automatic neural network design. However, existing MCTS based NAS approaches often utilize manually designed action space, which is not directly related to the performance metric to be optimized (e.g., accuracy), leading to sample-inefficient explorations of architectures. To improve the sample efficiency, this paper proposes Latent Action Neural Architecture Search (LaNAS), which learns actions to recursively partition the search space in...
