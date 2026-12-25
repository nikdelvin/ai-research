# The Amazon Nova Family of Models: Technical Report and Model Card (arXiv:2506.12103)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-model-card-amazon-nova-lite-v1` |
| **Kind** | `model_card` |
| **Authors / Organization** | Amazon Artificial General Intelligence |
| **Published** | `2024-12-05` |
| **Canonical URL** | https://arxiv.org/abs/2506.12103 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `95c0e04e430d2bd8ee5fe2e333521a1e5490add4c2e29a516dba64145a6adb0f` |
| **Scholarly Citations (OpenAlex CC0)** | 46 (23.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `amazon/nova-lite-v1` | Nova Lite 1.0 | T2 | `2024-12-05` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 300k | — |
| `amazon/nova-micro-v1` | Nova Micro 1.0 | T2 | `2024-12-05` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 128k | — |

## Grounded Factual Overview

- **Nova Lite 1.0** (`amazon/nova-lite-v1`): We present Amazon Nova, a new generation of state-of-the-art foundation models that deliver frontier intelligence and industry-leading price performance. Amazon Nova Pro is a highly-capable multimodal model with the best combination of accuracy, speed, and cost for a wide range of tasks. Amazon Nova Lite is a low-cost multimodal model that is lightning fast for processing images, video, documents and text. Amazon Nova Micro is a text-only model that delivers our lowest-latency responses at very low cost. Amazon...
- **Nova Micro 1.0** (`amazon/nova-micro-v1`): We present Amazon Nova, a new generation of state-of-the-art foundation models that deliver frontier intelligence and industry-leading price performance. Amazon Nova Pro is a highly-capable multimodal model with the best combination of accuracy, speed, and cost for a wide range of tasks. Amazon Nova Lite is a low-cost multimodal model that is lightning fast for processing images, video, documents and text. Amazon Nova Micro is a text-only model that delivers our lowest-latency responses at very low cost. Amazon...

## Empirical Evaluation Highlights

- **Nova Lite 1.0** (`amazon/nova-lite-v1`): `bench/openbookqa`: **92.8** (2026-04-30) · `bench/gsm8k`: **92.3** (2026-05-07) · `bench/piqa`: **86.7** (2026-05-07) · `bench/hellaswag`: **85.9** (2026-05-07) · `bench/ifeval`: **79.7** (2026-05-07) · `bench/mmlu`: **79.1** (2026-05-07) · `bench/winogrande`: **78.4** (2026-05-07) · `bench/math`: **77.9** (2026-04-30)
- **Nova Micro 1.0** (`amazon/nova-micro-v1`): `bench/openbookqa`: **88.8** (2026-04-30) · `bench/gsm8k`: **79.4** (2026-04-30) · `bench/ifeval`: **76.0** (2026-04-30) · `bench/math`: **76.0** (2026-04-30) · `bench/wildbench`: **74.3** (2026-12-25) · `bench/mmlu`: **70.8** (2026-04-30) · `bench/legalbench`: **61.5** (2026-12-25) · `bench/medqa`: **60.8** (2026-12-25)
