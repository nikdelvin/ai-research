# Understanding Back-Translation at Scale

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-meta-ai-big-transformer-for-back-translation` |
| **Kind** | `paper` |
| **Authors / Organization** | Meta AI (Meta Platforms) |
| **Published** | `2018-08-28` |
| **Canonical URL** | https://arxiv.org/abs/1808.09381 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `91fa8783734548c6e47d09960ac7239d6fdbc1baca16ee234f3e621ffa5c48b3` |
| **Scholarly Citations (OpenAlex CC0)** | 370 (26.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `meta-ai/big-transformer-for-back-translation` | Big Transformer for Back-Translation | T2 | `2018-08-28` | `llm_text` | `encoder_decoder` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 0.21B | 512 | — |

## Grounded Factual Overview

- **Big Transformer for Back-Translation** (`meta-ai/big-transformer-for-back-translation`): An effective method to improve neural machine translation with monolingual data is to augment the parallel training corpus with back-translations of target language sentences. This work broadens the understanding of back-translation and investigates a number of methods to generate synthetic source sentences. We find that in all but resource poor settings back-translations obtained via sampling or noised beam outputs are most effective. Our analysis shows that sampling or noisy synthetic data gives a much stronge...

## Training Compute & Token Budgets

- **Big Transformer for Back-Translation** (`meta-ai/big-transformer-for-back-translation`): `4.78e+20 FLOP` · `0.00452T tokens`
