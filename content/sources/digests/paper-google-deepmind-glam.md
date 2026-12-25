# GLaM: Efficient Scaling of Language Models with Mixture-of-Experts

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-glam` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2021-12-13` |
| **Canonical URL** | https://arxiv.org/abs/2112.06905 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `f5c0f7badd8ea00d5ecfd0618f4c8eb3bc238a40de4ed2e2fae1678af13fb0c0` |
| **Scholarly Citations (OpenAlex CC0)** | 1,457 (440.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/glam` | GLaM | T2 | `2021-12-13` | `llm_text` | `moe` | `L0_closed_api` | `Proprietary` | 1200B / 96.6B | 2k | — |

## Grounded Factual Overview

- **GLaM** (`google-deepmind/glam`): Scaling language models with more data, compute and parameters has driven significant progress in natural language processing. For example, thanks to scaling, GPT-3 was able to achieve strong results on in-context learning tasks. However, training these large dense models requires significant amounts of computing resources. In this paper, we propose and develop a family of language models named GLaM (Generalist Language Model), which uses a sparsely activated mixture-of-experts architecture to scale the model ca...

## Training Compute & Token Budgets

- **GLaM** (`google-deepmind/glam`): `3.64e+23 FLOP` · `0.6T tokens`
