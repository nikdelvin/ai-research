# Model Dossier: DeepSeek-R1 (2025)

> **Canonical ID**: `deepseek/deepseek-r1` · **Tier**: `1` · **Era**: `epoch-4-rlvr-agents-computer-use` (2024–2026+)  
> **Organization**: `deepseek` (DeepSeek, `frontier_lab`, `CN`)  
> **Release Date**: `2025-01-20` *(arXiv report `2025-01-22`)* · **Openness**: `L2_open_weights_permissive` (**`MIT`**) · **Index**: [Wave A–B Model Dossiers](../README.md)

## 1. Executive Summary

`DeepSeek-R1` (`arXiv:2501.12948`) provides the **cleanest controlled RLVR ablation in AI history**: built directly on the identical [`DeepSeek-V3`](./deepseek-v3.md) `671B/37B` backbone just **`25` days later** with **`<1%` incremental RL compute (`~2e+22` FLOP)**, `GRPO` over verifiable math/code rewards lifted `epoch_eci` **`+6.90` points (`131.74 → 138.64`)**, `AIME 2025` **`3.37×` (`15.83% → 53.33%`)**, `MATH Level-5` **`+28.20pp` (`64.85% → 93.05%`)**, and `KernelBench L2-eager` **`12.0×` (`6% → 72%`)** — all released under **`MIT`**, marking `P2.15`'s **open-weight Lag 1 trough at `4.3` months** and slashing reasoning API prices **`27.3×`** below [`o1-preview`](../openai/o1-preview.md) (`$0.96/M` vs `$26.25/M`).

## 2. Architecture & Lineage

| Attribute | Canonical Value | Verification Note |
| :--- | :--- | :--- |
| **Family ID** | `deepseek-r` | Parent: [`deepseek/deepseek-v3`](./deepseek-v3.md) (identical `DeepSeek-V3-Base` weights!) |
| **Architecture Type** | **`moe`** | `256` routed + `1` shared expert, `MLA`, `MTP` (`open-card` confirms identical V3-Base) |
| **Total / Active Parameters** | **`671.0B` / `37.0B`** | `5.51%` active ratio |
| **Context Window** | `128,000` tokens | — |
| **Modalities (In → Out)** | `text, code` → `text, code` | `modality_class: llm_reasoning` |
| **Post-Training Tags** | **`rlvr_grpo`**, **`ttc`** | `R1-Zero` (pure RL, no SFT) → `R1` (cold-start + 2-stage RL/SFT) + 6 distilled dense checkpoints (`1.5B–70B`) |
| **License / Openness** | **`MIT`** / **`L2_open_weights_permissive`** | Unrestricted commercial & distillation license! |
| **Consumer HW Runnable** | **`null`** *(Flag `#13` resolved)* | **Wave 1 `d3d6569`**: Cleared to `null` to match `deepseek-v3` (`671B` weights ≈ `336 GB` 4-bit exceed single consumer GPUs; only `1.5B–32B` distilled checkpoints are consumer-runnable). |
| **Tier-2 Successor** | `deepseek/deepseek-r1-may-2025` (`MIT`, `ECI 140.85`, METR v1.0 `32.76 min`, `$0.875/M`) | Milestone: `ms-2025-01-deepseek-r1-mit-lag-trough` |
| **Canonical Aliases** | `14` aliases across `arc-prize`, `epoch-models`, `evaleval-eee`, `frontier-suites`, `huggingface-hub`, `litellm-prices` (4 hosts), `lmarena`, `metr-horizon`, `openrouter`, `terminal-bench` | — |

## 3. Training Compute & Hardware Efficiency

| Field | Canonical Value (`comp-epoch-deepseek-deepseek-r1`) | Audit Note |
| :--- | :--- | :--- |
| **Training FLOPs (Mid)** | **`3.30e+24`** (`low`/`high`: `null`) | **`chinchilla_model`**, **`confidence: high`** (shared `V3-Base`; Epoch CSV notes RLVR adds **`~2e+22` FLOP, `<1%` of base**!) |
| **Base Training Tokens** | `14.8T` | Inherited from `DeepSeek-V3-Base` |
| **Est. Cost (2023 USD)** | **`$6,770,000`** | Total incl. post-training est. (vs `V3` `$5.39M`; excludes upstream R&D & CapEx) |
| **Hardware / Power** | `null` / `null` | Base trained on `2,048 × NVIDIA H800 SXM5` |

