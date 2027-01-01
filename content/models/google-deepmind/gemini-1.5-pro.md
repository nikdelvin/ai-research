# Model Dossier: Gemini 1.5 Pro (2024)

> **Canonical ID**: `google-deepmind/gemini-1.5-pro` · **Tier**: `1` · **Era**: `epoch-3-omni-open-convergence` (2024–2025)  
> **Organization**: `google-deepmind` (Google DeepMind, `frontier_lab`, `GB`)  
> **Release Date**: `2024-02-15` *(arXiv technical report `2024-03-08`)* · **Openness**: `L0_closed_api` (`Proprietary`) · **Index**: [Wave A–B Model Dossiers](../README.md)

## 1. Executive Summary

`Gemini 1.5 Pro` (`arXiv:2403.05530`) inaugurated the **million-token native multimodal MoE paradigm** — scaling input context to **`2,000,000` tokens** across text, code, images, audio, and video simultaneously (`62.5×` [`GPT-4 (0314)`](../openai/gpt-4-0314.md) `32k`). It is the **only Wave B Tier-1 model trained on custom non-NVIDIA silicon (`Google TPU v4`)**, highlighting Google's vertical-integration buffer against GPU margins — yet exhibits the starkest **needle-recall vs. deep-reasoning gap** (`HLE 4.6%`, `ARC-AGI-2 0.8%`).

## 2. Architecture & Lineage

| Attribute | Canonical Value | Verification Note |
| :--- | :--- | :--- |
| **Family ID** | `gemini` | Parent: [`google-deepmind/transformer-2017`](../google-deepmind/transformer-2017.md) |
| **Architecture Type** | **`moe`** | Sparse Mixture-of-Experts Transformer (first closed Wave B Tier-1 model disclosing MoE class) |
| **Total / Active Parameters** | **`null` / `null`** | Undisclosed (`Proprietary`) |
| **Context Window** | **`2,000,000`** tokens | **`62.5×` `GPT-4 (0314)`**; `effective_context_95pct: null` (not yet independently verified) |
| **Modalities (In → Out)** | `text, code, image, audio, video` → `text, code` | `modality_class: omni_multimodal` |
| **Post-Training Tags** | `sft`, `rlhf` | — |
| **Consumer HW Runnable** | `null` | Closed commercial API (`Proprietary`) |
| **Tier-2 Siblings & `2025–2026` Successors** | `gemini-1.5-pro-may-2024` (`ECI 125.91`, `$5.25/M`), `gemini-1.5-pro-sept-2024` (`ECI 130.47`, `$5.25/M`), `gemini-3-pro` (`ECI 152.70`, METR v1.1 `224.3 min`), `gemini-3.1-pro` (`ECI 155.75`, METR v1.1 `384.1 min`), `gemini-4-neon` (`ECI 170.89`, `2026-11-18`), `gemini-helium` (`ECI 166.72`, `2026-12-18`) | — |
| **Canonical Aliases** | `arc-prize:Gemini 1.5 Pro`, `epoch-models:Gemini 1.5 Pro`, `evaleval-eee:google/gemini-1.5-pro`, `openrouter:google/gemini-pro-1.5`, `osworld:Gemini-1.5-pro`, `osworld:Gemini-Pro-1.5` | Milestone: `ms-2024-03-gemini-15-pro-long-context` |

## 3. Training Compute & Hardware Efficiency

| Field | Canonical Value (`comp-epoch-google-deepmind-gemini-1-5-pro`) | Source / Audit Note |
| :--- | :--- | :--- |
| **Training FLOPs (Mid)** | **`null`** (`low`/`high`: `null`) | **`epoch_estimate`**, **`confidence: low`**. Epoch CSV notes a speculative benchmark-imputed `1.58e+25` FLOP *(not promoted to numeric DB column)*. |
| **Training Tokens** | `null` | Undisclosed by Google DeepMind |
| **Hardware & Type** | **`Google TPU v4`** | Custom ASIC pods (`chip_count_est: null`); sole Wave B Tier-1 model outside the NVIDIA ecosystem |
| **Power / Cost (USD)** | `null` / `null` | Undisclosed |

## 4. Training Data Provenance (`E1`–`E4` Ledger)

| Tier | Source ID | Stage | Share (%) | Status | Citation & Scope |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `E2_DISCLOSED_QUALITATIVE` | `src/google-search-youtube-books` | `pretrain` | `null` | `first_party_policy` | `src-arxiv-2403-05530` — Sec. 2 qualitatively discloses multimodal web text, code, images, audio, and video pretraining without `E1` source percentages or silo token counts. |

