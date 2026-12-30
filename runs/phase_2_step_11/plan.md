# Implementation Plan — `P2.11` (Ingest METR Time Horizon (50%/80%), RE-Bench & OSS Developer RCTs)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Phase / Unit**: Phase `2` · `phase_2_step_11`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_11.md`

## Goal Description
Ingest `METR/eval-analysis-public` (version-pinned 1.0/1.1+ horizons), `cross-domain-horizon`, RE-Bench human-baseline comparisons, and METR Early/Late 2025 OSS Developer RCTs (perceived vs. actual speedup!).

## Locked Decisions From `grill.md`
- **Q1 (Live probes verified official zero-auth METR assets: benchmarkresults{10,11}.yaml (33)**: (Recommended) Ingest TH v1.0 & v1.1 (p50 + p80) + RE-Bench audited runs.jsonl (v1.0 & v1.1) + Early/Late-2025 & Nov-2026 METR RCTs; use cross-domain-horizon strictly for Stage 4 cross-verification
- **Q2 (In METR's audited eval-analysis-public runs.jsonl (1,676 RE-Bench v1.0 runs)**: (Recommended) Record score_cont * 100 as canonical score (matching benchmarks.yaml metric_unit: score_0_100, strictly [0, 100], w/ 95% CI & mean USD cost/run), pinning benchmark_version to th1.0-7tasks vs th1.1-5tasks, and audit score_binarized pass rates in Stage 4
- **Q3 (P2.11 will populate data/observations/real-world-rcts.jsonl for the first time (0)**: (Recommended) Standardize positive '+' = productivity speedup / faster completion and negative '-' = slowdown across real-world-rcts.jsonl; log Early-2025 (-18.8%, perceived +20%), Late-2025 Returning (+18.0%) & New (+4.0%), plus Nov-2026 Fable 5 vs Opus 4.6 pilot (+80.0% / 1.8x) with exact raw time-ratio definitions in caveats

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan — `P2.11`: Ingest METR Time Horizon (`50%`/`80%`), RE-Bench & OSS Developer RCTs

## Goal Description

Execute atomic roadmap step **`P2.11`** (`[DATA]` Ingest METR Time Horizon (50%/80%), RE-Bench & OSS Developer RCTs) to populate three canonical observation tables from official, zero-auth METR primary datasets:

1. **METR Task-Completion Time Horizons (`data/observations/composites.jsonl`)**:
   - `https://metr.org/assets/benchmark_results_1_0.yaml` (`METR-Horizon-v1.0`: `33` models, 2019–Nov 2025, Vivaria/modular scaffold, doubling time `175.6 days` post-2023)
   - `https://metr.org/assets/benchmark_results_1_1.yaml` (`METR-Horizon-v1.1`: `26` models, 2019–Apr 2026 through `Claude Mythos Preview`, Inspect AI + expanded 228-task suite, doubling time `128.7 days` post-2023)
   - Emits both `metr_horizon_50` and `metr_horizon_80` (in **minutes**, with exact 95% CIs `ci_low`/`ci_high`) pinned cleanly by `index_version: 'v1.0'` and `'v1.1'`.
2. **Audited RE-Bench AI R&D Evaluations (`data/observations/evals.jsonl`)**:
   - Aggregates per-model audited continuous scores (`score_cont * 100`, strictly `[0, 100]`, 95% SE CIs, mean `generation_cost` USD/run) directly from METR's official `eval-analysis-public` raw run logs (`1,676` `v1.0` runs across 7 tasks + `545` `v1.1` Inspect runs across 5 tasks; zero raw prompts stored — 100% EEE anti-contamination compliant).
3. **METR Real-World Productivity RCTs (`data/observations/real-world-rcts.jsonl` — first canonical population)**:
   - Programmatically fetches, hashes, and verifies `METR/Measuring-Early-2025-AI-on-Exp-OSS-Devs/data_complete.csv` (`246` tasks, `16` developers) alongside primary HTML captures of METR's Feb 24, 2026 follow-up RCT update (`2026-02-24-uplift-update`) and Nov 30, 2026 fixed-research-task pilot (`2026-11-30-measuring-ai-uplift-on-a-fixed-research-task`) to emit `4` reproducible `RealWorldImpactStudy` records under one standardized sign convention.

---

## Locked `/grill-me` Design Decisions

| Decision Area | Approved Resolution |
|---|---|
| **Ingestion Scope** | Ingest **TH `v1.0` & `v1.1` (`p50` + `p80`)** + **audited RE-Bench from `eval-analysis-public` `runs.jsonl` (`v1.0` & `v1.1`)** + **Early-2025, Late-2025 (Returning & New), and Nov-2026 METR RCTs** in one deterministic `metr-horizon` adapter. Use `METR/cross-domain-horizon` (`slope_method: guess`) strictly as a Stage 4 cross-verification reference rather than mixing heuristic extrapolations into canonical `composites.jsonl`. |
| **RE-Bench Metric Representation** | Record `score_cont * 100` (continuous human-normalized score, strictly in `[0, 100]`, matching `benchmarks.yaml` `metric_unit: score_0_100`) with 95% CIs and mean `generation_cost` (`inference_cost_usd_per_task`), pinned cleanly via `benchmark_version: 'th1.0-7tasks'` vs. `'th1.1-5tasks'`. Audit `score_binarized` pass rates (`51.6%`/`54.9%` human vs. `80.0%` Opus 4.5 / `97.4%` Opus 4.6) in Stage 4. |
| **RCT Sign Convention & Cohorts** | Standardize **positive `+` = productivity improvement / faster completion** and **negative `-` = slowdown / longer completion** across all `real-world-rcts.jsonl` rows (stating exact raw completion-time ratios in `caveats`). Emit `4` primary-sourced rows: Early-2025 (`-18.8%` measured / `+20.0%` perceived), Late-2025 Returning (`+18.0%`), Late-2025 New (`+4.0%`), and Nov-2026 `Claude Fable 5` vs. `Claude Opus 4.6` Fixed Research Task pilot (`+80.0%` / `1.8×` speedup). |

---

## User Review Required

> [!IMPORTANT]
> **Verified Live Upstream Quirks Built Into Our Design**:
> 1. **Exact Units & Mid-2026 Saturation Ceiling**: `benchmark_results_1_0.yaml` and `benchmark_results_1_1.yaml` store `p50_horizon_length` and `p80_horizon_length` in **minutes** (`claude_mythos_preview_early_inspect` reaches `1,044.78 min` = `17.4 hrs` at `p50` vs. `185.91 min` = `3.1 hrs` at `p80`; METR's `v1.1` YAML explicitly notes `# excludes points with central estimate p50 > 16 hrs` from doubling-time fits).
> 2. **Internal Codename `flamingo_2` in `runs.jsonl`**: In `reports/time-horizon-1-1/data/raw/runs.jsonl`, `GPT-5.3-Codex` appears with `model: "flamingo_2"` and `alias: "GPT-5.3-Codex"`. Our adapter checks both `model` and `alias` fields so `openai/gpt-5.3-codex` resolves cleanly without misattribution.
> 3. **RE-Bench `v1.0` (7 Tasks) vs. `v1.1` (5 Tasks) Structural Split**: `v1.1` removes 2 tasks (`ai_rd_optimize_llm_foundry`, `ai_rd_restricted_mlm`) and migrates from Vivaria/modular scaffolds to Inspect AI (`human` baseline shifts `70.3 → 73.8` continuous; `51.6% → 54.9%` binarized; `Claude Opus 4.5` shifts `83.8 → 74.2` cont / `80.0% → 40.0%` bin). Pinning `benchmark_version: 'th1.0-7tasks'` vs. `'th1.1-5tasks'` prevents conflating the two protocols.
> 4. **Strict Match-Only Registry Policy**: Reconcile strictly against existing `models ∪ models_tier2` (`1,236` models; zero auto-minting). Note that `gpt_4_0125` (`2024-01-25`) is not a separate Tier-2 record (only `gpt-4-0314`, `gpt-4-jun-2023`, `gpt-4-turbo-nov-2023`, `gpt-4-turbo-apr-2024` exist); it will remain cleanly unmapped in `unresolved-aliases.json` rather than being conflated with `nov-2023` or `apr-2024`.

---

## Proposed Changes

### 1. Canonical Registry & Attribution Updates

#### [MODIFY] [providers.yaml](data/registries/providers.yaml)
- Update `metr-horizon` entry `format` (`YAML/JSONL/CSV`), `endpoint_or_url` (`https://metr.org/assets/benchmark_results_1_1.yaml`), and `caveats` documenting `benchmark_results_{1_0,1_1}.yaml`, `eval-analysis-public` RE-Bench `runs.jsonl` (`v1.0` 7-task vs. `v1.1` 5-task Inspect), and the Early/Late-2025 & Nov-2026 RCT provenance.

#### [MODIFY] [benchmarks.yaml](data/registries/benchmarks.yaml)
- Update `bench/re-bench` with verified `human_baseline: 70.3` (8-hr human expert `score_cont * 100` across all 7 RE-Bench tasks in `v1.0`, noting `73.8` across the 5-task `v1.1` Inspect subset in `construct_validity_notes`).

#### [MODIFY] [ATTRIBUTION.md](ATTRIBUTION.md)
- Update the METR attribution row(s) with exact links and licenses for Time Horizon `v1.0`/`v1.1` YAMLs, `METR/eval-analysis-public` (`MIT`), `METR/Measuring-Early-2025-AI-on-Exp-OSS-Devs` (`arXiv:2507.09089`), METR's Feb 2026 Uplift Update, and METR's Nov 2026 Fixed Research Task pilot.

---

### 2. Zero-Auth METR Pipeline Adapter & Tests

#### [NEW] [metr.ts](packages/pipeline/src/adapters/metr.ts)
- Exports `createMetrAdapter(options?)` and `metrAdapter` (`id: 'metr-horizon'`, `providerId: 'metr-horizon'`, `ring: '1A'`, `paperId: 'paper_1'`).
- **Source 1 & 2 — METR Time Horizon `v1.0` & `v1.1` YAMLs**:
  - Fetches `https://metr.org/assets/benchmark_results_1_0.yaml` and `https://metr.org/assets/benchmark_results_1_1.yaml` via `ctx.http.fetch` (`Bun.YAML.parse`, zero new dependencies).
  - Emits `PrimarySource`s `src-metr-horizon-v1-0-<YYYY-MM-DD>` and `src-metr-horizon-v1-1-<YYYY-MM-DD>` (`license_spdx: 'MIT'`, `storage_mode: 'structured_digest_only'`, exact SHA-256).
  - For each reconciled canonical model, emits two `CompositeIndexPoint` rows:
    - `index_id: 'metr_horizon_50'`, `index_version: 'v1.0' | 'v1.1'`, `value: p50.estimate`, `ci_low: p50.ci_low`, `ci_high: p50.ci_high`, `elicitation_mode: 'agent_scaffold'`, `observed_at: release_date` (fallback `capturedDate`).
    - `index_id: 'metr_horizon_80'`, `index_version: 'v1.0' | 'v1.1'`, `value: p80.estimate`, `ci_low: p80.ci_low`, `ci_high: p80.ci_high`, `elicitation_mode: 'agent_scaffold'`, `observed_at: release_date`.
  - Validates monotonic CI ordering (`ci_low <= value <= ci_high`) and drops/nullifies malformed bounds if any occur.
- **Source 3 & 4 — Audited RE-Bench from `eval-analysis-public` `runs.jsonl`**:
  - Fetches `reports/time-horizon-1-0/data/raw/runs.jsonl` and `reports/time-horizon-1-1/data/raw/runs.jsonl`.
  - Emits `PrimarySource`s `src-metr-rebench-th1-0-<YYYY-MM-DD>` and `src-metr-rebench-th1-1-<YYYY-MM-DD>` (`license_spdx: 'MIT'`, `storage_mode: 'structured_digest_only'`, exact SHA-256).
  - Filters strictly to `task_source === 'RE-Bench'`, excludes `model === 'human'` (`human_baseline_row`), resolves `model` + `alias` (handling `flamingo_2` → `GPT-5.3-Codex` → `openai/gpt-5.3-codex`), and aggregates per `(version, canonical_model_id)`:
    - `score = round2(mean(score_cont) * 100)` (clamped `[0, 100]`)
    - `ci_low / ci_high = clamp(score ± 1.96 * SE)` when `n >= 2` and `SE > 0`
    - `inference_cost_usd_per_task = round4(mean(generation_cost))` when positive cost observations exist
    - `benchmark_id: 'bench/re-bench'`, `benchmark_version: 'th1.0-7tasks' | 'th1.1-5tasks'`, `harness_name: 'METR Vivaria' | 'METR Inspect AI'`, `harness_version: 'n=<runs>|tasks=<k>|bin=<pct>%'`, `elicitation_mode: 'agent_scaffold'`, `source_type: 'independent'`.
- **Source 5, 6 & 7 — METR Real-World Productivity RCTs (`real_world_rcts`)**:
  - Fetches & hashes:
    1. `https://raw.githubusercontent.com/METR/Measuring-Early-2025-AI-on-Exp-OSS-Devs/main/data_complete.csv` (`src-metr-oss-dev-rct-early-2025`, `published_at: '2025-07-10'`) — parses all `246` rows (`16` unique `dev_id`s) using our existing RFC-4180 `csv.ts`, programmatically verifies row count (`246`), unique developers (`16`), and raw log-time treatment direction (confirming positive completion-time slowdown), and emits `study-metr-early-2025-oss-dev-rct` (`measured_effect_pct: -18.8`, `perceived_effect_pct: 20.0`, `ci_low: -39.0`, `ci_high: -1.6`, `sample_size_n: 246`, `field_id: 'field/software-engineering'`).
    2. `https://metr.org/blog/2026-02-24-uplift-update/` (`src-metr-oss-dev-rct-update-2026-02`, `published_at: '2026-02-24'`) — emits `study-metr-late-2025-oss-dev-rct-returning` (`sample_size_n: 10`, `measured_effect_pct: 18.0`, `ci_low: -9.0`, `ci_high: 38.0`) and `study-metr-late-2025-oss-dev-rct-new` (`sample_size_n: 47`, `measured_effect_pct: 4.0`, `ci_low: -9.0`, `ci_high: 15.0`) with METR's explicit 30–50% task-withholding selection-bias and `$150→$50/hr` caveats.
    3. `https://metr.org/notes/2026-11-30-measuring-ai-uplift-on-a-fixed-research-task/` (`src-metr-fixed-research-task-pilot-2026-11`, `published_at: '2026-11-30'`) — emits `study-metr-nov-2026-fixed-research-task-pilot` (`sample_size_n: 14`, `measured_effect_pct: 80.0`, `ci_low: -2.0`, `ci_high: 270.0`, `field_id: 'field/computer-science'`, clearly documenting head-to-head `Claude Fable 5` vs. `Claude Opus 4.6` 1.8× speedup `4.4h vs 8.0h` on RE-Bench script optimization).

#### [MODIFY] [index.ts](packages/pipeline/src/index.ts)
- Export `metr.ts` helpers & register `metrAdapter` in `ADAPTER_REGISTRY`.

#### [NEW] [metr.test.ts](packages/pipeline/test/metr.test.ts)
- Unit & end-to-end fixture tests (using local `Bun.serve` + isolated fixture IDs/dates so post-merge CI never conflicts):
  - Verifies `v1.0` & `v1.1` YAML parsing, `p50`/`p80` minutes + CI validation, `index_version` pinning.
  - Verifies RE-Bench `runs.jsonl` aggregation (`score_cont * 100`, 95% SE CIs, `generation_cost`, `human` exclusion, `flamingo_2` alias resolution, zero prompt leakage).
  - Verifies `data_complete.csv` RCT row/dev parsing + unified `+` speedup / `-` slowdown sign convention across all 4 `real_world_rcts` rows.
  - Verifies exact `0`-diff offline replay idempotency after merge.

---

## Verification Plan

### Automated Tests
1. `bun run format && bun run typecheck && bun run lint && bun test` — verify all existing `50` tests plus new `metr.test.ts` pass cleanly.

### Live Ingestion, Stage 3–5 Scientific Audit & Replay Verification
1. **Stage 2**: Run `bun run sync metr-horizon` into `staging/` (raw caches strictly in `.cache/raw/metr-horizon/<date>/`).
2. **Stage 3**: Inspect PRISMA funnel, `unresolved-aliases.json` (confirm every canonical METR model matched; audit `gpt_4_0125` or any unmapped rows), check `0` inverted CIs across all `composites`, `evals`, and `real_world_rcts`, and inspect the programmatic Early-2025 RCT CSV verification summary.
3. **Stage 4 (Cross-Verification & Quantitative Audit)**:
   - Quantify the **50%-vs-80% Reliability Horizon Gap (`p50 / p80` multiplier)** across all `v1.0` (`33` models) and `v1.1` (`26` models) observations (`Claude Mythos Preview`: `17.4h p50` vs. `3.1h p80`; `GPT-5.4`: `5.7h p50` vs. `0.9h p80`; `Claude Opus 4.5`: `4.9h p50` vs. `~0.6–1.0h p80`) — directly testing Blocker #4 (`blk/compounding-step-decay`)!
   - Quantify the **`v1.0 → v1.1` methodology & doubling-time shift** (`175.6 days → 128.7 days`) on overlapping models (Vivaria vs. Inspect AI).
   - Cross-verify **METR `p50` Time Horizon vs. `Epoch ECI`** (Spearman $\rho$ across overlapping models!) AND compare METR's audited software-engineering horizons against **`METR/cross-domain-horizon`** (`data/processed/all_data.csv`) domain slopes (`math`, `swe-bench`, `osworld`, `webarena`, `gpqa`).
   - Audit **RE-Bench `v1.0` (7 tasks) vs. `v1.1` (5 tasks)** continuous & binarized trajectories vs. 8-hr human experts (`70.3`/`73.8` cont; `51.6%`/`54.9%` bin → `Claude Opus 4.6` `97.4`!) alongside per-run USD generation costs (`$0.27–$121.48/run`).
   - Synthesize the **2025 → 2026 Real-World Developer Productivity Paradox**: Early-2025 `-18.8%` slowdown (`+20%` perceived = `38.8pp` perception illusion) → Late-2025 RCT methodological breakdown (`30–50%` task withholding, wide CIs crossing zero: `+18% [-9%, +38%]` returning / `+4% [-9%, +15%]` new) → Nov-2026 fixed-task uplift pilot (`+80%` / `1.8×` `Fable 5` over `Opus 4.6`) vs. simultaneously rising `50%` autonomous horizons (`1 hr → 17.4 hrs`)!
4. **Stage 5**: Append `1–2` verified high-signal findings to `data/synthesis/findings.jsonl` anchored strictly to primary `source_ids`.
5. **Stage 6**: Merge staged run (`bun run merge <runId> --apply`), verify **exact `0`-diff offline replay** (`bun run sync metr-horizon --offline --dry-run`), remove merged `staging/` dir, run `bun run ci` (exit `0`), and update `ROADMAP.md` (`P2.11` `[x]`), `AGENTS.md`, and `walkthrough.md`.

---

## Verification Plan
- Verified at original execution date (`2026-12-24`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
