# Accelerating Self-Play Learning in Go

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-other-industry-katago` |
| **Kind** | `paper` |
| **Authors / Organization** | Other Industry Organizations (Long Tail) |
| **Published** | `2019-02-27` |
| **Canonical URL** | https://arxiv.org/abs/1902.10565 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `c31e99fd9364ae5063f75b13796a3fcfe9a7bf9ea8c59214d64639dd659105f2` |
| **Scholarly Citations (OpenAlex CC0)** | 171 (34.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `other-industry/katago` | KataGo | T2 | `2019-02-27` | `scientific_domain` | `dense` | `L2_open_weights_permissive` | `Open-Weights-Unrestricted` | 0.0025B | — | — |

## Grounded Factual Overview

- **KataGo** (`other-industry/katago`): By introducing several improvements to the AlphaZero process and architecture, we greatly accelerate self-play learning in Go, achieving a 50x reduction in computation over comparable methods. Like AlphaZero and replications such as ELF OpenGo and Leela Zero, our bot KataGo only learns from neural-net-guided Monte Carlo tree search self-play. But whereas AlphaZero required thousands of TPUs over several days and ELF required thousands of GPUs over two weeks, KataGo surpasses ELF's final model after only 19 days...

## Training Compute & Token Budgets

- **KataGo** (`other-industry/katago`): `2.32e+19 FLOP`
