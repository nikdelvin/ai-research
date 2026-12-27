# Model Dossier: DeepSeek-V3 (671B / 37B Active, 2024)

> **Canonical ID**: `deepseek/deepseek-v3` · **Tier**: `1` · **Era**: `epoch-3-omni-open-convergence` (2024–2025)  
> **Organization**: `deepseek` (DeepSeek, `frontier_lab`, `CN`)  
> **Release Date**: `2024-12-26` *(arXiv report `2024-12-27`)* · **Openness**: `L1_open_weights_restricted` (`DeepSeek-Model-License`*) · **Index**: [Wave A–B Model Dossiers](../README.md)

## 1. Executive Summary

`DeepSeek-V3` (`arXiv:2412.19437`) delivered the **single sharpest algorithmic-efficiency shock of 2024**: activating just **`37B` of `671B` parameters (`5.51%` active ratio)** via fine-grained DeepSeekMoE, **Multi-Head Latent Attention (MLA)**, auxiliary-loss-free balancing, Multi-Token Prediction (MTP), and native **FP8 training** on export-controlled **`2,048 × NVIDIA H800` GPUs**. At **`3.30e+24` FLOP / `$5.39M`** (`2.82 MW`), it beat [`Llama 3.1 405B`](../meta-ai/llama-3.1-405b.md) by **`+3.50` ECI (`131.74` vs `128.24`)** using **`11.5×` fewer FLOPs, `8.0×` fewer GPUs, and `9.81×` lower run cost** — launching first-party APIs at **`$0.175/M`** (**`214×` cheaper than `GPT-4 0314`!**).

## 2. Architecture & Lineage

| Attribute | Canonical Value | Verification Note |
| :--- | :--- | :--- |
| **Family ID** | `deepseek-v` | `parent_model_id: null` (root canonical DeepSeek anchor) |
| **Architecture Type** | **`moe`** | Fine-grained SMoE (`256` routed + `1` shared expert) + **MLA** KV-cache compression + **MTP** |
| **Total / Active Parameters** | **`671.0B` / `37.0B`** | **`5.51%` active fraction** (violates dense `6ND` by **`18.1×`**!) |
| **Context Window** | `128,000` tokens | — |
| **Modalities (In → Out)** | `text, code` → `text, code` | `modality_class: llm_text` |
| **Post-Training Tags** | `sft`, `rlvr_grpo` | Includes internal `R1`-stage reasoning distillation |
| **Consumer HW Runnable** | **`null`** | `671B` weights (`~336 GB` 4-bit) exceed single consumer VRAM |
| **License / Openness** | `DeepSeek-Model-License` / `L1_open_weights_restricted` | *\*Flag `#12` Resolved (Wave 1 `d3d6569`): `src-hf-card-deepseek-deepseek-v3` synced to `DeepSeek-Model-License`; later `V3-0324`/`R1`/`V3.2`/`V4` switched to **`MIT`**!* |
| **Direct Child & Successors** | [`deepseek/deepseek-r1`](./deepseek-r1.md) (`2025-01-20`); Tier-2 `deepseek-v3-mar-2025` (`MIT`, `ECI 135.35`), `deepseek-v3.2` (`MIT`, `ECI 145.95`, `$0.29/M`), `deepseek-v4.1-flash-1017` (`552B/16B` `MIT`, **`ECI 158.75`**, **`$0.147/M`**) | Milestone: `ms-2024-12-deepseek-v3-mla-fp8` |
| **Canonical Aliases** | `18` aliases across `epoch-models`, `evaleval-eee`, `frontier-suites`, `huggingface-hub`, `litellm-prices` (4 hosts), `lmarena`, `metr-horizon`, `models-dev`, `openrouter`, `stanford-helm`, `swebench` | — |

## 3. Training Compute & Hardware Efficiency

