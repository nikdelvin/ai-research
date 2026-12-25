# DeLighT: Deep and Light-weight Transformer

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-university-of-washington-delight` |
| **Kind** | `paper` |
| **Authors / Organization** | University of Washington |
| **Published** | `2020-08-03` |
| **Canonical URL** | https://arxiv.org/abs/2008.00623 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `83318461780cd0c0f4c1c8c96ae5a0bdcf99870761423a003a424c3a2ae6d651` |
| **Scholarly Citations (OpenAlex CC0)** | 167 (18.5/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `university-of-washington/delight` | DeLighT | T2 | `2020-08-03` | `llm_text` | `dense` | `L0_closed_api` | `Proprietary` | 0.099B | — | — |

## Grounded Factual Overview

- **DeLighT** (`university-of-washington/delight`): We introduce a deep and light-weight transformer, DeLighT, that delivers similar or better performance than standard transformer-based models with significantly fewer parameters. DeLighT more efficiently allocates parameters both (1) within each Transformer block using the DeLighT transformation, a deep and light-weight transformation, and (2) across blocks using block-wise scaling, which allows for shallower and narrower DeLighT blocks near the input and wider and deeper DeLighT blocks near the output. Overall,...

## Training Compute & Token Budgets

- **DeLighT** (`university-of-washington/delight`): `3.80e+18 FLOP` · `0.000103T tokens`
