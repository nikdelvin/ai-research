# Llama 3.2 11B — Hugging Face Model Card Metadata Digest (meta-llama/Llama-3.2-11B-Vision-Instruct)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-meta-ai-llama-3-2-11b` |
| **Kind** | `model_card` |
| **Authors / Organization** | meta-llama |
| **Published** | `2024-09-24` |
| **Canonical URL** | https://huggingface.co/meta-llama/Llama-3.2-11B-Vision-Instruct |
| **License / Terms** | `Llama-3.2-Community` |
| **Provenance SHA-256** | `dc87230f4d969f71ca5a135c50a7b7db48d7644885101a1a1643c6981cc25e1f` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `meta-ai/llama-3.2-11b` | Llama 3.2 11B | T2 | `2024-09-24` | `omni_multimodal` | `dense` | `L1_open_weights_restricted` | `Llama-3.2-Community` | 10.6B | 131k | — |

## Grounded Factual Overview

- **Llama 3.2 11B** (`meta-ai/llama-3.2-11b`): Today, we’re releasing Llama 3.2, which includes small and medium-sized vision LLMs (11B and 90B), and lightweight, text-only models (1B and 3B) that fit onto edge and mobile devices, including pre-trained and instruction-tuned versions. Supported by a broad ecosystem, the Llama 3.2 11B and 90B vision models are drop-in replacements for their corresponding text model equivalents, while exceeding on image understanding tasks compared to closed models, such as Claude 3 Haiku. Unlike other open multimodal models, b...

## Empirical Evaluation Highlights

- **Llama 3.2 11B** (`meta-ai/llama-3.2-11b`): `bench/gsm8k`: **82.3** (2026-04-30) · `bench/math`: **73.9** (2026-04-30) · `bench/openbookqa`: **72.4** (2026-04-30) · `bench/mmlu`: **56.5** (2026-04-30) · `bench/legalbench`: **43.5** (2026-12-25) · `bench/medqa`: **27.0** (2026-12-25) · `bench/wmt14-5pair-en`: **17.9** (2026-12-25)

## Training Compute & Token Budgets

- **Llama 3.2 11B** (`meta-ai/llama-3.2-11b`): `5.79e+23 FLOP`
