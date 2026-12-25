# GLM-130B: An Open Bilingual Pre-trained Model

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-tsinghua-university-glm-130b` |
| **Kind** | `paper` |
| **Authors / Organization** | Tsinghua University |
| **Published** | `2022-08-04` |
| **Canonical URL** | https://arxiv.org/abs/2210.02414 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `752f70d9a5bcc2edee354483c19e87617963a9a8d6aa9f25d6440b7ce3aee11d` |
| **Scholarly Citations (OpenAlex CC0)** | 1,928 (356.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `tsinghua-university/glm-130b` | GLM-130B | T2 | `2022-08-04` | `llm_text` | `dense` | `L1_open_weights_restricted` | `Non-Commercial-Research` | 130B | 2k | — |

## Grounded Factual Overview

- **GLM-130B** (`tsinghua-university/glm-130b`): GLM-130B (ICLR 2023) is an open bilingual (English & Chinese) bidirectional dense model with 130 billion parameters, pre-trained using the General Language Model (GLM) algorithm1. It is designed to support inference tasks with the 130B parameters on a single A100 (40G * 8) or V100 (32G * 8) server. As of July 3rd, 2022, GLM-130B has been trained on over 400 billion text tokens (200B each for Chinese and English)

## Empirical Evaluation Highlights

- **GLM-130B** (`tsinghua-university/glm-130b`): `bench/mmlu`: **34.4** (2026-04-30)

## Training Compute & Token Budgets

- **GLM-130B** (`tsinghua-university/glm-130b`): `3.55e+23 FLOP` · `0.152T tokens`
