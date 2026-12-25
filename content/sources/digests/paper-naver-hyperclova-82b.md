# What Changes Can Large-scale Language Models Bring? Intensive Study on HyperCLOVA: Billions-scale Korean Generative Pretrained Transformers

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-naver-hyperclova-82b` |
| **Kind** | `paper` |
| **Authors / Organization** | NAVER Cloud / AI Lab |
| **Published** | `2021-09-10` |
| **Canonical URL** | https://arxiv.org/abs/2109.04650 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `45c44124f69f7a531d21e5577446a66903d44015596be19f1f71d35d1573e532` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `naver/hyperclova-82b` | HyperCLOVA 82B | T2 | `2021-09-10` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 82B | 2k | — |

## Grounded Factual Overview

- **HyperCLOVA 82B** (`naver/hyperclova-82b`): GPT-3 shows remarkable in-context learning ability of large-scale language models (LMs) trained on hundreds of billion scale data. Here we address some remaining issues less reported by the GPT-3 paper, such as a non-English LM, the performances of different sized models, and the effect of recently introduced prompt optimization on in-context learning. To achieve this, we introduce HyperCLOVA, a Korean variant of 82B GPT-3 trained on a Korean-centric corpus of 560B tokens. Enhanced by our Korean-specific tokeniz...

## Training Compute & Token Budgets

- **HyperCLOVA 82B** (`naver/hyperclova-82b`): `1.48e+23 FLOP` · `0.3T tokens`
