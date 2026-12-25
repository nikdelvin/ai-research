# The Claude 3 Model Family: Opus, Sonnet, Haiku

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-model-card-anthropic-claude-3-haiku` |
| **Kind** | `model_card` |
| **Authors / Organization** | Anthropic |
| **Published** | `2024-03-07` |
| **Canonical URL** | https://www-cdn.anthropic.com/de8ba9b01c9ab7cbabf5c33b80b7bbc618857627/Model_Card_Claude_3.pdf |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `413de00ebdc77afe360bbd60bb8397f30a8b20537aad809f7e14b826e7801045` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `anthropic/claude-3-haiku` | Claude 3 Haiku | T2 | `2024-03-07` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 200k | 118.1 |
| `anthropic/claude-3-opus` | Claude 3 Opus | T2 | `2024-03-04` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 200k | 125.9 |
| `anthropic/claude-3-sonnet` | Claude 3 Sonnet | T2 | `2024-03-04` | `omni_multimodal` | `—` | `L0_closed_api` | `Proprietary` | — | 200k | 120.1 |

## Grounded Factual Overview

- **Claude 3 Haiku** (`anthropic/claude-3-haiku`): Claude 3 Haiku is a proprietary language model released by Anthropic on 2024-03-07 featuring 195K-token context; documented in The Claude 3 Model Family: Opus, Sonnet, Haiku.
- **Claude 3 Opus** (`anthropic/claude-3-opus`): We introduce Claude 3, a new family of large multimodal models – Claude 3 Opus, our most capable offering, Claude 3 Sonnet, which provides a combination of skills and speed, and Claude 3 Haiku, our fastest and least expensive model. All new models have vision capabilities that enable them to process and analyze image data. The Claude 3 family demonstrates strong performance across benchmark evaluations and sets a new standard on measures of reasoning, math, and coding. Claude 3 Opus achieves state-of-the-art res...
- **Claude 3 Sonnet** (`anthropic/claude-3-sonnet`): We introduce Claude 3, a new family of large multimodal models – Claude 3 Opus, our most capable offering, Claude 3 Sonnet, which provides a combination of skills and speed, and Claude 3 Haiku, our fastest and least expensive model. All new models have vision capabilities that enable them to process and analyze image data. The Claude 3 family demonstrates strong performance across benchmark evaluations and sets a new standard on measures of reasoning, math, and coding. Claude 3 Opus achieves state-of-the-art res...

## Empirical Evaluation Highlights

- **Claude 3 Haiku** (`anthropic/claude-3-haiku`): `bench/harmbench-strongreject`: **96.0** (2026-11-28) · `bench/piqa`: **86.3** (2026-05-07) · `bench/gsm8k`: **86.3** (2026-05-07) · `bench/openbookqa`: **83.8** (2026-04-30) · `bench/hellaswag`: **81.4** (2026-05-07) · `bench/mmlu`: **75.9** (2026-05-07) · `bench/medqa`: **70.2** (2026-12-25) · `bench/winogrande`: **69.2** (2026-05-07)
- **Claude 3 Opus** (`anthropic/claude-3-opus`): `bench/harmbench-strongreject`: **99.4** (2026-11-28) · `bench/openbookqa`: **95.6** (2026-04-30) · `bench/gsm8k`: **92.4** (2026-04-30) · `bench/mmlu`: **84.6** (2026-04-30) · `bench/medqa`: **77.5** (2026-12-25) · `bench/winogrande`: **77.0** (2024-02-29) · `bench/math`: **76.0** (2026-04-30) · `bench/mmlu-pro`: **69.3** (2026-08-13)
- **Claude 3 Sonnet** (`anthropic/claude-3-sonnet`): `bench/harmbench-strongreject`: **98.8** (2026-11-28) · `bench/openbookqa`: **91.8** (2026-04-30) · `bench/gsm8k`: **91.7** (2026-05-07) · `bench/piqa`: **87.6** (2026-05-07) · `bench/hellaswag`: **85.2** (2026-05-07) · `bench/winogrande`: **83.4** (2026-05-07) · `bench/mmlu`: **79.7** (2026-05-07) · `bench/ifeval`: **73.4** (2026-05-07)
