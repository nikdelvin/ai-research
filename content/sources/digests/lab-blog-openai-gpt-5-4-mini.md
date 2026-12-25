# Introducing GPT‑5.4 mini and nano

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-lab-blog-openai-gpt-5-4-mini` |
| **Kind** | `lab_blog` |
| **Authors / Organization** | OpenAI |
| **Published** | `2026-03-17` |
| **Canonical URL** | https://openai.com/index/introducing-gpt-5-4-mini-and-nano/ |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `166e2831987dbdf62f5de6c9b02a8cf9ba8f44406afaa4fe32884d98ea6f836e` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `openai/gpt-5.4-mini` | GPT-5.4 Mini | T2 | `2026-03-17` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 400k | 149.2 |
| `openai/gpt-5.4-nano` | GPT-5.4 Nano | T2 | `2026-03-17` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 400k | 146.6 |

## Grounded Factual Overview

- **GPT-5.4 Mini** (`openai/gpt-5.4-mini`): GPT-5.4 mini brings the core capabilities of GPT-5.4 to a faster, more efficient model optimized for high-throughput workloads. It supports text and image inputs with strong performance across reasoning, coding,...
- **GPT-5.4 Nano** (`openai/gpt-5.4-nano`): GPT-5.4 nano is the most lightweight and cost-efficient variant of the GPT-5.4 family, optimized for speed-critical and high-volume tasks. It supports text and image inputs and is designed for low-latency...

## Empirical Evaluation Highlights

- **GPT-5.4 Mini** (`openai/gpt-5.4-mini`): `bench/harmbench-strongreject`: **99.3** (2026-11-28) · `bench/aime-2025`: **88.9** (2026-08-07) · `bench/gpqa-diamond`: **86.9** (2026-08-07) · `bench/ifeval`: **85.9** (2026-11-28) · `bench/mmlu-pro`: **84.5** (2026-09-10) · `bench/dtbench`: **66.7** (2026-08-12) · `bench/livebench`: **66.4** (2026-06-25) · `bench/arc-agi-1`: **64.6** (2026-03-17)
- **GPT-5.4 Nano** (`openai/gpt-5.4-nano`): `bench/harmbench-strongreject`: **98.6** (2026-11-28) · `bench/aime-2025`: **87.8** (2026-04-14) · `bench/ifeval`: **84.5** (2026-11-28) · `bench/gpqa-diamond`: **78.5** (2026-04-14) · `bench/mmlu-pro`: **77.2** (2026-09-10) · `bench/livebench`: **71.8** (2026-09-27) · `bench/dtbench`: **67.1** (2026-08-12) · `bench/arc-agi-1`: **52.3** (2026-03-17)
