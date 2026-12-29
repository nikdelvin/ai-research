# Tier-1 Anchor Model Dossiers (`content/models/`)

> **Status**: Wave A (`P4.01`, `2017–2023`): **`10 / 10` Complete** · Wave B (`P4.02`, `2024–2026+`): **`12 / 12` Complete (`22 / 22` Tier-1 Anchor Models)**  
> **Epistemic Rule**: Every number, evaluation, FLOP estimate, pricing point, citation count, and legal citation below reconciles 1:1 to `dist/ai-research.sqlite` (`67,579` canonical rows across `52/59` populated tables) and cached upstream artifacts — zero fabricated specs, zero raw eval prompts, zero magnet links.

## Wave A — Foundations, Scaling Laws & Early Open/Closed Bifurcation (`2017–2023`, `P4.01`)

| Model | Release | Era | Openness / SPDX | Arch (`Total / Active B`) | Est. FLOPs (MFU) | Tokens (`tok/p`) | ECI (`2026-12`) | Data Tier | Evals / Comps / Prices | Cites (Vel/yr) |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| [`Transformer (2017)`](./google-deepmind/transformer-2017.md) | `2017-06-12` | `epoch-0` | `L4` / `Apache-2.0` | `enc-dec` (`0.213B`) | `7.42e18` (`0.33*`) | `0.83B` | — | `E1` | `1 / 0 / 0` | `137,305` (`28,563/yr`) |
| [`BERT-Large`](./google-deepmind/bert-large.md) | `2018-10-11` | `epoch-0` | `L4` / `Apache-2.0` | `enc-only` (`0.340B`) | `2.85e20` (`0.280`) | `2.65B` | — | `E1` | `2 / 0 / 0` | `162,282` (`29,195/yr`) |
| [`GPT-2 XL (1.5B)`](./openai/gpt-2-xl.md) | `2019-11-05` | `epoch-0` | `L2` / `MIT` | `dense` (`1.5B`) | `1.92e21` *(low)* | `10.7B` | — | `E1` | `7 / 4 / 0` | — *(unindexed)* |
| [`GPT-3 (175B)`](./openai/gpt-3-175b.md) | `2020-05-28` | `epoch-1` | `L0` / `Proprietary` | `dense` (`175B`†) | `3.14e23` (`0.197`) | `0.300T`‡ (`0.238T` Epoch) | — | `E1` | `3 / 0 / 0` | `66,931` (`18,280/yr`) |
| [`Chinchilla (70B)`](./google-deepmind/chinchilla-70b.md) | `2022-03-29` | `epoch-1` | `L0` / `Proprietary` | `dense` (`70B`) | `5.76e23` | `1.40T` (`20.0`) | — | `E1` | `2 / 0 / 0` | `8,301` (`2,920/yr`) |
| [`ChatGPT / GPT-3.5 Turbo`](./openai/gpt-3.5-turbo.md) | `2022-11-30` | `epoch-2` | `L0` / `Proprietary` | *undisclosed* | *undisclosed* | *undisclosed* | — | `E4` | `16 / 0 / 14` | `33,793` (`11,670/yr`)§ |
| [`LLaMA-1 (65B)`](./meta-ai/llama-1-65b.md) | `2023-02-24` | `epoch-2` | `L1` / `Non-Comm.` | `dense` (`65.2B`) | `5.50e23` (`0.475`) | `1.40T` (`21.5`) | `100.69` | `E1`+`E3` | `19 / 1 / 0` | `31,205` (`10,021/yr`) |
| [`GPT-4 (March 2023)`](./openai/gpt-4-0314.md) | `2023-03-14` | `epoch-2` | `L0` / `Proprietary` | *undisclosed* | `2.10e25` (`0.34*`) | `5.42T*` | `122.77` | `E3`+`E4` | `18 / 39 / 12` | `59,807` (`21,039/yr`) |
| [`Pythia-12B`](./eleutherai/pythia-12b.md) | `2023-04-03` | `epoch-2` | `L4` / `Apache-2.0` | `dense` (`12.0B`) | `2.16e22` (`0.266`) | `0.30T` (`25.0`) | — | `E1`+`E4` | `13 / 0 / 0` | `2,769` (`970/yr`) |
| [`Mixtral 8x7B`](./mistral-ai/mixtral-8x7b.md) | `2023-12-11` | `epoch-2` | `L2` / `Apache-2.0` | `moe` (`46.7 / 12.9B`) | `7.74e23` *(spec.)* | *undisclosed* | `113.41` | `E2` | `55 / 1 / 38` | `5,313` (`2,020/yr`) |

