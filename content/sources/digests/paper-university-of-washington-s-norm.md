# Simple and Effective Multi-Paragraph Reading Comprehension

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-university-of-washington-s-norm` |
| **Kind** | `paper` |
| **Authors / Organization** | University of Washington |
| **Published** | `2017-10-29` |
| **Canonical URL** | https://arxiv.org/abs/1710.10723 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `acd60bcc712b54a70189032501c08de53418a4cb6f83b9ef0295df1000283195` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `university-of-washington/s-norm` | S-Norm | T2 | `2017-10-29` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | — | — |

## Grounded Factual Overview

- **S-Norm** (`university-of-washington/s-norm`): We consider the problem of adapting neural paragraph-level question answering models to the case where entire documents are given as input. Our proposed solution trains models to produce well calibrated confidence scores for their results on individual paragraphs. We sample multiple paragraphs from the documents during training, and use a shared-normalization training objective that encourages the model to produce globally correct output. We combine this method with a state-of-the-art pipeline for training model...

## Training Compute & Token Budgets

- **S-Norm** (`university-of-washington/s-norm`): `0.00000106T tokens`
