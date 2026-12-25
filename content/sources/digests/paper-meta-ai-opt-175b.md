# OPT: Open Pre-trained Transformer Language Models

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-meta-ai-opt-175b` |
| **Kind** | `paper` |
| **Authors / Organization** | Meta AI (Meta Platforms) |
| **Published** | `2022-05-02` |
| **Canonical URL** | https://arxiv.org/abs/2205.01068 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `69ca5d38aef8f8103d2cfa321238b0511186bae1f8f4615c73896ca53dd0ce99` |
| **Scholarly Citations (OpenAlex CC0)** | 6,178 (1550.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `meta-ai/opt-175b` | OPT-175B | T2 | `2022-05-02` | `llm_text` | `dense` | `L1_open_weights_restricted` | `Non-Commercial-Research` | 175B | 2k | — |

## Grounded Factual Overview

- **OPT-175B** (`meta-ai/opt-175b`): Large language models, which are often trained for hundreds of thousands of compute days, have shown remarkable capabilities for zero- and few-shot learning. Given their computational cost, these models are difficult to replicate without significant capital. For the few that are available through APIs, no access is granted to the full model weights, making them difficult to study. We present Open Pre-trained Transformers (OPT), a suite of decoder-only pre-trained transformers ranging from 125M to 175B parameters...

## Empirical Evaluation Highlights

- **OPT-175B** (`meta-ai/opt-175b`): `bench/hellaswag`: **79.1** (2026-04-30) · `bench/openbookqa`: **58.6** (2026-04-30) · `bench/mmlu`: **31.8** (2026-04-30)

## Training Compute & Token Budgets

- **OPT-175B** (`meta-ai/opt-175b`): `4.30e+23 FLOP` · `0.18T tokens`
