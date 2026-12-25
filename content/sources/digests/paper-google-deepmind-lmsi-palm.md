# Large Language Models Can Self-Improve

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-lmsi-palm` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2022-10-20` |
| **Canonical URL** | https://arxiv.org/abs/2210.11610 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `87a639d2c3dea7ba6ab31273927314adc77666a3c8b4111f2b0aa28346cf9a2e` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/lmsi-palm` | LMSI-Palm | T2 | `2022-10-20` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 540B | 2k | — |

## Grounded Factual Overview

- **LMSI-Palm** (`google-deepmind/lmsi-palm`): Large Language Models (LLMs) have achieved excellent performances in various tasks. However, fine-tuning an LLM requires extensive supervision. Human, on the other hand, may improve their reasoning abilities by self-thinking without external inputs. In this work, we demonstrate that an LLM is also capable of self-improving with only unlabeled datasets. We use a pre-trained LLM to generate "high-confidence" rationale-augmented answers for unlabeled questions using Chain-of-Thought prompting and self-consistency,...

## Training Compute & Token Budgets

- **LMSI-Palm** (`google-deepmind/lmsi-palm`): `0.00000192T tokens`
