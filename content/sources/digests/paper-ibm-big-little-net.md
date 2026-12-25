# Big-Little Net: An Efficient Multi-Scale Feature Representation for Visual and Speech Recognition

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-ibm-big-little-net` |
| **Kind** | `paper` |
| **Authors / Organization** | IBM Research |
| **Published** | `2018-07-10` |
| **Canonical URL** | https://arxiv.org/abs/1807.03848 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `406f3e62d03a1bfd1d26ffbb265c1f6c7e3903eb0b1ee9628950d0e42782ec50` |
| **Scholarly Citations (OpenAlex CC0)** | 111 (8.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `ibm/big-little-net` | Big-Little Net | T2 | `2018-07-10` | `scientific_domain` | `vision_cnn` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 0.07736B | — | — |
| `ibm/big-little-net-speech` | Big-Little Net (speech) | T2 | `2018-07-10` | `diffusion_media` | `vision_cnn` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 0.00332B | — | — |

## Grounded Factual Overview

- **Big-Little Net** (`ibm/big-little-net`): In this paper, we propose a novel Convolutional Neural Network (CNN) architecture for learning multi-scale feature representations with good tradeoffs between speed and accuracy. This is achieved by using a multi-branch network, which has different computational complexity at different branches. Through frequent merging of features from branches at distinct scales, our model obtains multi-scale features while using less computation. The proposed approach demonstrates improvement of model efficiency and performan...
- **Big-Little Net (speech)** (`ibm/big-little-net-speech`): In this paper, we propose a novel Convolutional Neural Network (CNN) architecture for learning multi-scale feature representations with good tradeoffs between speed and accuracy. This is achieved by using a multi-branch network, which has different computational complexity at different branches. Through frequent merging of features from branches at distinct scales, our model obtains multi-scale features while using less computation. The proposed approach demonstrates improvement of model efficiency and performan...

## Training Compute & Token Budgets

- **Big-Little Net** (`ibm/big-little-net`): `2.46e+17 FLOP`
- **Big-Little Net (speech)** (`ibm/big-little-net-speech`): `4.29e+17 FLOP`
