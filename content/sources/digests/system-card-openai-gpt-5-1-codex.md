# GPT-5.1-Codex System Card & Engineering Release

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-system-card-openai-gpt-5-1-codex` |
| **Kind** | `system_card` |
| **Authors / Organization** | OpenAI |
| **Published** | `2025-11-12` |
| **Canonical URL** | https://openai.com/index/gpt-5-1-codex-max/ |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `93c53f964e6861fdf45b22f3e7079cb08feb9482795d32bc7e4ec30ffe3e309e` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `openai/gpt-5.1-codex` | GPT-5.1-Codex | T2 | `2025-11-12` | `llm_code` | `—` | `L0_closed_api` | `Proprietary` | — | 400k | — |
| `openai/gpt-5.1-codex-max` | GPT-5.1-Codex-Max | T2 | `2025-11-19` | `llm_code` | `—` | `L0_closed_api` | `Proprietary` | — | 400k | — |
| `openai/gpt-5.1-codex-mini` | GPT-5.1-Codex-Mini | T2 | `2025-11-13` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 400k | — |

## Grounded Factual Overview

- **GPT-5.1-Codex** (`openai/gpt-5.1-codex`): GPT-5.1-Codex is a specialized version of GPT-5.1 optimized for software engineering and coding workflows. It is designed for both interactive development sessions and long, independent execution of complex engineering tasks....
- **GPT-5.1-Codex-Max** (`openai/gpt-5.1-codex-max`): GPT-5.1-Codex-Max is OpenAI’s latest agentic coding model, designed for long-running, high-context software development tasks. It is based on an updated version of the 5.1 reasoning stack and trained on agentic...
- **GPT-5.1-Codex-Mini** (`openai/gpt-5.1-codex-mini`): GPT-5.1-Codex-Mini is a smaller and faster version of GPT-5.1-Codex

## Empirical Evaluation Highlights

- **GPT-5.1-Codex** (`openai/gpt-5.1-codex`): `bench/livebench`: **75.1** (2025-11-12) · `bench/swe-bench-verified`: **66.0** (2025-11-24) · `bench/terminal-bench`: **57.8** (2025-11-12)
- **GPT-5.1-Codex-Max** (`openai/gpt-5.1-codex-max`): `bench/livebench`: **78.3** (2026-09-27) · `bench/re-bench`: **78.1** (2025-11-19) · `bench/terminal-bench`: **60.5** (2025-11-19)
- **GPT-5.1-Codex-Mini** (`openai/gpt-5.1-codex-mini`): `bench/livebench`: **70.5** (2025-11-13) · `bench/terminal-bench`: **61.6** (2025-11-12)
