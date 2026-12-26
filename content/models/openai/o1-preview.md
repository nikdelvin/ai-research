# Model Dossier: OpenAI o1 (o1-preview, 2024)

> **Canonical ID**: `openai/o1-preview` · **Tier**: `1` · **Era**: `epoch-4-rlvr-agents-computer-use` (2024–2026+)  
> **Organization**: `openai` (OpenAI, `frontier_lab`, `US`)  
> **Release Date**: `2024-09-12` · **Openness**: `L0_closed_api` (`Proprietary`) · **Index**: [Wave A–B Model Dossiers](../README.md)

## 1. Executive Summary

`OpenAI o1 (o1-preview)` **initiated Epoch 4**: demonstrating large-scale **reinforcement learning over hidden chain-of-thought reasoning (`RLVR` + test-time compute)** that shattered pre-reasoning math/coding ceilings — jumping **`4.98×` on `AIME 2025`** (`6.25% → 31.11%`) and **`+30.6pp` on `MATH Level-5`** (`51.05% → 81.65%`) over [`GPT-4o`](./gpt-4o-2024-05.md), while initiating `P2.15`'s **`3.45×` Chow ECI slope acceleration** (`+4.96 → +17.10 ECI/yr`). Yet it simultaneously exposed **test-time compute cost explosion**: `RE-Bench` ran at **`$93.45–$100.79/task` (`19.2×` `GPT-4o`)**, and `GPQA Diamond` (`50.32%`) barely budged.

## 2. Architecture & Lineage

| Attribute | Canonical Value | Verification Note |
| :--- | :--- | :--- |
| **Family ID** | `openai-o` | Parent: [`openai/gpt-4o-2024-05`](./gpt-4o-2024-05.md) |
| **Architecture Type** | **`null` (undisclosed)** | Undisclosed (`Proprietary`) |
| **Total / Active Parameters** | **`null` / `null`** | Undisclosed |
| **Context Window** | `128,000` tokens | Shared ceiling with `GPT-4o` |
| **Modalities (In → Out)** | `text, code, image` → `text, code` | `modality_class: llm_reasoning` |
| **Post-Training Tags** | **`rlvr_grpo`**, **`ttc`** | Hidden chain-of-thought billed as output tokens |
| **Consumer HW Runnable** | `null` | Closed commercial API (`Proprietary`) |
| **Direct Child & Tier-2 Siblings** | [`openai/o3`](./o3.md) (`2025-04-16`); Tier-2 `openai/o1-mini` (`ECI 135.18`, `$1.925/M`), GA `openai/o1` (`2024-12-05`, **`ECI 141.02`**, METR v1.1 `38.83 min`, `$26.25/M`), `openai/o1-pro` (`2025-03-19`, `$262.50/M`) | Milestone: `ms-2024-09-o1-epoch4-structural-break` |
| **Canonical Aliases** | `arc-prize:o1-preview`, `epoch-models:o1-preview`, `frontier-suites:O1-Preview-2024-09-12`, `frontier-suites:o1-preview`, `litellm-prices:openai:o1-preview`, `lmarena:o1-preview`, `metr-horizon:o1_preview`, `swebench:o1-preview` | — |

## 3. Training Compute & Hardware Efficiency

| Field | Canonical Value | Source / Audit Note |
| :--- | :--- | :--- |
| **DB `compute` Rows** | **`0` rows** | Both pretraining AND RLVR rollout compute undisclosed by OpenAI |
| **Inference-Time Compute** | **`$1.64–$100.79/task`** | Observed directly on `ARC-AGI` (`$1.64–$2.13/t`), `WeirdML` (`$1.85/t`), and `RE-Bench` (`$93.45–$100.79/t`) |
| **Hardware / Tokens / Cost** | `null` / `null` / `null` | Undisclosed (Epoch CSV `Confidence: Unknown`) |

## 4. Training Data Provenance (`E1`–`E4` Ledger)

| Tier | Source ID | Stage | Share (%) | Status | Citation & Scope |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `E2_DISCLOSED_QUALITATIVE` | `src/rlvr-formal-rollouts` | `rlvr` | `null` | `first_party_policy` | `ue-e2-openai-o1-o3-rlvr` — Discloses large-scale RL over hidden CoT reasoning trajectories; exact rollout volumes proprietary. |

- **Audit Flag (Citation Link)**: In `usage_evidence`, `ue-e2-openai-o1-o3-rlvr` currently points `source_id_citation` to `src-e2-wave3-computer-use-ide-disclosures-2024-2026` rather than `src-system-card-openai-o1-2024` — queued for Phase 4 Wave 1 reconciliation.

## 5. Release-Day vs. Independent Evaluations (`22` Rows, `13` Benchmarks)

