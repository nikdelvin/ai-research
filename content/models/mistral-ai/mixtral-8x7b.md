# Model Dossier: Mixtral 8x7B (2023)

> **Canonical ID**: `mistral-ai/mixtral-8x7b` · **Tier**: `1` · **Era**: `epoch-2-rlhf-chat` (2022–2024)  
> **Organization**: `mistral-ai` (Mistral AI, `frontier_lab`, `FR`)  
> **Release Date**: `2023-12-11` *(arXiv paper `2024-01-08`)* · **Openness**: `L2_open_weights_permissive` (`Apache-2.0`) · **Index**: [Wave A–B Model Dossiers](../README.md)

## 1. Executive Summary

`Mixtral 8x7B` (`arXiv:2401.04088`) popularized **permissive `Apache-2.0` sparse Mixture-of-Experts (SMoE)** inference economics: storing **`46.7B` total parameters** across 8 feedforward experts per layer while activating only **`12.9B` (`27.6%`) per token** (top-2 routing) across a `32k` context window. Closing Wave A (`2017–2023`), it foreshadowed Epoch 3–4's **MoE efficiency wave** (`DeepSeek-V3`, `Qwen3`, `Kimi K3`) — while simultaneously exposing the **total-VRAM consumer-GPU constraint** that later drove the U-curve proliferation lag (`P2.15`).

## 2. Architecture & Lineage

