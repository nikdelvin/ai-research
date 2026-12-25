# Improving Transformer Models by Reordering their Sublayers

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-allenai-sandwich-transformer` |
| **Kind** | `paper` |
| **Authors / Organization** | Allen Institute for AI (Ai2) |
| **Published** | `2019-11-10` |
| **Canonical URL** | https://arxiv.org/abs/1911.03864 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `066ffabd4fcee50b884bd4fb0d80f4b3efab4c520ef623801e6e49906fd6fa07` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `allenai/sandwich-transformer` | Sandwich Transformer | T2 | `2019-11-10` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.209B | — | — |

## Grounded Factual Overview

- **Sandwich Transformer** (`allenai/sandwich-transformer`): Multilayer transformer networks consist of interleaved self-attention and feedforward sublayers. Could ordering the sublayers in a different pattern lead to better performance? We generate randomly ordered transformers and train them with the language modeling objective. We observe that some of these models are able to achieve better performance than the interleaved baseline, and that those successful variants tend to have more self-attention at the bottom and more feedforward sublayers at the top. We propose a...

## Training Compute & Token Budgets

- **Sandwich Transformer** (`allenai/sandwich-transformer`): `2.35e+19 FLOP` · `0.0007T tokens`