*\*Epoch assumption / conjecture · †`174.6B` exact in Brown et al. Table D.1 · ‡Dual `compute` rows post-Wave 1: primary-paper `comp-paper-openai-gpt-3-175b` (`0.300T` tokens seen, `6×174.6B×300B = 3.14e23` FLOP exact) alongside preserved Epoch CSV `comp-epoch-openai-gpt-3-175b` (`0.238T` subset) · §InstructGPT `arXiv:2203.02155` citation count.*

## Cross-Wave Audit Flag Resolution Ledger (`P4.01` Flags `#1–#5` — Post-W1/W2 Status)

| Flag | Status | Item & Resolution Detail |
| :---: | :---: | :--- |
| `#1` | **Resolved (W1 `d3d6569`)** | **`GPT-3 175B` Token Discrepancy**: Appended `comp-paper-openai-gpt-3-175b` (`0.300T`, `src-arxiv-2005-14165`, Brown et al. Table 2.2) alongside preserved `comp-epoch-openai-gpt-3-175b` (`0.238T`, `append_only`). |
| `#2` | **Resolved (W1 `d3d6569`)** | **`bench/math [level-5]` vs. `bench/math-level-5` Duplicate ID**: Removed `61` exact duplicate `bench/math-level-5` HF Open LLM v2 rows across `evals.jsonl`, bringing `GPT-2 XL 8→7`, `Pythia-12B 14→13`, and `Mixtral 8x7B 56→55`. |
| `#3` | **Resolved (W1 `d3d6569` + W2 `2539a54`)** | **`GPT-3 175B` `MMLU` Attribution**: Re-pointed `eval-paper-openai-gpt-3-175b-mmlu` (`43.9%`) to `src-arxiv-2009-03300` (Hendrycks et al. 2020), now backed by local digest [arxiv-2009-03300.md](../sources/digests/arxiv-2009-03300.md) & OpenAlex (`6,988` cites, `2,784.5/yr`). |
| `#4` | *Preserved (lineage note)* | **Google Brain Merger Labeling**: `Transformer (2017)` and `BERT-Large (2018)` originated at Google Research/Brain (US) and inherit `google-deepmind` (`GB`) from the 2023 merger. |
| `#5` | *Preserved (taxonomy note)* | **Corpus Taxonomy Coarseness**: `Transformer (2017)` WMT14 parallel corpora and `GPT-2` WebText map `100%` to `src/common-crawl`; `BERT-Large` folds BooksCorpus (`24.2%`) into the `src/wikipedia-wikidata` row. |

## Wave B — Open-Science, Omni-Modal, RLVR & Computer-Use (`2024–2026+`, `P4.02`)

| Model | Release | Era | Openness / SPDX | Arch (`Total / Active B`) | Est. FLOPs (MFU) | Tokens (`tok/p`) | ECI (`2026-12`) | Data Tier | Evals / Comps / Prices | Cites (Vel/yr) |
| :--- | :--- | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| [`OLMo-7B`](./allenai/olmo-7b.md) | `2024-02-01` | `epoch-3` | `L4` / `Apache-2.0` | `dense` (`7.0B`) | `1.03e23` *(exact)* | `2.46T` (`351.4`) | — | `E1` | `10 / 33 / 0` | `1,077` (`436/yr`) |
| [`Gemini 1.5 Pro`](./google-deepmind/gemini-1.5-pro.md) | `2024-02-15` | `epoch-3` | `L0` / `Proprietary` | `moe` (*undisc.*) | *undisc.* (`TPU v4`) | *undisc.* | —† | `E2` | `25 / 0 / 1` | `6,034` (`2,653/yr`) |
| [`GPT-4o (May 2024)`](./openai/gpt-4o-2024-05.md) | `2024-05-13` | `epoch-3` | `L0` / `Proprietary` | *undisc.* | *undisc.* | *undisc.* | `128.56` | `E2` | `113 / 48 / 12` | — |
| [`Claude 3.5 Sonnet`](./anthropic/claude-3.5-sonnet-2024-06.md) | `2024-06-20` | `epoch-3` | `L0` / `Proprietary` | *undisc.* | `2.70e25` *(spec.)* | *undisc.* | `130.00`‡ | `E2` | `63 / 48 / 7` | — |
| [`Llama 3.1 405B`](./meta-ai/llama-3.1-405b.md) | `2024-07-23` | `epoch-3` | `L1` / `Llama-3.1` | `dense` (`405B`) | `3.80e25` (`0.404`) | `15.6T` (`38.5`) | `128.24` | `E2`+`E3` | `51 / 4 / 2` | `33,717` (`16,179/yr`) |
| [`OpenAI o1 (preview)`](./openai/o1-preview.md) | `2024-09-12` | `epoch-4` | `L0` / `Proprietary` | *undisc.* | *undisc.* | *undisc.* | `133.42` | `E2` | `22 / 35 / 6` | — |
| [`Qwen 2.5 72B`](./alibaba-qwen/qwen-2.5-72b.md) | `2024-09-19` | `epoch-3` | `L1` / `Qwen-Lic.` | `dense` (`72.7B`) | `7.80e24` | `18.0T` (`247.6`) | `127.56` | `E2` | `54 / 33 / 15` | `13,773` (`6,865/yr`) |
| [`DeepSeek-V3`](./deepseek/deepseek-v3.md) | `2024-12-26` | `epoch-3` | `L1` / `DeepSeek-Lic.` | `moe` (`671 / 37B`) | `3.30e24` (`0.195`) | `14.8T` | `131.74` | `E2` | `61 / 30 / 30` | `10,573` (`5,256/yr`) |
| [`DeepSeek-R1`](./deepseek/deepseek-r1.md) | `2025-01-20` | `epoch-4` | `L2` / `MIT` | `moe` (`671 / 37B`) | `3.30e24`§ | `14.8T`§ | `138.64` | `E2` | `48 / 27 / 25` | `21,209` (`11,033/yr`) |
| [`OpenAI o3`](./openai/o3.md) | `2025-04-16` | `epoch-4` | `L0` / `Proprietary` | *undisc.* | *undisc.* | *undisc.* | `146.89` | `E2` | `82 / 33 / 7` | — |
| [`Claude Sonnet 4`](./anthropic/claude-4-sonnet.md) | `2025-05-22` | `epoch-4` | `L0` / `Proprietary` | *undisc.* | *undisc.* | *undisc.* | `142.00` | `E2` | `92 / 35 / 11` | — |
| [`GPT-6.1 Skydive`](./openai/gpt-6.1-skydive.md) | `2026-12-01` | `epoch-4` | `L0` / `Proprietary` | *undisc.* | *undisc.* | *undisc.* | — | `E2` | `0 / 0 / 0` | — |