| Benchmark | Version | Self-Reported | Independent (Source) | Contrast vs `GPT-4o` |
| :--- | :--- | :---: | :---: | :--- |
| `bench/aime-2025` | `otis-mock-2024-2025` | — | **`31.11%`** `[17.43, 44.79]` (`Epoch`) | **`4.98×` (`+24.86pp`)** |
| `bench/math` | `level-5` | — | **`81.65%`** `[79.56, 83.74]` (`Epoch`) | **`+30.60pp`** |
| `bench/livecodebench` | `v5` | — | **`55.57%`** (`n=880`) | `+12.14pp` |
| `bench/weirdml` | `v1` | — | **`47.56%`** (`$1.85/t`) | **`+28.04pp`** vs `GPT-4o` `lmca` / `+16.6pp` vs `Claude 3.5` |
| `bench/simplebench` | `v1` | — | **`30.04%`** | `+17.0pp` vs `Claude 3.5` |
| `bench/mle-bench` | `all` / `low` / `high` | `22.40%` (`R&D-Agent`) | **`17.12%`** / `35.91%` / `11.67%` (`AIDE`) | **`2.26×` `Claude 3.5` (`7.56%`)** |
| `bench/arc-agi-1` | `v1` / `semi-private-v1` | — | **`18.00%–18.27%`** (`$1.64/t`) | **`27.4×` pricier/task than `DeepSeek-R1`!** |
| `bench/arc-agi-2` | `semi-private-v2` | — | **`1.25%`** (`$2.13/t`) | Still near floor on OOD v2 |
| `bench/gpqa-diamond` | `diamond` | — | **`50.32%`** `[44.78, 55.86]` (`Epoch`) | **Flat vs `GPT-4o` (`48.9%–52.0%`)!** |
| `bench/cybench` | `unguided` | — | **`10.00%`** | Lower than `GPT-4o` (`15%`) |
| `bench/re-bench` | `th1.0` / `th1.1` | — | **`14.60`** (`$100.79/t`, `1.96%` bin) / **`7.21`** (`$93.45/t`, `0%` bin) | **`19.2×` `GPT-4o` cost (`$5.24/t`)!** |
| `bench/swe-bench-verified` | `verified` | **`64.60%`** (`W&B attempts-2plus`) | — | Multi-attempt self-report (no reproduced row) |

## 6. Composites & Pricing (`35` Composite Rows · `6` Pricing Rows)

| Index | First Observed | Latest (`2026-12-23`) | Votes (Latest) | Audit Note |
| :--- | :---: | :---: | :---: | :--- |
| `epoch_eci` (`eci-2026-12`) | **`133.42`** `[130.94, 135.80]` (`2024-09-12`) | — | — | **`+4.86` vs `GPT-4o`**; Chow break anchor (`P2.15`) |
| `lmarena_text` (`n=10`) | `1339.08` (`2024-09-27`) | **`1352.81`** `[1347.77, 1357.84]` | `31,122` | `+17.6 Elo` 2025-Q2 jump |
| `lmarena_text_style_control` (`n=10`) | `1308.71` (`2024-09-27`) | **`1388.64`** `[1383.62, 1393.65]` | `31,122` | **`+80.5 Elo` 2025-Q2 jump** (`1302.58 → 1383.06`) |
| `lmarena_code` (`n=10`) | `1358.51` (`2024-09-27`) | **`1366.53`** `[1357.22, 1375.84]` | `5,123` | `+69.5 Elo` over `GPT-4o` |
| `metr_horizon_50` | **`23.25 min`** (`v1.0`) / **`20.33 min`** (`v1.1`) | — | — | **`2.91×` `GPT-4o` `v1.1` (`6.99 min`)!** |
| `metr_horizon_80` | **`6.42 min`** (`v1.0`) / **`4.42 min`** (`v1.1`) | — | — | `4.6×` lag vs `v1.1 p50` |

- **Pricing (`litellm:openai`, `n=6`, `2024-09-28 → 2025-12-28`)**: Flat **`$26.25/M`** blended 3:1 (`$15.00` in / `$60.00` out — **`3.5×` `GPT-4o`** *plus* hidden CoT output tokens, lifting real task spend **`10×–19×`**!).

## 7. Cross-Ring Epistemic Significance & Counter-Evidence

- **The RLVR Regime Break**: `o1-preview` proved **scalable inference-time search + verifiable RL** breaks Epoch 3's flat pretraining plateau without waiting for next-gen clusters — establishing the second leg of `P3.11`'s `Formalization + RLVR` capability equation (`Math` & `Code` surged immediately).
- **Early Unit-Economics & Verifiability Limits**: Preview `o1` was **not** a free lunch: `GPQA Diamond` (`50.32%`) and `Cybench` (`10%`) lagged or tied non-reasoning peers, `ARC-AGI-2` stayed `1.25%`, and **`$100/task` `RE-Bench` billing** highlighted why open-weight RLVR compression (`DeepSeek-R1`, `27.3×` cheaper per token!) immediately shattered OpenAI's reasoning-margin moat just **`4.3` months later**.

## 8. Primary Sources & Local Provenance

| Source ID | Kind | License | Mode | Local Artifact |
| :--- | :--- | :--- | :--- | :--- |
| `src-system-card-openai-o1-2024` | `system_card` | `Proprietary` | `structured_digest_only` | [system-card-openai-o1-2024.md](../../sources/digests/system-card-openai-o1-2024.md) |
| `src-e2-wave3-computer-use-ide-disclosures-2024-2026` | `lab_blog` | `Proprietary` | `structured_digest_only` | [e2-wave3-computer-use-ide-disclosures-2024-2026.md](../../sources/digests/e2-wave3-computer-use-ide-disclosures-2024-2026.md) |

- **Related Synthesis**: [Epoch 0–4 Validation](../../eras/epoch-0-to-4-validation.md) · [Top-5 Scientific Domains Analysis](../../fields/top-5-scientific-domains-analysis.md)
