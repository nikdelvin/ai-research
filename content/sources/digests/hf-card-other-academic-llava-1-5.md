# LLaVA 1.5 — Hugging Face Model Card Metadata Digest (llava-hf/llava-1.5-7b-hf)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-other-academic-llava-1-5` |
| **Kind** | `model_card` |
| **Authors / Organization** | llava-hf |
| **Published** | `2023-11-05` |
| **Canonical URL** | https://huggingface.co/llava-hf/llava-1.5-7b-hf |
| **License / Terms** | `Llama-2-Community` |
| **Provenance SHA-256** | `7b088daea0d5ddc0cb712a7d810be25ae8376be8351763dcf59013284dc23176` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-academic/llava-1.5` | LLaVA 1.5 | T2 | `2023-11-05` | `omni_multimodal` | `dense` | `L1_open_weights_restricted` | `Llama-2-Community` | 13B | 4k | — |

## Grounded Factual Overview

- **LLaVA 1.5** (`other-academic/llava-1.5`): Large multimodal models (LMM) have recently shown encouraging progress with visual instruction tuning. In this note, we show that the fully-connected vision-language cross-modal connector in LLaVA is surprisingly powerful and data-efficient. With simple modifications to LLaVA, namely, using CLIP-ViT-L-336px with an MLP projection and adding academic-task-oriented VQA data with simple response formatting prompts, we establish stronger baselines that achieve state-of-the-art across 11 benchmarks. Our final 13B che...

## Empirical Evaluation Highlights

- **LLaVA 1.5** (`other-academic/llava-1.5`): `bench/mmmu`: **36.4** (2023-11-28)

## Training Compute & Token Budgets

- **LLaVA 1.5** (`other-academic/llava-1.5`): `7.81e+22 FLOP`
