# EnCodec — Hugging Face Model Card Metadata Digest (facebook/encodec_24khz)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-meta-ai-encodec` |
| **Kind** | `model_card` |
| **Authors / Organization** | facebook |
| **Published** | `2022-10-24` |
| **Canonical URL** | https://huggingface.co/facebook/encodec_24khz |
| **License / Terms** | `Custom-Open-Weights` |
| **Provenance SHA-256** | `84f5eabab82d8c101bfa5cebd29fceaeb5d20dc89e46525ebec1794e92e022a4` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `meta-ai/encodec` | EnCodec | T2 | `2022-10-24` | `diffusion_media` | `diffusion` | `L1_open_weights_restricted` | `Non-Commercial-Research` | 0.02B | — | — |

## Grounded Factual Overview

- **EnCodec** (`meta-ai/encodec`): We introduce a state-of-the-art real-time, high-fidelity, audio codec leveraging neural networks. It consists in a streaming encoder-decoder architecture with quantized latent space trained in an end-to-end fashion. We simplify and speed-up the training by using a single multiscale spectrogram adversary that efficiently reduces artifacts and produce high-quality samples. We introduce a novel loss balancer mechanism to stabilize training: the weight of a loss now defines the fraction of the overall gradient it sh...
