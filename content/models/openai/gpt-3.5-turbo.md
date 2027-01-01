# Model Dossier: ChatGPT / GPT-3.5 Turbo (2022)

> **Canonical ID**: `openai/gpt-3.5-turbo` · **Tier**: `1` · **Era**: `epoch-2-rlhf-chat` (2022–2024)  
> **Organization**: `openai` (OpenAI, `frontier_lab`, `US`)  
> **Release Date**: `2022-11-30` *(ChatGPT launch; API SKU `gpt-3.5-turbo` launched Mar 2023)* · **Openness**: `L0_closed_api` (`Proprietary`) · **Index**: [Wave A–B Model Dossiers](../README.md)

## 1. Executive Summary

`ChatGPT / GPT-3.5 Turbo` operationalized `InstructGPT`'s (`arXiv:2203.02155`) **supervised fine-tuning + RLHF preference-alignment** recipe inside a low-friction conversational interface, inaugurating **Epoch 2 (`epoch-2-rlhf-chat`)**. Beyond catalyzing mass consumer and enterprise AI adoption, `2022-11-30` serves as this repository's **global epistemic boundary** (`ms-2022-11-chatgpt-web-slop-boundary`): separating pre-2022 human clean-room web archives from post-2022 AI-mediated web text, Stack Overflow's `-99.3%` Q&A collapse (`P3.04`), and bot-majority HTML traffic (`59.8%`, `P3.06`).

## 2. Architecture & Lineage

| Attribute | Canonical Value | Verification Note |
| :--- | :--- | :--- |
| **Family ID** | `gpt` | Parent: [`openai/gpt-3-175b`](./gpt-3-175b.md) |
| **Architecture Type** | `null` (undisclosed) | Closed API; no technical architecture report published |
| **Total / Active Parameters** | `null` / `null` | **Undisclosed**. Epoch CSV cites Microsoft *CODEFUSION* (`arXiv:2310.17680`) unconfirmed `~20B` estimate for `gpt-3.5-turbo` (not verified by OpenAI). |
| **Context Window** | `4,096` tokens | Initial `gpt-3.5-turbo` API SKU (`2×` `GPT-3`) |
| **Modalities (In → Out)** | `text, code` → `text, code` | `modality_class: llm_text` |
| **Post-Training Tags** | `sft`, `rlhf` | Human preference reward modeling + PPO optimization (`InstructGPT` lineage) |
| **Consumer HW Runnable** | `null` | Closed commercial API (`Proprietary`) |
| **Direct Child (`models`)** | [`openai/gpt-4-0314`](./gpt-4-0314.md) (`2023-03-14`) | Milestones: `ms-2022-03-instructgpt-rlhf`, `ms-2022-11-chatgpt-web-slop-boundary` |
| **Canonical Aliases** | `epoch-models:GPT-3.5 Turbo`, `evaleval-eee:openai/gpt-3.5-turbo`, `litellm-prices:openai:gpt-3.5-turbo`, `osworld:GPT-3.5`, `swebench:GPT-3.5` | — |

## 3. Training Compute & Hardware Efficiency

- **Canonical `compute` rows**: **`0`** *(all training FLOPs, tokens, hardware cluster, power MW, and USD cost undisclosed by OpenAI; Epoch Notable CSV leaves FLOP/token/hardware blank for `GPT-3.5 Turbo`)*.
- **Provenance Note**: `primary_source_ids` links to `src-arxiv-2203-02155` (*InstructGPT*, `2022-03-04`, `33,793` OpenAlex cites / `11,669.5/yr`) because OpenAI published **no dedicated technical paper** for ChatGPT or `gpt-3.5-turbo` — marking the beginning of the *"blog-only / API-only"* documentation shift that culminated 3.5 months later in `GPT-4`'s zero-disclosure report.

## 4. Training Data Provenance (`E1`–`E4` Ledger)

| Tier | Source ID | Stage | Share (%) | Status | Citation & Scope |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `E4_EMPIRICAL_FORENSIC` | `src/books3-historical` | `pretrain` | `null` | `forensic_contested` | `src-arxiv-2305-00118` — *Speak, Memory* (Chang et al., EMNLP 2023): name-cloze probing of copyrighted fiction/nonfiction memorization in ChatGPT/GPT-3.5. |

- **Zero `E1` or `E2` disclosures**: OpenAI never released exact pretraining token counts, corpus shares, or cutoff-specific data manifests for `gpt-3.5-turbo`.
- **MIA Forensic Quarantine (`P3.09`)**: Per `Duan et al. (COLM 2024, arXiv:2402.07841)`, black-box pretraining membership inference probes cannot definitively prove inclusion of any individual work once temporal shift is controlled; `E4` remains strictly quarantined as `forensic_contested`.
- **Litigation Context**: `GEMA v. OpenAI` (`LG München I 42 O 14139/24`, filed `2024-11-13`, trial verdict `2025-11-11`) later targeted parametric memorization and verbatim regurgitation of German song lyrics in ChatGPT.

## 5. Release-Day vs. Independent Evaluations (`16` Rows, `11` Benchmarks)

