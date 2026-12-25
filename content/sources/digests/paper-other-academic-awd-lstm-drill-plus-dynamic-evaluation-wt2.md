# Deep Residual Output Layers for Neural Language Generation

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-academic-awd-lstm-drill-plus-dynamic-evaluation-wt2` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Academic Institutions (Long Tail) |
| **Published** | `2019-05-14` |
| **Canonical URL** | https://arxiv.org/abs/1905.05513 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `108ea01ae53c0e6550dbb513325eb198d501971a061dfb860eb08d6f2b73f754` |
| **Scholarly Citations (OpenAlex CC0)** | 8 (1.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-academic/awd-lstm-drill-plus-dynamic-evaluation-wt2` | AWD-LSTM-DRILL + dynamic evaluation† (WT2) | T2 | `2019-05-14` | `llm_text` | `dense` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 0.034B | — | — |

## Grounded Factual Overview

- **AWD-LSTM-DRILL + dynamic evaluation† (WT2)** (`other-academic/awd-lstm-drill-plus-dynamic-evaluation-wt2`): Many tasks, including language generation, benefit from learning the structure of the output space, particularly when the space of output labels is large and the data is sparse. State-of-the-art neural language models indirectly capture the output space structure in their classifier weights since they lack parameter sharing across output labels. Learning shared output label mappings helps, but existing methods have limited expressivity and are prone to overfitting. In this paper, we investigate the usefulness of...

## Training Compute & Token Budgets

- **AWD-LSTM-DRILL + dynamic evaluation† (WT2)** (`other-academic/awd-lstm-drill-plus-dynamic-evaluation-wt2`): `4.08e+17 FLOP` · `0.000002T tokens`