| Field | Canonical Value (`comp-epoch-deepseek-deepseek-v3`) | Contrast vs `Llama 3.1 405B` |
| :--- | :--- | :--- |
| **Training FLOPs (Mid)** | **`3.30e+24`** (`high: 7.59e+24`, `low: null`) | **`11.5×` lower** (`6 × 37B × 14.8T = 3.29e24` + `~1e22` post-train) |
| **Training Tokens** | **`14.8T`** | `0.95×` `405B` (`15.6T`) |
| **Hardware & Quantity** | **`2,048 × NVIDIA H800 SXM5`** | **`8.0×` fewer GPUs** (export-controlled reduced NVLink bandwidth!) |
| **Estimated MFU** | `0.1947` (`19.5%`, FP8) | Lower raw FP8 peak utilization offset by sparsity + FP8 throughput |
| **Training Power Draw** | **`2.818 MW`** | **`8.03×` lower** than `405B` (`22.62 MW`) |
| **Est. Cost (2023 USD)** | **`$5,390,000`** *(final run)* | **`9.81×` lower** than `405B` (`$52.89M`); paper reports `2.788M H800 GPU-hrs` = `$5.576M` at `$2/hr` |

> **Cost-Accounting Caveat (Counter-Evidence)**: The headline `$5.39M–$5.58M` figure measures **only the final training run at rental rates**, excluding prior architecture R&D, failed ablations, data curation, staff compensation, and cluster CapEx — NOT total company cost to build a frontier lab.

## 4. Training Data Provenance (`E1`–`E4` Ledger)

| Tier | Source ID | Stage | Share (%) | Status | Citation & Scope |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `E2_DISCLOSED_QUALITATIVE` | `src/synthetic-textbooks-distill` | `pretrain` | `null` | `disclosed_open` | `src-arxiv-2412-19437` — Discloses `14.8T` diverse multilingual/math/code pretraining tokens plus post-training reasoning distillation from internal `R1` checkpoints; exact domain shares undisclosed. |

## 5. Release-Day vs. Independent Evaluations (`61` Rows, `35` Benchmarks)

| Benchmark | Version | Self-Reported | Independent Range | Audit Note |
| :--- | :--- | :---: | :---: | :--- |
| `bench/mmlu` | `v1` / `helm-mmlu` / `helm-lite` | — | `80.30%` (`helm-lite`) · `82.93%` (`Epoch`) · **`87.20%`** (`helm-mmlu`) | `6.90pp` split spread |
| `bench/mmlu-pro` | `v1` | — | `72.30%` (`HELM`/`OpenEval`) · `74.66%` (`Arcadia`) · `76.65%` (`Vals.ai`) · **`78.90%`** (`TIGER-Lab`) | `6.60pp` spread |
| `bench/gpqa-diamond` / `gpqa-main` | `diamond` / `main` | — | `56.53%–58.21%` / `53.81%` (`HELM`) | `+5.6–7.3pp` vs `405B` |
| `bench/math` | `level-5` / `helm-lite` | — | **`64.85%`** (`Epoch L5`) / `91.20%` (`helm-lite`) | Beats `GPT-4o` & `Claude 3.5` |
| `bench/aime-2025` / `omni-math` | `otis-mock` / `cap-v1.12` | — | **`15.83%`** / **`40.27%`** | `2.5×` `GPT-4o` `AIME` |
| `bench/frontiermath` | `tiers-1-3-2025-02` | — | **`1.72%`** `[0.22, 3.22]` (`Epoch`) | Pre-RLVR research floor |
| `bench/livecodebench` | `v5` / `v6` / **`v6-post-cutoff`** | — | `56.34%` (`v5`) · `49.55%` (`v6`) · **`16.75%`** (`n=191` post-cutoff!) | **`-32.8pp` contamination/difficulty cliff!** |
| `bench/aider-polyglot` / `swe-bench-lite` | `polyglot` / `lite` | `36.67%` | **`48.40%`** / **`30.67%`** (`reproduced`) | — |
| `bench/kernelbench` | `l1-compile` / `l1–l3 iter` | — | `20.00%` / `19% / 6% / 14%` (`10-turn G+E+P`) | Compare `12×` jump on `R1`! |
| `bench/livebench` | `overall` / `2024-11-25` | — | **`66.86`** / **`60.45`** | `+8.1` vs `Qwen 2.5 72B` |
| `bench/gaia` / `re-bench` | `v1` / `th1.0` | — | `28.94%` (`HAL`) / **`10.34`** (`$1.36/t`) | — |
| `bench/simplebench` / `scicode` / `cybench` | `v1` / `main` | — | `2.68%` / **`0.00%`** / **`5.00%`** | Weak OOD & scientific code |
| `bench/harmbench-strongreject` | `harmbench-refusal` | — | **`49.70%–50.25%`** (`HELM` / `OpenEval`) | **`~48pp` BELOW `Claude 3.5`!** |

