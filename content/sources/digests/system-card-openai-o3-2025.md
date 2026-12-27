# OpenAI o3 and o4-mini System Card

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-system-card-openai-o3-2025` |
| **Kind** | `system_card` |
| **Authors / Organization** | OpenAI |
| **Published** | `2025-04-16` |
| **Canonical URL** | https://openai.com/index/o3-o4-mini-system-card/ |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `34fe9d64927b9ca5fd14fbe7b04dd28c5ab88919b607dcfad7453cc1daec43e7` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `openai/o3` | OpenAI o3 | T1 | `2025-04-16` | `llm_reasoning` | `—` | `L0_closed_api` | `Proprietary` | — | 200k | 146.9 |
| `openai/o3-pro` | o3-pro | T2 | `2025-06-10` | `llm_reasoning` | `—` | `L0_closed_api` | `Proprietary` | — | 200k | 147.3 |

## Grounded Factual Overview

- **OpenAI o3** (`openai/o3`): Agentic tool-integrated reasoning model highlighting test-time compute scaling on ARC-AGI-1, FrontierMath, and SWE-bench.
- **o3-pro** (`openai/o3-pro`): o3-pro is a proprietary reasoning language model released by OpenAI on 2025-06-10 featuring 195K-token context; documented in OpenAI o3 and o4-mini System Card.

## Empirical Evaluation Highlights

- **OpenAI o3** (`openai/o3`): `bench/harmbench-strongreject`: **98.4** (2026-04-30) · `bench/math`: **97.8** (2025-04-16) · `bench/fiction-livebench`: **88.9** (2025-04-16) · `bench/ifeval`: **86.9** (2026-04-30) · `bench/wildbench`: **86.1** (2026-12-25) · `bench/mmlu-pro`: **85.9** (2026-04-30) · `bench/livebench`: **85.3** (2026-09-27) · `bench/livecodebench`: **84.7** (2025-04-16)
- **o3-pro** (`openai/o3-pro`): `bench/fiction-livebench`: **97.2** (2025-06-10) · `bench/aider-polyglot`: **84.9** (2025-06-10) · `bench/dtbench`: **78.2** (2026-08-12) · `bench/arc-agi-1`: **60.2** (2025-06-10) · `bench/weirdml`: **58.2** (2025-06-10) · `bench/lmca`: **45.3** (2026-08-12) · `bench/arc-agi-2`: **4.9** (2025-06-10)