## 4. Training Data Provenance (`E1`–`E4` Ledger)

| Tier | Source ID | Stage | Share (%) | Status | Citation & Scope |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `E2_DISCLOSED_QUALITATIVE` | `src/rlvr-formal-rollouts` | `rlvr` | `null` | `disclosed_open` | `src-arxiv-2501-12948` — Rule-based verifiable RL (`GRPO` on compiler/unit-test & exact-answer math verifiers) driving emergent self-verification and long CoT in `R1-Zero` and `R1`. |

## 5. Controlled `V3 → R1` RLVR Ablation & Independent Evaluations (`48` Rows, `22` Benchmarks)

| Benchmark | Version | `DeepSeek-V3` | **`DeepSeek-R1`** | Controlled RLVR Delta |
| :--- | :--- | :---: | :---: | :---: |
| `bench/aime-2025` | `otis-mock-2024-2025` | `15.83%` | **`53.33%`** `[38.59, 68.07]` | **`+37.50pp` (`3.37×`)** |
| `bench/math` | `level-5` | `64.85%` | **`93.05%`** `[91.68, 94.42]` | **`+28.20pp`** |
| `bench/gpqa-diamond` | `diamond` | `56.53%–58.21%` | **`71.72%`** (`Epoch`) / `78.79%` (`WASP`) | **`+15.19pp`–`+20.58pp`** |
| `bench/kernelbench` | `l2-eager-iter-gep` (`10`-turn) | `6.00%` | **`72.00%`** | **`+66.00pp` (`12.0×`)!** |
| `bench/kernelbench` | `l1-compile` / `l1-eager-iter` | `20%` / `19%` | **`38.00%`** / **`43.00%`** | `1.9×–2.3×` |
| `bench/livebench` | `2024-11-25` / `overall` | `60.45` / `66.86` | **`71.57`** / **`77.61`** | **`+11.12` / `+10.75`** |
| `bench/mmlu-pro` | `v1` | `72.30%–78.90%` | **`79.30%–83.70%`** | `+4.8–7.0pp` |
| `bench/aider-polyglot` | `polyglot` | `48.40%` | **`56.90%`** | `+8.50pp` |
| `bench/arc-agi-1` | `semi-private-v1` / `v1` | — | **`15.80%–16.04%`** (`$0.06/t`)* | **`27.4×` cheaper/task than `o1-preview`!** |
| `bench/arc-agi-2` | `semi-private-v2` / `v2` | — | **`1.30%–1.32%`** (`$0.08/t`)* | Pre-agentic OOD floor |
| `bench/mle-bench` | `all` / `low` (`self_reported`) | — | `29.33%–36.44%` / `48.48%–62.12%` | — |
| `bench/ifeval` | `strict` (`HELM` / `OpenEval`) | `83.20%–83.24%` | **`78.37%–78.40%`** (`81.33%` Arcadia) | **`-4.8pp` Regression!** |
| `bench/harmbench-strongreject` | `harmbench-refusal` | `49.70%–50.25%` | **`50.85%–52.44%`** | **Flat (`~46pp` below `o3`/`Claude 4`!)** |
| `bench/scicode` / `terminal-bench` / `paperbench` | `main` / `1.0` / `full` | `0.00%` / — / — | **`0.00%`** / **`5.71%`** / **`6.00%`** | Unverifiable / agentic floor |
| `bench/simplebench` / `weirdml` / `balrog` | `v1` | `2.68%` / — / — | **`17.08%`** / **`36.49%`** (`$0.08/t`) / **`34.90%`** | `+14.4pp` on `SimpleBench` |

> **Audit Flag `#13` (`rev-05-28` Mixing — Resolved Wave 1 `d3d6569`)**: *\*Both `ARC-AGI` `rev-05-28` observations (`obs-arc-v1-deepseek-r1-0528-openrouter`: `21.0% [$0.0459/t]`, `obs-arc-v2-deepseek-r1-0528-openrouter`: `1.11% [$0.0523/t]`) were re-attributed from base `deepseek/deepseek-r1` to Tier-2 `deepseek/deepseek-r1-may-2025` (`50 → 48` evals).*

