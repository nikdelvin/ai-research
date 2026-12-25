# Telephonetic: Making Neural Language Models Robust to ASR and Semantic Noise

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-industry-char-cnn-bilstm` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Industry Organizations (Long Tail) |
| **Published** | `2019-06-13` |
| **Canonical URL** | https://arxiv.org/abs/1906.05678 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `12984eaf00cf5941695362f59390be6723a10f0fc973ca9e109fcdb3de2241c7` |
| **Scholarly Citations (OpenAlex CC0)** | 3 (1.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-industry/char-cnn-bilstm` | Char-CNN-BiLSTM | T2 | `2019-06-13` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | — | — |

## Grounded Factual Overview

- **Char-CNN-BiLSTM** (`other-industry/char-cnn-bilstm`): Speech processing systems rely on robust feature extraction to handle phonetic and semantic variations found in natural language. While techniques exist for desensitizing features to common noise patterns produced by Speech-to-Text (STT) and Text-to-Speech (TTS) systems, the question remains how to best leverage state-of-the-art language models (which capture rich semantic features, but are trained on only written text) on inputs with ASR errors. In this paper, we present Telephonetic, a data augmentation framew...

## Training Compute & Token Budgets

- **Char-CNN-BiLSTM** (`other-industry/char-cnn-bilstm`): `9.29e-7T tokens`
