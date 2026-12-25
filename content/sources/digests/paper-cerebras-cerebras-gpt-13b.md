# Cerebras-GPT: Open Compute-Optimal Language Models Trained on the Cerebras Wafer-Scale Cluster

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-cerebras-cerebras-gpt-13b` |
| **Kind** | `paper` |
| **Authors / Organization** | Cerebras Systems |
| **Published** | `2023-03-20` |
| **Canonical URL** | https://arxiv.org/abs/2304.03208 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `cfec928e99c82570f7c5d788512356571804108f8d2b9da1adb56cd6eda2a1f2` |
| **Scholarly Citations (OpenAlex CC0)** | 200 (52.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `cerebras/cerebras-gpt-13b` | Cerebras-GPT-13B | T2 | `2023-03-20` | `llm_text` | `dense` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 13B | 2k | 49.3 |

## Grounded Factual Overview

- **Cerebras-GPT-13B** (`cerebras/cerebras-gpt-13b`): We study recent research advances that improve large language models through efficient pre-training and scaling, and open datasets and tools. We combine these advances to introduce Cerebras-GPT, a family of open compute-optimal language models scaled from 111M to 13B parameters. We train Cerebras-GPT models on the Eleuther Pile dataset following DeepMind Chinchilla scaling rules for efficient pre-training (highest accuracy for a given compute budget). We characterize the predictable power-law scaling and compare...

## Empirical Evaluation Highlights

- **Cerebras-GPT-13B** (`cerebras/cerebras-gpt-13b`): `bench/piqa`: **47.0** (2023-03-20) · `bench/hellaswag`: **45.9** (2023-03-20) · `bench/winogrande`: **21.6** (2023-03-20) · `bench/openbookqa`: **14.4** (2023-03-20) · `bench/arc-challenge`: **9.9** (2023-03-20) · `bench/mmlu`: **1.6** (2023-03-20)
