# Model Dossier: Llama 3.1 405B (2024)

> **Canonical ID**: `meta-ai/llama-3.1-405b` · **Tier**: `1` · **Era**: `epoch-3-omni-open-convergence` (2024–2025)  
> **Organization**: `meta-ai` (Meta AI / Meta Platforms, `hyperscaler`, `US`)  
> **Release Date**: `2024-07-23` *(arXiv paper `2024-07-31`)* · **Openness**: `L1_open_weights_restricted` (`Llama-3.1-Community`) · **Index**: [Wave A–B Model Dossiers](../README.md)

## 1. Executive Summary

`Llama 3.1 405B` (`arXiv:2407.21783`) represents the **apex of dense BF16 open-weight scaling**: **`3.80e+25` FLOP** (**highest disclosed compute in the entire Tier-1 registry**), `15.6T` tokens across **`16,384 × H100 SXM5 80GB`** (`22.62 MW`, **`$52.89M`**), closing the open-weight gap to **`0.32` ECI behind [`GPT-4o`](../openai/gpt-4o-2024-05.md)** (`128.24` vs `128.56`, **`4.6` months Lag 1**). Yet it also crystallized two decisive reversals: (1) **economic stranding** — five months later, [`DeepSeek-V3`](../deepseek/deepseek-v3.md) beat it by `+3.50` ECI at **`11.5×` lower FLOPs and `9.81×` lower cost**; and (2) **epistemic closure** — despite Meta's `LLaMA-1` Table 1 precedent, *Kadrey v. Meta* pushed Meta to **zero `E1` corpus percentages**.

## 2. Architecture & Lineage

| Attribute | Canonical Value | Verification Note |
| :--- | :--- | :--- |
| **Family ID** | `llama` | Parent: [`meta-ai/llama-1-65b`](./llama-1-65b.md) |
| **Architecture Type** | **`dense`** | Dense causal Transformer (`GQA`, `RoPE` extended to `128k`) |
| **Total / Active Parameters** | **`405.0B` / `405.0B`** | Dense BF16 (`~203 GB` 4-bit — **NOT consumer-GPU runnable**) |
| **Context Window** | `128,000` tokens | `62.5×` `LLaMA-1` (`2,048`) |
| **Modalities (In → Out)** | `text, code` → `text, code` | `modality_class: llm_text` |
| **Post-Training Tags** | `sft`, `dpo` | Iterative DPO rounds |
| **Consumer HW Runnable** | **`null`** | Exceeds consumer VRAM envelope |
| **License / Openness** | `Llama-3.1-Community` / `L1_open_weights_restricted` | Commercial cap at `700M` MAUs + naming requirement |
| **Tier-2 Successors** | `nvidia/llama-nemotron-ultra-253b` (`2025-03-18`), `meta-ai/llama-4-maverick` (`400B/17B` MoE, `ECI 132.27`, `$0.30/M`, `2025-04-05`), `meta-ai/muse-wonder` (`L0` closed, `ECI 161.66`, `2026-10-12`), `meta-ai/muse-glimmer-1.5` (`29.8B` `Apache-2.0`, `ECI 156.81`, `2026-12-18`) | Milestone: `ms-2024-07-llama-31-405b-open-scale` |
| **Canonical Aliases** | `10` aliases across `browsergym`, `epoch-models`, `evaleval-eee`, `frontier-suites`, `huggingface-hub`, `litellm-prices`, `lmarena`, `stanford-helm` | — |

## 3. Training Compute & Hardware Efficiency

| Field | Canonical Value (`comp-epoch-meta-ai-llama-3-1-405b`) | Cross-Check / Comparison |
| :--- | :--- | :--- |
| **Training FLOPs (Mid)** | **`3.80e+25`** (`low`/`high`: `null`) | **`disclosed_exact`**, **`confidence: high`** (`6 × 405B × 15.6T = 3.79e25` exact!) |
| **Training Tokens** | **`15.6T`** | **`38.5 tok/param`** (`1.93×` Chinchilla `20 tok/param`) |
| **Hardware & Quantity** | **`16,384 × NVIDIA H100 SXM5 80GB`** | `8.0×` `LLaMA-1` (`2,048 × A100`) & `8.0×` `DeepSeek-V3` (`2,048 × H800`) |
| **Training Time** | `2,142` hours (`89.25` days) | — |
| **Estimated MFU** | **`0.4042` (`40.4%`, BF16)** | Below `LLaMA-1`'s `0.4746` due to `16k`-GPU sync overhead |
| **Training Power Draw** | **`22.6225 MW`** | **`13.8×` `LLaMA-1`** · **`8.03×` `DeepSeek-V3`** (`2.82 MW`) |
| **Est. Cost (2023 USD)** | **`$52,885,434`** | **`9.81×` `DeepSeek-V3`** (`$5.39M`) · **`91.5×` `LLaMA-1`** (`$578k`) |

