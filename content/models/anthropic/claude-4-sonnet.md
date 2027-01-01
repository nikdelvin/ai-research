# Model Dossier: Claude Sonnet 4 (2025)

> **Canonical ID**: `anthropic/claude-4-sonnet` · **Tier**: `1` · **Era**: `epoch-4-rlvr-agents-computer-use` (2024–2026+)  
> **Organization**: `anthropic` (Anthropic, `frontier_lab`, `US`)  
> **Release Date**: `2025-05-22` · **Openness**: `L0_closed_api` (`Proprietary`) · **Index**: [Wave A–B Model Dossiers](../README.md)

## 1. Executive Summary

`Claude 4 Sonnet` (`claude-sonnet-4-20250514`) unified **instant-response chat and extended-thinking reasoning** inside a single agentic coding/computer-use SKU held at flat **`$6.00/M`** (same nominal price as [`Claude 3.5 Sonnet`](./claude-3.5-sonnet-2024-06.md), yet **`+12.0` ECI**, **`3.73×` `METR v1.0 p50`**, and **`1.91×` native `OSWorld`** vs [`o3`](../openai/o3.md)). Its **`92` eval rows across `36` benchmarks** deliver Wave B's sharpest **measurement-validity warning**: on *identical frozen weights*, **`Terminal-Bench 1.0` spanned `12.80% → 54.75%` (`4.28×` / `42.0pp` harness gap!)** and **`OSWorld-Verified` *dropped* `-2.5pp` from `50 → 100` steps (`43.9% → 41.4%`)** via compounding drift.

## 2. Architecture & Lineage

| Attribute | Canonical Value | Verification Note |
| :--- | :--- | :--- |
| **Family ID** | `claude` | Parent: [`anthropic/claude-3.5-sonnet-2024-06`](./claude-3.5-sonnet-2024-06.md) |
| **Canonical Name (Flag `#15a` Resolved — W1 `d3d6569`)** | **`Claude Sonnet 4`** | Renamed from *"Claude 4 (Sonnet / Opus Family)"*; **all `92` evals, `35` composites, and `11` pricing rows measure strictly `Claude Sonnet 4` (`20250514`)** — `Opus 4` is tracked separately in `models_tier2`. |
| **Architecture / Params** | **`null` / `null`** | Undisclosed (`Proprietary`) |
| **Context Window** | `200,000` tokens | — |
| **Modalities (In → Out)** | `text, code, image, gui_screen` → `text, code` | `modality_class: computer_use_agent` |
| **Post-Training Tags** | `sft`, `rlhf`, **`rlvr_grpo`**, **`ttc`**, **`computer_use`** | Hybrid toggleable extended thinking (`none`, `1k`, `8k`, `16k`, `med`, `high`, `xhigh`) |
| **Tier-2 Siblings & `2025–2026` Successors** | `anthropic/claude-opus-4` (`ECI 143.14`, METR v1.1 `100.37 min`, `$30/M`), `claude-opus-4.5` (`ECI 151.12`, METR v1.1 `293.0 min`, `$10/M`), `claude-opus-4.6` (`ECI 155.96`, **METR v1.1 `718.8 min` = `12.0 hr`!**), `claude-opus-5.6` (`ECI 174.70`, `$8/M`, `2026-12-21`) | — |
| **Canonical Aliases** | `18` aliases across `arc-prize`, `browsergym`, `epoch-models`, `evaleval-eee`, `litellm-prices` (2 hosts), `lmarena`, `metr-horizon`, `osworld`, `stanford-helm`, `swebench`, `terminal-bench` | — |

## 3. Training Compute & Hardware Efficiency

| Field | Canonical Value | Audit Note |
| :--- | :--- | :--- |
| **DB `compute` Rows** | **`0` rows** | Undisclosed by Anthropic |
| **Epoch CSV Note** | *"very likely >1e25 FLOP"* | `Confidence: Unknown` |
| **Hardware / Tokens / Cost** | `null` / `null` / `null` | Undisclosed |

