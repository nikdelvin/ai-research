# Generating Wikipedia by Summarizing Long Sequences

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-t-dmca` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2018-01-30` |
| **Canonical URL** | https://arxiv.org/abs/1801.10198 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `880dce25dcc7350f33cf099edd47fa821d2b24182877619cee947037930e9918` |
| **Scholarly Citations (OpenAlex CC0)** | 1,045 (88.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/t-dmca` | T-DMCA | T2 | `2018-01-30` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | — | — |

## Grounded Factual Overview

- **T-DMCA** (`google-deepmind/t-dmca`): We show that generating English Wikipedia articles can be approached as a multi- document summarization of source documents. We use extractive summarization to coarsely identify salient information and a neural abstractive model to generate the article. For the abstractive model, we introduce a decoder-only architecture that can scalably attend to very long sequences, much longer than typical encoder- decoder architectures used in sequence transduction. We show that this model can generate fluent, coherent multi...

## Training Compute & Token Budgets

- **T-DMCA** (`google-deepmind/t-dmca`): `0.014T tokens`
