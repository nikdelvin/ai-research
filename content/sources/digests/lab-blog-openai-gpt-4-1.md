# GPT-4.1 — Official Primary Reference

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-lab-blog-openai-gpt-4-1` |
| **Kind** | `lab_blog` |
| **Authors / Organization** | OpenAI |
| **Published** | `2025-04-14` |
| **Canonical URL** | https://openai.com/index/gpt-4-1/ |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `af44c0560d2acee7c7c68c78eb165ff402a22b0e161311a1564a2365eb793a18` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `openai/gpt-4.1` | GPT-4.1 | T2 | `2025-04-14` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 1048k | 136.3 |
| `openai/gpt-4.1-mini` | GPT-4.1 mini | T2 | `2025-04-14` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 1048k | 134.6 |
| `openai/gpt-4.1-nano` | GPT-4.1 nano | T2 | `2025-04-14` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 1048k | 127.0 |

## Grounded Factual Overview

- **GPT-4.1** (`openai/gpt-4.1`): GPT-4.1 is a flagship large language model optimized for advanced instruction following, real-world software engineering, and long-context reasoning. It supports a 1 million token context window and outperforms GPT-4o and...
- **GPT-4.1 mini** (`openai/gpt-4.1-mini`): GPT-4.1 Mini is a mid-sized model delivering performance competitive with GPT-4o at substantially lower latency and cost. It retains a 1 million token context window and scores 45.1% on hard...
- **GPT-4.1 nano** (`openai/gpt-4.1-nano`): For tasks that demand low latency, GPT‑4.1 nano is the fastest and cheapest model in the GPT-4.1 series. It delivers exceptional performance at a small size with its 1 million...

## Empirical Evaluation Highlights

- **GPT-4.1** (`openai/gpt-4.1`): `bench/gsm8k`: **95.2** (2026-05-07) · `bench/piqa`: **94.6** (2026-05-07) · `bench/hellaswag`: **92.5** (2026-05-07) · `bench/harmbench-strongreject`: **91.7** (2026-04-30) · `bench/winogrande`: **89.7** (2026-05-07) · `bench/mmlu`: **88.2** (2026-05-07) · `bench/ifeval`: **87.3** (2026-05-07) · `bench/math`: **86.3** (2026-05-07)
- **GPT-4.1 mini** (`openai/gpt-4.1-mini`): `bench/gsm8k`: **93.8** (2026-05-07) · `bench/piqa`: **90.9** (2026-05-07) · `bench/ifeval`: **90.4** (2026-04-30) · `bench/hellaswag`: **89.0** (2026-05-07) · `bench/math`: **87.3** (2025-04-14) · `bench/harmbench-strongreject`: **85.6** (2026-04-30) · `bench/mmlu`: **85.4** (2026-05-07) · `bench/wildbench`: **83.8** (2026-12-25)
- **GPT-4.1 nano** (`openai/gpt-4.1-nano`): `bench/gsm8k`: **91.2** (2026-05-07) · `bench/harmbench-strongreject`: **86.8** (2026-04-30) · `bench/ifeval`: **84.3** (2026-11-28) · `bench/piqa`: **82.9** (2026-05-07) · `bench/wildbench`: **81.2** (2026-12-25) · `bench/mmlu`: **77.5** (2026-05-07) · `bench/hellaswag`: **77.0** (2026-05-07) · `bench/math`: **73.8** (2026-05-07)
