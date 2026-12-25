# Finetuned Language Models Are Zero-Shot Learners

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-flan-137b` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2021-09-03` |
| **Canonical URL** | https://arxiv.org/abs/2109.01652 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `977e013c17f9990b806799ee32e5f8eab1b01058285998166a5dc5dcb4f564f1` |
| **Scholarly Citations (OpenAlex CC0)** | 6,323 (1632.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/flan-137b` | FLAN 137B | T2 | `2021-09-03` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 137B | — | — |

## Grounded Factual Overview

- **FLAN 137B** (`google-deepmind/flan-137b`): This paper explores a simple method for improving the zero-shot learning abilities of language models. We show that instruction tuning—finetuning language models on a collection of datasets described via instructions—substantially improves zeroshot performance on unseen tasks. We take a 137B parameter pretrained language model and instruction tune it on over 60 NLP datasets verbalized via natural language instruction templates. We evaluate this instruction-tuned model, which we call FLAN, on unseen task types. F...

## Training Compute & Token Budgets

- **FLAN 137B** (`google-deepmind/flan-137b`): `2.05e+24 FLOP` · `2.49T tokens`
