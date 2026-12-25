# Hy4 — Hugging Face Model Card Metadata Digest (tencent/Hy4)

> **Original Analytical Digest (`structured_digest_only`)** — Synthesized strictly from canonical `ai-research` registries and audited independent evaluations. Copyrighted third-party prose is never mirrored.

## Source Provenance

| Field | Value |
| :--- | :--- |
| **Source ID** | `src-hf-card-tencent-hy4` |
| **Kind** | `model_card` |
| **Authors / Organization** | tencent |
| **Published** | `2026-11-04` |
| **Canonical URL** | https://huggingface.co/tencent/Hy4 |
| **License / Terms** | `Tencent-Hy-License` |
| **Provenance SHA-256** | `019702a0ec051b7d093c4e33fd5eb7892af8d5243e8cba98c0693b00a0778172` |

## Linked Canonical Models

| Model ID | Name | Tier | Release | Modality | Arch | Openness | License | Params (Total / Active B) | Context | ECI |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `tencent/hy4` | Hy4 | T2 | `2026-11-04` | `omni_multimodal` | `moe` | `L1_open_weights_restricted` | `Tencent-Hy-License` | 774.43B / 49B | 1049k | — |
| `tencent/tencent-hy4` | Tencent Hy4 | T2 | `2026-11-04` | `omni_multimodal` | `moe` | `L1_open_weights_restricted` | `Tencent-Hy-License` | 771.23B / 49B | 1049k | 160.3 |

## Grounded Factual Overview

- **Hy4** (`tencent/hy4`): The official release of Hy4 delivers comprehensive and substantial improvements over Hy4 Preview, with particularly strong gains in agentic capabilities and performance across a wide range of long-horizon, real-world productivity...
- **Tencent Hy4** (`tencent/tencent-hy4`): Hy4 is out of preview: the first Hy model with native vision and computer use. 770B-total / 49B-active MoE language backbone with a 1.23B ViT and 1M-token context. Compared with Hy4 preview it "substantially scales up both pre-training and post-training" (HF model card). [Claude summary, not verbatim]

## Empirical Evaluation Highlights

- **Hy4** (`tencent/hy4`): `bench/terminal-bench`: **39.1** (2026-11-04)
- **Tencent Hy4** (`tencent/tencent-hy4`): `bench/aime-2025`: **100.0** (2026-12-09) · `bench/gpqa-diamond`: **91.3** (2026-12-09) · `bench/frontiermath`: **83.2** (2026-12-09) · `bench/simpleqa`: **61.3** (2026-12-09) · `bench/mirrorcode`: **46.7** (2026-12-12) · `bench/chess-puzzles`: **45.3** (2026-12-09) · `bench/ebr-bench`: **42.9** (2026-12-10) · `bench/mystery-game-puzzles`: **31.7** (2026-12-09)
