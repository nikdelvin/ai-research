# Command R — Hugging Face Model Card Metadata Digest (CohereLabs/c4ai-command-r-v01)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-cohere-command-r` |
| **Kind** | `model_card` |
| **Authors / Organization** | CohereLabs |
| **Published** | `2024-03-11` |
| **Canonical URL** | https://huggingface.co/CohereLabs/c4ai-command-r-v01 |
| **License / Terms** | `CC-BY-NC-4.0` |
| **Provenance SHA-256** | `d4990fde8511fd2762e49a6d58f9923ad2c806c47915b861db5dbae175b852fd` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `cohere/command-r` | Command R | T2 | `2024-03-11` | `llm_text` | `dense` | `L1_open_weights_restricted` | `Non-Commercial-Research` | 35B | 128k | — |

## Grounded Factual Overview

- **Command R** (`cohere/command-r`): Today, we are introducing Command R, a new LLM aimed at large-scale production workloads. Command R targets the emerging “scalable” category of models that balance high efficiency with strong accuracy, enabling companies to move beyond proof of concept, and into production. Command R is a generative model optimized for long context tasks such as retrieval-augmented generation (RAG) and using external APIs and tools. It is designed to work in concert with our industry-leading Embed and Rerank models to provide be...

## Empirical Evaluation Highlights

- **Command R** (`cohere/command-r`): `bench/piqa`: **80.4** (2026-05-07) · `bench/openbookqa`: **78.2** (2026-04-30) · `bench/hellaswag`: **71.7** (2026-05-07) · `bench/ifeval`: **67.5** (2026-03-19) · `bench/mmlu`: **65.8** (2026-05-07) · `bench/winogrande`: **64.7** (2026-05-07) · `bench/medqa`: **55.5** (2026-12-25) · `bench/gsm8k`: **55.1** (2026-04-30)
