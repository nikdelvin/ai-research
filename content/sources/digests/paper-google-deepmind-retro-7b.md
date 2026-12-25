# Improving language models by retrieving from trillions of tokens

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-retro-7b` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2022-02-07` |
| **Canonical URL** | https://arxiv.org/abs/2112.04426 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `065b73e64f82797a0a3f5a043c6b7fa69ea3a797e22a2b2cb7035d5058f4985a` |
| **Scholarly Citations (OpenAlex CC0)** | 2,373 (750.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/retro-7b` | RETRO-7B | T2 | `2022-02-07` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 7.5B | — | — |

## Grounded Factual Overview

- **RETRO-7B** (`google-deepmind/retro-7b`): We enhance auto-regressive language models by conditioning on document chunks retrieved from a large corpus, based on local similarity with preceding tokens. With a 2 trillion token database, our Retrieval-Enhanced Transformer (RETRO) obtains comparable performance to GPT-3 and Jurassic-1 on the Pile, despite using 25× fewer parameters. After fine-tuning, RETRO performance translates to downstream knowledge-intensive tasks such as question answering. RETRO combines a frozen Bert retriever, a differentiable encod...

## Training Compute & Token Budgets

- **RETRO-7B** (`google-deepmind/retro-7b`): `1.68e+22 FLOP` · `0.41943T tokens`
