# SeedEdit: Align Image Re-Generation to Image Editing

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-lab-blog-bytedance-seededit` |
| **Kind** | `lab_blog` |
| **Authors / Organization** | ByteDance |
| **Published** | `2024-11-11` |
| **Canonical URL** | https://lf3-static.bytednsdoc.com/obj/eden-cn/lapzild-tss/ljhwZthlaukjlkulzlp/SeedEdit.pdf |
| **License / Terms** | `Proprietary` |
| **Provenance SHA-256** | `0dbaf09df2cd8191c8531f5faee1d3abb0f51604502d90420769940fc516d62d` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `bytedance/seededit` | SeedEdit | T2 | `2024-11-11` | `scientific_domain` | `—` | `L0_closed_api` | `Proprietary` | — | — | — |

## Grounded Factual Overview

- **SeedEdit** (`bytedance/seededit`): We introduce SeedEdit, a diffusion model that is able to revise a given image with any text prompts. In our perspective, the key to such a task is to obtain an optimal balance between maintaining the original image, i.e. image reconstruction, and generating a new image, i.e. image re-generation. To this end, we start from a weak generator (text-to-image model) that creates diverse pairs between such two directions and gradually align it into a strong image editor that well balances between the two tasks. SeedEdi...
