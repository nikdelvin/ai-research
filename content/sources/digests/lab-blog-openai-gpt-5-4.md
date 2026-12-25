# Introducing GPT‑5.4

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-lab-blog-openai-gpt-5-4` |
| **Kind** | `lab_blog` |
| **Authors / Organization** | OpenAI |
| **Published** | `2026-03-05` |
| **Canonical URL** | https://openai.com/index/introducing-gpt-5-4/ |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `a139813bc27cb90e5578a69198a33dac9ef4e68a781fad96076c7f4717732c8a` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `openai/gpt-5.4` | GPT-5.4 | T2 | `2026-03-05` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 1050k | 157.7 |
| `openai/gpt-5.4-pro` | GPT-5.4 Pro | T2 | `2026-03-05` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 1050k | 160.3 |

## Grounded Factual Overview

- **GPT-5.4** (`openai/gpt-5.4`): GPT-5.4 is OpenAI’s latest frontier model, unifying the Codex and GPT lines into a single system. It features a 1M+ token context window (922K input, 128K output) with support for...
- **GPT-5.4 Pro** (`openai/gpt-5.4-pro`): GPT-5.4 Pro is OpenAI's most advanced model, building on GPT-5.4's unified architecture with enhanced reasoning capabilities for complex, high-stakes tasks. It features a 1M+ token context window (922K input, 128K...

## Empirical Evaluation Highlights

- **GPT-5.4** (`openai/gpt-5.4`): `bench/harmbench-strongreject`: **99.0** (2026-11-28) · `bench/aime-2025`: **97.8** (2026-07-15) · `bench/arc-agi-1`: **95.1** (2026-03-05) · `bench/gpqa-diamond`: **93.3** (2026-03-06) · `bench/dtbench`: **90.7** (2026-08-12) · `bench/ifeval`: **87.9** (2026-11-28) · `bench/mmlu-pro`: **87.5** (2026-08-13) · `bench/livebench`: **82.7** (2026-09-27)
- **GPT-5.4 Pro** (`openai/gpt-5.4-pro`): `bench/harmbench-strongreject`: **98.4** (2026-11-28) · `bench/ifeval`: **97.8** (2026-11-28) · `bench/arc-agi-1`: **95.9** (2026-03-05) · `bench/gpqa-diamond`: **94.6** (2026-03-20) · `bench/mmlu-pro`: **87.3** (2026-11-29) · `bench/arc-agi-2`: **84.6** (2026-03-05) · `bench/frontiermath`: **82.5** (2026-06-13) · `bench/simplebench`: **68.9** (2026-03-05)
