# Model Dossier: OLMo-7B (2024)

> **Canonical ID**: `allenai/olmo-7b` · **Tier**: `1` · **Era**: `epoch-3-omni-open-convergence` (2024–2025)  
> **Organization**: `allenai` (Allen Institute for AI (Ai2), `academic`, `US`)  
> **Release Date**: `2024-02-01` · **Openness**: `L4_fully_open_science` (`Apache-2.0`) · **Index**: [Wave A–B Model Dossiers](../README.md)

## 1. Executive Summary

`OLMo-7B` (`arXiv:2402.00838`) established the **Epoch 3 `L4` open-science gold standard** — releasing weights, training/evaluation code, `Dolma` corpus composition, W&B logs, and intermediate checkpoints every `1,000` steps (`4B` tokens) under `Apache-2.0`. Over-trained to **`2.46T` tokens (`351.4 tok/param`, `17.6×` Chinchilla)** on AMD MI250X and NVIDIA A100 twins (`1.03e+23` FLOP), it sits squarely in the scientific reproducibility lineage of [`Pythia-12B`](../eleutherai/pythia-12b.md) — yet vividly exposes the **citation-vs-transparency inversion** (`436 citations/yr`, **`48.3×` lower velocity** than closed zero-disclosure [`GPT-4 (0314)`](../openai/gpt-4-0314.md)).

## 2. Architecture & Lineage

| Attribute | Canonical Value | Verification Note |
| :--- | :--- | :--- |
| **Family ID** | `olmo` | Parent: [`eleutherai/pythia-12b`](../eleutherai/pythia-12b.md) |
| **Architecture Type** | `dense` | Decoder-only causal Transformer (`32` layers, `4,096` hidden, `32` heads per `open-card`) |
| **Total / Active Parameters** | **`7.0B` / `7.0B`** | Dense autoregressive LM |
| **Context Window** | `2,048` tokens | — |
| **Modalities (In → Out)** | `text, code` → `text, code` | `modality_class: llm_text` |
| **Post-Training Tags** | `pretrain_base`, `sft`, `dpo` | Instruct variant evaluated on LMArena (`OLMo 7B Instruct`) |
| **Consumer HW Runnable** | **`2024-02-01`** | **Day-0 local runnable** (`Apache-2.0`; 8-bit/4-bit fits single consumer GPU) |
| **Direct Successors (`Tier-2`)** | `allenai/olmo-3` (`32B` dense, `Apache-2.0`, `2025-11-20`), `allenai/molmoact-2` (`5.49B`, `2026-04-05`) | Open-card also notes later `OLMo-1.7-7B` (`+24pt` MMLU gain) |
| **Canonical Aliases** | `evaleval-eee:allenai/OLMo-7B`, `huggingface-hub:allenai/OLMo-7B`, `lmarena:OLMo 7B Instruct`, `lmarena:olmo-7b-instruct`, `stanford-helm:OLMo (7B)` | Milestone: `ms-2024-02-olmo-l4-and-deepseekmath-grpo` |

## 3. Training Compute & Hardware Efficiency

