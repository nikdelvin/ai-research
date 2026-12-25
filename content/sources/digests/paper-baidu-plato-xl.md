# PLATO-XL: Exploring the Large-scale Pre-training of Dialogue Generation

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-baidu-plato-xl` |
| **Kind** | `paper` |
| **Authors / Organization** | Baidu |
| **Published** | `2021-09-20` |
| **Canonical URL** | https://arxiv.org/abs/2109.09519 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `ba2efa8a41c773c1dc24fbfeca6201be642a2fac450c09a6efcbfa780a93fa21` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `baidu/plato-xl` | PLATO-XL | T2 | `2021-09-20` | `llm_text` | `dense` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 11B | — | — |

## Grounded Factual Overview

- **PLATO-XL** (`baidu/plato-xl`): To explore the limit of dialogue generation pre-training, we present the models of PLATO-XL with up to 11 billion parameters, trained on both Chinese and English social media conversations. To train such large models, we adopt the architecture of unified transformer with high computation and parameter efficiency. In addition, we carry out multi-party aware pre-training to better distinguish the characteristic information in social media conversations. With such designs, PLATO-XL successfully achieves superior pe...

## Training Compute & Token Budgets

- **PLATO-XL** (`baidu/plato-xl`): `9.90e+21 FLOP` · `0.15T tokens`
