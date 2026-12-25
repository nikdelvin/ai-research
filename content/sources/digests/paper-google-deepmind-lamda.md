# LaMDA: Language Models for Dialog Applications

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-lamda` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2022-02-10` |
| **Canonical URL** | https://arxiv.org/abs/2201.08239 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `6d232d517b7959d94fee305e2bb4854798693abda5674b9a44c8457b9e29ee55` |
| **Scholarly Citations (OpenAlex CC0)** | 2,862 (508.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/lamda` | LaMDA | T2 | `2022-02-10` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 137B | 2k | — |

## Grounded Factual Overview

- **LaMDA** (`google-deepmind/lamda`): We present LaMDA: Language Models for Dialog Applications. LaMDA is a family of Transformer-based neural language models specialized for dialog, which have up to 137B parameters and are pre-trained on 1.56T words of public dialog data and web text. While model scaling alone can improve quality, it shows less improvements on safety and factual grounding. We demonstrate that fine-tuning with annotated data and enabling the model to consult external knowledge sources can lead to significant improvements towards the...

## Training Compute & Token Budgets

- **LaMDA** (`google-deepmind/lamda`): `3.55e+23 FLOP` · `2.08T tokens`