| Field | Canonical Value (`comp-paper-allenai-olmo-7b`) | Source / Audit Note |
| :--- | :--- | :--- |
| **Training FLOPs (Mid)** | **`1.03e+23`** (`[1.00e+23, 1.06e+23]`) | **`disclosed_exact`**, **`confidence: high`** (narrow **`1.06×`** uncertainty band vs. `GPT-4`'s `5.37×`!) |
| **Training Tokens** | **`2.46T`** | **`351.4 tok/param`** (**`17.6×` Chinchilla `20 tok/param`**; `open-card` lists `step556000-tokens2460B` & `2.5T` rounded; `OLMo-7B-Twin-2T` stopped at `2.0T`) |
| **Hardware & Type** | `AMD MI250X / NVIDIA A100` | Multi-vendor twin validation (`CSC LUMI` MI250X & Databricks/Kempner A100; `chip_count_est: null` in DB) |
| **Power / Cost (USD)** | `null` / `null` | Undisclosed in canonical table (`algo_efficiency_tags: open_science_l4_paper_disclosed, dolma_2.46t`) |
| **Checkpoints & Reproducibility** | Every `1,000` steps (`4B` tok) | Code (`allenai/OLMo`), eval (`OLMo-Eval`), tuning (`open-instruct`), W&B logs |

## 4. Training Data Provenance (`E1`–`E4` Ledger)

| Tier | Source ID | Corpus | Share (%) | Status | Citation & Scope |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `E1_DISCLOSED_EXACT` | `src/common-crawl` | `dolma` | **`75.50%–84.08%`** | `disclosed_open` | `src-arxiv-2402-00159` — Dolma v1.6 (`3.06T` tok, `84.08%` web/forums) / v1.7 effective (`75.5%` web; `1.65T` exact weighted sum — `P3.07` caught Ai2's `1.72T` README arithmetic slip) |
| `E1_DISCLOSED_EXACT` | `src/s2orc-pes2o` | `dolma` | **`2.29%–5.18%`** | `disclosed_open` | `src-arxiv-2402-00159` — Academic subset (`57B–70B` tokens; `2.29%` in v1.6, `5.18%` combined academic in v1.7) |
| `E1_DISCLOSED_EXACT` | `src/s2orc-pes2o` | `pes2o` | **`1.90%–2.30%`** | `disclosed_open` | `src-hf-dataset-allenai-pes2o` — GROBID-parsed S2ORC scientific prose pillar (`47B–70B` tokens) |

- **Post-Feb-2023 Transparency Exception**: Unlike every commercial frontier lab after `LLaMA-1` (`2023-02-27`), `OLMo-7B` published exact `E1` shares under `Dolma` (`data cutoff: Feb/Mar 2023`, pre-slop boundary!).

## 5. Release-Day vs. Independent Evaluations (`10` Rows, `7` Benchmarks)

| Benchmark | Version | Self-Reported | Independent (Source) | Audit Note |
| :--- | :--- | :---: | :---: | :--- |
| `bench/mmlu` | `helm-mmlu` / `helm-lite` | — | **`41.65%`** (`helm-mmlu`) / **`30.50%`** (`helm-lite`) | **`11.15pp` split spread** (`57`-subj vs `5`-subj subset) |
| `bench/gsm8k` | `helm-lite` / `v1` | — | **`4.40%`** (`helm-lite`) / **`4.00%`** (`OpenEval`) | Pre-reasoning `7B` base ceiling |
| `bench/math` | `helm-lite` | — | **`2.90%`** (`HELM Lite`, all levels) | — |
| `bench/openbookqa` | `helm-lite` / `v1` | — | **`22.20%`** (`HELM Lite` / `OpenEval`) | Exact convergence |
| `bench/legalbench` | `helm-lite-v1.13.0` | — | **`34.09%`** (`HELM Lite`) | — |
| `bench/medqa` | `helm-lite-v1.13.0` | — | **`22.86%`** (`HELM Lite`) | Near 4-choice random baseline (`25%`) |
| `bench/wmt14-5pair-en` | `helm-lite-v1.13.0` | — | **`9.74`** (`BLEU-4`, 5-pair X→EN) | — |

*(Note: All `10` canonical rows are `independent` snapshots dated `2026-04-30` to `2026-12-25` reflecting ingestion of Stanford CRFM / OpenEval archives rather than launch-day `2024-02` evals; `self_reported: 0`.)*

## 6. Composites & Pricing (`33` Composite Rows · `0` Pricing Rows)

| Index | First Observed | Latest (`2026-12-23`) | Votes (Latest) | Audit Note |
| :--- | :---: | :---: | :---: | :--- |
| `epoch_eci` | — | — | — | Not scored by Epoch ECI |
| `lmarena_text` (`n=12`) | `1015.96` `[1009.69, 1023.17]` (`2024-03-27`) | **`1031.84`** `[1020.82, 1042.86]` | `6,328` | **`+17.5 Elo` 2025-Q2 jump** (`1015.13 → 1032.60`)! |
| `lmarena_text_style_control` (`n=10`) | `995.30` `[986.16, 1001.48]` (`2024-09-27`) | **`1073.86`** `[1062.74, 1084.97]` | `6,328` | **`+80.6 Elo` 2025-Q2 jump** (`993.48 → 1074.05`)! |
| `lmarena_code` (`n=11`) | `1017.48` `[1004.00, 1035.48]` (`2024-06-29`) | **`1015.57`** `[993.96, 1037.17]` | `772` | `+16.8 Elo` Q2 jump (`1016.58 → 1033.42`) |

- **`pricing_perf`**: `0` rows (open academic release; zero commercial API hosting SKUs tracked).

## 7. Cross-Ring Epistemic Significance & Counter-Evidence

- **Frozen Open-Science Anchor Confirms LMArena Scale Drift (`P2.07`)**: Even at `~1032 Elo`, frozen `OLMo 7B Instruct` jumped identically to `GPT-4 (0314)` in `2025-Q2` (`+17.5` raw / `+80.6` style-control Elo), independently proving Bradley-Terry scale re-anchoring spans the *entire* rating range.
- **Extreme Citation-vs-Transparency Inversion (`P2.14`)**: `OLMo-7B` delivered **`100%` `L4` scientific reproducibility** yet drew only **`1,077` citations (`436.0/yr`)** — **`48.3×` slower than closed zero-disclosure `GPT-4 (0314)`** (`21,038.5/yr`) and **`37.1×` slower than `Llama 3 Herd`** (`16,179.0/yr`). **Counter-evidence**: `OLMo`'s `7B` capability floor (`MMLU 41.65%`, `GSM8K 4.4%`) limited downstream enterprise utility relative to frontier baselines, showing citation markets reward capability dominance over openness.
- **Pre-Slop Cleanroom Value**: With a `Feb/Mar 2023` `Dolma` cutoff, `OLMo-7B` serves as an essential counterfactual baseline for post-2022 contamination and model-collapse audits (`P3.12`).

## 8. Primary Sources & Local Provenance

| Source ID | Kind | License | Mode | Citations (Vel/yr) | Local Artifact |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `src-arxiv-2402-00838` | `paper` | `arXiv-Non-Exclusive-Distribution` | `structured_digest_only` | `1,077` (`436.0/yr`) | [arxiv-2402-00838.md](../../sources/digests/arxiv-2402-00838.md) *(Flag `#6` resolved W2 `2539a54`)* |
| `src-hf-card-allenai-olmo-7b` | `model_card` | `Apache-2.0` | `full_markdown_snapshot` | — | [allenai-olmo-7b.md](../../sources/open-cards/allenai-olmo-7b.md) |
| `src-arxiv-2402-00159` | `paper` | `CC-BY-4.0` | `structured_digest_only` | `845` (`355.0/yr`) | [arxiv-2402-00159.md](../../sources/digests/arxiv-2402-00159.md) |
| `src-hf-dataset-allenai-pes2o` | `dataset` | `ODC-BY-1.0` | `full_markdown_snapshot` | — | [hf-dataset-allenai-pes2o.md](../../sources/open-cards/hf-dataset-allenai-pes2o.md) |

- **Related Synthesis**: [Epoch 0–4 Validation](../../eras/epoch-0-to-4-validation.md) · [Training Usage Evidence Ledger](../../corpora/training-usage-evidence-ledger.md)
