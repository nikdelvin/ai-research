# Breaking the Activation Function Bottleneck through Adaptive Parameterization

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-academic-alstm-depth-2-plus-recurrentpolicy-wt2` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Academic Institutions (Long Tail) |
| **Published** | `2018-05-22` |
| **Canonical URL** | https://arxiv.org/abs/1805.08574 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `33d166ed5c3a1357677c04344c7c0a6c68f4c6a246cc05aea6caaf63047c4ad7` |
| **Scholarly Citations (OpenAlex CC0)** | 13 (1.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-academic/alstm-depth-2-plus-recurrentpolicy-wt2` | aLSTM(depth-2)+RecurrentPolicy (WT2) | T2 | `2018-05-22` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.032B | — | — |

## Grounded Factual Overview

- **aLSTM(depth-2)+RecurrentPolicy (WT2)** (`other-academic/alstm-depth-2-plus-recurrentpolicy-wt2`): Standard neural network architectures are non-linear only by virtue of a simple element-wise activation function, making them both brittle and excessively large. In this paper, we consider methods for making the feed-forward layer more flexible while preserving its basic structure. We develop simple drop-in replacements that learn to adapt their parameterization conditional on the input, thereby increasing statistical efficiency significantly. We present an adaptive LSTM that advances the state of the art for th...

## Training Compute & Token Budgets

- **aLSTM(depth-2)+RecurrentPolicy (WT2)** (`other-academic/alstm-depth-2-plus-recurrentpolicy-wt2`): `7.30e+16 FLOP` · `0.000002T tokens`
