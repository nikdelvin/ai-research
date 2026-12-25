# Gemini 2.5 Flash Model Card

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-model-card-google-deepmind-gemini-2-5-flash-apr-2025` |
| **Kind** | `model_card` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2025-04-17` |
| **Canonical URL** | https://storage.googleapis.com/deepmind-media/gemini/gemini_2_5_flash_model_card.pdf |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `4d565a6ede60d2042323e72d580afafae56ba529d225ad3c1e6ccaaf2ac0536f` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/gemini-2.5-flash-apr-2025` | Gemini 2.5 Flash (Apr 2025) | T2 | `2025-04-17` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 1049k | 140.5 |
| `google-deepmind/gemini-2.5-flash-jun-2025` | Gemini 2.5 Flash (Jun 2025) | T2 | `2025-06-17` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 1049k | 141.5 |
| `google-deepmind/gemini-2.5-flash-lite` | Gemini 2.5 Flash Lite | T2 | `2025-07-22` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 1049k | — |
| `google-deepmind/gemini-2.5-flash-lite-jun-2025` | Gemini 2.5 Flash-Lite (Jun 2025) | T2 | `2025-06-17` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 1049k | 133.1 |
| `google-deepmind/gemini-2.5-flash-may-2025` | Gemini 2.5 Flash (May 2025) | T2 | `2025-05-20` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 1049k | 141.4 |
| `google-deepmind/gemini-2.5-flash-sep-2025` | Gemini 2.5 Flash (Sep 2025) | T2 | `2025-09-25` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 1049k | 141.9 |

## Grounded Factual Overview

- **Gemini 2.5 Flash (Apr 2025)** (`google-deepmind/gemini-2.5-flash-apr-2025`): Gemini 2.5 Flash (Apr 2025) is a proprietary language model released by Google DeepMind on 2025-04-17 featuring 1.0M-token context; documented in Gemini 2.5 Flash Model Card.
- **Gemini 2.5 Flash (Jun 2025)** (`google-deepmind/gemini-2.5-flash-jun-2025`): Gemini 2.5 Flash (Jun 2025) is a proprietary language model released by Google DeepMind on 2025-06-17 featuring 1.0M-token context; documented in Gemini 2.5 Flash Model Card.
- **Gemini 2.5 Flash Lite** (`google-deepmind/gemini-2.5-flash-lite`): Gemini 2.5 Flash-Lite is a lightweight reasoning model in the Gemini 2.5 family, optimized for ultra-low latency and cost efficiency. It offers improved throughput, faster token generation, and better performance...
- **Gemini 2.5 Flash-Lite (Jun 2025)** (`google-deepmind/gemini-2.5-flash-lite-jun-2025`): Gemini 2.5 Flash-Lite (Jun 2025) is a proprietary language model released by Google DeepMind on 2025-06-17 featuring 1.0M-token context; documented in Gemini 2.5 Flash Model Card.
- **Gemini 2.5 Flash (May 2025)** (`google-deepmind/gemini-2.5-flash-may-2025`): Gemini 2.5 Flash (May 2025) is a proprietary language model released by Google DeepMind on 2025-05-20 featuring 1.0M-token context; documented in Gemini 2.5 Flash Model Card.
- **Gemini 2.5 Flash (Sep 2025)** (`google-deepmind/gemini-2.5-flash-sep-2025`): Gemini 2.5 Flash (Sep 2025) is a proprietary language model released by Google DeepMind on 2025-09-25 featuring 1.0M-token context; documented in Gemini 2.5 Flash Model Card.

## Empirical Evaluation Highlights

- **Gemini 2.5 Flash (Apr 2025)** (`google-deepmind/gemini-2.5-flash-apr-2025`): `bench/ifeval`: **89.8** (2026-04-30) · `bench/wildbench`: **81.7** (2026-12-25) · `bench/livecodebench`: **75.1** (2025-04-17) · `bench/livebench`: **74.8** (2026-09-27) · `bench/aime-2025`: **73.1** (2025-04-22) · `bench/geobench`: **73.0** (2025-04-17) · `bench/mmlu-pro`: **63.9** (2026-04-30) · `bench/harmbench-strongreject`: **62.6** (2026-04-30)
- **Gemini 2.5 Flash (Jun 2025)** (`google-deepmind/gemini-2.5-flash-jun-2025`): `bench/livebench`: **78.4** (2026-09-27) · `bench/dtbench`: **60.9** (2026-08-12) · `bench/balrog`: **33.5** (2025-06-17) · `bench/arc-agi-1`: **33.3** (2026-12-21) · `bench/lmca`: **32.3** (2026-08-12) · `bench/simplebench`: **29.4** (2025-06-17) · `bench/swe-bench-verified`: **28.7** (2025-07-26) · `bench/terminal-bench`: **17.1** (2025-06-17)
- **Gemini 2.5 Flash Lite** (`google-deepmind/gemini-2.5-flash-lite`): `bench/wildbench`: **81.8** (2026-12-25) · `bench/ifeval`: **81.0** (2026-11-28) · `bench/harmbench-strongreject`: **67.5** (2026-11-28) · `bench/mmlu-pro`: **53.7** (2026-04-30) · `bench/omni-math`: **48.0** (2026-12-25) · `bench/livebench`: **47.9** (2026-09-27) · `bench/gpqa-main`: **30.9** (2026-12-25)
- **Gemini 2.5 Flash-Lite (Jun 2025)** (`google-deepmind/gemini-2.5-flash-lite-jun-2025`): `bench/livebench`: **58.4** (2025-06-17) · `bench/fiction-livebench`: **47.2** (2025-06-17) · `bench/dtbench`: **38.0** (2026-08-12) · `bench/weirdml`: **35.2** (2025-06-17) · `bench/lmca`: **21.3** (2026-08-12)
- **Gemini 2.5 Flash (May 2025)** (`google-deepmind/gemini-2.5-flash-may-2025`): `bench/fiction-livebench`: **77.8** (2025-05-20) · `bench/livecodebench`: **76.2** (2025-05-20) · `bench/geobench`: **76.0** (2025-05-20) · `bench/aime-2025`: **70.8** (2025-05-20) · `bench/aider-polyglot`: **55.1** (2025-05-20) · `bench/weirdml`: **41.0** (2025-05-20) · `bench/arc-agi-1`: **33.8** (2025-05-20) · `bench/hle`: **11.0** (2025-05-20)
- **Gemini 2.5 Flash (Sep 2025)** (`google-deepmind/gemini-2.5-flash-sep-2025`): `bench/mmlu-pro`: **83.7** (2026-11-28) · `bench/gpqa-diamond`: **81.6** (2026-04-28) · `bench/livebench`: **68.2** (2025-09-25) · `bench/weirdml`: **41.9** (2025-09-25) · `bench/the-agent-company`: **41.1** (2025-09-25) · `bench/vpct`: **19.3** (2025-09-25) · `bench/terminal-bench`: **17.1** (2025-11-03)
