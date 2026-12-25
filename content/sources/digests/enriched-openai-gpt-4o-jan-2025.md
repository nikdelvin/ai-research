# OpenAI API Model Documentation: GPT-4o (Jan 2025 Update)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-enriched-openai-gpt-4o-jan-2025` |
| **Kind** | `model_card` |
| **Authors / Organization** | OpenAI |
| **Published** | `2025-01-29` |
| **Canonical URL** | https://developers.openai.com/api/docs/models/gpt-4o |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `79810f396768d2caf0176bf64e864285ca8d01274a67bb2c1d35ec1040006817` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `openai/gpt-4o-jan-2025` | GPT-4o (Jan 2025) | T2 | `2025-01-29` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 128k | — |
| `openai/gpt-4o-nov-2024` | GPT-4o (Nov 2024) | T2 | `2024-11-20` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 128k | 128.4 |

## Grounded Factual Overview

- **GPT-4o (Jan 2025)** (`openai/gpt-4o-jan-2025`): We’re announcing GPT-4o, our new flagship model that can reason across audio, vision, and text in real time. GPT-4o (“o” for “omni”) is a step towards much more natural human-computer interaction—it accepts as input any combination of text, audio, image, and video and generates any combination of text, audio, and image outputs. It can respond to audio inputs in as little as 232 milliseconds, with an average of 320 milliseconds, which is similar to human response time(opens in a new window) in a conversation. It...
- **GPT-4o (Nov 2024)** (`openai/gpt-4o-nov-2024`): We’re announcing GPT-4o, our new flagship model that can reason across audio, vision, and text in real time. GPT-4o (“o” for “omni”) is a step towards much more natural human-computer interaction—it accepts as input any combination of text, audio, image, and video and generates any combination of text, audio, and image outputs. It can respond to audio inputs in as little as 232 milliseconds, with an average of 320 milliseconds, which is similar to human response time(opens in a new window) in a conversation. It...

## Empirical Evaluation Highlights

- **GPT-4o (Jan 2025)** (`openai/gpt-4o-jan-2025`): `bench/livebench`: **57.8** (2025-01-29)
- **GPT-4o (Nov 2024)** (`openai/gpt-4o-nov-2024`): `bench/mmlu`: **84.1** (2024-11-20) · `bench/wildbench`: **82.8** (2026-12-25) · `bench/ifeval`: **81.7** (2026-12-25) · `bench/mmlu-pro`: **71.3** (2026-12-25) · `bench/geobench`: **71.0** (2025-03-01) · `bench/livebench`: **52.2** (2024-11-25) · `bench/gpqa-main`: **52.0** (2026-12-25) · `bench/math`: **49.8** (2025-02-05)
