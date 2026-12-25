# SantaCoder — Hugging Face Model Card Metadata Digest (bigcode/santacoder)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-huggingface-santacoder` |
| **Kind** | `model_card` |
| **Authors / Organization** | bigcode |
| **Published** | `2023-01-09` |
| **Canonical URL** | https://huggingface.co/bigcode/santacoder |
| **License / Terms** | `BigCode-OpenRAIL-M` |
| **Provenance SHA-256** | `b86609cbd6af8bf52dd3d9c8a508222dc1d9061dd873ad2c40841d2b23de8d4e` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `huggingface/santacoder` | SantaCoder | T2 | `2023-01-09` | `llm_code` | `dense` | `L1_open_weights_restricted` | `BigCode-OpenRAIL-M` | 1.1B | 2k | — |

## Grounded Factual Overview

- **SantaCoder** (`huggingface/santacoder`): The BigCode project is an open-scientific collaboration working on the responsible development of large language models for code. This tech report describes the progress of the collaboration until December 2022, outlining the current state of the Personally Identifiable Information (PII) redaction pipeline, the experiments conducted to de-risk the model architecture, and the experiments investigating better preprocessing methods for the training data. We train 1.1B parameter models on the Java, JavaScript, and P...

## Empirical Evaluation Highlights

- **SantaCoder** (`huggingface/santacoder`): `bench/truthfulqa`: **51.2** (2023-10-16) · `bench/winogrande`: **48.1** (2023-10-16) · `bench/arc-challenge`: **26.3** (2023-10-16) · `bench/mmlu`: **25.9** (2023-10-16) · `bench/hellaswag`: **25.6** (2023-10-16) · `bench/gsm8k`: **0.0** (2023-10-16)

## Training Compute & Token Budgets

- **SantaCoder** (`huggingface/santacoder`): `2.10e+21 FLOP`
