# AudioLM: a Language Modeling Approach to Audio Generation

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-audiolm` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2023-07-26` |
| **Canonical URL** | https://arxiv.org/abs/2209.03143 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `bea911ae433cf2847abf483d7329c5ea5c3e9825750f79d729b834357af1a798` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/audiolm` | AudioLM | T2 | `2023-07-26` | `diffusion_media` | `dense` | `L0_closed_api` | `Proprietary` | 1.5B | — | — |

## Grounded Factual Overview

- **AudioLM** (`google-deepmind/audiolm`): We introduce AudioLM, a framework for high-quality audio generation with long-term consistency. AudioLM maps the input audio to a sequence of discrete tokens and casts audio generation as a language modeling task in this representation space. We show how existing audio tokenizers provide different trade-offs between reconstruction quality and long-term structure, and we propose a hybrid tokenization scheme to achieve both objectives. Namely, we leverage the discretized activations of a masked language model pre-...

## Training Compute & Token Budgets

- **AudioLM** (`google-deepmind/audiolm`): `3.90e+18 FLOP`
