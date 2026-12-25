# FiE: Building a Global Probability Space by Leveraging Early Fusion in Encoder for Open-Domain Question Answering

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-industry-fusion-in-encoder` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Industry Organizations (Long Tail) |
| **Published** | `2022-11-18` |
| **Canonical URL** | https://arxiv.org/abs/2211.10147 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `7f1c873307e6fecbfd81dcb2d0c6a0237ee2de484046466e0a5b0cfe006754a2` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-industry/fusion-in-encoder` | Fusion in Encoder | T2 | `2022-11-18` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.33B | — | — |

## Grounded Factual Overview

- **Fusion in Encoder** (`other-industry/fusion-in-encoder`): Generative models have recently started to outperform extractive models in Open Domain Question Answering, largely by leveraging their decoder to attend over multiple encoded passages and combining their information. However, generative models tend to be larger than extractive models due to the need for a decoder, run slower during inference due to auto-regressive decoder beam search, and their generated output often suffers from hallucinations. We propose to extend transformer encoders with the ability to fuse...

## Training Compute & Token Budgets

- **Fusion in Encoder** (`other-industry/fusion-in-encoder`): `1.30e+20 FLOP` · `9.6e-7T tokens`
