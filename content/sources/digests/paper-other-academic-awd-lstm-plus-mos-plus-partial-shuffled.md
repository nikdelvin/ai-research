# Improving Neural Language Modeling via Adversarial Training

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-academic-awd-lstm-plus-mos-plus-partial-shuffled` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Academic Institutions (Long Tail) |
| **Published** | `2019-06-10` |
| **Canonical URL** | https://arxiv.org/abs/1906.03805 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `1ddc9d6357d97ec997b882602e15fe63f1c24f838aabac1d1f6960834453a5b0` |
| **Scholarly Citations (OpenAlex CC0)** | 126 (11.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-academic/awd-lstm-plus-mos-plus-partial-shuffled` | AWD-LSTM + MoS + Partial Shuffled | T2 | `2019-06-10` | `llm_text` | `dense` | `L1_open_weights_restricted` | `Non-Commercial-Research` | 0.035B | — | — |

## Grounded Factual Overview

- **AWD-LSTM + MoS + Partial Shuffled** (`other-academic/awd-lstm-plus-mos-plus-partial-shuffled`): Recently, substantial progress has been made in language modeling by using deep neural networks. However, in practice, large scale neural language models have been shown to be prone to overfitting. In this paper, we present a simple yet highly effective adversarial training mechanism for regularizing neural language models. The idea is to introduce adversarial noise to the output embedding layer while training the models. We show that the optimal adversarial noise yields a simple closed-form solution, thus allow...

## Training Compute & Token Budgets

- **AWD-LSTM + MoS + Partial Shuffled** (`other-academic/awd-lstm-plus-mos-plus-partial-shuffled`): `3.15e+17 FLOP` · `0.000002T tokens`
