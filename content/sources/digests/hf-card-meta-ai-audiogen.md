# AudioGen — Hugging Face Model Card Metadata Digest (facebook/audiogen-medium)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-meta-ai-audiogen` |
| **Kind** | `model_card` |
| **Authors / Organization** | facebook |
| **Published** | `2023-03-05` |
| **Canonical URL** | https://huggingface.co/facebook/audiogen-medium |
| **License / Terms** | `CC-BY-NC-4.0` |
| **Provenance SHA-256** | `85b03eedfa24374bc4d8279712bfd93abc4a43884d79663e197a69467347d7de` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `meta-ai/audiogen` | AudioGen | T2 | `2023-03-05` | `diffusion_media` | `dense` | `L1_open_weights_restricted` | `Non-Commercial-Research` | 1B | — | — |

## Grounded Factual Overview

- **AudioGen** (`meta-ai/audiogen`): We tackle the problem of generating audio samples conditioned on descriptive text captions. In this work, we propose AaudioGen, an auto-regressive generative model that generates audio samples conditioned on text inputs. AudioGen operates on a learnt discrete audio representation. The task of text-to-audio generation poses multiple challenges. Due to the way audio travels through a medium, differentiating ``objects'' can be a difficult task (e.g., separating multiple people simultaneously speaking). This is furt...

## Training Compute & Token Budgets

- **AudioGen** (`meta-ai/audiogen`): `9.50e+21 FLOP` · `0.2304T tokens`
