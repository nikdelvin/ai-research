# Model Dossier: GPT-6.1 Skydive — Desktop Computer Use (2026)

> **Canonical ID**: `openai/gpt-6.1-skydive` · **Tier**: `1` · **Era**: `epoch-4-rlvr-agents-computer-use` (2024–2026+)  
> **Organization**: `openai` (OpenAI, `frontier_lab`, `US`)  
> **Release Date**: `2026-12-01` · **Openness**: `L0_closed_api` (`Proprietary`) · **Index**: [Wave A–B Model Dossiers](../README.md)

## 1. Executive Summary

`GPT-6.1 Skydive` marks the **Wave 3 desktop computer-use paradigm shift** — integrating **live screen video, real-time audio, direct OS cursor/keyboard execution, and human-in-the-loop takeover** natively inside ChatGPT desktop. Closing Wave B (`2024–2026+`), it represents OpenAI's strategic response to **Wave 1 static text exhaustion and post-2022 web slopification (`mech-slopification-to-wave3-telemetry`)**. **Epistemic posture**: As a `25`-day-old closed product launch (`2026-12-01`), `Skydive` carries **`0` independent evals, `0` composites, `0` pricing rows, and `0` compute records** in `dist/ai-research.sqlite` — strictly isolated from Tier-2 API sibling `openai/gpt-6.1-terra` (`ECI 167.52`).

## 2. Architecture & Lineage

| Attribute | Canonical Value | Verification Note |
| :--- | :--- | :--- |
| **Family ID** | `gpt` | Parent: [`openai/o3`](./o3.md) |
| **Strict Identity Separation** | **`gpt-6.1-skydive` ≠ `gpt-6.1-terra`** | Per `AGENTS.md` Sec 6: **DO NOT** conflate with Tier-2 `openai/gpt-6.1-terra` (`2026-10-26`, `ECI 167.52`, `$2.00/M`, `18` evals) or later `openai/gpt-6.3-astra` (`ECI 174.66`) / `openai/gpt-ada` (`ECI 177.25`)! |
| **Architecture / Params / Context** | **`null` / `null` / `null`** | Undisclosed (`Proprietary`) |
| **Modalities (In → Out)** | **`text, code, image, audio, video, gui_screen`** → `text, code, audio` | `modality_class: computer_use_agent` (widest input modality set in Tier-1!) |
| **Post-Training Tags** | `rlvr_grpo`, `ttc`, **`computer_use`** | Continuous video-audio-action perception + human-in-the-loop takeover |
| **Consumer HW Runnable** | `null` | Cloud-streamed closed desktop product (`Proprietary`) |
| **Canonical Aliases** | `0` external leaderboard aliases | Milestone: `ms-2026-12-wave3-skydive-vs-frontierrsi-asymmetry` |

## 3. Training Compute & Hardware Efficiency

| Field | Canonical Value | Audit Note |
| :--- | :--- | :--- |
| **DB `compute` Rows** | **`0` rows** | Pretraining, RLVR, and multimodal GUI trajectory compute undisclosed |
| **Inference Telemetry Overhead** | `null` | Continuous video/audio frame encoding + real-time action loop (`proprietary`) |

## 4. Training Data Provenance (`E1`–`E4` Ledger)

| Tier | Source ID | Stage | Share (%) | Status | Citation & Scope |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `E2_DISCLOSED_QUALITATIVE` | `src/wave3-desktop-computer-use` | `rlvr` | `null` | `first_party_policy` | `ue-e2-openai-skydive-wave3` (`src-e2-wave3-computer-use-ide-disclosures-2024-2026`) — Discloses GUI perception, cursor/keyboard action trajectories, and sandboxed computer-use RL training powering Operator and Skydive agents. |

## 5. Independent Evaluations (`0` Canonical Rows — Launch-Window Gap)

