# Scalable Language Modeling: WikiText-103 on a Single GPU in 12 hours

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-lab-blog-salesforce-qrnn` |
| **Kind** | `lab_blog` |
| **Authors / Organization** | Salesforce AI Research |
| **Published** | `2018-02-01` |
| **Canonical URL** | https://mlsys.org/Conferences/doc/2018/50.pdf |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `1a5ff883155bcbb0889a7a9ebf6f251adf7c3b012105366e1d473557e79f830f` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `salesforce/qrnn` | QRNN | T2 | `2018-02-01` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.135B | — | — |

## Grounded Factual Overview

- **QRNN** (`salesforce/qrnn`): Word-level language modeling (WLM) is one the foundational tasks of unsupervised natural language processing. Most modern architectures for WLM use several LSTM layers, followed by a softmax layer. Even with larger batch sizes and a multi-GPU setup, training of these networks on large-vocabulary corpora is slow due to increased computation involving the softmax and the high cost of recurrence computation. We propose a model architecture and training strategy that enables us to achieve state-of-the-art performanc...

## Training Compute & Token Budgets

- **QRNN** (`salesforce/qrnn`): `6.89e+17 FLOP` · `0.000103T tokens`
