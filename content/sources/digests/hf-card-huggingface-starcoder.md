# StarCoder — Hugging Face Model Card Metadata Digest (bigcode/starcoder)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-huggingface-starcoder` |
| **Kind** | `model_card` |
| **Authors / Organization** | bigcode |
| **Published** | `2023-05-09` |
| **Canonical URL** | https://huggingface.co/bigcode/starcoder |
| **License / Terms** | `BigCode-OpenRAIL-M` |
| **Provenance SHA-256** | `372d22596cd427eaedff97f10bad4b8d9d681a55e1d8e0b65f3fce2ed37fa080` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `huggingface/starcoder` | StarCoder | T2 | `2023-05-09` | `llm_code` | `dense` | `L1_open_weights_restricted` | `BigCode-OpenRAIL-M` | 15.5B | 8k | — |

## Grounded Factual Overview

- **StarCoder** (`huggingface/starcoder`): "The BigCode community, an open-scientific collaboration working on the responsible development of Large Language Models for Code (Code LLMs), introduces StarCoder and StarCoderBase: 15.5B parameter models with 8K context length, infilling capabilities and fast large-batch inference enabled by multi-query attention. StarCoderBase is trained on 1 trillion tokens sourced from The Stack, a large collection of permissively licensed GitHub repositories with inspection tools and an opt-out process. We fine-tuned StarC...

## Empirical Evaluation Highlights

- **StarCoder** (`huggingface/starcoder`): `bench/winogrande`: **56.3** (2024-02-14) · `bench/hellaswag`: **47.9** (2024-02-14) · `bench/truthfulqa`: **41.3** (2024-02-14) · `bench/arc-challenge`: **30.3** (2024-02-14) · `bench/mmlu`: **29.5** (2024-02-14) · `bench/gsm8k`: **9.2** (2024-02-14)

## Training Compute & Token Budgets

- **StarCoder** (`huggingface/starcoder`): `8.46e+22 FLOP` · `0.20375T tokens`
