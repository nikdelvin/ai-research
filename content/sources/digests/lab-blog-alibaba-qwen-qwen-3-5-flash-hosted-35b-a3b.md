# Qwen3.5: Towards Native Multimodal Agents

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-lab-blog-alibaba-qwen-qwen-3-5-flash-hosted-35b-a3b` |
| **Kind** | `lab_blog` |
| **Authors / Organization** | Alibaba Qwen Team |
| **Published** | `2026-02-16` |
| **Canonical URL** | https://qwen.ai/blog?id=qwen3.5 |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `080cf16147d0319609938baa1b8ae55bd2a844f8e919d0563dcab9b13f84ef62` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `alibaba-qwen/qwen-3.5-flash-hosted-35b-a3b` | Qwen 3.5 Flash (hosted 35B-A3B) | T2 | `2026-02-25` | `llm_text` | `moe` | `L0_closed_api` | `Proprietary` | — | 1000k | 144.1 |
| `alibaba-qwen/qwen-3.5-plus-hosted-397b-a17b` | Qwen 3.5 Plus (hosted 397B-A17B) | T2 | `2026-02-16` | `llm_text` | `moe` | `L0_closed_api` | `Proprietary` | — | 1000k | 146.9 |
| `alibaba-qwen/qwen3.5-plus-20260420` | Qwen3.5 Plus 2026-04-20 | T2 | `2026-04-27` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 1000k | — |

## Grounded Factual Overview

- **Qwen 3.5 Flash (hosted 35B-A3B)** (`alibaba-qwen/qwen-3.5-flash-hosted-35b-a3b`): The Qwen3.5 native vision-language Flash models are built on a hybrid architecture that integrates a linear attention mechanism with a sparse mixture-of-experts model, achieving higher inference efficiency. Compared to the...
- **Qwen 3.5 Plus (hosted 397B-A17B)** (`alibaba-qwen/qwen-3.5-plus-hosted-397b-a17b`): The Qwen3.5 native vision-language series Plus models are built on a hybrid architecture that integrates linear attention mechanisms with sparse mixture-of-experts models, achieving higher inference efficiency. In a variety of...
- **Qwen3.5 Plus 2026-04-20** (`alibaba-qwen/qwen3.5-plus-20260420`): Qwen3.5 Plus (April 2026) is a large-scale multimodal language model from Alibaba. It accepts text, image, and video input and produces text output, with a 1M token context window. This...

## Empirical Evaluation Highlights

- **Qwen 3.5 Flash (hosted 35B-A3B)** (`alibaba-qwen/qwen-3.5-flash-hosted-35b-a3b`): `bench/aime-2025`: **84.4** (2026-08-07) · `bench/mmlu-pro`: **84.1** (2026-11-28) · `bench/gpqa-diamond`: **82.8** (2026-04-28) · `bench/dtbench`: **71.5** (2026-08-12) · `bench/lmca`: **34.3** (2026-08-12) · `bench/simpleqa`: **20.3** (2026-08-27) · `bench/frontiermath`: **18.3** (2026-08-28) · `bench/mystery-game-puzzles`: **11.9** (2026-08-27)
- **Qwen 3.5 Plus (hosted 397B-A17B)** (`alibaba-qwen/qwen-3.5-plus-hosted-397b-a17b`): `bench/aime-2025`: **86.7** (2026-08-07) · `bench/gpqa-diamond`: **84.8** (2026-08-07) · `bench/dtbench`: **67.5** (2026-08-12) · `bench/lmca`: **42.8** (2026-08-12) · `bench/simpleqa`: **25.4** (2026-08-27) · `bench/frontiermath`: **21.0** (2026-05-14) · `bench/cl-bench`: **19.8** (2026-02-16) · `bench/mystery-game-puzzles`: **8.6** (2026-08-27)
