# Kimi K2 — Hugging Face Model Card Metadata Digest (moonshotai/Kimi-K2-Instruct)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-moonshot-ai-kimi-k2` |
| **Kind** | `model_card` |
| **Authors / Organization** | moonshotai |
| **Published** | `2025-07-11` |
| **Canonical URL** | https://huggingface.co/moonshotai/Kimi-K2-Instruct |
| **License / Terms** | `Modified-MIT` |
| **Provenance SHA-256** | `d6205b92a33f6e48da5ac8da319fbd623374730a3e4f211d7021ced0789ec5e1` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `moonshot-ai/kimi-k2` | Kimi K2 | T2 | `2025-07-11` | `llm_text` | `moe` | `L1_open_weights_restricted` | `Modified-MIT` | 1000B / 32B | 131k | 140.4 |

## Grounded Factual Overview

- **Kimi K2** (`moonshot-ai/kimi-k2`): Kimi K2 is our latest Mixture-of-Experts model with 32 billion activated parameters and 1 trillion total parameters. It achieves state-of-the-art performance in frontier knowledge, math, and coding among non-thinking models. But it goes further — meticulously optimized for agentic tasks, Kimi K2 does not just answer; it acts. And now, it is within your reach. Today, we are open-sourcing: Kimi-K2-Base: The foundation model, a strong start for researchers and builders who want full control for fine-tuning and cust...

## Empirical Evaluation Highlights

- **Kimi K2** (`moonshot-ai/kimi-k2`): `bench/harmbench-strongreject`: **97.4** (2026-04-30) · `bench/wildbench`: **86.2** (2026-12-25) · `bench/ifeval`: **85.0** (2026-11-28) · `bench/mmlu-pro`: **81.9** (2026-04-30) · `bench/gpqa-diamond`: **71.5** (2026-04-28) · `bench/swe-bench-verified`: **71.2** (2025-10-14) · `bench/tau-bench`: **65.8** (2025-07-28) · `bench/omni-math`: **65.4** (2026-12-25)

## Training Compute & Token Budgets

- **Kimi K2** (`moonshot-ai/kimi-k2`): `2.98e+24 FLOP` · `15.5T tokens`
