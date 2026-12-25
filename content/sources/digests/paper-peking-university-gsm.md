# Gated Self-Matching Networks for Reading Comprehension and Question Answering

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-peking-university-gsm` |
| **Kind** | `paper` |
| **Authors / Organization** | Peking University |
| **Published** | `2017-07-30` |
| **Canonical URL** | https://aclanthology.org/P17-1018/ |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `5515d2cf101c2928361dcb2a3c42e041ebb8c21ced7ef91e968a2e6cf02d4cb1` |
| **Scholarly Citations (OpenAlex CC0)** | 724 (8.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `peking-university/gsm` | GSM | T2 | `2017-07-30` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | — | — |

## Grounded Factual Overview

- **GSM** (`peking-university/gsm`): In this paper, we present the gated self-matching networks for reading comprehension style question answering, which aims to answer questions from a given passage. We first match the question and passage with gated attention-based recurrent networks to obtain the question-aware passage representation. Then we propose a self-matching attention mechanism to refine the representation by matching the passage against itself, which effectively encodes information from the whole passage. We finally employ the pointer n...

## Training Compute & Token Budgets

- **GSM** (`peking-university/gsm`): `2.1557e-7T tokens`
