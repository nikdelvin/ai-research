# Jurassic-1: Technical Details and Evaluation

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-lab-blog-ai21-labs-jurassic-1-jumbo` |
| **Kind** | `lab_blog` |
| **Authors / Organization** | AI21 Labs |
| **Published** | `2021-08-11` |
| **Canonical URL** | https://uploads-ssl.webflow.com/60fd4503684b466578c0d307/61138924626a6981ee09caf6_jurassic_tech_paper.pdf |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `8d4f9f628d427bb694f5b24ef21bc938b3a80732529d2b48e05be870a4c76874` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `ai21-labs/jurassic-1-jumbo` | Jurassic-1-Jumbo | T2 | `2021-08-11` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 178B | 2k | — |

## Grounded Factual Overview

- **Jurassic-1-Jumbo** (`ai21-labs/jurassic-1-jumbo`): Jurassic-1 is a pair of auto-regressive language models recently released by AI21 Labs, consisting of J1-Jumbo, a 178B-parameter model, and J1-Large, a 7B-parameter model. We describe their architecture and training, and evaluate their performance relative to GPT-3. The evaluation is in terms of perplexity, as well as zero-shot and few-shot learning. To that end, we developed a zeroshot and few-shot test suite, which we made publicly available (https://github.com/ai21labs/ lm-evaluation) as a shared resource for...

## Training Compute & Token Budgets

- **Jurassic-1-Jumbo** (`ai21-labs/jurassic-1-jumbo`): `3.70e+23 FLOP` · `0.3T tokens`
