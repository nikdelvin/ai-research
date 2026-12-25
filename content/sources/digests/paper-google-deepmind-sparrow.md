# Improving alignment of dialogue agents via targeted human judgements

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-sparrow` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2022-09-28` |
| **Canonical URL** | https://arxiv.org/abs/2209.14375 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `09c5eb4a1d2cb808ed8b2d59d45b8e527b1de1f6ffd6ff91be4659293295beaa` |
| **Scholarly Citations (OpenAlex CC0)** | 873 (180.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/sparrow` | Sparrow | T2 | `2022-09-28` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 70B | 2k | — |

## Grounded Factual Overview

- **Sparrow** (`google-deepmind/sparrow`): We present Sparrow, an information-seeking dialogue agent trained to be more helpful, correct, and harmless compared to prompted language model baselines. We use reinforcement learning from human feedback to train our models with two new additions to help human raters judge agent behaviour. First, to make our agent more helpful and harmless, we break down the requirements for good dialogue into natural language rules the agent should follow, and ask raters about each rule separately. We demonstrate that this bre...
