# Unified Autonomous-Protocol Tick Telemetry (`Phases 0–12`)

> **Freeze Tag**: `phase12_initial` · **Canonical Tables**: `data/methodology/sessions.jsonl` (`451` rows) · `data/methodology/phase-metrics.jsonl` (`13` phase rollup rows)  
> **Standardized Scheduler**: `*/2` (`2-minute` lock-gated cron; calibrated `60s` expected mean matching observed `61.1s` mean / `64s` median / `5–123s` range across `n=23` live post-`gate.sh` ticks; theoretical bounds `[0s, 120s]` per tick).  
> **Privacy & Clean-Room Guarantee**: Strictly zero-PII aggregate telemetry (SHA-hashed `sess-<12-hex>` IDs, zero raw prompts, zero local paths, zero emails).

---

## 1. Executive Summary (`Phases 0–12`)

| Metric | Value | Sensitivity / Band |
| :--- | :---: | :--- |
| **Net Productive Active Agentic Hours** *(Tick A + Tick B + Checkpoints)* | **84.24 h** | `60s` cap: 72.15 h · `300s` cap: 88.12 h |
| **Overhead, Retry & Cross-Phase Ops Hours** | **3.95 h** | `19` sessions/ticks |
| **Gross Total Active Agentic Hours** | **88.19 h** | `451` total records |
| **Standardized `*/2` Idle Hours (Net Productive Ticks)** | **7.38 h** | Bounds: [0.00 h, 14.41 h] |
| **Standardized `*/2` End-to-End Wall Hours (Net)** | **91.62 h** | Gross w/ overhead idle: 95.89 h |
| **Total Tokens (Input / Cache Read / Output)** | **301.4M / 3698.9M / 35.60M** | Cache hit ratio: **92.5%** |
| **API-Equivalent Compute Cost Proxy (USD)** | **$1266.49** | Low–High band: $693.11 – $2441.43 |
| **Weekly Quota Limit Consumed (Equiv.)** | **246.7% (2.47×)** | Band: [217.5%, 281.5%] · `110` observed (65.8%) + `341` calibrated (180.9%) |

---

## 2. Tick A (`/plan` + `/grill-me`) vs. Tick B (`Implementation`) Distributions

| Tick Role | Count | Mean (min) | Median (min) | P90 (min) | Total Active Hours |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Tick A** (`plan_and_grill`, `convergence_plan`, `redteam_audit_plan`) | 206 | 9.36 | 9.07 | 14.08 | 32.14 h |
| **Tick B** (`implement`, `convergence_implement`, `redteam_fix`) | 209 | 14.77 | 13.32 | 20.87 | 51.46 h |
| **Checkpoints** (`checkpoint_report`) | 17 | 2.25 | 1.90 | 2.48 | 0.64 h |

---

## 3. Per-Phase Breakdown (`Phases 0–12`)

| Phase | Tick A # | Tick B # | Tick A (h) | Tick B (h) | Net Active (h) | Overhead (h) | Std `*/2` Idle (h) | Std Wall (h) | Cost Proxy (Mid) | Weekly Quota % |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Phase 0 | 1 | 1 | 0.30h | 0.12h | 0.42h | 0.00h | 0.03h | 0.45h | $4.75 | 0.7% |
| Phase 1 | 1 | 1 | 0.03h | 0.55h | 0.58h | 0.00h | 0.03h | 0.61h | $16.84 | 2.6% |
| Phase 2 | 23 | 23 | 2.16h | 5.33h | 7.49h | 0.00h | 0.77h | 8.26h | $163.58 | 25.1% |
| Phase 3 | 16 | 16 | 1.55h | 2.75h | 4.29h | 0.00h | 0.53h | 4.82h | $92.35 | 14.2% |
| Phase 4 | 42 | 50 | 6.88h | 12.84h | 19.79h | 0.25h | 1.57h | 21.36h | $253.60 | 51.3% |
| Phase 5 | 17 | 16 | 2.65h | 3.31h | 6.15h | 0.28h | 0.60h | 6.75h | $91.88 | 18.1% |
| Phase 6 | 14 | 13 | 2.28h | 3.17h | 5.53h | 0.22h | 0.48h | 6.01h | $73.45 | 14.8% |
| Phase 7 | 15 | 13 | 2.72h | 3.56h | 6.35h | 0.00h | 0.50h | 6.85h | $86.74 | 17.2% |
| Phase 8 | 13 | 14 | 2.18h | 3.11h | 5.35h | 0.00h | 0.48h | 5.83h | $79.36 | 15.7% |
| Phase 9 | 13 | 13 | 2.26h | 3.08h | 5.41h | 0.16h | 0.64h | 6.05h | $74.99 | 17.4% (15 obs) |
| Phase 10 | 18 | 17 | 3.63h | 4.91h | 8.60h | 0.00h | 0.55h | 9.15h | $102.19 | 21.9% (33 obs) |
| Phase 11 | 17 | 17 | 3.40h | 5.17h | 8.63h | 0.00h | 0.64h | 9.27h | $103.81 | 21.4% (33 obs) |
| Phase 12 | 16 | 15 | 2.10h | 3.54h | 5.64h | 0.00h | 0.56h | 6.20h | $72.31 | 17.4% (29 obs) |

