# CODEFUSION: A Pre-trained Diffusion Model for Code Generation

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-microsoft-codefusion-python` |
| **Kind** | `paper` |
| **Authors / Organization** | Microsoft Corporation |
| **Published** | `2023-10-26` |
| **Canonical URL** | https://arxiv.org/abs/2310.17680 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `49afdc1ae9a91db7f8b41875dc8814c0a60c290cb064f9ce8779f37f3a3261bd` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `microsoft/codefusion-python` | CODEFUSION (Python) | T2 | `2023-10-26` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.075B | — | — |

## Grounded Factual Overview

- **CODEFUSION (Python)** (`microsoft/codefusion-python`): Imagine a developer who can only change their last line of code, how often would they have to start writing a function from scratch before it is correct? Auto-regressive models for code generation from natural language have a similar limitation: they do not easily allow reconsidering earlier tokens generated. We introduce CodeFusion, a pre-trained diffusion code generation model that addresses this limitation by iteratively denoising a complete program conditioned on the encoded natural language. We evaluate Cod...

## Training Compute & Token Budgets

- **CODEFUSION (Python)** (`microsoft/codefusion-python`): `7.92e+18 FLOP` · `0.0000043904T tokens`
