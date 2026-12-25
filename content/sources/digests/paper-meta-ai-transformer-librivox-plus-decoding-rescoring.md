# End-to-end ASR: from Supervised to Semi-Supervised Learning with Modern Architectures

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-meta-ai-transformer-librivox-plus-decoding-rescoring` |
| **Kind** | `paper` |
| **Authors / Organization** | Meta AI (Meta Platforms) |
| **Published** | `2019-11-19` |
| **Canonical URL** | https://arxiv.org/abs/1911.08460 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `38527d49374ed1749cd9a76f1cbc81ff091e5496eb0541d265522434c1c63999` |
| **Scholarly Citations (OpenAlex CC0)** | 307 (20.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `meta-ai/transformer-librivox-plus-decoding-rescoring` | Transformer - LibriVox + Decoding/Rescoring | T2 | `2019-11-19` | `diffusion_media` | `encoder_decoder` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 0.296B | — | — |

## Grounded Factual Overview

- **Transformer - LibriVox + Decoding/Rescoring** (`meta-ai/transformer-librivox-plus-decoding-rescoring`): We study pseudo-labeling for the semi-supervised training of ResNet, Time-Depth Separable ConvNets, and Transformers for speech recognition, with either CTC or Seq2Seq loss functions. We perform experiments on the standard LibriSpeech dataset, and leverage additional unlabeled data from LibriVox through pseudo-labeling. We show that while Transformer-based acoustic models have superior performance with the supervised dataset alone, semi-supervision improves all models across architectures and loss functions and...
