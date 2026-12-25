# Tencent HunYuan Turbo S: The fastest reasoning LLM At par with DeepSeek, Claude 3.5 and GPT-4o

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-tencent-hunyuan-turbos` |
| **Kind** | `paper` |
| **Authors / Organization** | Tencent |
| **Published** | `2025-03-11` |
| **Canonical URL** | https://arxiv.org/abs/2505.15431 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `52b8d6d3ac416a88033f27b02767cc761d14f9ece61b5b309a88641383b4250d` |
| **Scholarly Citations (OpenAlex CC0)** | 45 (25.1/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `tencent/hunyuan-turbos` | Hunyuan-TurboS | T2 | `2025-03-11` | `llm_text` | `hybrid_ssm` | `L0_closed_api` | `Proprietary` | 560B / 56B | 256k | — |

## Grounded Factual Overview

- **Hunyuan-TurboS** (`tencent/hunyuan-turbos`): As Large Language Models (LLMs) rapidly advance, we introduce Hunyuan-TurboS, a novel large hybrid Transformer-Mamba Mixture of Experts (MoE) model. It synergistically combines Mamba's long-sequence processing efficiency with Transformer's superior contextual understanding. Hunyuan-TurboS features an adaptive long-short chain-of-thought (CoT) mechanism, dynamically switching between rapid responses for simple queries and deep "thinking" modes for complex problems, optimizing computational resources. Architectura...

## Empirical Evaluation Highlights

- **Hunyuan-TurboS** (`tencent/hunyuan-turbos`): `bench/mmlu-pro`: **79.0** (2026-08-13) · `bench/livebench`: **60.6** (2025-03-11)

## Training Compute & Token Budgets

- **Hunyuan-TurboS** (`tencent/hunyuan-turbos`): `5.40e+24 FLOP` · `16T tokens`
