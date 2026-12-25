# ST-MoE: Designing Stable and Transferable Sparse Expert Models

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-st-moe` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2022-02-17` |
| **Canonical URL** | https://arxiv.org/abs/2202.08906 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `f50d207135ac39ea9a8c868d1f516132cc07bf0229010ce7ff0086693ae77679` |
| **Scholarly Citations (OpenAlex CC0)** | 839 (312.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/st-moe` | ST-MoE | T2 | `2022-02-17` | `llm_text` | `moe` | `L0_closed_api` | `Proprietary` | 269B / 32B | 512 | — |

## Grounded Factual Overview

- **ST-MoE** (`google-deepmind/st-moe`): Scale has opened new frontiers in natural language processing -- but at a high cost. In response, Mixture-of-Experts (MoE) and Switch Transformers have been proposed as an energy efficient path to even larger and more capable language models. But advancing the state-of-the-art across a broad set of natural language tasks has been hindered by training instabilities and uncertain quality during fine-tuning. Our work focuses on these issues and acts as a design guide. We conclude by scaling a sparse model to 269B p...

## Training Compute & Token Budgets

- **ST-MoE** (`google-deepmind/st-moe`): `2.90e+23 FLOP` · `1.5T tokens`
