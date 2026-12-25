# PaLM 2 Technical Report (arXiv:2305.10403)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-palm-2` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2023-05-10` |
| **Canonical URL** | https://arxiv.org/abs/2305.10403 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `56eacb55cc03c06628ee8454c275c82dc7f1cb9764b322ffbdeedfdb882bea61` |
| **Scholarly Citations (OpenAlex CC0)** | 2,651 (612.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/palm-2` | PaLM 2 | T2 | `2023-05-10` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 340B | 8k | — |
| `google-deepmind/palm-2-l` | PaLM 2-L | T2 | `2023-05-17` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 8k | 113.8 |
| `google-deepmind/palm-2-m` | PaLM 2-M | T2 | `2023-05-17` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 8k | 97.1 |
| `google-deepmind/palm-2-s` | PaLM 2-S | T2 | `2023-05-17` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 8k | 92.6 |

## Grounded Factual Overview

- **PaLM 2** (`google-deepmind/palm-2`): We introduce PaLM 2, a new state-of-the-art language model that has better multilingual and reasoning capabilities and is more compute-efficient than its predecessor PaLM (Chowdhery et al., 2022). PaLM 2 is a Transformer-based model trained using a mixture of objectives similar to UL2 (Tay et al., 2023). Through extensive evaluations on English and multilingual language, and reasoning tasks, we demonstrate that PaLM 2 has significantly improved quality on downstream tasks across different model sizes, while simu...
- **PaLM 2-L** (`google-deepmind/palm-2-l`): We introduce PaLM 2, a new state-of-the-art language model that has better multilingual and reasoning capabilities and is more compute-efficient than its predecessor PaLM. PaLM 2 is a Transformer-based model trained using a mixture of objectives. Through extensive evaluations on English and multilingual language, and reasoning tasks, we demonstrate that PaLM 2 has significantly improved quality on downstream tasks across different model sizes, while simultaneously exhibiting faster and more efficient inference c...
- **PaLM 2-M** (`google-deepmind/palm-2-m`): We introduce PaLM 2, a new state-of-the-art language model that has better multilingual and reasoning capabilities and is more compute-efficient than its predecessor PaLM. PaLM 2 is a Transformer-based model trained using a mixture of objectives. Through extensive evaluations on English and multilingual language, and reasoning tasks, we demonstrate that PaLM 2 has significantly improved quality on downstream tasks across different model sizes, while simultaneously exhibiting faster and more efficient inference c...
- **PaLM 2-S** (`google-deepmind/palm-2-s`): We introduce PaLM 2, a new state-of-the-art language model that has better multilingual and reasoning capabilities and is more compute-efficient than its predecessor PaLM. PaLM 2 is a Transformer-based model trained using a mixture of objectives. Through extensive evaluations on English and multilingual language, and reasoning tasks, we demonstrate that PaLM 2 has significantly improved quality on downstream tasks across different model sizes, while simultaneously exhibiting faster and more efficient inference c...

## Empirical Evaluation Highlights

- **PaLM 2-L** (`google-deepmind/palm-2-l`): `bench/triviaqa`: **86.1** (2023-05-17) · `bench/gsm8k`: **83.1** (2026-12-25) · `bench/hellaswag`: **82.4** (2023-05-17) · `bench/mmlu`: **70.2** (2026-12-25) · `bench/medqa`: **68.4** (2026-12-25) · `bench/legalbench`: **67.7** (2026-12-25) · `bench/math`: **67.4** (2026-12-25) · `bench/winogrande`: **66.0** (2023-05-17)
- **PaLM 2-M** (`google-deepmind/palm-2-m`): `bench/triviaqa`: **81.7** (2023-05-17) · `bench/hellaswag`: **78.7** (2023-05-17) · `bench/legalbench`: **64.5** (2026-12-25) · `bench/gsm8k`: **61.0** (2026-12-25) · `bench/mmlu`: **60.8** (2026-12-25) · `bench/winogrande`: **58.4** (2023-05-17) · `bench/medqa`: **54.7** (2026-12-25) · `bench/arc-challenge`: **53.2** (2023-05-17)
- **PaLM 2-S** (`google-deepmind/palm-2-s`): `bench/hellaswag`: **76.0** (2023-05-17) · `bench/triviaqa`: **75.2** (2023-05-17) · `bench/winogrande`: **55.8** (2023-05-17) · `bench/arc-challenge`: **46.1** (2023-05-17) · `bench/openbookqa`: **41.6** (2023-05-17)

## Training Compute & Token Budgets

- **PaLM 2** (`google-deepmind/palm-2`): `7.34e+24 FLOP` · `3.6T tokens`
