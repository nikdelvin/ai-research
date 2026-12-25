# Input-to-Output Gate to Improve RNN Language Models

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-industry-awd-lstm-plus-wt-plus-cache-plus-iog-wt2` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Industry Organizations (Long Tail) |
| **Published** | `2017-09-26` |
| **Canonical URL** | https://arxiv.org/abs/1709.08907 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `741b207cd0bdf5dfd3bdae7fed1b206a3c9410b40bf2f1b432d924cde2ff7c93` |
| **Scholarly Citations (OpenAlex CC0)** | 7 (1.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-industry/awd-lstm-plus-wt-plus-cache-plus-iog-wt2` | AWD-LSTM+WT+Cache+IOG (WT2) | T2 | `2017-09-26` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.053B | — | — |

## Grounded Factual Overview

- **AWD-LSTM+WT+Cache+IOG (WT2)** (`other-industry/awd-lstm-plus-wt-plus-cache-plus-iog-wt2`): This paper proposes a reinforcing method that refines the output layers of existing Recurrent Neural Network (RNN) language models. We refer to our proposed method as Input-to-Output Gate (IOG). IOG has an extremely simple structure, and thus, can be easily combined with any RNN language models. Our experiments on the Penn Treebank and WikiText-2 datasets demonstrate that IOG consistently boosts the performance of several different types of current topline RNN language models.

## Training Compute & Token Budgets

- **AWD-LSTM+WT+Cache+IOG (WT2)** (`other-industry/awd-lstm-plus-wt-plus-cache-plus-iog-wt2`): `3.18e+15 FLOP` · `0.000002T tokens`
