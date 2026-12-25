# AlexaTM 20B: Few-Shot Learning Using a Large-Scale Multilingual Seq2Seq Model

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-amazon-alexatm-20b` |
| **Kind** | `paper` |
| **Authors / Organization** | Amazon.com, Inc. (AWS) |
| **Published** | `2022-08-02` |
| **Canonical URL** | https://arxiv.org/abs/2208.01448 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `0187800dc8db5fff61c9879267fce057289958974e5537bc7d4eef5314efdd1d` |
| **Scholarly Citations (OpenAlex CC0)** | 142 (17.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `amazon/alexatm-20b` | AlexaTM 20B | T2 | `2022-08-02` | `llm_text` | `encoder_decoder` | `L0_closed_api` | `Proprietary` | 19.75B | 2k | — |

## Grounded Factual Overview

- **AlexaTM 20B** (`amazon/alexatm-20b`): In this work, we demonstrate that multilingual large-scale sequence-to-sequence (seq2seq) models, pre-trained on a mixture of denoising and Causal Language Modeling (CLM) tasks, are more efficient few-shot learners than decoder-only models on various tasks. In particular, we train a 20 billion parameter multilingual seq2seq model called Alexa Teacher Model (AlexaTM 20B) and show that it achieves state-of-the-art (SOTA) performance on 1-shot summarization tasks, outperforming a much larger 540B PaLM decoder model...

## Training Compute & Token Budgets

- **AlexaTM 20B** (`amazon/alexatm-20b`): `2.04e+23 FLOP` · `1.319T tokens`
