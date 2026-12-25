# GLM-5.3 — Hugging Face Model Card Metadata Digest (zai-org/GLM-5.3)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-zhipu-ai-glm-5-3` |
| **Kind** | `model_card` |
| **Authors / Organization** | zai-org |
| **Published** | `2026-08-14` |
| **Canonical URL** | https://huggingface.co/zai-org/GLM-5.3 |
| **License / Terms** | `glm-5.3` |
| **Provenance SHA-256** | `d0fb641c319ff01eff27f090c0f7ded7ac355d6ce46882c7be8ca4f49013d75f` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `zhipu-ai/glm-5.3` | GLM-5.3 | T2 | `2026-08-14` | `llm_text` | `moe` | `L1_open_weights_restricted` | `glm-5.3` | 744B / 40B | 1049k | 156.8 |

## Grounded Factual Overview

- **GLM-5.3** (`zhipu-ai/glm-5.3`): Scaling post-training is all we did for GLM-5.3. With GLM-5.2 we built the stack: IndexShare for efficient long-context processing, SAO for RL on long-horizon tasks, and slime for large-scale asynchronous training — all running on the long-horizon task environments we have been accumulating. Over the past month we kept scaling on this stack: more environments, more diverse tasks, and more compute spent training on them. Today we are releasing GLM-5.3. It uses the same base model as GLM-5.2 — every gain comes fro...

## Empirical Evaluation Highlights

- **GLM-5.3** (`zhipu-ai/glm-5.3`): `bench/aime-2025`: **91.1** (2026-08-24) · `bench/gpqa-diamond`: **90.9** (2026-08-24) · `bench/mmlu-pro`: **86.8** (2026-11-28) · `bench/dtbench`: **79.5** (2026-08-14) · `bench/weirdml`: **75.4** (2026-08-14) · `bench/frontiermath`: **68.8** (2026-08-25) · `bench/lmca`: **65.3** (2026-08-14) · `bench/simplebench`: **59.4** (2026-08-14)
