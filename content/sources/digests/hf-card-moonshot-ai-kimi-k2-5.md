# Kimi K2.5 — Hugging Face Model Card Metadata Digest (moonshotai/Kimi-K2.5)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-moonshot-ai-kimi-k2-5` |
| **Kind** | `model_card` |
| **Authors / Organization** | moonshotai |
| **Published** | `2026-02-02` |
| **Canonical URL** | https://huggingface.co/moonshotai/Kimi-K2.5 |
| **License / Terms** | `modified-mit` |
| **Provenance SHA-256** | `073e5a5ae791f52a7c6c595d70bed8797bcedc6a812741d43c2bb146241d74b7` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `moonshot-ai/kimi-k2.5` | Kimi K2.5 | T2 | `2026-02-02` | `llm_text` | `moe` | `L1_open_weights_restricted` | `modified-mit` | 1040B / 32B | 262k | 148.5 |

## Grounded Factual Overview

- **Kimi K2.5** (`moonshot-ai/kimi-k2.5`): We introduce Kimi K2.5, an open-source multimodal agentic model designed to advance general agentic intelligence. K2.5 emphasizes the joint optimization of text and vision so that two modalities enhance each other. This includes a series of techniques such as joint text-vision pre-training, zero-vision SFT, and joint text-vision reinforcement learning. Building on this multimodal foundation, K2.5 introduces Agent Swarm, a self-directed parallel agent orchestration framework that dynamically decomposes complex ta...

## Empirical Evaluation Highlights

- **Kimi K2.5** (`moonshot-ai/kimi-k2.5`): `bench/aime-2025`: **92.2** (2026-02-02) · `bench/gpqa-diamond`: **87.6** (2026-02-02) · `bench/mmlu-pro`: **87.1** (2026-08-13) · `bench/fiction-livebench`: **86.1** (2026-01-27) · `bench/swe-bench-verified`: **73.8** (2026-02-17) · `bench/livebench`: **70.8** (2026-09-27) · `bench/swe-bench-multilingual`: **67.3** (2026-02-13) · `bench/arc-agi-1`: **66.3** (2026-01-27)

## Training Compute & Token Budgets

- **Kimi K2.5** (`moonshot-ai/kimi-k2.5`): `5.80e+24 FLOP`
