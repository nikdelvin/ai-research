# Dynamic Evaluation of Transformer Language Models

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-university-of-edinburgh-transformer-xl-plus-rms-dynamic-eval` |
| **Kind** | `paper` |
| **Authors / Organization** | University of Edinburgh |
| **Published** | `2019-04-17` |
| **Canonical URL** | https://arxiv.org/abs/1904.08378 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `bac07d733712e4ecc89634b39c0698f92d34063752a606fc47920f9fdebd0852` |
| **Scholarly Citations (OpenAlex CC0)** | 61 (9.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `university-of-edinburgh/transformer-xl-plus-rms-dynamic-eval` | Transformer-XL + RMS dynamic eval | T2 | `2019-04-17` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.257B | — | — |

## Grounded Factual Overview

- **Transformer-XL + RMS dynamic eval** (`university-of-edinburgh/transformer-xl-plus-rms-dynamic-eval`): This research note combines two methods that have recently improved the state of the art in language modeling: Transformers and dynamic evaluation. Transformers use stacked layers of self-attention that allow them to capture long range dependencies in sequential data. Dynamic evaluation fits models to the recent sequence history, allowing them to assign higher probabilities to re-occurring sequential patterns. By applying dynamic evaluation to Transformer-XL models, we improve the state of the art on enwik8 from...

## Training Compute & Token Budgets

- **Transformer-XL + RMS dynamic eval** (`university-of-edinburgh/transformer-xl-plus-rms-dynamic-eval`): `0.000103T tokens`
