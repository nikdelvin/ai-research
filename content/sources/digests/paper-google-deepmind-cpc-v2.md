# Data-Efficient Image Recognition with Contrastive Predictive Coding

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-cpc-v2` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2019-05-22` |
| **Canonical URL** | https://arxiv.org/abs/1905.09272 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `3a38177e1dcfe199d82faca4e51137357d321d04054e4c9288baa004a0a76387` |
| **Scholarly Citations (OpenAlex CC0)** | 1,708 (146.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/cpc-v2` | CPC v2 | T2 | `2019-05-22` | `scientific_domain` | `dense` | `L0_closed_api` | `Proprietary` | 0.303B | — | — |

## Grounded Factual Overview

- **CPC v2** (`google-deepmind/cpc-v2`): Human observers can learn to recognize new categories of images from a handful of examples, yet doing so with artificial ones remains an open challenge. We hypothesize that data-efficient recognition is enabled by representations which make the variability in natural signals more predictable. We therefore revisit and improve Contrastive Predictive Coding, an unsupervised objective for learning such representations. This new implementation produces features which support state-of-the-art linear classification acc...