---

## 4. Methodology & Forward Refresh (`P12.16` / `P13.28`)

- **Strict Turn-Bounded Active Time**: Sums inter-event intervals excluding human think/answer pauses (`USER_INPUT` and `ask_question` responses) under `60s` / `180s` (primary) / `300s` caps.
- **Unified Autonomous-Protocol Timeline**: Phases `0–3` followed the exact same two-stage algorithm (`Stage A: /plan + /grill-me` → `Stage B: execute locked plan`) as Phases `4–13` (`119/122` = `97.5%` recommended-option concordance across Phases `0–3`), so every step is segmented into Tick A and Tick B under one uniform `*/2` idle model.
- **Append-Only Continuation**: Re-running `bun run extract:methodology --write --freeze phase12_initial` in `P12.16` and `--freeze phase13_pre_squash_final` in `P13.28` preserves all locked `P0.01–P9.05` rows verbatim and appends only newly executed `P9.06–P13.28` ticks.
- **Cost Proxy Note**: API-equivalent USD bands use transparent public tier assumptions (pro/neon/orchestrator: low `$1.25/$0.125/$10`, mid `$2.50/$0.25/$15`, high `$5.00/$0.50/$25` per 1M input/cache-read/output tokens; helium/flash-worker: low `$0.30/$0.03/$2.50`, mid `$0.60/$0.06/$3.50`, high `$1.25/$0.125/$6.00`).

---

## 5. Weekly Quota Calibration & Live Gate Logging (`P9.06+`)

- **Empirical Calibration Anchors (`2026-12-28T22:47Z – 2026-12-30T02:48Z`)**: Derived from live `agy usage --json` snapshots with zero non-`ai-research` conversations active and an exact `4.000×` weekly-to-5h bucket ratio (`$501.46` proxy-mid per `100%` weekly under 1-factor blending; 2-factor OLS yields `$652.75` pure-heavy and `$324.38` pure-light per `100%` weekly with `≤2.6%` error across all three macro windows).
- **Pre-Reset Metering Anomaly (`Dec 24–27`)**: At `2026-12-29T00:36Z`, `gemini-weekly` showed `5.07%` total consumed (of which `4.47%` occurred after `Dec 28 22:47Z`), indicating `Dec 24–27` (`Phases 0–5.CW4`) executed prior to a weekly reset, tier shift, or separate billing bucket. Therefore `calibrated_2factor_estimate` expresses **equivalent weekly-limit consumption at current-tier rates**, not a single continuous bucket deduction.
- **Exact Forward Logging (`P9.06–P13.28`)**: Starting `P9.06`, the `gate.sh` pre-gate script appends `{ ts, rem_5h, rem_weekly, reset_5h, reset_weekly, action, stage, phase, step_id }` to gitignored `.cache/phase-runner/quota-log.jsonl` on every live `agy usage --json` check (deduplicating unchanged `skip_quota` polls; logging errors are strictly non-fatal). Re-running `bun run extract:methodology --write` automatically upgrades ticks with matched open/close snapshots to `observed_gate_delta` (with `(rem_5h_start - rem_5h_end) / 4` fallback if a weekly reset occurs mid-tick).