*†Tier-2 dated variants `gemini-1.5-pro-may-2024` (`ECI 125.91`) & `sept-2024` (`130.47`) carry ECI · ‡Epoch ECI scale reference anchor (`ci: null`) · §Shared `DeepSeek-V3-Base` (`<1%` / `~2e22` FLOP RLVR incremental).*

## `2025–2026` Tier-2 Frontier Successor Bridge (`models_tier2`, Reference Ceiling)

| Tier-2 Model (`id`) | Release | Openness / SPDX | Arch (`Total / Active B`) | `epoch_eci` | `METR v1.1 p50` | Min Blended (`$/M`) |
| :--- | :--- | :--- | :--- | :---: | :---: | :---: |
| `openai/gpt-ada` | `2026-12-21` | `L0` / `Proprietary` | *undisc.* | **`177.25`** | — | — |
| `anthropic/claude-opus-5.6` | `2026-12-21` | `L0` / `Proprietary` | *undisc.* | **`174.70`** | — | `$8.00` |
| `openai/gpt-6.3-astra` | `2026-12-11` | `L0` / `Proprietary` | *undisc.* | **`174.66`** | — | `$16.00` |
| `google-deepmind/gemini-4-neon` | `2026-11-18` | `L0` / `Proprietary` | *undisc.* | **`170.89`** | — | `$6.00` |
| `openai/gpt-6.1-terra` *(≠ `skydive`!)* | `2026-10-26` | `L0` / `Proprietary` | *undisc.* | **`167.52`** | — | `$2.00` |
| `meta-ai/muse-wonder` | `2026-10-12` | `L0` / `Proprietary` | *undisc.* | **`161.66`** | — | `$8.00` |
| `moonshot-ai/kimi-k3.1-pro` | `2026-10-23` | `L1` / `kimi-k3.1-pro` | `moe` (`2,780.1 / 104B`) | **`161.08`** | — | — |
| `deepseek/deepseek-v4.1-flash-1017` | `2026-10-17` | `L2` / `MIT` | `moe` (`552 / 16B`) | **`158.75`** | — | **`$0.147`** |
| `alibaba-qwen/qwen-3.8-max` | `2026-07-19` | `L0` / `Proprietary` | `moe` (`2,400 / 95B`) | **`157.40`** | — | `$2.48` |
| `anthropic/claude-opus-4.6` | `2026-02-05` | `L0` / `Proprietary` | *undisc.* | `155.96` | **`718.8 min`** | `$10.00` |
| `google-deepmind/gemini-3.1-pro` | `2026-02-19` | `L0` / `Proprietary` | *undisc.* | `155.75` | **`384.1 min`** | `$4.50` |
| `openai/gpt-5.2` | `2025-12-11` | `L0` / `Proprietary` | *undisc.* | `154.37` | **`352.2 min`** | `$4.81` |

