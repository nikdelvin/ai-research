# Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-academic-moe-multi` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Academic Institutions (Long Tail) |
| **Published** | `2017-01-23` |
| **Canonical URL** | https://arxiv.org/abs/1701.06538 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `dc3a8e3a3de7cc5ad3e2fe748a725d05ceabeb14c3ae895dda7ba1af8e145b57` |
| **Scholarly Citations (OpenAlex CC0)** | 8,249 (3046.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-academic/moe-multi` | MoE-Multi | T2 | `2017-01-23` | `llm_text` | `moe` | `L0_closed_api` | `Proprietary` | 8.7B | — | — |

## Grounded Factual Overview

- **MoE-Multi** (`other-academic/moe-multi`): The capacity of a neural network to absorb information is limited by its number of parameters. Conditional computation, where parts of the network are active on a per-example basis, has been proposed in theory as a way of dramatically increasing model capacity without a proportional increase in computation. In practice, however, there are significant algorithmic and performance challenges. In this work, we address these challenges and finally realize the promise of conditional computation, achieving greater than...

## Training Compute & Token Budgets

- **MoE-Multi** (`other-academic/moe-multi`): `9.39e+19 FLOP` · `0.087T tokens`
