# Breaking the Softmax Bottleneck: A High-Rank RNN Language Model

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-cmu-awd-lstm-mos-plus-dynamic-evaluation-wt2-2017` |
| **Kind** | `paper` |
| **Authors / Organization** | Carnegie Mellon University (CMU) |
| **Published** | `2017-11-10` |
| **Canonical URL** | https://arxiv.org/abs/1711.03953 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `61767bc8de131c9bea03e4b9b8a698ca20d74873cdee937262d05e8b84891e57` |
| **Scholarly Citations (OpenAlex CC0)** | 497 (62.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `cmu/awd-lstm-mos-plus-dynamic-evaluation-wt2-2017` | AWD-LSTM-MoS + dynamic evaluation (WT2, 2017) | T2 | `2017-11-10` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.035B | — | — |

## Grounded Factual Overview

- **AWD-LSTM-MoS + dynamic evaluation (WT2, 2017)** (`cmu/awd-lstm-mos-plus-dynamic-evaluation-wt2-2017`): We formulate language modeling as a matrix factorization problem, and show that the expressiveness of Softmax-based models (including the majority of neural language models) is limited by a Softmax bottleneck. Given that natural language is highly context-dependent, this further implies that in practice Softmax with distributed word embeddings does not have enough capacity to model natural language. We propose a simple and effective method to address this issue, and improve the state-of-the-art perplexities on P...

## Training Compute & Token Budgets

- **AWD-LSTM-MoS + dynamic evaluation (WT2, 2017)** (`cmu/awd-lstm-mos-plus-dynamic-evaluation-wt2-2017`): `3.36e+18 FLOP` · `0.000002T tokens`
