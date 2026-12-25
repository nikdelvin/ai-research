# End-to-End Training of Multi-Document Reader and Retriever for Open-Domain Question Answering

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-academic-emdr` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Academic Institutions (Long Tail) |
| **Published** | `2021-06-09` |
| **Canonical URL** | https://arxiv.org/abs/2106.05346 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `12bbf3c055879d0f7566464c9d02269670930439c6ad4b839ed8e1629e319033` |
| **Scholarly Citations (OpenAlex CC0)** | 159 (23.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-academic/emdr` | EMDR | T2 | `2021-06-09` | `llm_text` | `dense` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 0.44B | — | — |

## Grounded Factual Overview

- **EMDR** (`other-academic/emdr`): We present an end-to-end differentiable training method for retrieval-augmented open-domain question answering systems that combine information from multiple retrieved documents when generating answers. We model retrieval decisions as latent variables over sets of relevant documents. Since marginalizing over sets of retrieved documents is computationally hard, we approximate this using an expectation-maximization algorithm. We iteratively estimate the value of our latent variable (the set of relevant documents f...

## Training Compute & Token Budgets

- **EMDR** (`other-academic/emdr`): `1.91e+21 FLOP` · `0.1716T tokens`
