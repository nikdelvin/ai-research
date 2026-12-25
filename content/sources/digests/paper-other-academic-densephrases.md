# Learning Dense Representations of Phrases at Scale

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-academic-densephrases` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Academic Institutions (Long Tail) |
| **Published** | `2020-12-23` |
| **Canonical URL** | https://arxiv.org/abs/2012.12624 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `1b396419d763c4d25a108025f2eaa82bcb0233c7b3b645bc36d383041105739c` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-academic/densephrases` | DensePhrases | T2 | `2020-12-23` | `llm_text` | `encoder_only` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 0.11B | 512 | — |

## Grounded Factual Overview

- **DensePhrases** (`other-academic/densephrases`): Open-domain question answering can be reformulated as a phrase retrieval problem, without the need for processing documents on-demand during inference (Seo et al., 2019). However, current phrase retrieval models heavily depend on sparse representations and still underperform retriever-reader approaches. In this work, we show for the first time that we can learn dense representations of phrases alone that achieve much stronger performance in open-domain QA. We present an effective method to learn phrase represent...

## Training Compute & Token Budgets

- **DensePhrases** (`other-academic/densephrases`): `2.10e+18 FLOP` · `0.000058T tokens`
