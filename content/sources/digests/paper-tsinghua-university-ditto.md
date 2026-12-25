# Learning to Break the Loop: Analyzing and Mitigating Repetitions for Neural Text Generation

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-tsinghua-university-ditto` |
| **Kind** | `paper` |
| **Authors / Organization** | Tsinghua University |
| **Published** | `2022-06-06` |
| **Canonical URL** | https://arxiv.org/abs/2206.02369 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `db6c1da130f013ae951a9a39dc18708cbf56012c820eedcde7dd9716f6ce3ff7` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `tsinghua-university/ditto` | DITTO | T2 | `2022-06-06` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.75B | — | — |

## Grounded Factual Overview

- **DITTO** (`tsinghua-university/ditto`): While large-scale neural language models, such as GPT2 and BART, have achieved impressive results on various text generation tasks, they tend to get stuck in undesirable sentence-level loops with maximization-based decoding algorithms (\textit{e.g.}, greedy search). This phenomenon is counter-intuitive since there are few consecutive sentence-level repetitions in human corpora (e.g., 0.02\% in Wikitext-103). To investigate the underlying reasons for generating consecutive sentence-level repetitions, we study the...

## Training Compute & Token Budgets

- **DITTO** (`tsinghua-university/ditto`): `3.32e+18 FLOP` · `0.000103T tokens`
