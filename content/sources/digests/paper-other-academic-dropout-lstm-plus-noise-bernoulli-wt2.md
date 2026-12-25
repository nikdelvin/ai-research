# Noisin: Unbiased Regularization for Recurrent Neural Networks

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-academic-dropout-lstm-plus-noise-bernoulli-wt2` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Academic Institutions (Long Tail) |
| **Published** | `2018-05-03` |
| **Canonical URL** | https://arxiv.org/abs/1805.01500 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `b8c9e1e68020edcfa5e5934441c371a7f6bf058ffe54a2a4d8c07ee87c736f97` |
| **Scholarly Citations (OpenAlex CC0)** | 31 (3.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-academic/dropout-lstm-plus-noise-bernoulli-wt2` | Dropout-LSTM+Noise(Bernoulli) (WT2) | T2 | `2018-05-03` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.051B | — | — |

## Grounded Factual Overview

- **Dropout-LSTM+Noise(Bernoulli) (WT2)** (`other-academic/dropout-lstm-plus-noise-bernoulli-wt2`): Recurrent neural networks (RNNs) are powerful models of sequential data. They have been successfully used in domains such as text and speech. However, RNNs are susceptible to overfitting; regularization is important. In this paper we develop Noisin, a new method for regularizing RNNs. Noisin injects random noise into the hidden states of the RNN and then maximizes the corresponding marginal likelihood of the data. We show how Noisin applies to any RNN and we study many different types of noise. Noisin is unbiase...

## Training Compute & Token Budgets

- **Dropout-LSTM+Noise(Bernoulli) (WT2)** (`other-academic/dropout-lstm-plus-noise-bernoulli-wt2`): `1.27e+17 FLOP` · `0.000002T tokens`
