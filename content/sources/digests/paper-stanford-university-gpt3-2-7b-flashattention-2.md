# FlashAttention-2: Faster Attention with Better Parallelism and Work Partitioning

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-stanford-university-gpt3-2-7b-flashattention-2` |
| **Kind** | `paper` |
| **Authors / Organization** | Stanford University |
| **Published** | `2023-07-18` |
| **Canonical URL** | https://arxiv.org/abs/2307.08691 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `b153cbb67fb195e821a4a0e07c7c3b9b48eed088acceb47bef98814f8ea0a6dd` |
| **Scholarly Citations (OpenAlex CC0)** | 4,190 (1751.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `stanford-university/gpt3-2.7b-flashattention-2` | GPT3-2.7B (FlashAttention-2) | T2 | `2023-07-18` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 2.7B | 2k | — |

## Grounded Factual Overview

- **GPT3-2.7B (FlashAttention-2)** (`stanford-university/gpt3-2.7b-flashattention-2`): Scaling Transformers to longer sequence lengths has been a major problem in the last several years, promising to improve performance in language modeling and high-resolution image understanding, as well as to unlock new applications in code, audio, and video generation. The attention layer is the main bottleneck in scaling to longer sequences, as its runtime and memory increase quadratically in the sequence length. FlashAttention exploits the asymmetric GPU memory hierarchy to bring significant memory saving (li...