| Metric Category | Canonical Status (`2026-12-26`) | Wave 3 Ecological Anchor (`P3.13`) |
| :--- | :---: | :--- |
| **`evals` / `composites` / `pricing_perf`** | **`0` / `0` / `0` rows** | Honest launch-window gap (`25` days post-launch; zero unverified backfills from `gpt-6.1-terra`!) |
| **Cross-Model Desktop Baseline (`OSWorld`)** | — | `OSWorld-Verified` reaches `93.50%` vs Epoch `OSWorld v2` **`31.43%`** (`-62.1pp` cliff, `P3.13`) |
| **Enterprise Multi-Step Baseline (`WorkArena`)** | — | `L1 90.30% → L2 69.40% → L3 11.50%` (`mean 1.70%`; `9.22×–9.64×` step multiplier) |
| **Cross-Check (`WebArena` / `TheAgentCompany` / `RLI`)** | — | `44.60%` / `42.90%` / `41.25%` (`P3.13` live audit) |

## 6. Composites & Pricing

- **`composites`**: **`0` rows** (neither `epoch_eci`, `lmarena`, nor `metr_horizon` published for `Skydive` as of `2026-12-26`).
- **`pricing_perf`**: **`0` rows** (bundled inside ChatGPT desktop subscription rather than a standalone API SKU).

## 7. Cross-Ring Epistemic Significance & Counter-Evidence

- **Why Wave 3 Solves Wave 1 Exhaustion (`mech-slopification-to-wave3-telemetry`)**: Unlike static Common Crawl text, real-time desktop interaction produces **causal `(state_t, action_t, screen_{t+1})` transition trajectories** plus **human-in-the-loop takeover corrections** — the exact multimodal RL feedback signal absent from pre-2024 web corpora.
- **Counter-Evidence #1 — Enterprise Privacy Firewall & Selection Bias (`P3.13`)**: Across `5 / 5` audited ecosystems (`OpenAI`, `Anthropic`, `Google`, `Microsoft`, `Cursor`), regulated enterprise tiers enforce **`No-Train` / `ZDR` / `HIPAA BAA` / `SOC 2` / `GDPR` / `MDM`** firewalls. Consequently, opt-out trajectory collection harvests **skewed consumer chores** rather than high-value regulated enterprise workflows (banking, EHR, ERP).
- **Counter-Evidence #2 — The `p^n` Compounding Reliability Wall (`slop-dynamics.ts`)**: Without step-level verification, `50`-step success is **`7.69%` at `p = 0.95`** and **`36.42%` at `p = 0.98`** (requiring **`p = 99.79%` / `99.98%`** for `90%` / `99%` reliability). Verifiable `k = 5` checkpointing (`r = 2` retries) lifts `p = 0.95` **`11.57×` (`7.69% → 89.01%`)** only on reversible tasks; MCP/API step compression (`50 → 5` calls) lifts `p = 0.98` **`2.48×` (`36.42% → 90.39%`)**, yet faces **Cloudflare Radar's `0.80%` real-world MCP adoption ceiling**. Human takeover is therefore simultaneously a UX safety valve and an active RL correction-label collector.

## 8. Primary Sources & Local Provenance

| Source ID | Kind | License | Mode | Local Artifact |
| :--- | :--- | :--- | :--- | :--- |
| `src-lab-blog-gpt-6-1-skydive-2026` | `lab_blog` | `Proprietary` | `structured_digest_only` | [lab-blog-gpt-6-1-skydive-2026.md](../../sources/digests/lab-blog-gpt-6-1-skydive-2026.md) |
| `src-e2-wave3-computer-use-ide-disclosures-2024-2026` | `lab_blog` | `Proprietary` | `structured_digest_only` | [e2-wave3-computer-use-ide-disclosures-2024-2026.md](../../sources/digests/e2-wave3-computer-use-ide-disclosures-2024-2026.md) |

- **Related Synthesis**: [Wave 3 Computer-Use Telemetry](../../corpora/wave3-computer-use-telemetry.md) · [AI-Slopification & Bot Internet](../../corpora/ai-slopification-and-bot-internet.md) · [Epoch 0–4 Validation](../../eras/epoch-0-to-4-validation.md)
