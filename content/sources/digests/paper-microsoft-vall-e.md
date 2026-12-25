# Neural Codec Language Models are Zero-Shot Text to Speech Synthesizers

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-microsoft-vall-e` |
| **Kind** | `paper` |
| **Authors / Organization** | Microsoft Corporation |
| **Published** | `2023-01-05` |
| **Canonical URL** | https://arxiv.org/abs/2301.02111 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `1e44ae356d185d5b9c3f889fafb581dd154df50eb6b505b50ff0c1931ccf2ae0` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `microsoft/vall-e` | VALL-E | T2 | `2023-01-05` | `diffusion_media` | `dense` | `L0_closed_api` | `Proprietary` | 0.353B | — | — |

## Grounded Factual Overview

- **VALL-E** (`microsoft/vall-e`): We introduce a language modeling approach for text to speech synthesis (TTS). Specifically, we train a neural codec language model (called Vall-E) using discrete codes derived from an off-the-shelf neural audio codec model, and regard TTS as a conditional language modeling task rather than continuous signal regression as in previous work. During the pre-training stage, we scale up the TTS training data to 60K hours of English speech which is hundreds of times larger than existing systems. Vall-E emerges in-conte...

## Training Compute & Token Budgets

- **VALL-E** (`microsoft/vall-e`): `1.01e+19 FLOP`