*(First-party moat context: Google's proprietary `YouTube`, `Search`, and `Google Books` silos give it unique long-context multimodal training supply unavailable to pure-web labs — while simultaneously insulating it from third-party text licensing shock.)*

## 5. Release-Day vs. Independent Evaluations (`25` Rows, `13` Benchmarks)

| Benchmark | Version | Self-Reported | Independent (Source) | Audit Note |
| :--- | :--- | :---: | :---: | :--- |
| `bench/mmlu` | `helm-mmlu` / `helm-lite` | — | **`84.80%`** (`helm-mmlu`) / **`78.35%`** (`helm-lite`) | `6.45pp` split spread |
| `bench/mmlu-pro` | `v1` | — | `72.43%` (`TIGER-Lab`) · `73.70%` (`HELM`/`OpenEval`) · **`75.29%`** (`Vals.ai`) | `2.86pp` tight band |
| `bench/gpqa-diamond` | `diamond` | — | **`58.33%`** (`Vals.ai`, `2026-04-28`) | `+22.6pp` vs `GPT-4 (0314)` `35.73%` |
| `bench/math` | `helm-lite` | — | **`87.25%`** (`HELM Lite`, all levels) | Not comparable to `Level-5` |
| `bench/gsm8k` | `helm-lite` / `v1` | — | **`82.65%`** (`helm-lite`) / **`75.70%`** (`OpenEval`) | `6.95pp` harness spread |
| `bench/ifeval` | `strict` | — | **`83.67%–83.70%`** (`OpenEval` / `HELM`) | Tight convergence |
| `bench/livebench` | `overall` | — | **`56.20`** (`LiveBench 2024-08-31`, EEE) | `+14.2` vs `GPT-4 (0314)` |
| `bench/openbookqa` | `helm-lite` / `v1` | — | **`92.70%`** (`HELM` / `OpenEval`) | Near saturation |
| `bench/harmbench-strongreject` | `harmbench-refusal` | — | **`79.38%–79.90%`** (`OpenEval` / `HELM`) | Moderate refusal (`~19pp` below `Claude 3.5`) |
| `bench/mmmu` | `mmmu-val` | **`62.20%`** (`paper`) | — | Multimodal validation |
| `bench/hle` | `v1` | — | **`4.60%`** `[3.78, 5.42]` (`Scale SEAL`, `2025-04-10`) | Pre-RLVR frontier ceiling |
| `bench/arc-agi-2` | `semi-private-v2` | — | **`0.80%`** (`ARC Prize Standard`, **`$0.04/task`**) | Pre-reasoning OOD floor |
| `bench/osworld-verified` | `v1-raw` | `4.81%–10.30%` (`a11y`/`screenshot`/`SoM`) | — | `10.3%` via `learn-by-interact` scaffold |

## 6. Composites & Pricing (`0` Composite Rows · `1` Pricing Row)

- **Audit Flag (Canonical Split)**: Canonical `google-deepmind/gemini-1.5-pro` carries **`0` composite rows** and only **`1` pricing row** (`litellm:google`, `2024-03-30`, **`$0.00 / $0.00`** free preview tier) in `dist/ai-research.sqlite`, because Epoch AI, LMArena, and LiteLLM keyed production scores/pricing to dated checkpoints — queued for Phase 4 Wave 1 reconciliation:
  - `google-deepmind/gemini-1.5-pro-may-2024` (`Tier-2`): `epoch_eci = 125.91`, `37` composites, `6` pricing rows (min **`$5.25/M`** blended 3:1).
  - `google-deepmind/gemini-1.5-pro-sept-2024` (`Tier-2`): `epoch_eci = 130.47`, `37` composites, `6` pricing rows (min **`$5.25/M`** blended 3:1).
  - `google-deepmind/gemini-1.5-flash-sep-2024` (`Tier-2`): `epoch_eci = 127.16`, min **`$0.13125/M`** (`40×` cheaper than Pro).

## 7. Cross-Ring Epistemic Significance & Counter-Evidence

- **Long-Context Architecture ≠ Long-Horizon Reasoning**: Scaling context `62.5×` to `2M` tokens earned **`6,034` citations (`2,653.0/yr`)** and enabled full-codebase/hour-long-video ingestion, yet **`effective_context_95pct` remains `null`** and pre-RLVR reasoning stalled at **`4.6%` `HLE` / `0.8%` `ARC-AGI-2`**.
- **Custom Silicon Hedge (`TPU v4`)**: While every other Wave B Tier-1 model depended on `NVIDIA` (`A100`/`H100`/`H800`), Google's TPU pod stack illustrates structural immunity to `NVIDIA`'s gross-margin rent — a Ring 2 competitive lever revisited in `P4.04`–`P4.12`.
- **Counter-Evidence on `Vals.ai` `GPQA Diamond`**: The `2026-04-28` `Vals.ai` score (`58.33%`) exceeds `GPT-4o` (`52.02%`) and `Claude 3.5` (`54.04%–59.34%`), likely reflecting a **later `2024-09` `gemini-1.5-pro-002` API alias** behind `google/gemini-1.5-pro` rather than the original February `2024` checkpoint.

## 8. Primary Sources & Local Provenance

| Source ID | Kind | License | Mode | Citations (Vel/yr) | Local Artifact |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `src-arxiv-2403-05530` | `paper` | `arXiv-Non-Exclusive-Distribution` | `structured_digest_only` | `6,034` (`2,653.0/yr`) | [arxiv-2403-05530.md](../../sources/digests/arxiv-2403-05530.md) |
| `src-epoch-notable-ai-models-2026-12-24` | `dataset` | `CC-BY-4.0` | `metadata_only` | — | Upstream CSV |

- **Related Synthesis**: [Epoch 0–4 Validation](../../eras/epoch-0-to-4-validation.md) · [Training Usage Evidence Ledger](../../corpora/training-usage-evidence-ledger.md)
