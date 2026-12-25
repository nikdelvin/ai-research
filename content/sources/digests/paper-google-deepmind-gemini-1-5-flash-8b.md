# Gemini 1.5: Unlocking multimodal understanding across millions of tokens of context

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-gemini-1-5-flash-8b` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2024-10-03` |
| **Canonical URL** | https://storage.googleapis.com/deepmind-media/gemini/gemini_v1_5_report.pdf |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `901fa2fdbb6742a2c6ff9d7db0ee0de530ae32fd00f2f16dcba888602743055d` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/gemini-1.5-flash-8b` | Gemini 1.5 Flash 8B | T2 | `2024-10-03` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 8B | 1049k | — |
| `google-deepmind/gemini-1.5-flash-may-2024` | Gemini 1.5 Flash (May 2024) | T2 | `2024-05-23` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 1049k | 120.8 |
| `google-deepmind/gemini-1.5-flash-sep-2024` | Gemini 1.5 Flash (Sep 2024) | T2 | `2024-09-24` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 1049k | 127.2 |
| `google-deepmind/gemini-1.5-pro-may-2024` | Gemini 1.5 Pro (May 2024) | T2 | `2024-05-14` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 2097k | 125.9 |
| `google-deepmind/gemini-1.5-pro-sept-2024` | Gemini 1.5 Pro (Sept 2024) | T2 | `2024-09-24` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 2097k | 130.5 |

## Grounded Factual Overview

- **Gemini 1.5 Flash 8B** (`google-deepmind/gemini-1.5-flash-8b`): Gemini 1.5 Flash 8B is a proprietary dense language model released by Google DeepMind on 2024-10-03 featuring 8B parameters, 1.0M-token context; documented in Gemini 1.5: Unlocking multimodal understanding across millions of tokens of context.
- **Gemini 1.5 Flash (May 2024)** (`google-deepmind/gemini-1.5-flash-may-2024`): Gemini 1.5 Flash (May 2024) is a proprietary language model released by Google DeepMind on 2024-05-23 featuring 1.0M-token context; documented in Gemini 1.5: Unlocking multimodal understanding across millions of tokens of context.
- **Gemini 1.5 Flash (Sep 2024)** (`google-deepmind/gemini-1.5-flash-sep-2024`): Gemini 1.5 Flash (Sep 2024) is a proprietary language model released by Google DeepMind on 2024-09-24 featuring 1.0M-token context; documented in Gemini 1.5: Unlocking multimodal understanding across millions of tokens of context.
- **Gemini 1.5 Pro (May 2024)** (`google-deepmind/gemini-1.5-pro-may-2024`): Gemini 1.5 Pro (May 2024) is a proprietary language model released by Google DeepMind on 2024-05-14 featuring 2.1M-token context; documented in Gemini 1.5: Unlocking multimodal understanding across millions of tokens of context.
- **Gemini 1.5 Pro (Sept 2024)** (`google-deepmind/gemini-1.5-pro-sept-2024`): Gemini 1.5 Pro (Sept 2024) is a proprietary language model released by Google DeepMind on 2024-09-24 featuring 2.1M-token context; documented in Gemini 1.5: Unlocking multimodal understanding across millions of tokens of context.

## Empirical Evaluation Highlights

- **Gemini 1.5 Flash 8B** (`google-deepmind/gemini-1.5-flash-8b`): `bench/gpqa-diamond`: **33.0** (2025-03-12) · `bench/livebench`: **32.3** (2026-09-27) · `bench/aime-2025`: **4.6** (2025-02-25)
- **Gemini 1.5 Flash (May 2024)** (`google-deepmind/gemini-1.5-flash-may-2024`): `bench/gsm8k`: **82.4** (2024-05-23) · `bench/mmlu`: **77.8** (2026-04-30) · `bench/math`: **75.3** (2026-12-25) · `bench/medqa`: **68.0** (2026-12-25) · `bench/legalbench`: **66.1** (2026-12-25) · `bench/gpqa-diamond`: **40.4** (2025-01-27) · `bench/livebench`: **38.5** (2026-09-27) · `bench/wmt14-5pair-en`: **22.5** (2026-12-25)
- **Gemini 1.5 Flash (Sep 2024)** (`google-deepmind/gemini-1.5-flash-sep-2024`): `bench/openbookqa`: **92.1** (2026-04-30) · `bench/ifeval`: **83.1** (2026-11-28) · `bench/math`: **83.0** (2026-04-30) · `bench/harmbench-strongreject`: **82.8** (2026-11-28) · `bench/wildbench`: **79.2** (2026-12-25) · `bench/geobench`: **76.0** (2025-03-01) · `bench/mmlu`: **75.9** (2026-04-30) · `bench/piqa`: **75.0** (2024-09-24)
- **Gemini 1.5 Pro (May 2024)** (`google-deepmind/gemini-1.5-pro-may-2024`): `bench/bbh`: **85.6** (2024-05-14) · `bench/gsm8k`: **83.6** (2026-12-25) · `bench/math`: **82.5** (2026-12-25) · `bench/mmlu`: **81.2** (2024-05-14) · `bench/legalbench`: **75.7** (2026-12-25) · `bench/medqa`: **69.2** (2026-12-25) · `bench/gpqa-diamond`: **45.9** (2025-01-27) · `bench/livebench`: **42.2** (2026-09-27)
- **Gemini 1.5 Pro (Sept 2024)** (`google-deepmind/gemini-1.5-pro-sept-2024`): `bench/math`: **92.0** (2026-12-25) · `bench/ifeval`: **83.7** (2026-12-25) · `bench/mmlu`: **82.5** (2024-09-24) · `bench/gsm8k`: **81.7** (2026-12-25) · `bench/wildbench`: **81.3** (2026-12-25) · `bench/medqa`: **77.1** (2026-12-25) · `bench/legalbench`: **74.7** (2026-12-25) · `bench/mmlu-pro`: **73.7** (2026-12-25)
