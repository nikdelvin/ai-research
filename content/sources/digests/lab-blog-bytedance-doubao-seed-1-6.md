# Introduction to Techniques Used in Seed1.6

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-lab-blog-bytedance-doubao-seed-1-6` |
| **Kind** | `lab_blog` |
| **Authors / Organization** | ByteDance |
| **Published** | `2025-06-11` |
| **Canonical URL** | https://seed.bytedance.com/en/blog/introduction-to-techniques-used-in-seed1-6 |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `cf8f23c3f585b329f15234385d5972fb59db8d5ac532fbcaaecb8bfa23d3352b` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `bytedance/doubao-seed-1.6` | Doubao-Seed-1.6 | T2 | `2025-06-11` | `llm_text` | `—` | `L0_closed_api` | `Proprietary` | — | 262k | — |
| `bytedance/seed-1.6-thinking` | Seed-1.6-Thinking | T2 | `2025-06-11` | `omni_multimodal` | `moe` | `L0_closed_api` | `Proprietary` | 230B / 23B | 262k | — |

## Grounded Factual Overview

- **Doubao-Seed-1.6** (`bytedance/doubao-seed-1.6`): Doubao-Seed-1.6 is a proprietary language model released by ByteDance on 2025-06-11 featuring 256K-token context; documented in Introduction to Techniques Used in Seed1.6.
- **Seed-1.6-Thinking** (`bytedance/seed-1.6-thinking`): Seed1.6 is the latest general-purpose model series unveiled by the ByteDance Seed team. It incorporates multimodal capabilities, supporting adaptive deep thinking, multimodal understanding, GUI-based interaction, and deep reasoning with a 256K context window. Seed1.6 is now available through the open API of Volcano Engine. You can try it out via the links provided at the end of this article. In Seed1.6, we introduced Adaptive Chain-of-Thought (AdaCoT), a novel technique for initiating thinking processes adaptive...

## Empirical Evaluation Highlights

- **Doubao-Seed-1.6** (`bytedance/doubao-seed-1.6`): `bench/mmlu-pro`: **86.6** (2026-08-13) · `bench/gpqa-diamond`: **77.6** (2026-10-30) · `bench/aime-2025`: **69.4** (2026-10-30) · `bench/simpleqa`: **17.4** (2026-10-30)
