# W2v-BERT: Combining Contrastive Learning and Masked Language Modeling for Self-Supervised Speech Pre-Training

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-w2v-bert` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2021-08-07` |
| **Canonical URL** | https://arxiv.org/abs/2108.06209 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `69ca3f4238a5fe219a27b08ff5774ece901651b97907433b37692763445c0c65` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/w2v-bert` | W2v-BERT | T2 | `2021-08-07` | `diffusion_media` | `encoder_only` | `L0_closed_api` | `Proprietary` | 1B | — | — |

## Grounded Factual Overview

- **W2v-BERT** (`google-deepmind/w2v-bert`): Motivated by the success of masked language modeling~(MLM) in pre-training natural language processing models, we propose w2v-BERT that explores MLM for self-supervised speech representation learning. w2v-BERT is a framework that combines contrastive learning and MLM, where the former trains the model to discretize input continuous speech signals into a finite set of discriminative speech tokens, and the latter trains the model to learn contextualized speech representations via solving a masked prediction task c...
