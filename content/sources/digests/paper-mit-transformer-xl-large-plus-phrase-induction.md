# Improving Neural Language Models by Segmenting, Attending, and Predicting the Future

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-mit-transformer-xl-large-plus-phrase-induction` |
| **Kind** | `paper` |
| **Authors / Organization** | Massachusetts Institute of Technology (MIT) |
| **Published** | `2019-06-04` |
| **Canonical URL** | https://arxiv.org/abs/1906.01702 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `6efe203a27f031ca5d07dfcfa1a04027000e9149a758c12810ce13477bde5cb2` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `mit/transformer-xl-large-plus-phrase-induction` | Transformer-XL Large + Phrase Induction | T2 | `2019-06-04` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.257B | — | — |

## Grounded Factual Overview

- **Transformer-XL Large + Phrase Induction** (`mit/transformer-xl-large-plus-phrase-induction`): Common language models typically predict the next word given the context. In this work, we propose a method that improves language modeling by learning to align the given context and the following phrase. The model does not require any linguistic annotation of phrase segmentation. Instead, we define syntactic heights and phrase segmentation rules, enabling the model to automatically induce phrases, recognize their task-specific heads, and generate phrase embeddings in an unsupervised learning manner. Our method...

## Training Compute & Token Budgets

- **Transformer-XL Large + Phrase Induction** (`mit/transformer-xl-large-plus-phrase-induction`): `3.78e+20 FLOP` · `0.000103T tokens`
