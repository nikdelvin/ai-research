# Language Models with Transformers

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-amazon-bert-large-cas-ptb-plus-wt2-plus-wt103` |
| **Kind** | `paper` |
| **Authors / Organization** | Amazon.com, Inc. (AWS) |
| **Published** | `2019-04-20` |
| **Canonical URL** | https://arxiv.org/abs/1904.09408 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `554917369ed80b364c9c266579d991dec0caaee03d1bc5676d3fb8ad23f2cfd4` |
| **Scholarly Citations (OpenAlex CC0)** | 197 (25.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `amazon/bert-large-cas-ptb-plus-wt2-plus-wt103` | BERT-Large-CAS (PTB+WT2+WT103) | T2 | `2019-04-20` | `llm_text` | `encoder_only` | `L0_closed_api` | `Proprietary` | 0.395B | — | — |

## Grounded Factual Overview

- **BERT-Large-CAS (PTB+WT2+WT103)** (`amazon/bert-large-cas-ptb-plus-wt2-plus-wt103`): The Transformer architecture is superior to RNN-based models in computational efficiency. Recently, GPT and BERT demonstrate the efficacy of Transformer models on various NLP tasks using pre-trained language models on large-scale corpora. Surprisingly, these Transformer architectures are suboptimal for language model itself. Neither self-attention nor the positional encoding in the Transformer is able to efficiently incorporate the word-level sequential context crucial to language modeling. In this paper, we exp...

## Training Compute & Token Budgets

- **BERT-Large-CAS (PTB+WT2+WT103)** (`amazon/bert-large-cas-ptb-plus-wt2-plus-wt103`): `1.54e+20 FLOP` · `0.0013T tokens`
