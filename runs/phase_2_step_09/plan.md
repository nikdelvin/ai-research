# Implementation Plan — `P2.09` (Ingest ARC Prize (ARC-AGI-1 & ARC-AGI-2) Score + Cost-Per-Task Data)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Phase / Unit**: Phase `2` · `phase_2_step_09`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_09.md`

## Goal Description
Parse `arcprize.org/media/data/leaderboard/evaluations.json` including `inference_cost_usd_per_task`, enabling our first **Compute-Normalized Capability Curve**.

## Locked Decisions From `grill.md`
- **Q1 (json (404) and migrated to 3 pre-joined zero-auth JSONs:)**: (Recommended) Ingest all 3 live JSONs (v1.json ARC-AGI-1, v2.json ARC-AGI-2, AND v3.json ARC-AGI-3), register bench/arc-agi-3 in benchmarks.yaml, update human_baseline (98 / 100), and preserve ARC-AGI-3 Standard vs Provider Adapter harnesses
- **Q2 (ARC-AGI-1 and ARC-AGI-2 publish exact costPerTask ($0.001–$200/task), whereas ARC-AGI-3)**: (Recommended) Add nullable inference_cost_usd_total to EvalObservationSchema so v1/v2 store exact inference_cost_usd_per_task and v3 stores exact inference_cost_usd_total (zero unit mixing)
- **Q3 (Across v1/v2/v3 (890 rows), besides standard lab Base/CoT/Diffusion evaluations,)**: (Recommended) Strict match-only (exclude Human & bespoke Kaggle systems); INCLUDE 3rd-party Refinement scaffolds on canonical models (poetiq/johan_land/j_berman w/ exact harness_name) AND exclude display=false deprecated rows (hidden_leaderboard_row)

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan — `P2.09`: Ingest ARC Prize (`ARC-AGI-1`, `ARC-AGI-2` & `ARC-AGI-3`) Score + Cost Data

## Goal Description

Execute atomic roadmap step **`P2.09`** (`[DATA]` Ingest ARC Prize Score + Cost-Per-Task Data) to build our primary **Compute-Normalized Capability Curve** dataset in `data/observations/evals.jsonl` across all three live ARC Prize leaderboard generations:

1. **`ARC-AGI-1` (`v1.json`, `350` raw evaluations)**: Static fluid visual-symbolic reasoning puzzles with exact **`costPerTask`** (USD/task) on every evaluation, spanning Base LLMs, CoT/Thinking token budgets (`1K`–`64K`), `CoT + Synthesis` (`o3-pro`), Diffusion models, and 3rd-party `Refinement` scaffolds (`Grok 4`, `GPT-5.2`).
2. **`ARC-AGI-2` (`v2.json`, `350` raw evaluations)**: Hardened compositional fluid-intelligence holdout with exact **`costPerTask`** (USD/task) on every evaluation, including `poetiq` (`Gemini 3 Pro`), `johan_land` (`GPT-5.2`), and `j_berman` (`Grok 4`) Refinement scaffolds.
3. **`ARC-AGI-3` (`v3.json`, `190` raw evaluations)**: 2026 interactive agentic game-playing benchmark with exact **total suite cost (`cost`)** across two distinct harnesses: **`arc-agi-3-standard`** (`105` rows) and **`arc-agi-3-provider-adapter`** (`84` rows, revealing massive `+17pp`–`+37pp` harness-mediated jumps at lower dollar cost on identical frontier models such as `GPT-6 Astra`, `GPT-6.3 Astra`, and `Claude Opus 5.6`).

---

## Locked `/grill-me` Design Decisions

