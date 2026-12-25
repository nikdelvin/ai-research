# Jamba 1.5-Large — Hugging Face Model Card Metadata Digest (ai21labs/AI21-Jamba-Large-1.5)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-ai21-labs-jamba-1-5-large` |
| **Kind** | `model_card` |
| **Authors / Organization** | ai21labs |
| **Published** | `2024-08-22` |
| **Canonical URL** | https://huggingface.co/ai21labs/AI21-Jamba-Large-1.5 |
| **License / Terms** | `jamba-open-model-license` |
| **Provenance SHA-256** | `32983e44bf2b5ce5118ab892f06e6ab8b1522f2d69e971484bd4073a90e2c9ff` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `ai21-labs/jamba-1.5-large` | Jamba 1.5-Large | T2 | `2024-08-22` | `llm_text` | `hybrid_ssm` | `L1_open_weights_restricted` | `jamba-open-model-license` | 398B / 94B | 256k | — |

## Grounded Factual Overview

- **Jamba 1.5-Large** (`ai21-labs/jamba-1.5-large`): We present Jamba-1.5, new instruction-tuned large language models based on our Jamba architecture. Jamba is a hybrid Transformer-Mamba mixture of experts architecture, providing high throughput and low memory usage across context lengths, while retaining the same or better quality as Transformer models. We release two model sizes: Jamba-1.5-Large, with 94B active parameters, and Jamba-1.5-Mini, with 12B active parameters. Both models are fine-tuned for a variety of conversational and instruction-following capabi...

## Empirical Evaluation Highlights

- **Jamba 1.5-Large** (`ai21-labs/jamba-1.5-large`): `bench/gsm8k`: **84.6** (2026-12-25) · `bench/medqa`: **69.8** (2026-12-25) · `bench/math`: **69.2** (2026-12-25) · `bench/mmlu`: **68.3** (2026-12-25) · `bench/legalbench`: **67.5** (2026-12-25) · `bench/wmt14-5pair-en`: **20.3** (2026-12-25)