| Attribute | Canonical Value | Verification Note |
| :--- | :--- | :--- |
| **Family ID** | `mistral` | Parent: [`meta-ai/llama-1-65b`](../meta-ai/llama-1-65b.md) |
| **Architecture Type** | **`moe`** | Sparse MoE (8 experts/layer, top-2 active per token; `open-card` & Epoch CSV) |
| **Total / Active Parameters** | **`46.7B` / `12.9B`** | **`27.6%` active fraction** (violates dense `6ND` scaling formulas!) |
| **Context Window** | **`32,768`** tokens | Matched `GPT-4 (0314)` `32k` max SKU (`16×` `LLaMA-1`) |
| **Modalities (In → Out)** | `text, code` → `text, code` | Multilingual (`en`, `fr`, `it`, `de`, `es` per `open-card`) |
| **Post-Training Tags** | `sft`, `dpo` | Instruct checkpoint (`mistralai/Mixtral-8x7B-Instruct-v0.1`) |
| **Consumer HW Runnable** | `2023-12-12` | **`1` day** post-release (4-bit quantized `~26 GB` total VRAM!) |
| **License / Openness** | `Apache-2.0` / `L2_open_weights_permissive` | Permissive release (note Mistral's later **2026 flagship re-fragmentation** to custom `Mistral-5 Ecosystem` license, `P2.14`) |
| **Canonical Aliases** | `10` aliases across `epoch-models`, `evaleval-eee`, `huggingface-hub`, `litellm-prices` (4 hosts), `osworld`, `stanford-helm` | Milestone: `ms-2023-12-mixtral-apache-moe` |

## 3. Training Compute & Hardware Efficiency

| Field | Canonical Value (`comp-epoch-mistral-ai-mixtral-8x7b`) | Epistemic Warning |
| :--- | :--- | :--- |
| **Training FLOPs (Mid)** | `7.74e+23` (`low`/`high`: `null`) | **`chinchilla_model`**, **`confidence: low`** — Epoch CSV explicitly labels this **`"speculative"`**! |
| **Training Tokens** | `null` | Undisclosed by Mistral AI (`7.74e23 / (6 × 12.9B) = 10.00T` tokens vs `7.74e23 / (6 × 46.7B) = 2.76T` total-param eq.!) |
| **Hardware / Power / Cost** | `null` / `null` / `null` | Undisclosed |

**MoE `6ND` Caveat**: For sparse MoEs, plugging active params (`12.9B`) into dense `6ND` assumes an unverified `10T` tokens (higher than contemporaneous `Llama 2`'s `2T`!), making `Mixtral`'s FLOP figure suitable only as a wide order-of-magnitude prior.

## 4. Training Data Provenance (`E1`–`E4` Ledger)

| Tier | Source ID | Stage | Share (%) | Status | Citation & Scope |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `E2_DISCLOSED_QUALITATIVE` | `src/common-crawl` | `pretrain` | `null` | `first_party_policy` | `src-arxiv-2401-04088` — Qualitative statement of *"data extracted from the open Web"* with upsampled European multilingual text; **zero exact token totals or corpus shares**. |

*(Consistent with the post-February-2023 commercial opacity cliff — zero `E1` disclosure, despite `Apache-2.0` weight licensing! Open weights ≠ open data.)*

## 5. Release-Day vs. Independent Evaluations (`55` Rows, `28` Benchmarks — Richest in Wave A)

| Benchmark | Version | Self-Reported | Independent Range (Harness Spread) |
| :--- | :--- | :---: | :--- |
| `bench/mmlu` | `v1` / `hf-v1` / `helm-lite-5subj` | `60.80%` *(base/Epoch)* | **`71.16%`** (`hf-v1`) · **`71.57%`** (`Kensho`) · `64.91%` (`HELM Lite 5-subj`) |
| `bench/gsm8k` | `v1` / `hf-v1` / `helm-lite` | **`74.40%`** | **`60.73%`** (`hf-v1`) · **`62.20%`** (`HELM Lite`) · **`69.67%`** (`Kensho`) — **`13.7pp` spread!** |
| `bench/hellaswag` | `v1` / `hf-v1` | `82.27%` | **`87.63%`** (`hf-v1`) vs **`77.15%`** (`Kensho`) — **`10.5pp` spread!** |
| `bench/arc-challenge` | `challenge` / `hf-v1` | **`83.07%`** | **`70.22%`** (`hf-v1`) — **`-12.85pp` gap!** |
| `bench/winogrande` | `v1` / `hf-v1` | `54.40%` | **`81.37%`** (`hf-v1`) vs **`65.67%`** (`Kensho`) |
| `bench/mmlu-pro` | `v1` | — | **`33.50%`** (`HELM`/`OpenEval`) · `36.92%` (`HF v2`) · `42.28%` (`Kensho`) · **`44.39%`** (`TIGER-Lab`) — **`10.9pp` spread!** |
| `bench/ifeval` | `strict` | — | `48.61%` (`Kensho`) · `55.99%` (`HF v2`) · `57.46%` (`OpenEval`) · **`57.50%`** (`HELM`) |
| `bench/math` | `level-5` / `v1` / `helm-lite` | — | **`9.14%–9.95%`** (`Level-5`, *3 runs post-W1 dedup*) · `28.32%` (`Kensho v1`) · **`49.41%`** (`HELM Lite` all-levels) |
| `bench/gpqa-diamond` / `gpqa-main` | `diamond` / `main` | — | `29.83%–30.59%` (`Diamond`, Epoch) · `29.60%–30.29%` (`Main`) |
| `bench/bigcodebench` / `chembench` / `omni-math` | `v1` / `cap-v1.12` | — | **`31.58`** (`pass@1`) / `28.72%` / **`10.50%`** |
| `bench/livebench` / `wildbench` / `harmbench` | `overall` / `cap-v1.12` / `refusal` | — | `20.71` / `67.26%` / **`44.38%–45.10%`** (weak safety refusal vs `GPT-3.5` `68.0%`) |
| `bench/medqa` / `legalbench` / `wmt14-5pair-en` | `helm-lite-v1.13.0` | — | `65.21%` / `63.00%` / `18.98` |
| `bench/truthfulqa` / `musr` / `bbh` / `dtbench` | `hf-v1` / `v2` / `v1` | — | `64.58%` / `42.03%` / `42.69%–49.62%` / `16.02%` |
| `bench/piqa` / `triviaqa` / `openbookqa` / `anli` | `v1` | `67.2%` / `82.2%` / `81.07%` / `32.8%` | `87.43%` (`PIQA` Kensho) |
| `bench/osworld-verified` | `v1-raw` | `2.98%` (`a11y`) | — |

> **Audit Notes**: (1) **Flag `#2` Resolved (Wave 1 `d3d6569`)**: Duplicate `bench/math-level-5 [hf-open-llm-v2-raw]` (`9.14%`, identical HF Open LLM v2 run) was removed (`56 → 55` evals), retaining canonical `bench/math [level-5]`. (2) `Mixtral 8x7B` aliases merge **Base (`v0.1`)** and **Instruct (`v0.1`)** checkpoints (`Epoch` notes vs `HF` card), partially explaining why `MMLU` jumps `60.8% → 71.6%` while `ARC-C` drops `83.1% → 70.2%`. (3) Snapshot-date caveat applies to `EEE`/`HELM` `2026` dates.

## 6. Composites & Multi-Host Pricing (`pricing_perf`: `38` Rows, `4` Hosts)

- **`epoch_eci [eci-2026-12]`**: **`113.41`** `[108.44, 117.88]` (`2023-12-11`) — **`+12.72`** above `LLaMA-1 65B`, closing the open-weight gap to **`9.36` ECI points below `GPT-4 (0314)`** (`122.77`) in **`9` months**!

| Host (`litellm`) | Points | Earliest Blended (3:1) | Latest Blended (3:1) | Observation |
| :--- | :---: | :---: | :---: | :--- |
| `litellm:deepinfra` | `12` | `$0.27/M` (`2024-03-30`) | `$0.40/M` (`2026-12-24`) | Troughed at **`$0.12/M`** (`$0.08/$0.24`, `2025-Q3`) before legacy SKU repricing! |
| `litellm:fireworks-ai` | `5` | `$0.50/M` (`2025-12-28`) | `$0.50/M` (`2026-12-24`) | Flat legacy hosting |
| `litellm:togetherai` | `12` | `$0.60/M` (`2024-03-30`) | `$0.60/M` (`2026-12-24`) | Flat |
| `litellm:mistral` | `9` | `$0.70/M` (`2024-06-29`) | `$0.70/M` (`2026-06-30`) | **`2.6×`–`5.8×`** premium vs DeepInfra trough |

*Even in `2024-Q1`, `Mixtral` (`$0.27/M`) traded **`138.9×` cheaper** than `GPT-4 (0314)` (`$37.50/M`) while trailing by `9.36` ECI points — illustrating early open-weight price dispersion (`find-open-weight-multi-host-price-dispersion-2026`).*

## 7. Cross-Ring Epistemic Significance & Counter-Evidence

- **Consumer-VRAM vs. Active-FLOP Tradeoff (`P2.15`)**: Sparse MoEs slash serving FLOPs **`3.6×`** (`46.7B / 12.9B`), yet **all `46.7B` weights must sit in memory**. This exact constraint explains why `2025–2026` frontier MoEs (`671B–2.78T` total) widened **consumer-GPU proliferation lag to `9.3–14.7` months** even as server-class open-weight lag shrank (`find-three-stage-proliferation-lag-u-curve-2026`).
- **Safety-Refusal Tradeoff**: `HarmBench` refusal (`44.4%–45.1%`) lagged closed `GPT-3.5 Turbo` (`68.0%`) by **`23pp`** — an early empirical marker of `mech-open-weight-proliferation-security-asymmetry`.
- **Scholarly Impact (`OpenAlex CC0`)**: **`5,313`** citations (**`2,019.5/yr`**) — `2.1×` `Pythia-12B`, `0.10×` `GPT-4`.

## 8. Primary Sources & Local Provenance

| Source ID | Kind | License | Mode | Citations (Vel/yr) | Local Artifact |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `src-arxiv-2401-04088` | `paper` | `arXiv-Non-Exclusive-Distribution` | `structured_digest_only` | `5,313` (`2,019.5/yr`) | [arxiv-2401-04088.md](../../sources/digests/arxiv-2401-04088.md) |
| `src-hf-card-mistral-ai-mixtral-8x7b` | `model_card` | `Apache-2.0` | `full_markdown_snapshot` | — | [mistral-ai-mixtral-8x7b.md](../../sources/open-cards/mistral-ai-mixtral-8x7b.md) |
| `src-epoch-notable-ai-models-2026-12-24` | `dataset` | `CC-BY-4.0` | `metadata_only` | — | Upstream CSV |

- **Related Synthesis**: [Epoch 0–4 Validation](../../eras/epoch-0-to-4-validation.md) · [Training Usage Evidence Ledger](../../corpora/training-usage-evidence-ledger.md)
