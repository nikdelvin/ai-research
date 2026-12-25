# A Generalist Agent (arXiv:2205.06175)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-google-deepmind-gato` |
| **Kind** | `paper` |
| **Authors / Organization** | Google DeepMind |
| **Published** | `2022-05-12` |
| **Canonical URL** | https://arxiv.org/abs/2205.06175 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `b5560ec50ca466bc7053de383b578849fc0ae1cf64c6be03a4b3c31e5d574016` |
| **Scholarly Citations (OpenAlex CC0)** | 1,155 (263.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `google-deepmind/gato` | Gato | T2 | `2022-05-12` | `robotics_vla` | `dense` | `L0_closed_api` | `Proprietary` | 1.18B | — | — |

## Grounded Factual Overview

- **Gato** (`google-deepmind/gato`): Inspired by progress in large-scale language modeling, we apply a similar approach towards building a single generalist agent beyond the realm of text outputs. The agent, which we refer to as Gato, works as a multi-modal, multi-task, multi-embodiment generalist policy. The same network with the same weights can play Atari, caption images, chat, stack blocks with a real robot arm and much more, deciding based on its context whether to output text, joint torques, button presses, or other tokens. In this report we...

## Training Compute & Token Budgets

- **Gato** (`google-deepmind/gato`): `4.02e+21 FLOP` · `0.524288T tokens`
