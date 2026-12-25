# DCN+: Mixed Objective and Deep Residual Coattention for Question Answering

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-paper-salesforce-dcn-plus` |
| **Kind** | `paper` |
| **Authors / Organization** | Salesforce AI Research |
| **Published** | `2017-10-31` |
| **Canonical URL** | https://arxiv.org/abs/1711.00106 |
| **License / Terms** | `arXiv-Non-Exclusive-Distribution` |
| **Provenance SHA-256** | `6efeb05c662e4737978719dd34e8cb779aa96abf1f084745862b797eb9a9e834` |
| **Scholarly Citations (OpenAlex CC0)** | 110 (2.0/yr) |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `salesforce/dcn-plus` | DCN+ | T2 | `2017-10-31` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | — | — |

## Grounded Factual Overview

- **DCN+** (`salesforce/dcn-plus`): Traditional models for question answering optimize using cross entropy loss, which encourages exact answers at the cost of penalizing nearby or overlapping answers that are sometimes equally accurate. We propose a mixed objective that combines cross entropy loss with self-critical policy learning. The objective uses rewards derived from word overlap to solve the misalignment between evaluation metric and optimization objective. In addition to the mixed objective, we improve dynamic coattention networks (DCN) wit...

## Training Compute & Token Budgets

- **DCN+** (`salesforce/dcn-plus`): `2.1557e-7T tokens`
