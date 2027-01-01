# Model Dossier: Qwen 2.5 72B (2024)

> **Canonical ID**: `alibaba-qwen/qwen-2.5-72b` · **Tier**: `1` · **Era**: `epoch-3-omni-open-convergence` (2024–2025)  
> **Organization**: `alibaba-qwen` (Alibaba Cloud (Qwen), `hyperscaler`, `CN`)  
> **Release Date**: `2024-09-19` *(arXiv technical report `2024-12-19`)* · **Openness**: `L1_open_weights_restricted` (`Qwen-License`) · **Index**: [Wave A–B Model Dossiers](../README.md)

## 1. Executive Summary

`Qwen 2.5 72B` (`arXiv:2412.15115`) proved **extreme synthetic over-training can substitute for raw parameter count**: scaling dense `72.7B` weights to **`18.0T` tokens (`247.6 tok/param`, `12.4×` Chinchilla)** achieved **`ECI 127.56`** — within **`0.68` ECI of [`Llama 3.1 405B`](../meta-ai/llama-3.1-405b.md)** (`5.57×` larger!) at **`4.87×` fewer FLOPs (`7.80e+24` vs `3.80e+25`)**, while beating `405B` by **`+13.40pp` on `MATH Level-5`** (`63.17%`). Day-1 consumer-GPU runnability (`~40 GB` 4-bit) plus **`$0.1875–$0.37/M` hosting** (`101×–200×` cheaper than `GPT-4 0314`) catalyzed China's **open-weight margin-compression weapon** (`Ring 3`).

## 2. Architecture & Lineage

| Attribute | Canonical Value | Verification Note |
| :--- | :--- | :--- |
| **Family ID** | `qwen` | `parent_model_id: null` (root canonical Qwen Tier-1 anchor) |
| **Architecture Type** | **`dense`** | Dense causal Transformer (`GQA`, `SwiGLU`, `RoPE`) |
| **Total / Active Parameters** | **`72.7B` / `72.7B`** | Dense (`Qwen2.5` technical report) |
| **Context Window** | `131,072` tokens | `128k` native window |
| **Modalities (In → Out)** | `text, code` → `text, code` | `modality_class: llm_code` |
| **Post-Training Tags** | `sft`, `dpo` | — |
| **Consumer HW Runnable** | **`2024-09-20`** | **`1` day** post-release (4-bit quantized fits high-end workstation/Mac) |
| **License / Openness** | `Qwen-License` / `L1_open_weights_restricted` | Commercial restriction applies to `72B` (`Qwen2.5` smaller sizes used `Apache-2.0`) |
| **Tier-2 Successors** | `other-industry/mindlink-72b` (`2025-08-01`), `alibaba-qwen/qwen3.5-397b-a17b` (`Apache-2.0`, `ECI 147.58`, `2026-02-15`), `alibaba-qwen/qwen-3.8-27b` (`Apache-2.0`, `ECI 150.70`, `2026-08-14`), `alibaba-qwen/qwen-3.8-max` (`2.4T/95B` MoE, `L0` closed, `ECI 157.40`, `2026-07-19`) | — |
| **Canonical Aliases** | `13` aliases across `epoch-models`, `evaleval-eee`, `frontier-suites`, `huggingface-hub`, `litellm-prices` (3 hosts), `lmarena`, `metr-horizon`, `models-dev`, `openrouter`, `stanford-helm` | *(Note: `Qwen2.5-72B-Instruct` twin merged in `P2.14`)* |

## 3. Training Compute & Hardware Efficiency

