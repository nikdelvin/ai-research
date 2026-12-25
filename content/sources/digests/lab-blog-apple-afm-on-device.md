# Apple Intelligence Foundation Language Models

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-lab-blog-apple-afm-on-device` |
| **Kind** | `lab_blog` |
| **Authors / Organization** | Apple Inc. |
| **Published** | `2024-07-29` |
| **Canonical URL** | https://machinelearning.apple.com/research/apple-intelligence-foundation-language-models |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `f907ee2e69aed686fbe1f1f679f9ed90520d62ed47f6a9b29d838f29db1cb8d1` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `apple/afm-on-device` | AFM-on-device | T2 | `2024-07-29` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 2.73B | — | — |
| `apple/afm-server` | AFM-server | T2 | `2024-07-29` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 32k | — |

## Grounded Factual Overview

- **AFM-on-device** (`apple/afm-on-device`): We present foundation language models developed to power Apple Intelligence features, including a ∼3 billion parameter model designed to run efficiently on devices and a large server-based language model designed for Private Cloud Compute [Apple, 2024b]. These models are designed to perform a wide range of tasks efficiently, accurately, and responsibly. This report describes the model architecture, the data used to train the model, the training process, how the models are optimized for inference, and the evaluat...
- **AFM-server** (`apple/afm-server`): We present foundation language models developed to power Apple Intelligence features, including a ~3 billion parameter model designed to run efficiently on devices and a large server-based language model designed for Private Cloud Compute. These models are designed to perform a wide range of tasks efficiently, accurately, and responsibly. This report describes the model architecture, the data used to train the model, the training process, how the models are optimized for inference, and the evaluation results. We...

## Training Compute & Token Budgets

- **AFM-on-device** (`apple/afm-on-device`): `4.51e+23 FLOP` · `7.588T tokens`
- **AFM-server** (`apple/afm-server`): `4.30e+24 FLOP` · `7.4T tokens`