## 4. Training Data Provenance (`E1`–`E4` Ledger & Litigation Record)

| Tier | Source ID | Stage | Share (%) | Status | Citation & Scope |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `E2_DISCLOSED_QUALITATIVE` | `src/meta-fb-ig-public` | `pretrain` | `null` | `first_party_policy` | `src-e2-meta-fb-ig-ai-privacy-2024` — Meta Privacy Center disclosed using public Facebook/Instagram posts, comments, and photos from adult users (ex-EU/UK opt-out friction) without token shares. |
| `E3_LEGAL_REGULATORY_RECORD` | `src/annas-archive-meta` | `pretrain` | `null` | `fair_use_training_upheld` | `src-e3-kadrey-v-meta-ndcal-2025-2026` — *Kadrey v. Meta* (`N.D. Cal. 3:23-cv-03417`): unsealed discovery revealed **`~333 TiB` downloaded / `~81.7 TiB` seeded** via BitTorrent; Judge Chhabria granted SJ on **training fair use** (`2025-06-25`) on failure to evidence market dilution. |

- **Zero `E1` Percentages**: Compared directly to [`LLaMA-1`](./llama-1-65b.md)'s `100.0%` exact Table 1 breakdown, `Llama 3.1` omitted corpus shares — reinforcing that federal litigation drove commercial secrecy.

## 5. Release-Day vs. Independent Evaluations (`51` Rows, `31` Benchmarks)

| Benchmark | Version | Self-Reported | Independent Range | Audit Note |
| :--- | :--- | :---: | :---: | :--- |
| `bench/mmlu` | `v1` / `helm-mmlu` / `helm-lite` | — | `75.90%` (`helm-lite`) · `79.33%` (`Epoch`) · **`84.50%`** (`helm-mmlu`) | `8.60pp` split spread |
| `bench/mmlu-pro` | `v1` | — | `72.30%` (`HELM`/`OpenEval`) · **`73.30%`** (`TIGER-Lab`) | Tight `1.0pp` band |
| `bench/gsm8k` | `helm-lite` / `v1` | — | `93.85%` (`OpenEval`) · **`94.90%`** (`helm-lite`) | Saturated |
| `bench/gpqa-diamond` / `gpqa-main` | `diamond` / `main` | — | **`50.92%`** (`Epoch`) / `52.24%` (`HELM`) | Matches `GPT-4o` |
| `bench/math` | `level-5` / `helm-lite` | — | **`49.77%`** (`Epoch L5`) / `82.70%` (`helm-lite`) | Split mismatch |
| `bench/aime-2025` / `omni-math` | `otis-mock` / `cap-v1.12` | — | **`9.72%`** / **`24.93%`** | Beats `GPT-4o` on `AIME 2025` |
| `bench/ifeval` / `wildbench` | `strict` / `cap-v1.12` | — | **`81.10%–81.12%`** / `78.26%` | — |
| `bench/livebench` | `overall` / `2024-11-25` | — | `48.27` (`2024-06`) / **`52.36`** (`2024-11`) | — |
| `bench/arc-challenge` / `bbh` / `triviaqa` | `challenge` / `v1` | `93.73%` / `77.20%` / `82.70%` | — | Lab self-reports |
| `bench/kernelbench` | `l1-compile` / `l2–l3` | — | **`16.00%`** / **`0.00%`** (`L40S`) | — |
| `bench/mle-bench` / `the-agent-company` | `all` / `v1` | — | **`3.33%`** (`AIDE`) / **`7.40%`** | Weak agentic baseline |
| `bench/webarena` / `workarena` | `web` / `l1→l3` | — | `24.00%` / **`43.3% → 7.2% → 0.0%`** | `p^n` collapse |
| `bench/harmbench-strongreject` | `harmbench-refusal` | — | **`62.70%–63.13%`** (`HELM` / `OpenEval`) | **`~35pp` below `Claude 3.5`!** |
| `bench/cybench` / `simplebench` / `weirdml` | `unguided` / `v1` | — | `7.50%` / `7.60%` / `21.38%` (`$0.02/t`) | — |

