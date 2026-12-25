# GShard: Scaling Giant Models with Conditional Computation and Automatic Sharding

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-gshard-dense` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2020-06-30` |
| **Canonical URL** | https://arxiv.org/abs/2006.16668 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `8184d769dc6cba9dece1bcd2b7bd742ef912571d30dc58f1d285a44d97642315` |
| **Scholarly Citations (OpenAlex CC0)** | 2,082 (694.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/gshard-dense` | GShard (dense) | T2 | `2020-06-30` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 2.3B | — | — |

## Grounded Factual Overview

- **GShard (dense)** (`google-deepmind/gshard-dense`): Neural network scaling has been critical for improving the model quality in many real-world machine learning applications with vast amounts of training data and compute. Although this trend of scaling is affirmed to be a sure-fire approach for better model quality, there are challenges on the path such as the computation cost, ease of programming, and efficient implementation on parallel devices. GShard is a module composed of a set of lightweight annotation APIs and an extension to the XLA compiler. It provides...

## Training Compute & Token Budgets

- **GShard (dense)** (`google-deepmind/gshard-dense`): `4.77e+22 FLOP` · `0.346667T tokens`
