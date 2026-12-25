# MiniMax-M3 — Hugging Face Model Card Metadata Digest (MiniMaxAI/MiniMax-M3)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-minimax-minimax-m3` |
| **Kind** | `model_card` |
| **Authors / Organization** | MiniMaxAI |
| **Published** | `2026-06-01` |
| **Canonical URL** | https://huggingface.co/MiniMaxAI/MiniMax-M3 |
| **License / Terms** | `minimax-community` |
| **Provenance SHA-256** | `18f07d21cd9e7ac89cf7985e3b895e97c27c07d5274590609e8c7ed3ef4d705d` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `minimax/minimax-m3` | MiniMax-M3 | T2 | `2026-06-01` | `omni_multimodal` | `moe` | `L1_open_weights_restricted` | `minimax-community` | 428B / 22B | 1049k | 148.8 |

## Grounded Factual Overview

- **MiniMax-M3** (`minimax/minimax-m3`): MiniMax M3 is officially released today. M3 reaches frontier-level performance on specialized tasks such as coding and agentic work. It uses MSA (MiniMax Sparse Attention), a new attention architecture proposed by our team, and supports ultra-long context windows of up to 1M tokens. To much anticipation, it is also a natively multimodal model that supports image and video input and can operate a desktop computer. These three capabilities are now table stakes for closed-source frontier models. M3 is currently the...

## Empirical Evaluation Highlights

- **MiniMax-M3** (`minimax/minimax-m3`): `bench/gpqa-diamond`: **92.7** (2026-11-28) · `bench/mmlu-pro`: **84.2** (2026-11-28) · `bench/osworld-verified`: **75.2** (2026-06-08) · `bench/aime-2025`: **71.1** (2026-08-10) · `bench/livebench`: **67.4** (2026-09-27) · `bench/dtbench`: **64.9** (2026-08-12) · `bench/surface-evolver-bench`: **55.0** (2026-06-19) · `bench/critpt`: **45.4** (2026-10-22)
