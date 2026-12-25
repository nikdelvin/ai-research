# Simple Recurrent Units for Highly Parallelizable Recurrence

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-industry-transformer-plus-simple-recurrent-unit` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Industry Organizations (Long Tail) |
| **Published** | `2018-09-17` |
| **Canonical URL** | https://arxiv.org/abs/1709.02755 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `b17c2400a90bbdf27e69cd60e6dceab516201877a0e3b25c8c27bd729769fda9` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-industry/transformer-plus-simple-recurrent-unit` | Transformer + Simple Recurrent Unit | T2 | `2018-09-17` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.09B | — | — |

## Grounded Factual Overview

- **Transformer + Simple Recurrent Unit** (`other-industry/transformer-plus-simple-recurrent-unit`): Common recurrent neural architectures scale poorly due to the intrinsic difficulty in parallelizing their state computations. In this work, we propose the Simple Recurrent Unit (SRU), a light recurrent unit that balances model capacity and scalability. SRU is designed to provide expressive recurrence, enable highly parallelized implementation, and comes with careful initialization to facilitate training of deep models. We demonstrate the effectiveness of SRU on multiple NLP tasks. SRU achieves 5--9x speed-up ove...

## Training Compute & Token Budgets

- **Transformer + Simple Recurrent Unit** (`other-industry/transformer-plus-simple-recurrent-unit`): `1.10e+19 FLOP` · `0.0001125T tokens`
