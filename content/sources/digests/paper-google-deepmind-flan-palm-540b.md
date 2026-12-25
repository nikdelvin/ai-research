# Scaling Instruction-Finetuned Language Models

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-flan-palm-540b` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2022-10-20` |
| **Canonical URL** | https://arxiv.org/abs/2210.11416 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `386b4aaa91101c299ef1af4e3f142f53202a9125b71a71776579e81c30bb88cb` |
| **Scholarly Citations (OpenAlex CC0)** | 6,283 (1393.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/flan-palm-540b` | Flan-PaLM 540B | T2 | `2022-10-20` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 540B | 2k | — |

## Grounded Factual Overview

- **Flan-PaLM 540B** (`google-deepmind/flan-palm-540b`): Finetuning language models on a collection of datasets phrased as instructions has been shown to improve model performance and generalization to unseen tasks. In this paper we explore instruction finetuning with a particular focus on (1) scaling the number of tasks, (2) scaling the model size, and (3) finetuning on chain-of-thought data. We find that instruction finetuning with the above aspects dramatically improves performance on a variety of model classes (PaLM, T5, U-PaLM), prompting setups (zero-shot, few-s...

## Training Compute & Token Budgets

- **Flan-PaLM 540B** (`google-deepmind/flan-palm-540b`): `2.54e+24 FLOP` · `0.0014T tokens`
