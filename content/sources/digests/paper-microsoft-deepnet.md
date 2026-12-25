# DeepNet: Scaling Transformers to 1,000 Layers

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-microsoft-deepnet` |
| **Kind** | `paper` |
| **Authors / Organization** | Microsoft Corporation |
| **Published** | `2022-03-01` |
| **Canonical URL** | https://arxiv.org/abs/2203.00555 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `6fdc97bf8858b445a162c40bc498581154f266df2ade96767f33e283f8c00609` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `microsoft/deepnet` | DeepNet | T2 | `2022-03-01` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 3.2B | — | — |

## Grounded Factual Overview

- **DeepNet** (`microsoft/deepnet`): In this paper, we propose a simple yet effective method to stabilize extremely deep Transformers. Specifically, we introduce a new normalization function (DeepNorm) to modify the residual connection in Transformer, accompanying with theoretically derived initialization. In-depth theoretical analysis shows that model updates can be bounded in a stable way. The proposed method combines the best of two worlds, i.e., good performance of Post-LN and stable training of Pre-LN, making DeepNorm a preferred alternative....

## Training Compute & Token Budgets

- **DeepNet** (`microsoft/deepnet`): `0.27263T tokens`
