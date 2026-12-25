# Deep contextualized word representations

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-university-of-washington-elmo` |
| **Kind** | `paper` |
| **Authors / Organization** | University of Washington |
| **Published** | `2018-02-01` |
| **Canonical URL** | https://arxiv.org/abs/1802.05365 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `ab270d02daae0c85b926085ac7326007f71b8ab176acc523c8042401230e15da` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `university-of-washington/elmo` | ELMo | T2 | `2018-02-01` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.094B | — | — |

## Grounded Factual Overview

- **ELMo** (`university-of-washington/elmo`): We introduce a new type of deep contextualized word representation that models both (1) complex characteristics of word use (e.g., syntax and semantics), and (2) how these uses vary across linguistic contexts (i.e., to model polysemy). Our word vectors are learned functions of the internal states of a deep bidirectional language model (biLM), which is pre-trained on a large text corpus. We show that these representations can be easily added to existing models and significantly improve the state of the art across...

## Training Compute & Token Budgets

- **ELMo** (`university-of-washington/elmo`): `3.30e+15 FLOP` · `0.002T tokens`
