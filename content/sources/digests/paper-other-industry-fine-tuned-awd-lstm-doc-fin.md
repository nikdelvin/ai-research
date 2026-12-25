# Fine-tuning of Language Models with Discriminator

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-industry-fine-tuned-awd-lstm-doc-fin` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Industry Organizations (Long Tail) |
| **Published** | `2018-11-12` |
| **Canonical URL** | https://arxiv.org/abs/1811.04623 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `d7060e2aaeacd6ee44c3f8e6bacb36a394c4cd6e81e01677ccee4fb06621d870` |
| **Scholarly Citations (OpenAlex CC0)** | 2 (2.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-industry/fine-tuned-awd-lstm-doc-fin` | Fine-tuned-AWD-LSTM-DOC (fin) | T2 | `2018-11-12` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.046B | — | — |

## Grounded Factual Overview

- **Fine-tuned-AWD-LSTM-DOC (fin)** (`other-industry/fine-tuned-awd-lstm-doc-fin`): Cross-entropy loss is a common choice when it comes to multiclass classification tasks and language modeling in particular. Minimizing this loss results in language models of very good quality. We show that it is possible to fine-tune these models and make them perform even better if they are fine-tuned with sum of cross-entropy loss and reverse Kullback-Leibler divergence. The latter is estimated using discriminator network that we train in advance. During fine-tuning probabilities of rare words that are usuall...

## Training Compute & Token Budgets

- **Fine-tuned-AWD-LSTM-DOC (fin)** (`other-industry/fine-tuned-awd-lstm-doc-fin`): `5.19e+16 FLOP` · `0.00000104411T tokens`
