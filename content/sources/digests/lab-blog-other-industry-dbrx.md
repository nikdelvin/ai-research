# Introducing DBRX: A New State-of-the-Art Open LLM

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-lab-blog-other-industry-dbrx` |
| **Kind** | `lab_blog` |
| **Authors / Organization** | Databricks (incl. MosaicML) |
| **Published** | `2024-03-27` |
| **Canonical URL** | https://www.databricks.com/blog/introducing-dbrx-new-state-art-open-llm |
| **License / Terms** | `Open-Weights-Restricted` |
| **Provenance SHA-256** | `b3bff15072ea8bf8b284846fe2c1899101291778ebab943597bd25d7ae40c686` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-industry/dbrx` | DBRX | T2 | `2024-03-27` | `llm_text` | `moe` | `L1_open_weights_restricted` | `Open-Weights-Restricted` | 132B / 36B | 33k | — |

## Grounded Factual Overview

- **DBRX** (`other-industry/dbrx`): Today, we are excited to introduce DBRX, an open, general-purpose LLM created by Databricks. Across a range of standard benchmarks, DBRX sets a new state-of-the-art for established open LLMs. Moreover, it provides the open community and enterprises building their own LLMs with capabilities that were previously limited to closed model APIs; according to our measurements, it surpasses GPT-3.5, and it is competitive with Gemini 1.0 Pro. It is an especially capable code model, surpassing specialized models like Code...

## Empirical Evaluation Highlights

- **DBRX** (`other-industry/dbrx`): `bench/openbookqa`: **91.0** (2026-04-30) · `bench/mmlu`: **74.1** (2026-04-30) · `bench/medqa`: **69.4** (2026-12-25) · `bench/gsm8k`: **67.1** (2026-04-30) · `bench/bbh`: **54.3** (2026-03-19) · `bench/ifeval`: **54.2** (2026-03-19) · `bench/legalbench`: **42.6** (2026-12-25) · `bench/mmlu-pro`: **36.8** (2026-03-19)

## Training Compute & Token Budgets

- **DBRX** (`other-industry/dbrx`): `2.60e+24 FLOP` · `12T tokens`
