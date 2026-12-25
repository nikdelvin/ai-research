# Information-Weighted Neural Cache Language Models for ASR

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-academic-lstm-plus-neuralcache` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Academic Institutions (Long Tail) |
| **Published** | `2018-09-24` |
| **Canonical URL** | https://arxiv.org/abs/1809.08826 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `e5dc3f4d7b0e0c5b423e1cb268157fc46c02f30ea43cfbeae99a5c3b2370defa` |
| **Scholarly Citations (OpenAlex CC0)** | 0 (0.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-academic/lstm-plus-neuralcache` | LSTM+NeuralCache | T2 | `2018-09-24` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.0021B | — | — |

## Grounded Factual Overview

- **LSTM+NeuralCache** (`other-academic/lstm-plus-neuralcache`): Neural cache language models (LMs) extend the idea of regular cache language models by making the cache probability dependent on the similarity between the current context and the context of the words in the cache. We make an extensive comparison of 'regular' cache models with neural cache models, both in terms of perplexity and WER after rescoring first-pass ASR results. Furthermore, we propose two extensions to this neural cache model that make use of the content value/information weight of the word: firstly,...

## Training Compute & Token Budgets

- **LSTM+NeuralCache** (`other-academic/lstm-plus-neuralcache`): `9.83e+14 FLOP` · `0.000002T tokens`
