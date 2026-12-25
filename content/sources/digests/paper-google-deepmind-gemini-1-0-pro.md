# Gemini: A Family of Highly Capable Multimodal Models

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-gemini-1-0-pro` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2023-12-06` |
| **Canonical URL** | https://storage.googleapis.com/deepmind-media/gemini/gemini_1_report.pdf |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `ff7973c8f109a6bc9bf834ee87dcfe064f044e7089cb5c42f7e66182f1d556bc` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/gemini-1.0-pro` | Gemini 1.0 Pro | T2 | `2023-12-06` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 33k | 114.6 |
| `google-deepmind/gemini-1.0-ultra` | Gemini 1.0 Ultra | T2 | `2023-12-06` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 33k | — |

## Grounded Factual Overview

- **Gemini 1.0 Pro** (`google-deepmind/gemini-1.0-pro`): This report introduces a new family of multimodal models, Gemini, that exhibit remarkable capabilities across image, audio, video, and text understanding. The Gemini family consists of Ultra, Pro, and Nano sizes, suitable for applications ranging from complex reasoning tasks to on-device memory-constrained use-cases. Evaluation on a broad range of benchmarks shows that our most-capable Gemini Ultra model advances the state of the art in 30 of 32 of these benchmarks — notably being the first model to achieve huma...
- **Gemini 1.0 Ultra** (`google-deepmind/gemini-1.0-ultra`): This report introduces a new family of multimodal models, Gemini, that exhibit remarkable capabilities across image, audio, video, and text understanding. The Gemini family consists of Ultra, Pro, and Nano sizes, suitable for applications ranging from complex reasoning tasks to on-device memory-constrained use-cases. Evaluation on a broad range of benchmarks shows that our most-capable Gemini Ultra model advances the state of the art in 30 of 32 of these benchmarks — notably being the first model to achieve huma...

## Empirical Evaluation Highlights

- **Gemini 1.0 Pro** (`google-deepmind/gemini-1.0-pro`): `bench/openbookqa`: **83.6** (2026-11-29) · `bench/gsm8k`: **81.6** (2026-04-30) · `bench/mmlu`: **70.0** (2026-04-30) · `bench/math`: **66.5** (2026-04-30) · `bench/medqa`: **48.3** (2026-12-25) · `bench/legalbench`: **47.5** (2026-12-25) · `bench/gpqa-diamond`: **34.0** (2025-01-27) · `bench/wmt14-5pair-en`: **19.4** (2026-12-25)

## Training Compute & Token Budgets

- **Gemini 1.0 Ultra** (`google-deepmind/gemini-1.0-ultra`): `5.00e+25 FLOP`
