# Nemotron 3-Nano-30B-A3B — Hugging Face Model Card Metadata Digest (nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-BF16)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-nvidia-nemotron-3-nano-30b-a3b` |
| **Kind** | `model_card` |
| **Authors / Organization** | nvidia |
| **Published** | `2025-12-15` |
| **Canonical URL** | https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-BF16 |
| **License / Terms** | `NVIDIA-Open-Model-License` |
| **Provenance SHA-256** | `51de4d54e40071e3724af2fd684139824d57a13ad876a8fc9b9c0576e84c0789` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `nvidia/nemotron-3-nano-30b-a3b` | Nemotron 3-Nano-30B-A3B | T2 | `2025-12-15` | `llm_text` | `moe` | `L1_open_weights_restricted` | `NVIDIA-Open-Model-License` | 31.6B / 3.2B | 262k | — |

## Grounded Factual Overview

- **Nemotron 3-Nano-30B-A3B** (`nvidia/nemotron-3-nano-30b-a3b`): We present Nemotron 3 Nano 30B-A3B, a Mixture-of-Experts hybrid MambaTransformer language model. Nemotron 3 Nano was pretrained on 25 trillion text tokens, including more than 3 trillion new unique tokens over Nemotron 2, followed by supervised fine tuning and large-scale RL on diverse environments. Nemotron 3 Nano achieves better accuracy than our previous generation Nemotron 2 Nano while activating less than half of the parameters per forward pass. It achieves up to 3.3× higher inference throughput than simila...

## Empirical Evaluation Highlights

- **Nemotron 3-Nano-30B-A3B** (`nvidia/nemotron-3-nano-30b-a3b`): `bench/mmlu-pro`: **78.3** (2026-08-13)

## Training Compute & Token Budgets

- **Nemotron 3-Nano-30B-A3B** (`nvidia/nemotron-3-nano-30b-a3b`): `4.80e+23 FLOP`
