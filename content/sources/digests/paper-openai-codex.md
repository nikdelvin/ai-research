# Evaluating Large Language Models Trained on Code

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-openai-codex` |
| **Kind** | `paper` |
| **Authors / Organization** | OpenAI |
| **Published** | `2021-07-07` |
| **Canonical URL** | https://arxiv.org/abs/2107.03374 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `cb2566addd1702cbcba3300db64ea58f0150674e2d046dbc01c6b20c6d4c778b` |
| **Scholarly Citations (OpenAlex CC0)** | 17,200 (6527.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `openai/codex` | Codex | T2 | `2021-07-07` | `llm_code` | `dense` | `L0_closed_api` | `Proprietary` | 12B | 4k | — |

## Grounded Factual Overview

- **Codex** (`openai/codex`): We introduce Codex, a GPT language model fine-tuned on publicly available code from GitHub, and study its Python code-writing capabilities. A distinct production version of Codex powers GitHub Copilot. On HumanEval, a new evaluation set we release to measure functional correctness for synthesizing programs from docstrings, our model solves 28.8% of the problems, while GPT-3 solves 0% and GPT-J solves 11.4%. Furthermore, we find that repeated sampling from the model is a surprisingly effective strategy for produc...

## Training Compute & Token Budgets

- **Codex** (`openai/codex`): `7.34e+22 FLOP` · `0.052788T tokens`