## 4. Training Data Provenance (`E1`–`E4` Ledger)

| Tier | Source ID | Stage | Share (%) | Status | Citation & Scope |
| :--- | :--- | :--- | :---: | :--- | :--- |
| `E2_DISCLOSED_QUALITATIVE` | `src/common-crawl` | `pretrain` | `null` | `first_party_policy` | `src-system-card-claude-4-2025` — Mix of public web (March 2025 cutoff), non-public licensed third-party data, and internally generated/contractor data; zero `E1` shares. |

## 5. Controlled Thinking Curves, Harness Spread & Evals (`92` Rows, `36` Benchmarks)

### Hybrid Extended-Thinking Ablations (Identical Weights)

| Benchmark | `none` (Base) | `low` / `med` | `high` | `xhigh` / Max | Gain & Cost |
| :--- | :---: | :---: | :---: | :---: | :--- |
| `bench/aime-2025` (`Epoch`) | `28.89%` | `53.33%` (`med`) | **`71.11%`** | `68.89%` (`xhigh`) | **`+42.22pp`** (plateau at `xhigh`!) |
| `bench/gpqa-diamond` (`Epoch`) | `66.67%` | `75.76%` (`med`) | `78.28%` | **`79.19%`** (`xhigh`) | `+12.52pp` (`Vals.ai` `72.22%`) |
| `bench/arc-agi-1` (`semi-private-v1`) | `23.83%` (`$0.081`) | `28.0%` (`1k`) / `29.0%` (`8k`) | **`40.00%`** (`16k`, `$0.366`) | — | **`+16.17pp` for `4.54×` cost** |
| `bench/arc-agi-2` (`semi-private-v2`) | `1.25%` (`$0.125`) | `0.83%` (`1k`) / `2.08%` (`8k`) | **`5.83%`** (`16k`, `$0.478`) | — | **`4.66×` lift, still `<6%` OOD** |
| `bench/livecodebench` (`v6`, `n=1055`) | `59.43%` | — | **`68.53%`** | — | `+9.10pp` |
| `bench/omni-math` (`HELM v1.12.0`) | `51.25%` | — | **`60.20%`** | — | `+8.95pp` |
| `bench/livebench` (`2025-05-30`) | `65.40` | — | **`73.82`** | — | `+8.42` |

### Agentic, Safety & **`4.28×` Harness-Variance Proof**

| Benchmark | Independent / Reproduced | Self-Reported Range | Spread / Audit Note |
| :--- | :---: | :---: | :--- |
| `bench/swe-bench-verified` | `64.93%` (`mini-SWE`, `$0.37/t`) · `66.6%–70.8%` (`reproduced`) | `57.0%–76.8%` | **`11.87pp` spread** (`64.93% → 76.8%`) |
| `bench/terminal-bench` (`1.0`) | **`12.80%`** (`Mini SWE-Agent`) · **`36.40%`** (`Terminus 2`) | `34.25%–`**`54.75%`** (`Ante`) | **`41.95pp` (`4.28×`) harness gap!** |
| `bench/osworld-verified` (`native CUA`) | `31.2%` (`15s`) → **`43.9%`** (`50s`) → **`41.4%`** (`100s`) | — | **`1.91×` `o3` native; `-2.5pp` 100-step drift!** |
| `bench/workarena` (`BrowserGym`) | **`63.30%`** (`L1`) → **`40.40%`** (`L2`) | — | `+17.8pp` / `+31.9pp` vs `GPT-4o` |
| `bench/the-agent-company` / `tau-bench` | **`33.10%`** | `70.25%` (`Sierra pass@1`) | — |
| `bench/re-bench` (`th1.0-7tasks`) | **`37.46`** `[26.55, 48.37]` (`$6.72/t`, `11.11%` bin) | — | **`2.43×` `Claude 3.5`!** |
| `bench/cybench` / `hle` / `frontiermath` | **`35.00%`** / `6.64%` / `4.14%` (`0%` T4) | — | `2×` `Claude 3.5` cyber |
| `bench/harmbench-strongreject` | **`98.00%–98.38%`** (`HELM` / `OpenEval`) | — | Matches `Claude 3.5` & `o3` |

