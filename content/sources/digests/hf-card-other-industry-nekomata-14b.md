# nekomata-14b — Hugging Face Model Card Metadata Digest (rinna/nekomata-14b)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-other-industry-nekomata-14b` |
| **Kind** | `model_card` |
| **Authors / Organization** | rinna |
| **Published** | `2023-12-21` |
| **Canonical URL** | https://huggingface.co/rinna/nekomata-14b |
| **License / Terms** | `Qwen-License` |
| **Provenance SHA-256** | `733a8688053f71fda1d203e091f01a3ba7bccd754071e8cf166ae2e7f06cbbf2` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-industry/nekomata-14b` | nekomata-14b | T2 | `2023-12-21` | `llm_text` | `dense` | `L1_open_weights_restricted` | `Qwen-License` | 14.2B | 8k | — |

## Grounded Factual Overview

- **nekomata-14b** (`other-industry/nekomata-14b`): We conduct continual pre-training of qwen-14b on 66B tokens from a mixture of Japanese and English datasets. The continual pre-training significantly improves the model's performance on Japanese tasks. It also enjoys the following great features provided by the original Qwen model. * The inclusive Qwen vocabulary (vocab size > 150k) enables the model to processs Japanese texts much more efficiently than the previously released youri series. * The model supports a maximum sequence length of 8192. The name nekomat...

## Training Compute & Token Budgets

- **nekomata-14b** (`other-industry/nekomata-14b`): `2.56e+23 FLOP` · `0.066T tokens`
