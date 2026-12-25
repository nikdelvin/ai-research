# ShuffleNet: An Extremely Efficient Convolutional Neural Network for Mobile Devices

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-industry-shufflenet-v1` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Industry Organizations (Long Tail) |
| **Published** | `2017-07-03` |
| **Canonical URL** | https://arxiv.org/abs/1707.01083 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `d4d48e1f6b5a6c69024ac2c1a72231981a22f428f87d680383c016901d4c0eca` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-industry/shufflenet-v1` | ShuffleNet v1 | T2 | `2017-07-03` | `scientific_domain` | `vision_cnn` | `L0_closed_api` | `Proprietary` | 0.00243B | — | — |

## Grounded Factual Overview

- **ShuffleNet v1** (`other-industry/shufflenet-v1`): We introduce an extremely computation-efficient CNN architecture named ShuffleNet, which is designed specially for mobile devices with very limited computing power (e.g., 10-150 MFLOPs). The new architecture utilizes two new operations, pointwise group convolution and channel shuffle, to greatly reduce computation cost while maintaining accuracy. Experiments on ImageNet classification and MS COCO object detection demonstrate the superior performance of ShuffleNet over other structures, e.g. lower top-1 error (ab...
