# ERNIE-Doc: A Retrospective Long-Document Modeling Transformer

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-baidu-ernie-doc-247m` |
| **Kind** | `paper` |
| **Authors / Organization** | Baidu |
| **Published** | `2020-12-31` |
| **Canonical URL** | https://arxiv.org/abs/2012.15688 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `56e45831c79ec86b221d422e74d39786789873c3f80a36c8f83da54d7ec77954` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `baidu/ernie-doc-247m` | ERNIE-Doc (247M) | T2 | `2020-12-31` | `llm_text` | `dense` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 0.247B | — | — |

## Grounded Factual Overview

- **ERNIE-Doc (247M)** (`baidu/ernie-doc-247m`): Transformers are not suited for processing long documents, due to their quadratically increasing memory and time consumption. Simply truncating a long document or applying the sparse attention mechanism will incur the context fragmentation problem or lead to an inferior modeling capability against comparable model sizes. In this paper, we propose ERNIE-Doc, a document-level language pretraining model based on Recurrence Transformers. Two well-designed techniques, namely the retrospective feed mechanism and the e...

## Training Compute & Token Budgets

- **ERNIE-Doc (247M)** (`baidu/ernie-doc-247m`): `3.03e+19 FLOP` · `0.000103T tokens`
