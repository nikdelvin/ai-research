# MusicGen — Hugging Face Model Card Metadata Digest (facebook/musicgen-large)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-meta-ai-musicgen` |
| **Kind** | `model_card` |
| **Authors / Organization** | facebook |
| **Published** | `2023-06-08` |
| **Canonical URL** | https://huggingface.co/facebook/musicgen-large |
| **License / Terms** | `CC-BY-NC-4.0` |
| **Provenance SHA-256** | `53ba3a788a9c5840cfe7dfbc25f07a39c55b0581ee3a60de058508cd8a106878` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `meta-ai/musicgen` | MusicGen | T2 | `2023-06-08` | `diffusion_media` | `dense` | `L1_open_weights_restricted` | `Non-Commercial-Research` | 3.359B | — | — |

## Grounded Factual Overview

- **MusicGen** (`meta-ai/musicgen`): We tackle the task of conditional music generation. We introduce MusicGen, a single Language Model (LM) that operates over several streams of compressed discrete music representation, i.e., tokens. Unlike prior work, MusicGen is comprised of a single-stage transformer LM together with efficient token interleaving patterns, which eliminates the need for cascading several models, e.g., hierarchically or upsampling. Following this approach, we demonstrate how MusicGen can generate high-quality samples, while being...

## Training Compute & Token Budgets

- **MusicGen** (`meta-ai/musicgen`): `14.2848T tokens`