| Decision Area | Approved Resolution |
|---|---|
| **Benchmark & Harness Scope** | Ingest all 3 live pre-joined ARC Prize JSON endpoints (`v1.json`, `v2.json`, `v3.json`), register canonical **`bench/arc-agi-3`** in `data/registries/benchmarks.yaml`, update `human_baseline` on `bench/arc-agi-1` (`85.0 → 98.0`, verified `2025_human_panel` at `\$17/task`) and confirm `bench/arc-agi-2` (`100.0`), and preserve distinct `ARC-AGI-3` harnesses (`arc-agi-3-standard` vs. `arc-agi-3-provider-adapter`). |
| **Cost Unit Hygiene (`$/task` vs. `$/suite`)** | Add nullable **`inference_cost_usd_total: z.number().nonnegative().nullable().default(null)`** to `EvalObservationSchema` so `v1`/`v2` store exact per-task cost in `inference_cost_usd_per_task` (`inference_cost_usd_total: null`) and `v3` semi-private rows store exact suite cost in `inference_cost_usd_total` (`inference_cost_usd_per_task: null`) — guaranteeing zero cross-unit contamination in SQL Pareto queries. |
| **Non-Standard Row Filtering** | Strict **match-only** against existing `models ∪ models_tier2` (`1,236` models; zero auto-minting). Exclude Human baselines (`human_baseline_row`, captured in `benchmarks.yaml`), exclude bespoke non-LLM Kaggle systems (`Fields Model`, `Tufa Labs`, `NVARC`, `ARChitects`, `Icecuber`, `HRM`, `TRM` via `unmapped_provider_sku` — cited in Stage 3–4 audit), exclude `display: false` archived/deprecated rows (`hidden_leaderboard_row`), and **INCLUDE** 3rd-party `Refinement` scaffolds wrapping canonical frontier models (`poetiq`, `johan_land`, `j_berman`) tagged with exact `harness_name` and `elicitation_mode: 'agent_scaffold'`. |

---

## User Review Required

> [!IMPORTANT]
> **Live Upstream Endpoint Migration Verified**:
> - ARC Prize retired the legacy `https://arcprize.org/media/data/leaderboard/evaluations.json` and `models.json` URLs (now HTTP `404`), replacing them with three pre-joined zero-auth endpoints referenced by `/scripts/leaderboard/data.js`:
>   - `https://arcprize.org/media/data/leaderboard/v1.json`
>   - `https://arcprize.org/media/data/leaderboard/v2.json`
>   - `https://arcprize.org/media/data/leaderboard/v3.json`
> - We will update `data/registries/providers.yaml`, `ATTRIBUTION.md`, and `AGENTS.md` (Section 6 upstream quirks) so no future session hits the retired 404 URLs.

---

## Proposed Changes

### 1. Schema & Existing Eval Adapter Typing

#### [MODIFY] [core.ts](packages/schema/src/core.ts)
- Add `inference_cost_usd_total: z.number().nonnegative().nullable().default(null)` to `EvalObservationSchema` right beside `inference_cost_usd_per_task` (maintaining `.strict()` anti-contamination enforcement; `loadCanonicalTable` normalizes existing rows seamlessly with `null`).

#### [MODIFY] [epoch-benchmarks.ts](packages/pipeline/src/adapters/epoch-benchmarks.ts)
#### [MODIFY] [swebench.ts](packages/pipeline/src/adapters/swebench.ts)
#### [MODIFY] [terminal-bench.ts](packages/pipeline/src/adapters/terminal-bench.ts)
- Add `inference_cost_usd_total: null` explicitly to all existing `EvalObservation` literals to satisfy strict TypeScript output types (zero diff on existing `data/observations/evals.jsonl`).

---

### 2. Canonical Registries, Attribution & Upstream Quirks

#### [MODIFY] [benchmarks.yaml](data/registries/benchmarks.yaml)
- Update `bench/arc-agi-1`: set `human_baseline: 98.0` (official 2025 ARC Prize Human Panel baseline, `\$17/task`) and update `saturation_status: saturated` (frontier models reach `100%` on Semi-Private).
- Add **`bench/arc-agi-3`** under Domain 6 (`fluid_contamination_resistant`):
  - `name: "ARC-AGI-3"`
  - `field_ids: [field/general-multidisciplinary, field/computer-science, field/computer-use-workflows]`
  - `blocker_ids: [blk/ood-algorithmic-novelty, blk/continual-online-learning, blk/compounding-step-decay]`
  - `introduced_date: "2026-03-25"`, `metric_unit: pct`, `scale_min: 0`, `scale_max: 100`, `human_baseline: null` (100% human-solvable interactive environments; empirical Human Panel percentage not yet published in `v3.json`), `saturation_status: active`, `contamination_risk: low`, `upstream_url: "https://arcprize.org/arc-agi/3"`.

#### [MODIFY] [providers.yaml](data/registries/providers.yaml)
- Update `arc-prize`: `name` → `"ARC Prize (ARC-AGI-1, ARC-AGI-2, and ARC-AGI-3) Leaderboard"`, `endpoint_or_url` → `https://arcprize.org/media/data/leaderboard/v2.json`, and update `caveats` to list all three pre-joined endpoints (`v1.json`, `v2.json`, `v3.json`) plus the per-task (`v1`/`v2`) vs. total-suite (`v3`) cost distinction.

#### [MODIFY] [ATTRIBUTION.md](ATTRIBUTION.md)
- Update ARC Prize row to reference `/media/data/leaderboard/{v1,v2,v3}.json` (`ARC-AGI-1/2/3`).

