# ContextNet: Improving Convolutional Neural Networks for Automatic Speech Recognition with Global Context

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-contextnet` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2020-05-07` |
| **Canonical URL** | https://arxiv.org/abs/2005.03191 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `32fec51d5c8ace90cad82ecf7ade3a4fc5b878f426270ec919455f4ee8804571` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/contextnet` | ContextNet | T2 | `2020-05-07` | `diffusion_media` | `encoder_only` | `L0_closed_api` | `Proprietary` | 0.1127B | — | — |

## Grounded Factual Overview

- **ContextNet** (`google-deepmind/contextnet`): Convolutional neural networks (CNN) have shown promising results for end-to-end speech recognition, albeit still behind other state-of-the-art methods in performance. In this paper, we study how to bridge this gap and go beyond with a novel CNN-RNN-transducer architecture, which we call ContextNet. ContextNet features a fully convolutional encoder that incorporates global context information into convolution layers by adding squeeze-and-excitation modules. In addition, we propose a simple scaling method that sca...
