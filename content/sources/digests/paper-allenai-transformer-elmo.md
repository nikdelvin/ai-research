# Dissecting Contextual Word Embeddings: Architecture and Representation

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-allenai-transformer-elmo` |
| **Kind** | `paper` |
| **Authors / Organization** | Allen Institute for AI (Ai2) |
| **Published** | `2019-01-01` |
| **Canonical URL** | https://www.semanticscholar.org/paper/Dissecting-Contextual-Word-Embeddings%3A-Architecture-Peters-Neumann/ac11062f1f368d97f4c826c317bf50dcc13fdb59 |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `c74a06d1a8698bf909833897d2b6e3f65cebaea1375afb535bb086fa3cff3f35` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `allenai/transformer-elmo` | Transformer ELMo | T2 | `2019-01-01` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.056B | — | — |

## Grounded Factual Overview

- **Transformer ELMo** (`allenai/transformer-elmo`): Contextual word representations derived from pre-trained bidirectional language models (biLMs) have recently been shown to provide significant improvements to the state of the art for a wide range of NLP tasks. However, many questions remain as to how and why these models are so effective. In this paper, we present a detailed empirical study of how the choice of neural architecture (e.g. LSTM, CNN, or self attention) influences both end task accuracy and qualitative properties of the representations that are lea...

## Training Compute & Token Budgets

- **Transformer ELMo** (`allenai/transformer-elmo`): `0.002T tokens`
