# ERNIE-GEN: An Enhanced Multi-Flow Pre-training and Fine-tuning Framework for Natural Language Generation

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-baidu-ernie-gen-large` |
| **Kind** | `paper` |
| **Authors / Organization** | Baidu |
| **Published** | `2020-08-06` |
| **Canonical URL** | https://arxiv.org/abs/2001.11314 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `4ec19a3d0219fff0254c4bbada75118023e7c51c0d2da83160c76db22636e048` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `baidu/ernie-gen-large` | ERNIE-GEN (large) | T2 | `2020-08-06` | `llm_text` | `encoder_decoder` | `L1_open_weights_restricted` | `Non-Commercial-Research` | 0.34B | — | — |

## Grounded Factual Overview

- **ERNIE-GEN (large)** (`baidu/ernie-gen-large`): Current pre-training works in natural language generation pay little attention to the problem of exposure bias on downstream tasks. To address this issue, we propose an enhanced multi-flow sequence to sequence pre-training and fine-tuning framework named ERNIE-GEN, which bridges the discrepancy between training and inference with an infilling generation mechanism and a noise-aware generation method. To make generation closer to human writing patterns, this framework introduces a span-by-span generation flow that...

## Training Compute & Token Budgets

- **ERNIE-GEN (large)** (`baidu/ernie-gen-large`): `2.00e+20 FLOP` · `0.114667T tokens`
