# PanGu-Σ: Towards Trillion Parameter Language Model with Sparse Heterogeneous Computing

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-huawei-pangu` |
| **Kind** | `paper` |
| **Authors / Organization** | Huawei (Noah's Ark Lab) |
| **Published** | `2023-03-20` |
| **Canonical URL** | https://arxiv.org/abs/2303.10845 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `ad7bf05549f48e3b3227644f99d0b649e7c6921196ebd51b8c1aeb6f924b5347` |
| **Scholarly Citations (OpenAlex CC0)** | 157 (45.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `huawei/pangu` | PanGu-Σ | T2 | `2023-03-20` | `llm_text` | `moe` | `L0_closed_api` | `Proprietary` | 1085B | — | — |

## Grounded Factual Overview

- **PanGu-Σ** (`huawei/pangu`): The scaling of large language models has greatly improved natural language understanding, generation, and reasoning. In this work, we develop a system that trained a trillion-parameter language model on a cluster of Ascend 910 AI processors and MindSpore framework, and present the language model with 1.085T parameters named PanGu-{\Sigma}. With parameter inherent from PanGu-{\alpha}, we extend the dense Transformer model to sparse one with Random Routed Experts (RRE), and efficiently train the model over 329B to...

## Training Compute & Token Budgets

- **PanGu-Σ** (`huawei/pangu`): `4.67e+23 FLOP` · `0.329T tokens`