#### [MODIFY] [AGENTS.md](AGENTS.md)
- Update Section 6 ARC Prize quirk so clean sessions know `evaluations.json`/`models.json` are retired (`404`) and pre-joined `/media/data/leaderboard/{v1,v2,v3}.json` are the live endpoints.

---

### 3. ARC Prize Sync Adapter

#### [NEW] [arc-prize.ts](packages/pipeline/src/adapters/arc-prize.ts)
- **Endpoints & Provenance**:
  - Fetches all 3 pre-joined JSON endpoints via `ctx.http.fetch` (`providerId: 'arc-prize'`):
    - `v1.json` → `bench/arc-agi-1` (`benchmark_version: 'semi-private-v1'`)
    - `v2.json` → `bench/arc-agi-2` (`benchmark_version: 'semi-private-v2'` / `'private-v2'`)
    - `v3.json` → `bench/arc-agi-3` (`benchmark_version: 'semi-private-v3'` / `'private-v3'`)
  - Emits 3 `PrimarySource` records (`src-arc-prize-v1-<generatedDate>`, `src-arc-prize-v2-<generatedDate>`, `src-arc-prize-v3-<generatedDate>`, `storage_mode: 'structured_digest_only'`, exact SHA-256).
- **PRISMA Screening Funnel**:
  - `display === false` → `hidden_leaderboard_row`
  - `providerId === 'Human'` or `modelGroup === 'Human'` → `human_baseline_row`
  - Missing/invalid `score` outside `[0, 1.0001]` → `invalid_score`
  - Unmatched bespoke/Kaggle systems or non-canonical checkpoints → `unmapped_provider_sku` (logged in `unresolved-aliases.json`; zero auto-minting)
- **Parenthetical Effort / Budget / Harness Parser (`parseArcModelConfig`)**:
  - Strips trailing parenthetical qualifiers (`(Low)`, `(Medium)`, `(High)`, `(XHigh)`, `(Max)`, `(None)`, `(Minimal)`, `(Thinking 1K/8K/16K/24K/32K/64K)`, `(120K, High)`, `(Preview, High)`, `(Refinement)`, `- Provider Adapter (...)`) cleanly to isolate base model identity + orthogonal `reasoning_effort` + `harness_name` + `harness_version` (`thinking-16k`, `ctx-120k`, `cot-synthesis`, etc.).
  - `harness_name`:
    - `v3` Provider Adapter (`-provider-adapter` / `Provider Adapter`) → `'arc-agi-3-provider-adapter'`
    - `v3` Standard → `'arc-agi-3-standard'`
    - `v1`/`v2` `modelType === 'Refinement'` → `'arc-refinement-' + sanitizeSlug(providerId)` (e.g. `arc-refinement-poetiq`, `arc-refinement-johan-land`, `arc-refinement-j-berman`)
    - `v1`/`v2` Standard → `'arc-prize-standard'`
  - `elicitation_mode`:
    - `v3` OR `modelType === 'Refinement'` → `'agent_scaffold'`
    - `modelType === 'Base LLM'` or (`modelType === 'Diffusion'` without effort) → `'zero_shot'`
    - `modelType === 'CoT'` / `'CoT + Synthesis'` → `'ttc_max'` (`max`/`xhigh`/`64k`), `'ttc_high'` (`high`/`32k`/`24k`), `'ttc_med'` (`medium`/`16k`), `'ttc_low'` (`low`/`minimal`/`1k`/`8k`), or `'cot'` when unbudgeted CoT.
  - `source_type`: `'independent'` (all `v1`/`v2`/`v3` Semi-Private runs are directly executed and audited by ARC Prize Foundation!).
  - Cost mapping:
    - `inference_cost_usd_per_task`: `round4(row.costPerTask)` when finite `>= 0`, else `null` (`v1`/`v2`).
    - `inference_cost_usd_total`: `round4(row.cost)` when finite `>= 0`, else `null` (`v3`).
  - `observed_at`: `payload.generatedAt.slice(0, 10)` (fallback `res.fetchedAt.slice(0, 10)`).
  - `obs_id`: deterministic `obs-arc-<v1|v2|v3>-<sanitizedModelId>` (with 6-char hash suffix if >118 chars).
