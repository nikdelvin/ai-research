# Regularizing and Optimizing LSTM Language Models

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-salesforce-awd-lstm-3-layer-lstm-tied-plus-continuous-cache-pointer-wt2` |
| **Kind** | `paper` |
| **Authors / Organization** | Salesforce AI Research |
| **Published** | `2017-08-07` |
| **Canonical URL** | https://arxiv.org/abs/1708.02182 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `18cdb04887cbf96bd527ed15b3b2d6f37b9ec722d0540c0e5d0e81017bd6875d` |
| **Scholarly Citations (OpenAlex CC0)** | 1,228 (65.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `salesforce/awd-lstm-3-layer-lstm-tied-plus-continuous-cache-pointer-wt2` | AWD-LSTM - 3-layer LSTM (tied) + continuous cache pointer (WT2) | T2 | `2017-08-07` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.033B | — | — |

## Grounded Factual Overview

- **AWD-LSTM - 3-layer LSTM (tied) + continuous cache pointer (WT2)** (`salesforce/awd-lstm-3-layer-lstm-tied-plus-continuous-cache-pointer-wt2`): Recurrent neural networks (RNNs), such as long short-term memory networks (LSTMs), serve as a fundamental building block for many sequence learning tasks, including machine translation, language modeling, and question answering. In this paper, we consider the specific problem of word-level language modeling and investigate strategies for regularizing and optimizing LSTM-based models. We propose the weight-dropped LSTM which uses DropConnect on hidden-to-hidden weights as a form of recurrent regularization. Furth...

## Training Compute & Token Budgets

- **AWD-LSTM - 3-layer LSTM (tied) + continuous cache pointer (WT2)** (`salesforce/awd-lstm-3-layer-lstm-tied-plus-continuous-cache-pointer-wt2`): `2.97e+17 FLOP` · `0.000002T tokens`
