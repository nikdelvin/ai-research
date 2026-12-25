# An Analysis of Neural Language Modeling at Multiple Scales

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-salesforce-4-layer-qrnn-h-2500` |
| **Kind** | `paper` |
| **Authors / Organization** | Salesforce AI Research |
| **Published** | `2018-03-22` |
| **Canonical URL** | https://arxiv.org/abs/1803.08240 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `58d6841264cab655d5ce5fe8ff7a54ec431c4de1d5874b2b8bacf2d46159f096` |
| **Scholarly Citations (OpenAlex CC0)** | 209 (14.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `salesforce/4-layer-qrnn-h-2500` | 4 layer QRNN (h=2500) | T2 | `2018-03-22` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.151B | — | — |

## Grounded Factual Overview

- **4 layer QRNN (h=2500)** (`salesforce/4-layer-qrnn-h-2500`): Many of the leading approaches in language modeling introduce novel, complex and specialized architectures. We take existing state-of-the-art word level language models based on LSTMs and QRNNs and extend them to both larger vocabularies as well as character-level granularity. When properly tuned, LSTMs and QRNNs achieve state-of-the-art results on character-level (Penn Treebank, enwik8) and word-level (WikiText-103) datasets, respectively. Results are obtained in only 12 hours (WikiText-103) to 2 days (enwik8)...

## Training Compute & Token Budgets

- **4 layer QRNN (h=2500)** (`salesforce/4-layer-qrnn-h-2500`): `5.92e+17 FLOP` · `0.000103T tokens`
