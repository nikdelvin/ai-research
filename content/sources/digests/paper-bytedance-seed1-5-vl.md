# Seed1.5-VL Technical Report

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-bytedance-seed1-5-vl` |
| **Kind** | `paper` |
| **Authors / Organization** | ByteDance |
| **Published** | `2025-05-11` |
| **Canonical URL** | https://arxiv.org/abs/2505.07062 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `5e7ea90fa740798005ee274d03ae854ec73db548d0d2337ddcdd7c56e95a733c` |
| **Scholarly Citations (OpenAlex CC0)** | 586 (360.8/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `bytedance/seed1.5-vl` | Seed1.5-VL | T2 | `2025-05-11` | `omni_multimodal` | `moe` | `L0_closed_api` | `Proprietary` | — | 128k | — |

## Grounded Factual Overview

- **Seed1.5-VL** (`bytedance/seed1.5-vl`): We present Seed1.5-VL, a vision-language foundation model designed to advance general-purpose multimodal understanding and reasoning. Seed1.5-VL is composed with a 532M-parameter vision encoder and a Mixture-of-Experts (MoE) LLM of 20B active parameters. Despite its relatively compact architecture, it delivers strong performance across a wide spectrum of public VLM benchmarks and internal evaluation suites, achieving the state-of-the-art performance on 38 out of 60 public benchmarks. Moreover, in agent-centric t...

## Empirical Evaluation Highlights

- **Seed1.5-VL** (`bytedance/seed1.5-vl`): `bench/screenspot-pro`: **60.9** (2026-12-24)

## Training Compute & Token Budgets

- **Seed1.5-VL** (`bytedance/seed1.5-vl`): `1.39e+24 FLOP` · `3T tokens`
