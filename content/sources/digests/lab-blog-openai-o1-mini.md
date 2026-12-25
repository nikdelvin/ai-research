# Learning to reason with LLMs

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-lab-blog-openai-o1-mini` |
| **Kind** | `lab_blog` |
| **Authors / Organization** | OpenAI |
| **Published** | `2024-09-12` |
| **Canonical URL** | https://openai.com/index/learning-to-reason-with-llms/ |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `7535bb52366bf352589e0693b4bb1653d8e7451f3dbfe0ec1e5015756a178d60` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `openai/o1-mini` | o1-mini | T2 | `2024-09-12` | `llm_reasoning` | `moe` | `L0_closed_api` | `Proprietary` | — | 128k | 135.2 |

## Grounded Factual Overview

- **o1-mini** (`openai/o1-mini`): We've developed a new series of AI models designed to spend more time thinking before they respond. They can reason through complex tasks and solve harder problems than previous models in science, coding, and math. ... We’re also releasing OpenAI o1-mini, a faster, cheaper reasoning model that is particularly effective at coding. As a smaller model, o1-mini is 80% cheaper than o1-preview, making it a powerful, cost-effective model for applications that require reasoning but not broad world knowledge.

## Empirical Evaluation Highlights

- **o1-mini** (`openai/o1-mini`): `bench/harmbench-strongreject`: **92.3** (2026-11-28) · `bench/math`: **89.2** (2025-02-13) · `bench/mmlu-pro`: **80.3** (2026-08-13) · `bench/ifeval`: **73.8** (2025-03-20) · `bench/livecodebench`: **68.4** (2025-01-05) · `bench/gpqa-diamond`: **62.4** (2025-02-13) · `bench/livebench`: **62.0** (2026-09-27) · `bench/workarena`: **56.7** (2024-10-23)
