# Circling Back to Recurrent Models of Language

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-mogrifier-rlstm-wt2` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2022-11-03` |
| **Canonical URL** | https://arxiv.org/abs/2211.01848 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `ff9b8ae9c5dcc85b5d4832789c370c1fcd7477626b10f4466b61e10897673ce1` |
| **Scholarly Citations (OpenAlex CC0)** | 2 (2.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/mogrifier-rlstm-wt2` | Mogrifier RLSTM (WT2) | T2 | `2022-11-03` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.035B | — | — |

## Grounded Factual Overview

- **Mogrifier RLSTM (WT2)** (`google-deepmind/mogrifier-rlstm-wt2`): Just because some purely recurrent models suffer from being hard to optimize and inefficient on today's hardware, they are not necessarily bad models of language. We demonstrate this by the extent to which these models can still be improved by a combination of a slightly better recurrent cell, architecture, objective, as well as optimization. In the process, we establish a new state of the art for language modelling on small datasets and on Enwik8 with dynamic evaluation.

## Training Compute & Token Budgets

- **Mogrifier RLSTM (WT2)** (`google-deepmind/mogrifier-rlstm-wt2`): `1.40e+17 FLOP` · `0.00000266667T tokens`
