# Multi-Task Deep Neural Networks for Natural Language Understanding

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-microsoft-mt-dnn` |
| **Kind** | `paper` |
| **Authors / Organization** | Microsoft Corporation |
| **Published** | `2019-01-31` |
| **Canonical URL** | https://arxiv.org/abs/1901.11504 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `b475a9cb3d1118a50307ed842c919b9807bbd4dea2054e1766dc28d2df21e131` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `microsoft/mt-dnn` | MT-DNN | T2 | `2019-01-31` | `llm_text` | `dense` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 0.33B | — | — |

## Grounded Factual Overview

- **MT-DNN** (`microsoft/mt-dnn`): In this paper, we present a Multi-Task Deep Neural Network (MT-DNN) for learning representations across multiple natural language understanding (NLU) tasks. MT-DNN not only leverages large amounts of cross-task data, but also benefits from a regularization effect that leads to more general representations in order to adapt to new tasks and domains. MT-DNN extends the model proposed in Liu et al. (2015) by incorporating a pre-trained bidirectional transformer language model, known as BERT (Devlin et al., 2018). M...

## Training Compute & Token Budgets

- **MT-DNN** (`microsoft/mt-dnn`): `0.000001T tokens`
