# Qwen3.6 Series Technical Blog

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-lab-blog-alibaba-qwen-qwen-3-6-flash` |
| **Kind** | `lab_blog` |
| **Authors / Organization** | Alibaba Qwen Team |
| **Published** | `2026-04-20` |
| **Canonical URL** | https://qwen.ai/blog?id=qwen3.6 |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `ff362c7615c6964bee6317b08ba397b75733a90d1f65e6e75036b008e701219f` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `alibaba-qwen/qwen-3.6-flash` | Qwen 3.6 Flash | T2 | `2026-04-27` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 1000k | 144.0 |
| `alibaba-qwen/qwen-3.6-max-preview` | Qwen 3.6 Max (Preview) | T2 | `2026-04-20` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 262k | 149.2 |
| `alibaba-qwen/qwen-3.6-plus` | Qwen 3.6 Plus | T2 | `2026-04-01` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 1000k | 148.6 |

## Grounded Factual Overview

- **Qwen 3.6 Flash** (`alibaba-qwen/qwen-3.6-flash`): Qwen3.6 Flash is a fast, efficient language model from Alibaba's Qwen 3.6 series. It supports text, image, and video input with a 1M token context window. Tiered pricing kicks in...
- **Qwen 3.6 Max (Preview)** (`alibaba-qwen/qwen-3.6-max-preview`): Qwen 3.6 Max (Preview) is a proprietary language model released by Alibaba Cloud (Qwen) on 2026-04-20 featuring 256K-token context; documented in Qwen3.6 Series Technical Blog.
- **Qwen 3.6 Plus** (`alibaba-qwen/qwen-3.6-plus`): Following the release of the Qwen3.5 series in February, we are thrilled to announce the official launch of Qwen3.6-Plus. Available immediately via our API, this release represents a massive capability upgrade over its predecessor. Most notably, we have drastically enhanced the model’s agentic coding capabilities. From frontend web development to complex, repository-level problem solving, Qwen3.6-Plus sets a new state-of-the-art standard. Furthermore, Qwen3.6-Plus perceives the world with greater accuracy and sh...

## Empirical Evaluation Highlights

- **Qwen 3.6 Flash** (`alibaba-qwen/qwen-3.6-flash`): `bench/aime-2025`: **84.4** (2026-08-07) · `bench/gpqa-diamond`: **83.3** (2026-08-07) · `bench/dtbench`: **61.8** (2026-08-12) · `bench/livebench`: **60.0** (2026-09-27) · `bench/lmca`: **36.5** (2026-08-12) · `bench/frontiermath`: **22.5** (2026-08-29) · `bench/simplebench`: **22.2** (2026-04-27) · `bench/simpleqa`: **15.9** (2026-08-27)
- **Qwen 3.6 Max (Preview)** (`alibaba-qwen/qwen-3.6-max-preview`): `bench/aime-2025`: **91.1** (2026-08-07) · `bench/gpqa-diamond`: **87.4** (2026-08-07) · `bench/dtbench`: **78.7** (2026-08-12) · `bench/swe-bench-verified`: **76.7** (2026-05-28) · `bench/simplebench`: **55.6** (2026-04-20) · `bench/simpleqa`: **52.0** (2026-08-27) · `bench/lmca`: **50.0** (2026-08-12) · `bench/frontiermath`: **23.1** (2026-05-27)
- **Qwen 3.6 Plus** (`alibaba-qwen/qwen-3.6-plus`): `bench/aime-2025`: **93.3** (2026-08-07) · `bench/gpqa-diamond`: **90.4** (2026-04-18) · `bench/mmlu-pro`: **87.7** (2026-09-10) · `bench/dtbench`: **69.8** (2026-08-12) · `bench/livebench`: **68.9** (2026-06-25) · `bench/swe-bench-verified`: **57.9** (2026-05-14) · `bench/simpleqa`: **44.1** (2026-08-27) · `bench/lmca`: **38.9** (2026-08-12)