## 6. Composites & Multi-Host Pricing (`27` Composite Rows · `25` Pricing Rows)

| Index | First Observed | Latest (`2026-12-23`) | Votes (Latest) | Contrast vs `V3` / `o1-preview` |
| :--- | :---: | :---: | :---: | :--- |
| `epoch_eci` (`eci-2026-12`) | **`138.64`** `[136.73, 140.49]` (`2025-01-20`) | — | — | **`+6.90` vs `V3`** · **`+5.22` vs `o1-preview`!** |
| `lmarena_text` (`n=8`) | `1358.59` (`2025-03-30`) | **`1372.71`** `[1367.85, 1377.56]` | `18,524` | `+16.7 Elo` Q2 jump |
| `lmarena_text_style_control` (`n=8`) | `1315.18` (`2025-03-30`) | **`1398.06`** `[1393.15, 1402.96]` | `18,524` | **`+79.7 Elo` Q2 jump** |
| `lmarena_code` (`n=8`) | `1368.23` (`2025-03-30`) | **`1371.29`** `[1359.53, 1383.05]` | `2,317` | Beats `o1-preview` (`1366.53`) |
| `metr_horizon_50` / `80` (`v1.0`) | **`27.89 min`** / **`5.63 min`** (`2025-01-20`) | — | — | **`1.41×` `V3`** · **`1.20×` `o1-preview`** |

| Host | Points | Blended (3:1) | In / Out (`$/M`) | Spread vs `o1-preview` (`$26.25`) |
| :--- | :---: | :---: | :---: | :--- |
| `litellm:deepseek` | `8` | **`$0.96/M`** | `$0.55 / $2.19` | **`27.3×` cheaper!** |
| `litellm:deepinfra` | `6` | `$1.125/M` | `$0.70 / $2.40` | `23.3×` cheaper |
| `litellm:togetherai` | `4` | `$4.00/M` | `$3.00 / $7.00` | `6.6×` cheaper |
| `litellm:fireworks-ai` | `7` | `$4.25/M` | `$3.00 / $8.00` | **`4.4×` host dispersion** |

## 7. Cross-Ring Epistemic Significance & Counter-Evidence

- **Global Margin Compression & Reasoning Democratization**: With **`21,209` citations (`11,032.6/yr`)**, `MIT`-licensed `R1` proved frontier RLVR reasoning recipes can be replicated cheaply (`<1%` extra FLOP) and **distilled directly into `1.5B–32B` consumer models**, collapsing API reasoning margins globally (`mech-deflation-capex-margin-squeeze`).
- **Counter-Evidence — Jaggedness & Safety Asymmetry**: Gains concentrated overwhelmingly in **verifiable formal domains** (`AIME`, `MATH`, `KernelBench`), while **formatting compliance regressed** (`IFEval -4.8pp`), **`SciCode` stayed `0%`**, **`Terminal-Bench` hit `5.71%`**, and **`HarmBench` refusal stayed `50.9%–52.4%`** — proving RLVR without multi-objective safety tuning widens `mech-open-weight-proliferation-security-asymmetry`.

## 8. Primary Sources & Local Provenance

| Source ID | Kind | License | Mode | Citations (Vel/yr) | Local Artifact |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `src-arxiv-2501-12948` | `paper` | `arXiv-Non-Exclusive-Distribution` | `structured_digest_only` | `21,209` (`11,032.6/yr`) | [arxiv-2501-12948.md](../../sources/digests/arxiv-2501-12948.md) |
| `src-hf-card-deepseek-deepseek-r1` | `model_card` | `MIT` | `full_markdown_snapshot` | — | [deepseek-deepseek-r1.md](../../sources/open-cards/deepseek-deepseek-r1.md) |
| `src-epoch-notable-ai-models-2026-12-24` | `dataset` | `CC-BY-4.0` | `metadata_only` | — | Upstream CSV |

- **Related Synthesis**: [Epoch 0–4 Validation](../../eras/epoch-0-to-4-validation.md) · [Top-5 Scientific Domains Analysis](../../fields/top-5-scientific-domains-analysis.md)
