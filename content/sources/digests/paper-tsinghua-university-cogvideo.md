# CogVideo: Large-scale Pretraining for Text-to-Video Generation via Transformers

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-tsinghua-university-cogvideo` |
| **Kind** | `paper` |
| **Authors / Organization** | Tsinghua University |
| **Published** | `2022-05-29` |
| **Canonical URL** | https://arxiv.org/abs/2205.15868 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `b926c2dc5b750280f76fb78dac550b68712df639ef767e0a1a34b2e51c4166cc` |
| **Scholarly Citations (OpenAlex CC0)** | 1,362 (500.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `tsinghua-university/cogvideo` | CogVideo | T2 | `2022-05-29` | `diffusion_media` | `diffusion` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 9.4B | — | — |

## Grounded Factual Overview

- **CogVideo** (`tsinghua-university/cogvideo`): Large-scale pretrained transformers have created milestones in text (GPT-3) and text-to-image (DALL-E and CogView) generation. Its application to video generation is still facing many challenges: The potential huge computation cost makes the training from scratch unaffordable; The scarcity and weak relevance of text-video datasets hinder the model understanding complex movement semantics. In this work, we present 9B-parameter transformer CogVideo, trained by inheriting a pretrained text-to-image model, CogView2....
