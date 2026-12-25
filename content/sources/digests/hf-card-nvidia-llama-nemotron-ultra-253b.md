# Llama Nemotron Ultra 253B — Hugging Face Model Card Metadata Digest (nvidia/Llama-3_1-Nemotron-Ultra-253B-v1)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-nvidia-llama-nemotron-ultra-253b` |
| **Kind** | `model_card` |
| **Authors / Organization** | nvidia |
| **Published** | `2025-03-18` |
| **Canonical URL** | https://huggingface.co/nvidia/Llama-3_1-Nemotron-Ultra-253B-v1 |
| **License / Terms** | `NVIDIA-Open-Model-License` |
| **Provenance SHA-256** | `c8ef8c94b06f77698f83c0a4a3b3db3215206f9528c8c098d085bd2b6f168150` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `nvidia/llama-nemotron-ultra-253b` | Llama Nemotron Ultra 253B | T2 | `2025-03-18` | `llm_text` | `dense` | `L1_open_weights_restricted` | `NVIDIA-Open-Model-License` | 253B | 131k | — |

## Grounded Factual Overview

- **Llama Nemotron Ultra 253B** (`nvidia/llama-nemotron-ultra-253b`): Llama-3.1-Nemotron-Ultra-253B-v1 is a large language model (LLM) which is a derivative of Meta Llama-3.1-405B-Instruct (AKA the reference model). It is a reasoning model that is post trained for reasoning, human chat preferences, and tasks, such as RAG and tool calling. The model supports a context length of 128K tokens. This model fits on a single 8xH100 node for inference. Llama-3.1-Nemotron-Ultra-253B-v1 is a model which offers a great tradeoff between model accuracy and efficiency. Efficiency (throughput) di...

## Empirical Evaluation Highlights

- **Llama Nemotron Ultra 253B** (`nvidia/llama-nemotron-ultra-253b`): `bench/livecodebench`: **77.7** (2025-03-18)

## Training Compute & Token Budgets

- **Llama Nemotron Ultra 253B** (`nvidia/llama-nemotron-ultra-253b`): `3.91e+25 FLOP` · `0.603T tokens`
