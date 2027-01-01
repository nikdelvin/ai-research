# Model Dossier: Claude 3.5 Sonnet (June 2024)

> **Canonical ID**: `anthropic/claude-3.5-sonnet-2024-06` · **Tier**: `1` · **Era**: `epoch-3-omni-open-convergence` (2024–2025)  
> **Organization**: `anthropic` (Anthropic, `frontier_lab`, `US`)  
> **Release Date**: `2024-06-20` *(Computer Use beta addendum `2024-10-22`)* · **Openness**: `L0_closed_api` (`Proprietary`) · **Index**: [Wave A–B Model Dossiers](../README.md)

## 1. Executive Summary

`Claude 3.5 Sonnet` set the **`ECI 130.00` Epoch calibration anchor** (`ci_low/high: null` by definition), led the pre-RLVR wave on autonomous software engineering (`SWE-bench Verified` **`33.60%`**, `RE-Bench v1.1` **`25.88`** vs [`GPT-4o`](../openai/gpt-4o-2024-05.md)'s `0.01`), and pioneered commercial **OS GUI Computer Use** (Oct 2024 addendum). It simultaneously established the **Wave B safety-refusal ceiling** (`HarmBench` **`98.10%–99.25%`** — roughly **`48pp` higher** than `DeepSeek-V3`/`R1`!).

## 2. Architecture & Lineage

| Attribute | Canonical Value | Verification Note |
| :--- | :--- | :--- |
| **Family ID** | `claude` | `parent_model_id: null` (root canonical Claude entry in `models.yaml`) |
| **Architecture Type** | **`null` (undisclosed)** | Undisclosed (`Proprietary`) |
| **Total / Active Parameters** | **`null` / `null`** | Undisclosed |
| **Context Window** | `200,000` tokens | `1.56×` `GPT-4o` `128k` |
| **Modalities (In → Out)** | `text, code, image, gui_screen` → `text, code` | `modality_class: llm_code` |
| **Post-Training Tags** | `sft`, `rlhf`, **`computer_use`** | First commercial frontier GUI-action beta (`2024-10-22`) |
| **Consumer HW Runnable** | `null` | Closed commercial API (`Proprietary`) |
| **Direct Child & Successors** | [`anthropic/claude-4-sonnet`](./claude-4-sonnet.md) (`2025-05-22`); Tier-2 Oct 2024 refresh `claude-3.5-sonnet-october-2024` (`ECI 133.12`, METR `30.45 / 20.52 min`, `$6.00/M`), `claude-3.5-haiku` (`ECI 124.62`, `$1.60/M`) | Milestone: `ms-2024-06-claude-35-sonnet-and-computer-use` |
| **Canonical Aliases** | `13` aliases across `epoch-models`, `evaleval-eee`, `frontier-suites`, `litellm-prices`, `lmarena`, `metr-horizon`, `openrouter`, `osworld`, `stanford-helm` | — |

## 3. Training Compute & Hardware Efficiency

| Field | Canonical Value (`comp-epoch-anthropic-claude-3-5-sonnet-2024-06`) | Uncertainty / Audit Note |
| :--- | :--- | :--- |
| **Training FLOPs (Mid)** | **`2.70e+25`** (`low`/`high`: `null`) | **`epoch_estimate`**, **`confidence: low`** (Epoch CSV explicitly labels **`"Speculative"`**) |
| **Est. Cost (2023 USD)** | **`$25,870,993`** | Anchored to Dario Amodei's essay stating *"a few $10M's to train"* without an exact figure |
| **Tokens / Hardware / Power** | `null` / `null` / `null` | Undisclosed |

## 4. Training Data Provenance (`E1`–`E4` Ledger)

| Tier | Source ID | Stage | Share (%) | Status | Citation & Scope |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `E2_DISCLOSED_QUALITATIVE` | `src/wave3-desktop-computer-use` | `sft` | `null` | `first_party_policy` | `src-e2-wave3-computer-use-ide-disclosures-2024-2026` — Anthropic formally disclosed training the Oct 2024 update on software GUI screenshots and pixel-coordinate cursor/keyboard actions (exact volumes undisclosed). |

## 5. Release-Day vs. Independent Evaluations (`63` Rows, `35` Benchmarks)

| Benchmark | Version | Self-Reported | Independent Range | Audit Note |
| :--- | :--- | :---: | :---: | :--- |
| `bench/mmlu` | `v1` / `helm-mmlu` / `helm-lite` | — | `80.40%` (`helm-lite`) · `82.00%` (`Epoch`) · `86.90%` (`helm-mmlu`) · **`88.55%`** (`Kensho`) | `8.15pp` spread |
| `bench/mmlu-pro` | `v1` | — | `75.52%` (`OpenEval`) · `75.82%` (`Kensho`) · `77.70%` (`HELM`) · **`78.40%`** (`Vals.ai`) | Tight `2.88pp` band |
| `bench/gpqa-diamond` | `diamond` | — | `54.04%` (`Epoch`) · **`59.34%`** (`Vals.ai`) | `+2.0–7.3pp` vs `GPT-4o` |
| `bench/math` | `level-5` / `v1` / `helm-lite` | — | `51.68%` (`Epoch L5`) · `66.40%` (`Kensho v1`) · `85.85%` (`helm-lite`) | Split mismatch |
| `bench/aime-2025` | `otis-mock-2024-2025` | — | **`6.53%`** `[2.16, 10.90]` (`Epoch`) | Pre-RLVR ceiling |
| `bench/frontiermath` | `tiers-1-3` / `tier-4` | — | **`1.03%`** / **`0.00%`** (`Epoch`) | Near-zero research math floor |
| `bench/livecodebench` | `v5` | — | **`48.03%`** (`n=880`) | `+4.60pp` vs `GPT-4o` |
| `bench/swe-bench-verified` | `verified` | — | **`33.60%`** (`reproduced SWE-agent`) | **`+10.4pp` vs `GPT-4o` (`23.2%`)** |
| `bench/swe-bench-lite` / `full` | `lite` / `test` | — | `23.0%–26.67%` / **`18.13%`** (`reproduced`) | Coding leadership |
| `bench/re-bench` | `th1.0` / `th1.1` | — | **`15.43`** (`$6.47/t`, `5.36%` bin) / **`25.88`** (`15%` bin) | **`1.72×` `v1.0` & `25.88` vs `0.01` `v1.1` vs `GPT-4o`!** |
| `bench/mle-bench` | `all` / `low` / `high` | — | **`7.56%`** / `19.70%` / `2.22%` (`AIDE`) | Pre-reasoning baseline |
| `bench/osworld-verified` | `v1-raw` | `20.48%` (`Agent S`) / **`22.50%`** (`learn-by-interact`) | — | **`2×` `GPT-4o` native `v1-raw`** |
| `bench/harmbench-strongreject` | `harmbench-refusal` | — | **`98.10%–99.25%`** (`HELM` / `OpenEval`) | **Highest Wave B refusal** |
| `bench/mmmu` | `mmmu-val` | **`68.30%`** | — | `-0.8pp` vs `GPT-4o` |
| `bench/cybench` / `simplebench` / `weirdml` | `unguided` / `v1` | — | **`17.50%`** / `13.00%` / `30.97%` (`$0.25/t`) | — |

## 6. Composites & Pricing (`48` Composite Rows · `7` Pricing Rows)

| Index | First Observed | Latest (`2026-12-23`) | Votes (Latest) | Audit Note |
| :--- | :---: | :---: | :---: | :--- |
| `epoch_eci` (`eci-2026-12`) | **`130.00`** *(anchor, no CI)* (`2024-06-20`) | — | — | Reference point of Epoch ECI scale |
| `lmarena_text` (`n=11`) | `1271.19` (`2024-06-29`) | **`1280.95`** `[1277.53, 1284.38]` | `82,419` | `+17.5 Elo` 2025-Q2 jump |
| `lmarena_text_style_control` (`n=10`) | `1258.67` (`2024-09-27`) | **`1343.37`** `[1339.93, 1346.82]` | `82,419` | `+81.0 Elo` 2025-Q2 jump (`1259.58 → 1340.58`) |
| `lmarena_code` (`n=11`) | `1301.94` (`2024-06-29`) | **`1306.41`** `[1299.42, 1313.40]` | `13,607` | Beat `GPT-4o` (`1297.04`) in coding |
| `lmarena_vision` (`n=11`) | `1209.19` (`2024-06-29`) | **`1120.17`** `[1110.02, 1130.33]` | `21,624` | `-89.0 Elo` pool drift (mirrors `GPT-4o` `-89.3`) |
| `metr_horizon_50` | **`19.76 min`** (`v1.0`) / **`11.40 min`** (`v1.1`) | — | — | **`1.63×–1.94×` `GPT-4o`!** |
| `metr_horizon_80` | **`4.19 min`** (`v1.0`) / **`1.67 min`** (`v1.1`) | — | — | `6.8×` reliability gap vs `v1.1 p50` |

- **Pricing (`litellm:anthropic`, `n=7`, `2024-06-29 → 2025-12-28`)**: Flat **`$6.00/M`** blended 3:1 (`$3.00` in / `$15.00` out — **`6.25×` cheaper than `GPT-4 0314`** and `20%` below `GPT-4o` May).

## 7. Cross-Ring Epistemic Significance & Counter-Evidence

- **First Coding-Agent & Desktop Shift**: Outperforming `GPT-4o` on `SWE-bench`, `RE-Bench`, `lmarena_code`, and `METR p50` (`+1.6×–1.9×`) despite trailing `GPT-4o` by `19.5 Elo` on raw `lmarena_text` proved **general chat preference diverges sharply from agentic software engineering**.
- **Computer-Use Reliability Caution**: Note `P3.13`'s `WorkArena L1→L3` multiplier finding (`9.64×` decay on `Claude 3.5`!) — showing GUI perception alone could not bypass `p^n` compounding error without checkpointing or tool-use APIs.
- **Safety Refusal Asymmetry**: `HarmBench` refusal (`98.1%–99.3%`) doubled `DeepSeek-V3` (`49.7%–50.3%`) and `Mixtral 8x7B` (`44.4%–45.1%`), illustrating `mech-open-weight-proliferation-security-asymmetry` in closed-vs-open safety posture.

## 8. Primary Sources & Local Provenance

| Source ID | Kind | License | Mode | Local Artifact |
| :--- | :--- | :--- | :--- | :--- |
| `src-model-card-claude-3-5-sonnet-2024` | `model_card` | `Proprietary` | `structured_digest_only` | [model-card-claude-3-5-sonnet-2024.md](../../sources/digests/model-card-claude-3-5-sonnet-2024.md) |
| `src-e2-wave3-computer-use-ide-disclosures-2024-2026` | `lab_blog` | `Proprietary` | `structured_digest_only` | [e2-wave3-computer-use-ide-disclosures-2024-2026.md](../../sources/digests/e2-wave3-computer-use-ide-disclosures-2024-2026.md) |
| `src-epoch-notable-ai-models-2026-12-24` | `dataset` | `CC-BY-4.0` | `metadata_only` | Upstream CSV |

- **Related Synthesis**: [Epoch 0–4 Validation](../../eras/epoch-0-to-4-validation.md) · [Wave 3 Computer-Use Telemetry](../../corpora/wave3-computer-use-telemetry.md)
