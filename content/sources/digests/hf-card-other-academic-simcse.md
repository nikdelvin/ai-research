# SimCSE — Hugging Face Model Card Metadata Digest (princeton-nlp/sup-simcse-roberta-large)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-other-academic-simcse` |
| **Kind** | `model_card` |
| **Authors / Organization** | princeton-nlp |
| **Published** | `2022-05-18` |
| **Canonical URL** | https://huggingface.co/princeton-nlp/sup-simcse-roberta-large |
| **License / Terms** | `Custom-Open-Weights` |
| **Provenance SHA-256** | `3585c0b8cd1c69a59a5410d62627ce201f9483ad8043c926a29229a92a90e2f4` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-academic/simcse` | SimCSE | T2 | `2022-05-18` | `llm_text` | `encoder_only` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 0.355B | 514 | — |

## Grounded Factual Overview

- **SimCSE** (`other-academic/simcse`): This paper presents SimCSE, a simple contrastive learning framework that greatly advances state-of-the-art sentence embeddings. We first describe an unsupervised approach, which takes an input sentence and predicts itself in a contrastive objective, with only standard dropout used as noise. This simple method works surprisingly well, performing on par with previous supervised counterparts. We find that dropout acts as minimal data augmentation, and removing it leads to a representation collapse. Then, we propose...

## Training Compute & Token Budgets

- **SimCSE** (`other-academic/simcse`): `0.0000273635T tokens`
