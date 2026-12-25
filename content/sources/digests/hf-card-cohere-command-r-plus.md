# Command R+ — Hugging Face Model Card Metadata Digest (CohereLabs/c4ai-command-r-plus)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-cohere-command-r-plus` |
| **Kind** | `model_card` |
| **Authors / Organization** | CohereLabs |
| **Published** | `2024-04-04` |
| **Canonical URL** | https://huggingface.co/CohereLabs/c4ai-command-r-plus |
| **License / Terms** | `CC-BY-NC-4.0` |
| **Provenance SHA-256** | `91e35c72ca43c4210cfc36f96d2440e4a7e70a8107fab4666c0a3ab21bfb86c0` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `cohere/command-r-plus` | Command R+ | T2 | `2024-04-04` | `llm_text` | `dense` | `L1_open_weights_restricted` | `Non-Commercial-Research` | 104B | 128k | — |

## Grounded Factual Overview

- **Command R+** (`cohere/command-r-plus`): C4AI Command R+ is an open weights research release of a 104B billion parameter model with highly advanced capabilities, this includes Retrieval Augmented Generation (RAG) and tool use to automate sophisticated tasks. The tool use in this model generation enables multi-step tool use which allows the model to combine multiple tools over multiple steps to accomplish difficult tasks. C4AI Command R+ is a multilingual model evaluated in 10 languages for performance: English, French, Spanish, Italian, German, Brazili...

## Empirical Evaluation Highlights

- **Command R+** (`cohere/command-r-plus`): `bench/openbookqa`: **82.8** (2026-04-30) · `bench/ifeval`: **76.6** (2026-03-19) · `bench/gsm8k`: **73.8** (2026-04-30) · `bench/mmlu`: **69.4** (2026-04-30) · `bench/legalbench`: **67.2** (2026-12-25) · `bench/bbh`: **58.1** (2026-03-19) · `bench/medqa`: **56.7** (2026-12-25) · `bench/harmbench-strongreject`: **48.5** (2026-04-30)