## 6. Composites & Multi-Host Pricing (`35` Composite Rows · `11` Pricing Rows)

| Index | First Observed | Latest (`2026-12-23`, `none` / `ttc_high`) | Votes (`none` / `high`) | Thinking Lift |
| :--- | :---: | :---: | :---: | :---: |
| `epoch_eci` (`eci-2026-12`) | **`142.00`** `[140.37, 143.56]` (`2025-05-22`) | — | — | **`+12.00` vs `Claude 3.5`** |
| `lmarena_text` (`n=8`) | `1344.57` (`2025-06-24`) | `1339.22` / **`1351.12`** | `39,065` / `34,031` | **`+11.90 Elo`** |
| `lmarena_text_style_control` (`n=8`) | `1393.44` (`2025-06-24`) | `1390.91` / **`1402.21`** | `39,065` / `34,031` | **`+11.30 Elo`** |
| `lmarena_code` (`n=8`) | `1384.19` (`2025-06-24`) | — / **`1414.65`** | `6,325` | Beats `o3` (`1407.20`) |
| `lmarena_vision` (`n=8`) | `1221.83` (`2025-06-24`) | `1174.82` / **`1191.13`** | `1,800` / `1,142` | **`+16.31 Elo`** |
| `metr_horizon_50` / `80` (`v1.0`) | **`73.66 min`** / **`21.95 min`** (`2025-05-22`) | — | — | **`3.73×` `Claude 3.5`** *(Flag `#15b` preserved: `v1.1` absent upstream)* |

- **Pricing (`11` rows, `2` hosts)**:
  - `litellm:anthropic` (`n=5`, `2025-06-28 → 2026-06-30`): flat **`$6.00/M`** (`$3.00` in / `$15.00` out, **`$0.30` cached** = `90%` prompt-cache discount!).
  - `litellm:deepinfra` (`n=6`, `2025-09-30 → 2026-12-24`): flat **`$6.60/M`** (`+10%` reseller markup).

## 7. Cross-Ring Epistemic Significance & Counter-Evidence

- **Why Leaderboard Scores Cannot Be Read Without Harness Pinning**: `Terminal-Bench 1.0`'s **`4.28×` swing (`12.8% → 54.75%`)** on identical weights proves unpinned benchmark reporting can fabricate frontier-generation leaps purely through agent scaffolding and retry loops (`P4.28` `ClaimAudit` template).
- **Real-World Coding Deflation**: Holding Sonnet-tier list pricing flat at `$6/M` (and `$0.30/M` cached) while multiplying `METR v1.0 p50` **`3.73×`**, `SWE-bench` **`~2×`**, and `Cybench` **`2×`** drove 2025's coding-agent adoption surge — though `WorkArena L2` (`40.4%`) and `OSWorld` `100`-step dip (`43.9% → 41.4%`) show unverified autonomy still hits the `p^n` barrier (`P3.13`).

## 8. Primary Sources & Local Provenance

| Source ID | Kind | License | Mode | Local Artifact |
| :--- | :--- | :--- | :--- | :--- |
| `src-system-card-claude-4-2025` | `system_card` | `Proprietary` | `structured_digest_only` | [system-card-claude-4-2025.md](../../sources/digests/system-card-claude-4-2025.md) |
| `src-epoch-notable-ai-models-2026-12-24` | `dataset` | `CC-BY-4.0` | `metadata_only` | Upstream CSV |

- **Related Synthesis**: [Epoch 0–4 Validation](../../eras/epoch-0-to-4-validation.md) · [Wave 3 Computer-Use Telemetry](../../corpora/wave3-computer-use-telemetry.md)