## 6. Composites & Multi-Host Pricing (`30` Composite Rows · `30` Pricing Rows)

| Index | First Observed | Latest (`2026-12-23`) | Votes (Latest) | Audit Note |
| :--- | :---: | :---: | :---: | :--- |
| `epoch_eci` (`eci-2026-12`) | **`131.74`** `[129.15, 134.19]` (`2024-12-26`) | — | — | **`+3.50` vs `405B`** · **`+3.18` vs `GPT-4o`** |
| `lmarena_text` (`n=9`) | `1315.07` (`2024-12-30`) | **`1332.54`** `[1327.80, 1337.28]` | `21,770` | `+17.6 Elo` 2025-Q2 jump |
| `lmarena_text_style_control` (`n=9`) | `1274.18` (`2024-12-30`) | **`1358.42`** `[1353.65, 1363.18]` | `21,770` | `+80.7 Elo` 2025-Q2 jump |
| `lmarena_code` (`n=9`) | `1320.28` (`2024-12-30`) | **`1324.89`** `[1314.80, 1334.98]` | `3,280` | `+18.5 Elo` above `Claude 3.5` |
| `metr_horizon_50` / `80` (`v1.0`) | **`19.82 min`** / **`5.42 min`** (`2024-12-26`) | — | — | Tied `Claude 3.5` (`19.76 min`)! |

| Host | Points | Earliest Blended (3:1) | Latest (`2026-12-24`) | Spread Note |
| :--- | :---: | :---: | :---: | :--- |
| `litellm:deepseek` | `8` | **`$0.175/M`** (`$0.14/$0.28`, `$0.014` cached!) | `$0.4775/M` (`$0.27/$1.10`) | Repriced `2.73×` upward in `2025-Q2` |
| `openrouter` / `models-dev:deepinfra` | `1` / `1` | `$0.450/M` / `$0.4625/M` | same | — |
| `litellm:deepinfra` | `6` | `$0.5075/M` (`2025-Q3`) | `$0.4625/M` | — |
| `litellm:fireworks-ai` | `8` | `$0.90/M` | `$0.90/M` | `5.1×` launch DeepSeek rate |
| `litellm:togetherai` | `6` | `$1.25/M` | `$1.25/M` | **`7.1×` dispersion** vs launch rate! |

## 7. Cross-Ring Epistemic Significance & Counter-Evidence

- **Algorithmic Response to Export Controls (`Ring 3` / `Ring 4`)**: Constrained to `H800` GPUs, DeepSeek innovated `MLA`, `FP8`, and `PTX`-level communication overlap — proving BIS chip controls accelerate *algorithmic efficiency* even while constraining absolute cluster scale.
- **Post-Cutoff Reality Check**: `LiveCodeBench v6` dropped **`-32.80pp`** (`49.55% → 16.75%`) strictly on post-`2024-12-26` problems (`n=191`), underscoring why static-benchmark comparisons flatter pre-cutoff checkpoints (`P2.13`).
- **Low Safety Refusal**: `HarmBench` refusal (`49.7%–50.3%`) sits `~48pp` below `Claude 3.5`, providing direct empirical grounding for `mech-open-weight-proliferation-security-asymmetry`.

## 8. Primary Sources & Local Provenance

| Source ID | Kind | License | Mode | Citations (Vel/yr) | Local Artifact |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `src-arxiv-2412-19437` | `paper` | `arXiv-Non-Exclusive-Distribution` | `structured_digest_only` | `10,573` (`5,256.0/yr`) | [arxiv-2412-19437.md](../../sources/digests/arxiv-2412-19437.md) |
| `src-hf-card-deepseek-deepseek-v3` | `model_card` | `DeepSeek-Model-License` | `structured_digest_only` | — | [hf-card-deepseek-deepseek-v3.md](../../sources/digests/hf-card-deepseek-deepseek-v3.md) |
| `src-epoch-notable-ai-models-2026-12-24` | `dataset` | `CC-BY-4.0` | `metadata_only` | — | Upstream CSV |

- **Related Synthesis**: [Epoch 0–4 Validation](../../eras/epoch-0-to-4-validation.md) · [Training Usage Evidence Ledger](../../corpora/training-usage-evidence-ledger.md)
