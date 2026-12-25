# Qwen3.8-Max: A New Bar for Coding and Cowork

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-lab-blog-alibaba-qwen-qwen-3-8-max` |
| **Kind** | `lab_blog` |
| **Authors / Organization** | Alibaba Cloud (Qwen) |
| **Published** | `2026-07-19` |
| **Canonical URL** | https://qwen.ai/blog?id=qwen3.8 |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `a2febbae8c55b56f291a684fe2da8c9e787a24ead1f41548a53ece96f37d4bc5` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `alibaba-qwen/qwen-3.8-max` | Qwen 3.8 Max | T2 | `2026-07-19` | `omni_multimodal` | `moe` | `L0_closed_api` | `Proprietary` | 2400B / 95B | 1000k | 157.4 |
| `alibaba-qwen/qwen3.8-flash` | Qwen3.8 Flash | T2 | `2026-08-26` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 1000k | — |
| `alibaba-qwen/qwen3.8-max-0902` | Qwen3.8 Max (0902) | T2 | `2026-09-01` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 1000k | 155.6 |
| `alibaba-qwen/qwen3.8-max-prime` | Qwen3.8 Max Prime | T2 | `2026-09-23` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 1000k | — |
| `alibaba-qwen/qwen3.8-omni-flash` | Qwen3.8 Omni Flash | T2 | `2026-09-21` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 1000k | — |

## Grounded Factual Overview

- **Qwen 3.8 Max** (`alibaba-qwen/qwen-3.8-max`): Today, we are officially releasing Qwen 3.8-Max, the most capable model in the Qwen family to date. This also marks the first time we will open-source the weights of a Qwen-Max-class model — the open weights will be released next week. Built upon the architectural foundation of Qwen 3.5, Qwen 3.8-Max scales to 2.4 trillion parameters, delivering comprehensive improvements across coding, work, research, and long-horizon tasks. It can not only answer more challenging questions, but also complete complex tasks end-...
- **Qwen3.8 Flash** (`alibaba-qwen/qwen3.8-flash`): Qwen3.8 Flash is a multimodal reasoning model from Alibaba. It is suited for coding assistance, agentic workflows, visual understanding, document and codebase analysis, desktop interaction, chart analysis, and long-video analysis.
- **Qwen3.8 Max (0902)** (`alibaba-qwen/qwen3.8-max-0902`): Qwen3.8 Max 0902 is an updated snapshot of Qwen3.8 Max from Alibaba's Qwen team. It is a 2.4-trillion-parameter mixture-of-experts model that accepts text, image, and video input and returns text,...
- **Qwen3.8 Max Prime** (`alibaba-qwen/qwen3.8-max-prime`): Qwen3.8 Max Prime is a higher-throughput variant of Qwen3.8 Max from Alibaba's Qwen team, served as a separate SKU at a higher price point. It accepts text, image, and video...
- **Qwen3.8 Omni Flash** (`alibaba-qwen/qwen3.8-omni-flash`): Qwen3.8 Omni Flash is an omni-modal reasoning model from Alibaba, the first Qwen model built around agentic capabilities with native audio-video understanding. It is suited for audio-video analysis and summarization,...

## Empirical Evaluation Highlights

- **Qwen 3.8 Max** (`alibaba-qwen/qwen-3.8-max`): `bench/aime-2025`: **99.4** (2026-08-04) · `bench/gpqa-diamond`: **92.7** (2026-08-04) · `bench/dtbench`: **86.7** (2026-08-12) · `bench/frontiermath`: **74.7** (2026-08-04) · `bench/apex-agents`: **63.3** (2026-08-02) · `bench/proofbench`: **58.0** (2026-08-02) · `bench/tau-bench`: **55.1** (2026-08-03) · `bench/lmca`: **54.4** (2026-08-12)
- **Qwen3.8 Max (0902)** (`alibaba-qwen/qwen3.8-max-0902`): `bench/aime-2025`: **100.0** (2026-09-02) · `bench/gpqa-diamond`: **92.3** (2026-09-02) · `bench/frontiermath`: **65.6** (2026-09-02) · `bench/critpt`: **51.4** (2026-10-22) · `bench/mirrorcode`: **47.8** (2026-10-21) · `bench/simpleqa`: **47.3** (2026-09-02) · `bench/chess-puzzles`: **33.7** (2026-10-13) · `bench/terminal-bench`: **27.0** (2026-09-02)