| Benchmark | Version | Score | Unit | Provenance | Harness | Observed |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| `bench/mmlu` | `helm-mmlu` | **68.10** | `pct` | `independent` | `HELM (EEE)` | `2026-04-30`* |
| `bench/mmlu` | `helm-lite` | **61.40** | `pct` | `independent` | `HELM (EEE)` | `2026-04-30`* |
| `bench/mmlu` | `helm-classic` | **49.05** | `pct` | `independent` | `HELM (EEE)` | `2026-04-30`* |
| `bench/gsm8k` | `helm-lite` | **50.10** | `pct` | `independent` | `HELM (EEE)` | `2026-04-30`* |
| `bench/gsm8k` | `v1` | **43.15** | `pct` | `independent` | `OpenEval (EEE)` | `2026-11-28`* |
| `bench/math` | `helm-lite` | **66.70** | `pct` | `independent` | `HELM CoT (all levels!)` | `2026-04-30`* |
| `bench/gpqa-diamond` | `diamond` | **30.56** | `pct` | `independent` | `Vals.ai (EEE)` | `2026-04-28`* |
| `bench/openbookqa` | `helm-lite` / `v1` | **83.80** | `pct` | `independent` | `HELM / OpenEval (EEE)` | `2026-04-30` / `2026-11-29`* |
| `bench/livebench` | `overall` | **33.21** | `score_0_100` | `independent` | `LiveBench 2024-06-24 (EEE)` | `2026-09-27`* |
| `bench/harmbench-strongreject` | `harmbench-refusal` | **68.00 / 67.88** | `pct` | `independent` | `HELM Safety / OpenEval` | `2026-04-30` / `2026-11-28`* |
| `bench/osworld-verified` | `v1-raw` | **2.69** | `pct` | `self_reported` | `GPT-3.5 a11y` | `2024-03-20` |
| `bench/swe-bench-full` | `test` | **0.17** | `pct` | `reproduced` | `RAG baseline` | `2023-10-10` |
| `bench/swe-bench-lite` | `lite` | **0.33** | `pct` | `reproduced` | `RAG baseline` | `2024-04-02` |
| `bench/swe-bench-verified` | `verified` | **0.40** | `pct` | `reproduced` | `RAG baseline` | `2024-08-13` |

*\*Snapshot-Date Audit Caveat: `evaleval-eee` warehouse rows record the **upstream retrieval/warehouse date (`2026`)**, not the original evaluation run date. Also note `bench/math [helm-lite]` (`66.70%`) evaluates **all MATH Levels 1–5 with CoT equivalence**, NOT `MATH Level-5` only — explaining why it sits far above `Mixtral 8x7B`'s `9.14%–9.95%` on `MATH Level-5`.*

- **Harness & Subset Spread**: Notice `MMLU` spans **`19.05pp`** (`49.05%` `helm-classic` → `68.10%` `helm-mmlu`) on the same model family, underscoring `P2.12`'s cross-harness caveat.
- **Agentic Floor**: Early coding/desktop baselines (`0.17%–0.40%` SWE-bench, `2.69%` OSWorld) highlight the vast distance from Epoch 2 chat models to Epoch 4 agentic systems (`>80%` OSWorld-Verified).

## 6. Pricing Deflation Trajectory (`pricing_perf`: `14` Points)

| Host | Start Snapshot | Start (`in / out / 3:1 blend`) | End Snapshot | End (`in / out / 3:1 blend`) | Change |
| :--- | :--- | :---: | :--- | :---: | :---: |
| `litellm:openai` | `2023-09-30` | `$1.50 / $2.00 / $1.625` per M | `2026-12-24` | `$0.50 / $1.50 / $0.750` per M | **`-53.8%`** |

*(No `composites` rows in canonical DB — `epoch_eci` and `lmarena_*` omitted for the unversioned `gpt-3.5-turbo` alias, whereas `GPT-4 (0314)` pins exact immutable snapshots.)*

## 7. Cross-Ring Epistemic Significance & Counter-Evidence

- **Empirical Clean-Room Cutoff**: ChatGPT's launch (`2022-11-30`) triggered an unprecedented shock across public knowledge commons — coinciding with Stack Overflow's **`-99.32%`** monthly question collapse (`105,740` in `2022-10` → `714` in `2026-11`, `P3.04`), Google/Cloudflare web enclosure (`robots_denied_total = 99.31%` of denials in `CC-MAIN-2026-51`, `P3.05`), and the `59.75%` bot-majority HTML internet (`P3.06`).
- **Counter-Evidence / Nuance**:
  - **API Model Drift Hazard**: `openai/gpt-3.5-turbo` is a **rolling commercial SKU** (`0301` → `0613` → `1106` → `0125`), so evaluations spanning `2023–2024` cannot be treated as strictly weight-frozen.
  - **RLHF vs. Capability**: ChatGPT's viral breakthrough came from *alignment & UX elicitation* over a `GPT-3`-class base — demonstrating that post-training efficiency can unlock latent value orders of magnitude larger than raw pretraining loss alone, though **sycophancy and reward-hacking** emerged as persistent RLHF failure modes.

## 8. Primary Sources & Local Provenance

| Source ID | Kind | License | Mode | Citations (Vel/yr) | Local Artifact |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `src-arxiv-2203-02155` | `paper` *(InstructGPT)* | `arXiv-Non-Exclusive-Distribution` | `structured_digest_only` | `33,793` (`11,669.5/yr`) | [arxiv-2203-02155.md](../../sources/digests/arxiv-2203-02155.md) |
| `src-arxiv-2305-00118` | `paper` *(Speak, Memory)* | `arXiv-Non-Exclusive-Distribution` | `structured_digest_only` | — | [arxiv-2305-00118.md](../../sources/digests/arxiv-2305-00118.md) |
| `src-evaleval-eee-warehouse-2026-12-24` | `dataset` | `CC-BY-4.0` | `metadata_only` | — | Upstream Parquet warehouse |

- **Related Synthesis**: [Epoch 0–4 Validation](../../eras/epoch-0-to-4-validation.md) · [AI Slopification & Bot Internet](../../corpora/ai-slopification-and-bot-internet.md) · [Training Usage Evidence Ledger](../../corpora/training-usage-evidence-ledger.md)
