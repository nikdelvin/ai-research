# GPT-5.6

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-lab-blog-openai-gpt-5-6-luna` |
| **Kind** | `lab_blog` |
| **Authors / Organization** | OpenAI |
| **Published** | `2026-07-09` |
| **Canonical URL** | https://openai.com/index/gpt-5-6/ |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `04749fbc439badb96d9a441b72305b1b78d2afb96c49e727cca46d888d849050` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `openai/gpt-5.6-luna` | GPT-5.6 Luna | T2 | `2026-07-09` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 1050k | 156.7 |
| `openai/gpt-5.6-luna-pro` | GPT-5.6 Luna Pro | T2 | `2026-07-09` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 1050k | — |
| `openai/gpt-5.6-sol` | GPT-5.6 Sol | T2 | `2026-07-09` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 1050k | 162.9 |
| `openai/gpt-5.6-sol-pro` | GPT-5.6 Sol Pro | T2 | `2026-07-09` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 1050k | — |
| `openai/gpt-5.6-terra` | GPT-5.6 Terra | T2 | `2026-07-09` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 1050k | 160.6 |
| `openai/gpt-5.6-terra-pro` | GPT-5.6 Terra Pro | T2 | `2026-07-09` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 1050k | — |

## Grounded Factual Overview

- **GPT-5.6 Luna** (`openai/gpt-5.6-luna`): GPT-5.6 Luna is a fast, cost-efficient model in OpenAI's GPT-5.6 series. It is suited for high-volume, latency-sensitive tasks such as chat, classification, and lightweight agentic workflows, providing capable reasoning for...
- **GPT-5.6 Luna Pro** (`openai/gpt-5.6-luna-pro`): GPT-5.6 Luna Pro is the same underlying model as GPT-5.6 Luna, served with reasoning.mode set to pro for higher-quality responses on complex tasks. Cost note: pro mode spends far more...
- **GPT-5.6 Sol** (`openai/gpt-5.6-sol`): GPT-5.6 Sol is the flagship model in OpenAI's GPT-5.6 series. It is suited for complex reasoning, coding, and agentic workflows, and is particularly strong at command-line and multi-step coding tasks...
- **GPT-5.6 Sol Pro** (`openai/gpt-5.6-sol-pro`): GPT-5.6 Sol Pro is the same underlying model as GPT-5.6 Sol, served with reasoning.mode set to pro for higher-quality responses on complex tasks. Cost note: pro mode spends far more...
- **GPT-5.6 Terra** (`openai/gpt-5.6-terra`): GPT-5.6 Terra is a balanced model in OpenAI's GPT-5.6 series, positioned between the flagship Sol tier and the cost-efficient Luna tier. It is suited for everyday coding, reasoning, and agentic...
- **GPT-5.6 Terra Pro** (`openai/gpt-5.6-terra-pro`): GPT-5.6 Terra Pro is the same underlying model as GPT-5.6 Terra, served with reasoning.mode set to pro for higher-quality responses on complex tasks. Cost note: pro mode spends far more...

## Empirical Evaluation Highlights

- **GPT-5.6 Luna** (`openai/gpt-5.6-luna`): `bench/aime-2025`: **98.3** (2026-07-09) · `bench/gpqa-diamond`: **91.7** (2026-09-10) · `bench/arc-agi-1`: **90.7** (2026-12-21) · `bench/mmlu-pro`: **86.0** (2026-09-10) · `bench/frontiermath`: **82.1** (2026-07-09) · `bench/dtbench`: **81.8** (2026-08-12) · `bench/terminal-bench`: **75.7** (2026-06-26) · `bench/surface-evolver-bench`: **61.9** (2026-07-09)
- **GPT-5.6 Sol** (`openai/gpt-5.6-sol`): `bench/aime-2025`: **100.0** (2026-07-09) · `bench/arc-agi-1`: **99.0** (2026-07-09) · `bench/gpqa-diamond`: **95.2** (2026-09-10) · `bench/arc-agi-2`: **93.9** (2026-07-09) · `bench/surface-evolver-bench`: **93.1** (2026-07-09) · `bench/frontiermath`: **89.1** (2026-07-09) · `bench/mmlu-pro`: **89.1** (2026-09-10) · `bench/proofbench`: **83.0** (2026-07-09)
- **GPT-5.6 Sol Pro** (`openai/gpt-5.6-sol-pro`): `bench/dtbench`: **93.3** (2026-08-12) · `bench/weirdml`: **89.4** (2026-07-09) · `bench/frontiermath`: **80.5** (2026-07-09) · `bench/lmca`: **69.7** (2026-08-12) · `bench/chess-puzzles`: **66.3** (2026-10-14) · `bench/simplebench`: **66.0** (2026-07-09) · `bench/apex-agents`: **51.4** (2026-07-09)
- **GPT-5.6 Terra** (`openai/gpt-5.6-terra`): `bench/aime-2025`: **99.7** (2026-07-09) · `bench/arc-agi-1`: **98.0** (2026-07-09) · `bench/gpqa-diamond`: **93.3** (2026-07-09) · `bench/dtbench`: **88.9** (2026-08-12) · `bench/mmlu-pro`: **86.7** (2026-09-10) · `bench/frontiermath`: **86.0** (2026-07-09) · `bench/arc-agi-2`: **83.8** (2026-07-09) · `bench/surface-evolver-bench`: **83.8** (2026-07-09)