- **Model Reconciliation (Zero Replay Drift)**:
  - Reconciles strictly against `models ∪ models_tier2` with static anchor table covering ARC Prize's specific `modelId` / `modelDisplayName` patterns (`Claude Sonnet 3.7`, `o1-pro`, `o3-pro`, `GPT-4.1`, `GPT-5/5.1/5.2/5.4/5.5/5.6/6/6.1/6.2/6.3`, `Gemini 2.5/3/3.1/3.5/3.6/3.7/3.8/4`, `DeepSeek V4/V4.1`, `Claude Opus/Sonnet/Haiku/Fable 4–5.6`, `Grok 3/4/4.20/4.5/4.6/4.7`, `Kimi K2.5/K3`, `GLM 5.3 Flash`, `Muse Spark Open`, `Inkling 2 Small`, `Amazon Ergo 1.0`, `Beam 1.0`, `Mercury 3 Preview`, plus Refinement base-model extraction from `modelDisplayName` like `"GPT-5.2 (Refinement)"` → `openai/gpt-5.2`, `"Gemini 3 Pro (Refinement)"` → `google-deepmind/gemini-3-pro`, `"Grok 4 (Refinement)"` → `xai/grok-4`).
  - Emits `EntityAlias` (`provider_id: 'arc-prize'`) on unambiguous stripped base-model names so offline replay is 100% 0-diff idempotent!

---

### 4. Registry Wiring & Unit Tests

#### [MODIFY] [index.ts](packages/pipeline/src/index.ts)
- Register `arcPrizeAdapter` in `ADAPTER_REGISTRY` and re-export `./adapters/arc-prize.ts`.

#### [NEW] [arc-prize.test.ts](packages/pipeline/test/arc-prize.test.ts)
- Offline synthetic fixture tests covering `v1.json`, `v2.json`, and `v3.json`:
  - `display: false` exclusion (`hidden_leaderboard_row`)
  - `Human` baseline exclusion (`human_baseline_row`)
  - Bespoke Kaggle exclusion (`unmapped_provider_sku`)
  - 3rd-party `Refinement` scaffold attribution to canonical base models (`poetiq` → `Gemini 3 Pro`, `johan_land` → `GPT-5.2`)
  - Unit separation (`v1`/`v2` → `inference_cost_usd_per_task`, `v3` → `inference_cost_usd_total`)
  - `v3` Standard vs. Provider Adapter harness tagging + orthogonal `reasoning_effort` (`none`–`max`) + thinking token budget (`harness_version`)
  - Exact `0`-diff offline replay idempotency.

---

## Verification Plan

### Automated Tests
1. `bun run format && bun run typecheck && bun run lint && bun test` — verify all existing `46` tests plus new `arc-prize.test.ts` pass with `0` failures.

### Live Ingestion, Stage 3–5 Scientific Audit & Replay Verification
1. **Stage 2**: `bun run sync arc-prize` into `staging/`.
2. **Stage 3**: Inspect PRISMA funnel, every `unresolved_aliases` entry (verifying zero canonical frontier models missed due to regex/org quirks!), score/cost ranges, and check for duplicate/outlier rows.
3. **Stage 4 (Cross-Verification & Compute-Normalized Pareto Audit)**:
   - Cross-verify overlapping `ARC-AGI-1` & `ARC-AGI-2` observations against `P2.03` Epoch AI rows (`n ≈ 100` overlaps!).
   - Build our **first empirical Compute-Normalized Capability Curve** (`score` vs. `$/task` across `ARC-AGI-1` & `ARC-AGI-2`, plus `2025 → 2026` cost-for-constant-ARC-score deflation vs. the `$17/task` Human Panel benchmark!).
   - Quantify **`ARC-AGI-3` Standard vs. Provider Adapter** harness jumps & cost reductions on identical models + effort scaling (`low → max`).
   - Compare **3rd-party Refinement scaffolds** (`poetiq`, `johan_land`, `j_berman`) against base CoT runs on the exact same model (cost multiplier vs. accuracy boost) and contrast with the `$0.28/task` `Fields Model` (`91.25%`) & `$0.22/game` `Tufa Labs` (`72.56%`) Kaggle private winners as steelmanned counter-evidence on efficiency!
4. **Stage 5**: Append verified empirical discovery(ies) to `data/synthesis/findings.jsonl` anchored to `src-arc-prize-v1/v2/v3-*`.
5. **Stage 6**: `bun run merge <runId> --apply`, verify exact `0`-diff offline replay (`bun run sync arc-prize --offline --dry-run`), clean merged `staging/<runId>`, run `bun run ci` (exit `0`), and update `ROADMAP.md` (`P2.09` `[x]`) & `walkthrough.md`.

---

## Verification Plan
- Verified at original execution date (`2026-12-24`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