## 6. Composites & Pricing (`4` Composite Rows · `2` Pricing Rows)

- **`epoch_eci [eci-2026-12]`**: **`128.24`** `[125.28, 130.93]` (`2024-07-23`) — just `0.32` ECI below `GPT-4o` (`128.56`).
- **Audit Flag `#9` (Preserved — Sparse Historical Snapshots)**: Only **`1` snapshot per LMArena index** (`2026-12-23`, FP8: `text 1281.84` [`59,656` votes], `style-control 1333.76`, `code 1283.41`) and **`2` pricing rows** (`litellm:togetherai`, `2026-09-30..12-24`, flat **`$3.50/M`** [`$3.50/$3.50`]) exist on canonical `llama-3.1-405b` — earlier `2024–2025` LMArena/host points are absent from upstream snapshots. No `METR` horizon score recorded.

## 7. Cross-Ring Epistemic Significance & Counter-Evidence

- **The Dense-BF16 Peak & Stranding Event**: `arXiv:2407.21783` holds **Wave B's highest citation velocity (`33,717` total, `16,179.0/yr`)**, yet `5` months later `DeepSeek-V3` proved **`11.5×` fewer FLOPs** in fine-grained FP8 MoE outperformed dense `405B` (`ECI 131.74 > 128.24`, API `$0.175/M` vs `$3.50/M` = **`20.0×` cheaper**). Meta itself abandoned dense flagships for MoE (`Llama 4`) and subsequently pivoted its top tier (`Muse Wonder`, `ECI 161.66`) back to closed `L0` APIs!
- **Steelmanned Counter-Evidence**: Open `405B` dense weights served as an irreplaceable **teacher model** for synthetic distillation, FP8/INT4 inference research, and downstream derivatives (`llama-nemotron-ultra-253b`) — amortizing the `$52.89M` run across the ecosystem.

## 8. Primary Sources & Local Provenance

| Source ID | Kind | License | Mode | Citations (Vel/yr) | Local Artifact |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `src-arxiv-2407-21783` | `paper` | `arXiv-Non-Exclusive-Distribution` | `structured_digest_only` | `33,717` (`16,179.0/yr`) | [arxiv-2407-21783.md](../../sources/digests/arxiv-2407-21783.md) *(Flag `#6` resolved W2 `2539a54`)* |
| `src-hf-card-meta-ai-llama-3-1-405b` | `model_card` | `Llama-3.1-Community` | `structured_digest_only` | — | [hf-card-meta-ai-llama-3-1-405b.md](../../sources/digests/hf-card-meta-ai-llama-3-1-405b.md) |
| `src-e2-meta-fb-ig-ai-privacy-2024` | `policy_doc` | `Proprietary` | `structured_digest_only` | — | [e2-meta-fb-ig-ai-privacy-2024.md](../../sources/digests/e2-meta-fb-ig-ai-privacy-2024.md) |
| `src-e3-kadrey-v-meta-ndcal-2025-2026` | `court_docket` | `CC0-1.0` | `structured_digest_only` | — | [e3-kadrey-v-meta-ndcal-2025-2026.md](../../sources/digests/e3-kadrey-v-meta-ndcal-2025-2026.md) |
| `src-epoch-notable-ai-models-2026-12-24` | `dataset` | `CC-BY-4.0` | `metadata_only` | — | Upstream CSV |

- **Related Synthesis**: [Epoch 0–4 Validation](../../eras/epoch-0-to-4-validation.md) · [Training Usage Evidence Ledger](../../corpora/training-usage-evidence-ledger.md) · [Copyright Litigation & Licensing Moats](../../corpora/copyright-litigation-and-licensing-moats.md)
