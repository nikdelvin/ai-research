# GPT-6 Astra Release & Safety Overview

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-system-card-openai-gpt-6-astra` |
| **Kind** | `system_card` |
| **Authors / Organization** | OpenAI |
| **Published** | `2026-09-03` |
| **Canonical URL** | https://openai.com/index/gpt-6-astra/ |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `944e0e03dd962f556fb1603c998cdcf26158eb2e11a8115495f732080c27a6c6` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `openai/gpt-6-astra` | GPT-6 Astra | T2 | `2026-09-03` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 1050k | 169.4 |
| `openai/gpt-6-astra-pro` | GPT-6 Astra Pro | T2 | `2026-09-04` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 1050k | — |

## Grounded Factual Overview

- **GPT-6 Astra** (`openai/gpt-6-astra`): GPT-6 Astra is OpenAI's flagship model for demanding end-to-end work. It is suited for advanced analysis, software engineering, deep research, scientific work, and document creation, with particular strengths in long-horizon...
- **GPT-6 Astra Pro** (`openai/gpt-6-astra-pro`): GPT-6 Astra Pro is the same underlying model as GPT-6 Astra, served with reasoning.mode set to pro for higher-quality responses on complex tasks. Cost note: pro mode spends far more...

## Empirical Evaluation Highlights

- **GPT-6 Astra** (`openai/gpt-6-astra`): `bench/aime-2025`: **100.0** (2026-08-30) · `bench/arc-agi-1`: **100.0** (2026-09-03) · `bench/arc-agi-3`: **100.0** (2026-12-21) · `bench/proofbench`: **99.0** (2026-09-03) · `bench/frontiermath`: **97.6** (2026-08-30) · `bench/arc-agi-2`: **96.5** (2026-09-03) · `bench/gpqa-diamond`: **95.8** (2026-08-30) · `bench/dtbench`: **95.5** (2026-09-03)
- **GPT-6 Astra Pro** (`openai/gpt-6-astra-pro`): `bench/weirdml`: **93.6** (2026-09-04) · `bench/simplebench`: **83.8** (2026-09-04) · `bench/chess-puzzles`: **74.8** (2026-10-15)

## Training Compute & Token Budgets

- **GPT-6 Astra** (`openai/gpt-6-astra`): `9.40e+26 FLOP`
