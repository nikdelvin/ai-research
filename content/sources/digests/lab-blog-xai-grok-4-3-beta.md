# xAI Model Documentation: Grok 4.3 (Beta & GA)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-lab-blog-xai-grok-4-3-beta` |
| **Kind** | `model_card` |
| **Authors / Organization** | xAI |
| **Published** | `2026-04-17` |
| **Canonical URL** | https://docs.x.ai/developers/models/grok-4.3 |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `3c3f96c354e76a16ba62614bce3713027efc454f976e9df09980797ea5aa9b2a` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `xai/grok-4.3` | Grok 4.3 | T2 | `2026-04-30` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 1000k | — |
| `xai/grok-4.3-beta` | Grok 4.3 Beta | T2 | `2026-04-17` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 1000k | 149.6 |

## Grounded Factual Overview

- **Grok 4.3** (`xai/grok-4.3`): xAI Grok 4.3 enterprise reasoning model featuring a 1M context window, configurable reasoning effort, multimodal inputs, and tool calling.
- **Grok 4.3 Beta** (`xai/grok-4.3-beta`): April 2026 preview release of xAI Grok 4.3 (1M context window, configurable reasoning effort, ECI 149.6).

## Empirical Evaluation Highlights

- **Grok 4.3** (`xai/grok-4.3`): `bench/gpqa-diamond`: **91.4** (2026-09-10) · `bench/mmlu-pro`: **85.8** (2026-09-10) · `bench/livebench`: **63.0** (2026-09-27)
- **Grok 4.3 Beta** (`xai/grok-4.3-beta`): `bench/aime-2025`: **93.3** (2026-06-17) · `bench/gpqa-diamond`: **88.8** (2026-06-17) · `bench/dtbench`: **84.5** (2026-08-12) · `bench/geobench`: **56.0** (2026-04-17) · `bench/weirdml`: **49.9** (2026-04-17) · `bench/lmca`: **45.1** (2026-08-12) · `bench/frontiermath`: **42.8** (2026-06-17) · `bench/simpleqa`: **33.2** (2026-08-27)
