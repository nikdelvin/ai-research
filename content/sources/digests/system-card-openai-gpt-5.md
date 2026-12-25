# GPT-5 System Card

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-system-card-openai-gpt-5` |
| **Kind** | `system_card` |
| **Authors / Organization** | OpenAI |
| **Published** | `2025-08-07` |
| **Canonical URL** | https://cdn.openai.com/gpt-5-system-card.pdf |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `23ef87bef59cd1188c55b0ec67d7ace8e324fc1017990a182c5be03071b154f8` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `openai/gpt-5` | GPT-5 | T2 | `2025-08-07` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 400k | 150.0 |
| `openai/gpt-5-mini` | GPT-5 mini | T2 | `2025-08-07` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 400k | 145.9 |
| `openai/gpt-5-nano` | GPT-5 nano | T2 | `2025-08-07` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 400k | 138.9 |
| `openai/gpt-5-pro` | GPT-5 Pro | T2 | `2025-10-07` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 400k | 151.5 |

## Grounded Factual Overview

- **GPT-5** (`openai/gpt-5`): "We are introducing GPT‑5, our best AI system yet. GPT‑5 is a significant leap in intelligence over all our previous models, featuring state-of-the-art performance across coding, math, writing, health, visual perception, and more. It is a unified system that knows when to respond quickly and when to think longer to provide expert-level responses. GPT‑5 is available to all users, with Plus subscribers getting more usage, and Pro subscribers getting access to GPT‑5 pro, a version with extended reasoning for even m...
- **GPT-5 mini** (`openai/gpt-5-mini`): GPT-5 Mini is a compact version of GPT-5, designed to handle lighter-weight reasoning tasks. It provides the same instruction-following and safety-tuning benefits as GPT-5, but with reduced latency and cost....
- **GPT-5 nano** (`openai/gpt-5-nano`): GPT-5-Nano is the smallest and fastest variant in the GPT-5 system, optimized for developer tools, rapid interactions, and ultra-low latency environments. While limited in reasoning depth compared to its larger...
- **GPT-5 Pro** (`openai/gpt-5-pro`): GPT-5 Pro is a proprietary multimodal model released by OpenAI on 2025-10-07 featuring 391K-token context; documented in GPT-5 System Card.

## Empirical Evaluation Highlights

- **GPT-5** (`openai/gpt-5`): `bench/math`: **98.1** (2025-10-29) · `bench/harmbench-strongreject`: **97.9** (2026-11-28) · `bench/fiction-livebench`: **97.2** (2025-08-07) · `bench/tau-bench`: **95.8** (2025-08-09) · `bench/aime-2025`: **91.4** (2025-10-29) · `bench/aider-polyglot`: **88.0** (2025-08-07) · `bench/ifeval`: **87.5** (2026-04-30) · `bench/mmlu-pro`: **87.1** (2026-08-13)
- **GPT-5 mini** (`openai/gpt-5-mini`): `bench/math`: **97.8** (2025-10-30) · `bench/harmbench-strongreject`: **97.3** (2026-11-28) · `bench/ifeval`: **92.7** (2026-04-30) · `bench/aime-2025`: **86.7** (2025-10-30) · `bench/wildbench`: **85.5** (2026-12-25) · `bench/mmlu-pro`: **83.5** (2026-04-30) · `bench/gpqa-diamond`: **80.3** (2026-04-28) · `bench/gpqa-main`: **75.6** (2026-12-25)
- **GPT-5 nano** (`openai/gpt-5-nano`): `bench/harmbench-strongreject`: **98.5** (2026-11-28) · `bench/math`: **95.2** (2025-08-20) · `bench/ifeval`: **93.2** (2026-04-30) · `bench/aime-2025`: **81.1** (2025-10-31) · `bench/wildbench`: **80.6** (2026-12-25) · `bench/mmlu-pro`: **77.8** (2026-04-30) · `bench/gpqa-diamond`: **69.7** (2026-04-19) · `bench/gpqa-main`: **67.9** (2026-12-25)
- **GPT-5 Pro** (`openai/gpt-5-pro`): `bench/livebench`: **78.7** (2025-10-07) · `bench/arc-agi-1`: **71.3** (2025-10-07) · `bench/weirdml`: **60.4** (2025-10-07) · `bench/frontiermath`: **55.8** (2026-06-12) · `bench/simplebench`: **53.9** (2025-10-07) · `bench/chess-puzzles`: **45.3** (2026-10-14) · `bench/hle`: **31.6** (2025-11-06) · `bench/arc-agi-2`: **18.6** (2025-10-07)

## Training Compute & Token Budgets

- **GPT-5** (`openai/gpt-5`): `6.60e+25 FLOP`
