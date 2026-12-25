# Volcano: Mitigating Multimodal Hallucination through Self-Feedback Guided Revision

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-academic-volcano-13b` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Academic Institutions (Long Tail) |
| **Published** | `2023-11-13` |
| **Canonical URL** | https://arxiv.org/abs/2311.07362 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `bee98a57bf1811284490b6c659e71407fde15ffb19b6eba303f1ee930511eb7d` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-academic/volcano-13b` | Volcano 13B | T2 | `2023-11-13` | `omni_multimodal` | `dense` | `L1_open_weights_restricted` | `Non-Commercial-Research` | 13B | 4k | — |

## Grounded Factual Overview

- **Volcano 13B** (`other-academic/volcano-13b`): Large multimodal models (LMMs) suffer from multimodal hallucination, where they provide incorrect responses misaligned with the given visual information. Recent works have conjectured that one of the reasons behind multimodal hallucination might be due to the vision encoder failing to ground on the image properly. To mitigate this issue, we propose a novel approach that leverages self-feedback as visual cues. Building on this approach, we introduce Volcano, a multimodal self-feedback guided revision model. Volca...

## Training Compute & Token Budgets

- **Volcano 13B** (`other-academic/volcano-13b`): `4.56e+22 FLOP`