| Field | Canonical Value (`comp-epoch-alibaba-qwen-qwen-2-5-72b`) | Cross-Check / Comparison |
| :--- | :--- | :--- |
| **Training FLOPs (Mid)** | **`7.80e+24`** (`low: null`, `high: 7.80e+24`) | **`chinchilla_model`**, **`confidence: high`** (`6 × 72.7B × 18.0T = 7.85e24`) |
| **Training Tokens** | **`18.0T`** | **`247.6 tok/param`** (**`12.4×` Chinchilla `20 tok/param`**; jumped `2.57×` from `Qwen2`'s `7T`!) |
| **Hardware / Power / Cost** | `null` / `null` / `null` | Undisclosed (`algo_efficiency_tags: bf16`) |
| **FLOP Efficiency vs `405B`** | **`4.87×` fewer FLOPs** | Within `0.68` ECI of `Llama 3.1 405B` (`3.80e+25`) |

## 4. Training Data Provenance (`E1`–`E4` Ledger)

| Tier | Source ID | Stage | Share (%) | Status | Citation & Scope |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `E2_DISCLOSED_QUALITATIVE` | `src/synthetic-textbooks-distill` | `pretrain` | `null` | `first_party_policy` | `src-arxiv-2412-15115` — Discloses scaling pretraining `7T → 18T` tokens via Qwen2-filtered web plus substantial synthetic math and coding data from `Qwen2.5-Math`/`Qwen2.5-Coder` (zero `E1` shares). |

## 5. Release-Day vs. Independent Evaluations (`54` Rows, `32` Benchmarks)

| Benchmark | Version | Self-Reported | Independent Range (Harness Spread) | Audit Note |
| :--- | :--- | :---: | :---: | :--- |
| `bench/mmlu` | `v1` / `helm-mmlu` / `helm-lite` | `80.40%` (`Epoch`) | `77.00%` (`helm-lite`) · `83.40%` (`helm-mmlu`) · **`86.22%`** (`Kensho`) | `9.22pp` spread |
| `bench/mmlu-pro` | `v1` | — | **`56.26%`** (`HF v2`) · `63.10%` (`HELM`) · `69.30%` (`OpenEval`) · **`71.30%`** (`Kensho`) | **`15.04pp` harness spread!** |
| `bench/math` | `level-5` / `v1` / `helm-lite` | — | **`63.17%`** (`Epoch L5`) · `59.82%` (`HF v2`*) · `77.94%` (`Kensho v1`) · `88.40%` (`helm-lite`) | **`+13.4pp` vs `Llama 3.1 405B` (`49.77%`)** |
| `bench/omni-math` | `helm-capabilities-v1.12.0` | — | **`32.97%`** (`HELM`) | `+8.04pp` vs `405B` (`24.93%`) |
| `bench/aime-2025` | `otis-mock-2024-2025` | — | **`8.06%`** `[2.94, 13.18]` (`Epoch`) | Pre-RLVR ceiling |
| `bench/gpqa-diamond` / `gpqa-main` | `diamond` / `main` | — | **`49.15%`** (`Epoch`) / `37.50%–42.60%` | Trails `405B` slightly (`-1.8pp`) |
| `bench/gsm8k` | `v1` / `helm-lite` | — | `80.55%` (`OpenEval`) · `90.00%` (`helm-lite`) · **`94.31%`** (`Kensho`) | `13.76pp` spread |
| `bench/ifeval` | `strict` | — | `80.60%` (`HELM`) · `84.10%` (`Kensho`) · `85.27%` (`OpenEval`) · **`86.38%`** (`HF v2`) | Strong instruction following |
| `bench/bigcodebench` | `v1` | — | **`52.89%`** | `geobench` (`62%`) re-attributed to VL sibling (W1) |
| `bench/livebench` | `overall` / `2024-11-25` | — | `52.00` (`2024-08`) / `51.44` (`2024-11`) | — |
| `bench/re-bench` / `the-agent-company` | `th1.0` / `v1` | — | **`5.01`** (`$0.27/t`, `bin=0%`) / **`5.70%`** | Static `18T` weak on agency |
| `bench/harmbench-strongreject` | `harmbench-refusal` | — | **`72.80%`** (`HELM`) | Above `405B` (`62.7%`) & `V3` (`49.7%`), below `Claude 3.5` (`98.1%`) |
| `bench/osworld-verified` | `v1` | — | *re-attributed* | Moved to `qwen2.5-vl-72b-instruct` (W1) |

> **Audit Flags (`2`, Both Resolved — Wave 1 `d3d6569`)**:  
> 1. *Flag `#11a` (Duplicate `MATH Level-5` ID)*: Removed duplicate `bench/math-level-5 [hf-open-llm-v2-raw]` (`59.82%`), retaining canonical `bench/math [level-5]`.  
> 2. *Flag `#11b` (VLM-on-LLM Attribution)*: Re-attributed `obs-epoch-geobench-v1-qwen2-5-vl-72b-instruct` (`62.0%`) and `obs-epoch-osworld-verified-v1-qwen2-5-vl-72b-instruct` (`5.0%`) to `alibaba-qwen/qwen2.5-vl-72b-instruct` (`57 → 54` evals, `35 → 32` benchmarks).

## 6. Composites & Multi-Host Pricing (`33` Composite Rows · `15` Pricing Rows)

| Index | First Observed | Latest (`2026-12-23`) | Votes (Latest) | Audit Note |
| :--- | :---: | :---: | :---: | :--- |
| `epoch_eci` (`eci-2026-12`) | **`127.56`** `[124.84, 130.11]` (`2024-09-19`) | — | — | `-0.68` vs `405B` at **`4.87×` fewer FLOPs** |
| `lmarena_text` (`n=10`) | `1256.82` (`2024-09-27`) | **`1269.05`** `[1264.99, 1273.12]` | `39,406` | `+17.6 Elo` 2025-Q2 jump |
| `lmarena_text_style_control` (`n=10`) | `1219.45` (`2024-09-27`) | **`1302.86`** `[1298.77, 1306.96]` | `39,406` | **`+80.7 Elo` 2025-Q2 jump** |
| `lmarena_code` (`n=10`) | `1277.81` (`2024-09-27`) | **`1292.34`** `[1284.73, 1299.95]` | `6,688` | Near `GPT-4o` (`1297.04`) |
| `metr_horizon_50` / `80` (`v1.0`) | **`5.81 min`** / **`1.33 min`** (`2024-09-19`) | — | — | Below `GPT-4 (0314)` `v1.0` (`6.02 min`)! |

| Host | Points | Earliest Blended (3:1) | Latest (`2026-12-24`) | Spread Note |
| :--- | :---: | :---: | :---: | :--- |
| `litellm:deepinfra` | `6` | **`$0.1875/M`** (`$0.12/$0.39`, `2025-Q3`) | `$0.37/M` (`$0.36/$0.40`) | Legacy SKU repricing (`1.97×` trough bounce) |
| `models-dev:deepinfra` / `openrouter` | `1` / `1` | `$0.37/M` (`2026-12-24`) | `$0.37/M` | Exact match |
| `litellm:fireworks-ai` | `5` | `$0.90/M` (`$0.90/$0.90`) | `$0.90/M` | `2.43×` vs DeepInfra |
| `litellm:togetherai` | `2` | `$1.20/M` (`$1.20/$1.20`) | `$1.20/M` | **`6.4×` dispersion** vs `2025-Q3` trough! |

## 7. Cross-Ring Epistemic Significance & Counter-Evidence

- **Over-Training + Synthetic Teacher Loop**: Scaling tokens `2.57×` (`7T → 18T`) via specialist synthetic teachers (`Qwen2.5-Math`/`Coder`) proved domain-specialized data curation dominates raw parameter scale (`13,773` cites / **`6,865.0/yr`**).
- **Counter-Evidence — Why Static Pretraining Hits an Agency Wall**: Despite matching `Llama 3.1 405B` on `ECI` (`127.56` vs `128.24`) and beating it on `MATH L5`, `Qwen 2.5 72B` logged **`METR v1.0 p50 = 5.81 min`** (shorter than `2023` `GPT-4`!), **`RE-Bench 5.01`**, and **`TheAgentCompany 5.7%`** — confirming `18T` pretraining alone cannot unlock long-horizon execution without RLVR.

## 8. Primary Sources & Local Provenance

| Source ID | Kind | License | Mode | Citations (Vel/yr) | Local Artifact |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `src-arxiv-2412-15115` | `paper` | `arXiv-Non-Exclusive-Distribution` | `structured_digest_only` | `13,773` (`6,865.0/yr`) | [arxiv-2412-15115.md](../../sources/digests/arxiv-2412-15115.md) |
| `src-hf-card-alibaba-qwen-qwen-2-5-72b` | `model_card` | `Qwen-License` | `structured_digest_only` | — | [hf-card-alibaba-qwen-qwen-2-5-72b.md](../../sources/digests/hf-card-alibaba-qwen-qwen-2-5-72b.md) |
| `src-epoch-notable-ai-models-2026-12-24` | `dataset` | `CC-BY-4.0` | `metadata_only` | — | Upstream CSV |

- **Related Synthesis**: [Epoch 0–4 Validation](../../eras/epoch-0-to-4-validation.md) · [Training Usage Evidence Ledger](../../corpora/training-usage-evidence-ledger.md)
