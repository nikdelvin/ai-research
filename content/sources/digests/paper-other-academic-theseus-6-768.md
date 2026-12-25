# BERT-of-Theseus: Compressing BERT by Progressive Module Replacing

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-academic-theseus-6-768` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Academic Institutions (Long Tail) |
| **Published** | `2020-02-07` |
| **Canonical URL** | https://arxiv.org/abs/2002.02925 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `a6d87f83ae8f5a88e90c1e99e4b908a2cad46563ad6a0d94e582ae1583a3b756` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-academic/theseus-6-768` | Theseus 6/768 | T2 | `2020-02-07` | `llm_text` | `dense` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 0.066B | — | — |

## Grounded Factual Overview

- **Theseus 6/768** (`other-academic/theseus-6-768`): In this paper, we propose a novel model compression approach to effectively compress BERT by progressive module replacing. Our approach first divides the original BERT into several modules and builds their compact substitutes. Then, we randomly replace the original modules with their substitutes to train the compact modules to mimic the behavior of the original modules. We progressively increase the probability of replacement through the training. In this way, our approach brings a deeper level of interaction be...

## Training Compute & Token Budgets

- **Theseus 6/768** (`other-academic/theseus-6-768`): `3.93e-7T tokens`
