# BigSSL: Exploring the Frontier of Large-Scale Semi-Supervised Learning for Automatic Speech Recognition

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-bigssl` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2021-01-10` |
| **Canonical URL** | https://arxiv.org/abs/2109.13226 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `2607efea5f684ea951ef8eb8bd15314c22ee883924aab884be3d48e7b541bf16` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/bigssl` | BigSSL | T2 | `2021-01-10` | `diffusion_media` | `encoder_only` | `L0_closed_api` | `Proprietary` | 8B | — | — |

## Grounded Factual Overview

- **BigSSL** (`google-deepmind/bigssl`): We summarize the results of a host of efforts using giant automatic speech recognition (ASR) models pre-trained using large, diverse unlabeled datasets containing approximately a million hours of audio. We find that the combination of pre-training, self-training and scaling up model size greatly increases data efficiency, even for extremely large tasks with tens of thousands of hours of labeled data. In particular, on an ASR task with 34k hours of labeled data, by fine-tuning an 8 billion parameter pre-trained C...
