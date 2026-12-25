# Seed2.0 Model Card: Towards Intelligence Frontier for Real-World Complexity (arXiv:2607.00248)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-model-card-bytedance-doubao-seed-2-0-lite-apr-2026` |
| **Kind** | `model_card` |
| **Authors / Organization** | ByteDance Seed Team |
| **Published** | `2026-02-14` |
| **Canonical URL** | https://arxiv.org/abs/2607.00248 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `9df0998b48450d9683b8cf3a1f76b9e9fc1202de87c93aa4841702a25a95a194` |
| **Scholarly Citations (OpenAlex CC0)** | 192 (223.2/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `bytedance/doubao-seed-2.0-lite-apr-2026` | Doubao Seed 2.0 Lite (Apr 2026) | T2 | `2026-04-28` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 262k | 149.2 |
| `bytedance/seed-2.0-lite` | Seed-2.0-Lite | T2 | `2026-03-10` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 262k | — |
| `bytedance/seed-2.0-mini` | Seed-2.0-Mini | T2 | `2026-02-26` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 262k | — |

## Grounded Factual Overview

- **Doubao Seed 2.0 Lite (Apr 2026)** (`bytedance/doubao-seed-2.0-lite-apr-2026`): We present Seed2.0, a model series that takes a meaningful step toward solving complex, real-world tasks. Our approach begins with identifying users' genuine needs and constructing a reliable, forward-looking evaluation system by selecting and abstracting benchmarks grounded in these needs and in realistic, complex scenarios. Guided by this evaluation system, Seed2.0 targets two persistent challenges, long-tail knowledge and complex instruction following, substantially improving the model's reliability on intric...
- **Seed-2.0-Lite** (`bytedance/seed-2.0-lite`): We present Seed2.0, a model series that takes a meaningful step toward solving complex, real-world tasks. Our approach begins with identifying users' genuine needs and constructing a reliable, forward-looking evaluation system by selecting and abstracting benchmarks grounded in these needs and in realistic, complex scenarios. Guided by this evaluation system, Seed2.0 targets two persistent challenges, long-tail knowledge and complex instruction following, substantially improving the model's reliability on intric...
- **Seed-2.0-Mini** (`bytedance/seed-2.0-mini`): We present Seed2.0, a model series that takes a meaningful step toward solving complex, real-world tasks. Our approach begins with identifying users' genuine needs and constructing a reliable, forward-looking evaluation system by selecting and abstracting benchmarks grounded in these needs and in realistic, complex scenarios. Guided by this evaluation system, Seed2.0 targets two persistent challenges, long-tail knowledge and complex instruction following, substantially improving the model's reliability on intric...

## Empirical Evaluation Highlights

- **Doubao Seed 2.0 Lite (Apr 2026)** (`bytedance/doubao-seed-2.0-lite-apr-2026`): `bench/aime-2025`: **91.1** (2026-10-30) · `bench/gpqa-diamond`: **88.1** (2026-10-28) · `bench/simpleqa`: **31.5** (2026-10-28) · `bench/chess-puzzles`: **15.8** (2026-10-28)
- **Seed-2.0-Lite** (`bytedance/seed-2.0-lite`): `bench/mmlu-pro`: **87.7** (2026-08-13)
- **Seed-2.0-Mini** (`bytedance/seed-2.0-mini`): `bench/mmlu-pro`: **83.6** (2026-08-13)
