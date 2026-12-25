# Time-aware Large Kernel Convolutions

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-academic-talk-convolution` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Academic Institutions (Long Tail) |
| **Published** | `2020-02-08` |
| **Canonical URL** | https://arxiv.org/abs/2002.03184 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `67f373ed4a97806564affbcdd2b366e57e8073bc0b26ce7c9c083490e4013393` |
| **Scholarly Citations (OpenAlex CC0)** | 30 (4.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-academic/talk-convolution` | TaLK Convolution | T2 | `2020-02-08` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.24B | — | — |

## Grounded Factual Overview

- **TaLK Convolution** (`other-academic/talk-convolution`): To date, most state-of-the-art sequence modeling architectures use attention to build generative models for language based tasks. Some of these models use all the available sequence tokens to generate an attention distribution which results in time complexity of O(n2). Alternatively, they utilize depthwise convolutions with softmax normalized kernels of size k acting as a limited-window self-attention, resulting in time complexity of O(k⋅n). In this paper, we introduce Time-aware Large Kernel (TaLK) Convolutions...

## Training Compute & Token Budgets

- **TaLK Convolution** (`other-academic/talk-convolution`): `2.70e+19 FLOP` · `0.000103T tokens`
