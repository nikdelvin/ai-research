# Transcending Scaling Laws with 0.1% Extra Compute

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-u-palm-540b` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2022-10-20` |
| **Canonical URL** | https://arxiv.org/abs/2210.11399 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `8175ba8551848fdc5a2ee38a0afdadb09e9e1c3f7c74bbc7c535e72999087afe` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/u-palm-540b` | U-PaLM (540B) | T2 | `2022-10-20` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 540B | 2k | — |

## Grounded Factual Overview

- **U-PaLM (540B)** (`google-deepmind/u-palm-540b`): Scaling language models improves performance but comes with significant computational costs. This paper proposes UL2R, a method that substantially improves existing language models and their scaling curves with a relatively tiny amount of extra compute. The key idea is to continue training a state-of-the-art large language model (e.g., PaLM) on a few more steps with UL2's mixture-of-denoiser objective. We show that, with almost negligible extra computational costs and no new sources of data, we are able to subst...

## Training Compute & Token Budgets

- **U-PaLM (540B)** (`google-deepmind/u-palm-540b`): `2.53e+24 FLOP` · `0.0013T tokens`