## Cross-Wave Audit Flag Resolution Ledger (`P4.02` Flags `#6–#15` — Post-W1/W2 Status)

*Summary across all `15` `P4.01`+`P4.02` flags: **`8` resolved in Wave 1** (`#1`, `#2`, `#3`, `#10`, `#11`, `#12`, `#13`, `#15a`), **`1` resolved in Wave 2** (`#6`), and **`7` sub-flags explicitly preserved** (`#4`, `#5`, `#7`, `#8`, `#9`, `#14`, `#15b`).*

| Flag | Status | Item & Resolution Detail |
| :---: | :---: | :--- |
| `#6` | **Resolved (W2 `2539a54`)** | **`src-arxiv-2402-00838` (`OLMo-7B`) & `src-arxiv-2407-21783` (`Llama 3 Herd`)**: Both local digests populated (`arxiv-2402-00838.md`, `arxiv-2407-21783.md`); `sources.jsonl` now holds `0` `null` `local_path` across `1,828` records. |
| `#7` | *Preserved (lineage note)* | **`google-deepmind/gemini-1.5-pro` Canonical Split**: `0` composites and `$0/$0` preview pricing sit on the Tier-1 row, while `ECI 125.91/130.47` and `$5.25/M` live on Tier-2 dated variants; `Vals.ai` `GPQA Diamond` (`58.33%`) likely aliases `002` (`2024-09`). |
| `#8` | *Preserved (alias note)* | **`openai/gpt-4o-2024-05` OpenRouter Alias Skew**: Unversioned `openrouter` (`$4.375/M`, `$2.50/$10`) routes to the `2024-08-06` SKU rather than `2024-05-13` (`$7.50/M`). |
| `#9` | *Preserved (coverage gap)* | **`meta-ai/llama-3.1-405b` Sparse Historical Series**: Only `1` LMArena snapshot (`2026-12-23` FP8) and `2` pricing rows (`2026-09..12`). |
| `#10` | **Resolved (W1 `d3d6569`)** | **`openai/o1-preview` Citation Link**: `ue-e2-openai-o1-o3-rlvr` re-pointed to `src-system-card-openai-o1-2024`. |
| `#11` | **Resolved (W1 `d3d6569`)** | **`alibaba-qwen/qwen-2.5-72b` Duplicate `MATH L5` + VLM Attribution (`#11a`/`#11b`)**: Removed duplicate `bench/math-level-5` (`59.82%`) and re-attributed `geobench` (`62%`) & `osworld-verified` (`5%`) to `alibaba-qwen/qwen2.5-vl-72b-instruct` (`57→54` evals). |
| `#12` | **Resolved (W1 `d3d6569`)** | **`deepseek/deepseek-v3` License Tag Parity**: Synced `src-hf-card-deepseek-deepseek-v3` `license_spdx` to `DeepSeek-Model-License`. |
| `#13` | **Resolved (W1 `d3d6569`)** | **`deepseek/deepseek-r1` Consumer-HW Flag & `rev-05-28` Mixing**: Cleared `consumer_hw_runnable_date: null` on `671B` base and re-pointed `2` `ARC-AGI rev-05-28` rows to `deepseek/deepseek-r1-may-2025` (`50→48` evals). |
| `#14` | *Preserved (SKU note)* | **`openai/o3` Release Date & Pre-Cut Pricing**: Epoch CSV records Dec 20, 2024 preview vs. canonical GA `2025-04-16`; `pricing_perf` starts `2025-06-28` (`$3.50/M`), missing the pre-June-10 `$17.50/M` launch SKU. |
| `#15a` | **Resolved (W1 `d3d6569`)** | **`anthropic/claude-4-sonnet` Display Scope**: Renamed canonical `name` to `"Claude Sonnet 4"` matching all `92`/`35`/`11` rows. |
| `#15b` | *Preserved (upstream gap)* | **`anthropic/claude-4-sonnet` Missing `METR v1.1`**: `metr_horizon_50` carries `v1.0` (`73.66 min`) without `v1.1`. |

- **Companion Synthesis**: [Epoch 0–4 Validation](../eras/epoch-0-to-4-validation.md) · [Training Usage Evidence Ledger](../corpora/training-usage-evidence-ledger.md) · [Copyright Litigation & Licensing Moats](../corpora/copyright-litigation-and-licensing-moats.md) · [Wave 3 Computer-Use Telemetry](../corpora/wave3-computer-use-telemetry.md)
