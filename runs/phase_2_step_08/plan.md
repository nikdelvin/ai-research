# Implementation Plan — `P2.08` (Ingest SWE-bench & Terminal-Bench Leaderboards (Harness-Tagged Coding Autonomy))

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Phase / Unit**: Phase `2` · `phase_2_step_08`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_08.md`

## Goal Description
Parse `swe-bench/swe-bench.github.io/data/leaderboards.json` and `tbench.ai` preserving exact agent `harness_name` so same-model scaffold inflation is measurable.

## Locked Decisions From `grill.md`
- **Q1 (Live inspection shows SWE-bench leaderboards.json has 5 splits (323)**: (Recommended) All 5 SWE-bench splits as distinct benchmark IDs (swe-bench-verified, -lite, -full, -multimodal, -multilingual; Bash-Only tagged via harness_name="mini-SWE-agent") + all 6 Terminal-Bench releases (1.0–4.1) under bench/terminal-bench pinned by benchmark_version
- **Q2 (Terminal-Bench 2.1–4.1 evaluates the exact same model+harness at up)**: (Recommended) Add nullable reasoning_effort (none|low|medium|high|xhigh|max) + 'ttc_max' to EvalObservationSchema; tag all SWE-bench/Terminal-Bench runs elicitation_mode='agent_scaffold' with exact reasoning_effort orthogonal
- **Q3 (Both leaderboards contain non-single-model entries: SWE-bench has 50 Undisclosed-model)**: (Recommended) Strict single-model attribution: exclude Undisclosed, multi-model ensembles (>1 base model, incl. SWE-bench rows with multiple Model: tags), and dynamic routers (is_router: true like Copilot Fusion) w/ explicit PRISMA reason codes
- **Q4 (1's frontier models are already in models ∪ modelstier2,)**: (Recommended) Ingest both verified & unverified single-model runs (match-only against existing models, zero auto-minting): maintainer-run (mini-SWE-agent, Harbor TB 2.1–4.1) -> 'independent', maintainer-audited external (checked/verified=true) -> 'reproduced', unchecked/unverified -> 'self_reported'

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan — `P2.08`: Ingest SWE-bench & Terminal-Bench Leaderboards (Harness-Tagged Coding Autonomy)

## Goal Description

Execute atomic roadmap step **`P2.08`** (`[DATA]` Ingest SWE-bench & Terminal-Bench Leaderboards) to populate `data/observations/evals.jsonl` with harness-tagged, cost-and-effort-attributed autonomous software engineering and systems/CLI observations across:

1. **SWE-bench (`SWE-bench/swe-bench.github.io`, `master/data/leaderboards.json`)**: All **5 canonical splits** (`Verified`, `Lite`, `Test`, `Multimodal`, `Multilingual` — `323` raw submissions including `60` official `mini-SWE-agent` Bash-Only evaluations with exact `instance_cost` USD/task).
2. **Terminal-Bench (`harbor-framework/terminal-bench-website` + Harbor Hub public zero-auth `leaderboard-read` API)**: All **6 releases** (`1.0` from `app/(home)/leaderboard/data.ts`, plus `2.0`, `2.1`, `3.0`, `4.0`, and `4.1` live from Harbor Hub — `~374` raw submissions with 95% CIs across `1.0–4.1` and exact per-trial `total_cost_usd / n_trials`, `total_tokens / n_trials`, and 6-level `reasoning_effort` across `2.1–4.1`).

Preserving exact `harness_name`, orthogonal `reasoning_effort`, 3-tier `source_type` provenance (`independent` / `reproduced` / `self_reported`), and per-task dollar/token cost unlocks three core Ring 1A / Ring 4 empirical analyses:
- **Same-Model Scaffold Inflation**: Pass-rate spread across competing agent scaffolds holding the exact base model constant (`Claude 3.5 Sonnet`, `Claude 4 Sonnet`, `GPT-4o`, `Claude Opus 4.5/4.6`, `GPT-5.3-Codex`, `Gemini 3 Pro`).
- **Audited vs. Unverified Self-Report Gap**: Direct comparison of maintainer-run/audited (`independent` / `reproduced`) vs. unchecked community (`self_reported`) scores on identical models.
- **Test-Time Compute & Cost-Per-Task Pareto**: `low → medium → high → xhigh → max` reasoning-effort accuracy gains vs. USD & token cost per trial on Terminal-Bench `2.1–4.1` and `mini-SWE-agent` Verified/Multilingual.

---

## Locked `/grill-me` Design Decisions

| Decision Area | Approved Resolution |
|---|---|
| **Split & Version Taxonomy** | Register 4 new canonical SWE-bench split IDs (`bench/swe-bench-lite`, `bench/swe-bench-full`, `bench/swe-bench-multimodal`, `bench/swe-bench-multilingual`) alongside existing `bench/swe-bench-verified` (leaving `bench/swe-bench-pro` cleanly for Scale AI's SWE-bench Pro). Capture Bash-Only via `harness_name: "mini-SWE-agent"` + `harness_version` (zero duplicate rows). Keep all 6 Terminal-Bench releases under `bench/terminal-bench` pinned by exact `benchmark_version` (`1.0`, `2.0`, `2.1`, `3.0`, `4.0`, `4.1`), cleanly coexisting with `P2.03` Epoch rows (`v2`). |
| **Orthogonal Effort Schema** | Extend `EvalObservationSchema` with `'ttc_max'` on `elicitation_mode` (symmetry with `CompositeIndexPointSchema`) and nullable `reasoning_effort: 'none' \| 'low' \| 'medium' \| 'high' \| 'xhigh' \| 'max' \| null` (default `null`). Tag all SWE-bench & Terminal-Bench rows `elicitation_mode: 'agent_scaffold'` with exact `reasoning_effort` orthogonal. |
| **Single-Model Attribution** | Strictly exclude `Undisclosed` (`undisclosed_base_model`), multi-model ensembles (`Multiple`, `model_names.length > 1`, `Array.isArray(model) && model.length > 1`, or `>1` distinct `Model:` tags → `multi_model_ensemble`), and multi-model routers (`is_router: true`, e.g., `Copilot Fusion` #1 on TB 4.1 → `dynamic_router_model`). Document notable router SOTA in Stage 3–4 audit. |
| **Provenance & Registry Policy** | Strict **match-only** against existing `models ∪ models_tier2` (`1,236` models; zero auto-minting). Ingest both verified & unverified single-model runs with 3-tier `source_type`: maintainer-executed (`mini-SWE-agent`, Harbor `TB 2.1–4.1`, verified `Terminus 1/2`) → `'independent'`; maintainer-audited external (`SWE-bench checked: true` non-mini, `TB 1.0/2.0 verified: true` non-Terminus) → `'reproduced'`; unchecked/unverified (`checked: false` / `verified: false`) → `'self_reported'`. |

---

## User Review Required

> [!IMPORTANT]
> **Upstream License & Endpoint Corrections Verified Live**:
> 1. `SWE-bench/swe-bench.github.io` uses default branch **`master`** (not `main`) and its `LICENSE` file is **`CC-BY-NC-4.0`** (Attribution-NonCommercial 4.0 International — NOT `MIT`, which applies only to the SWE-bench Python package repo). We will update `data/registries/providers.yaml` and `ATTRIBUTION.md`, and emit SWE-bench's `PrimarySource` with `license_spdx: 'CC-BY-NC-4.0'` and `storage_mode: 'structured_digest_only'`.
> 2. `harbor-framework/terminal-bench-website` (`tbench.ai`) serves Terminal-Bench `2.0`, `2.1`, `3.0`, `4.0`, and `4.1` via Harbor Hub's public zero-auth POST edge function (`https://ofhuhcpkvzjlejydnvyd.supabase.co/functions/v1/leaderboard-read`), while `Terminal-Bench 1.0` lives in `app/(home)/leaderboard/data.ts`. We will extend `HttpCacheClient` cleanly to support deterministic `POST` JSON body caching while preserving exact `sha256Hex(url)` cache keys for all existing `GET` cache artifacts.
> 3. **Anti-Contamination Compliance**: `SWE-bench/data/leaderboards.json` embeds `per_instance_details` on 53 rows; our adapter strictly ignores/strips per-instance fields and emits aggregate benchmark scores only (mechanically guarded by `EvalObservationSchema.strict()`).

---

## Proposed Changes

### 1. Schema & Pipeline HTTP Cache Infrastructure

#### [MODIFY] [core.ts](packages/schema/src/core.ts)
- Add `ReasoningEffortSchema = z.enum(['none', 'low', 'medium', 'high', 'xhigh', 'max'])`.
- Extend `EvalObservationSchema`:
  - Add `'ttc_max'` to `elicitation_mode` enum (`['zero_shot', 'few_shot', 'cot', 'agent_scaffold', 'ttc_low', 'ttc_med', 'ttc_high', 'ttc_max']`).
  - Add `reasoning_effort: ReasoningEffortSchema.nullable().default(null)`.
  - Preserve `.strict()` mechanical anti-contamination enforcement.

#### [MODIFY] [http-cache.ts](packages/pipeline/src/http-cache.ts)
- Extend `FetchOptions` with optional `method?: 'GET' | 'POST'` (default `'GET'`) and `body?: string`.
- Extend `CachedFetchMeta` with optional `method?: 'GET' | 'POST'` and `body_sha256?: string | null`.
- Compute cache key hash as:
  - `GET` (default): `sha256Hex(options.url).slice(0, 8)` — **100% invariant** with every existing `.cache/raw/` artifact (`epoch-models`, `epoch-benchmarks`, `openrouter`, `models-dev`, `litellm-history`, `lmarena`).
  - `POST`: `sha256Hex(`POST:${options.url}:${options.body ?? ''}`).slice(0, 8)`, verifying both `meta.url` and `meta.body_sha256` on cache hit so multiple `{ package, name }` POST payloads to the same URL cache and replay cleanly offline.
- Pass `method` and `body` into `this.fetchFn(url, { method, headers, body, signal })` in `executeAttempt`, skipping `If-None-Match` / `If-Modified-Since` conditional headers on `POST`.

#### [MODIFY] [epoch-benchmarks.ts](packages/pipeline/src/adapters/epoch-benchmarks.ts)
- Explicitly set `reasoning_effort: null` on the two `EvalObservation` construction sites so TypeScript stays strictly typed under the updated `EvalObservation` output type (zero diff against existing `data/observations/evals.jsonl` since `loadCanonicalTable` parses through `EvalObservationSchema`).

---

### 2. Canonical Registries & Attribution Metadata

#### [MODIFY] [benchmarks.yaml](data/registries/benchmarks.yaml)
- Add 4 canonical SWE-bench split benchmarks under Domain 3 (`coding_swe_agentic`):
  - `bench/swe-bench-lite` (`introduced_date: "2024-04-02"`, `saturation_status: approaching_ceiling`, 300-issue cost-reduced Python subset)
  - `bench/swe-bench-full` (`introduced_date: "2023-10-10"`, `saturation_status: active`, original 2,294-issue SWE-bench Test split)
  - `bench/swe-bench-multimodal` (`introduced_date: "2024-10-04"`, `saturation_status: active`, 517 visual/front-end JS GitHub issues)
  - `bench/swe-bench-multilingual` (`introduced_date: "2025-05-15"`, `saturation_status: active`, 300 multi-language non-Python GitHub issues across 9 languages)
- Refine `bench/swe-bench-pro` name/notes so it refers cleanly to Scale AI's `SWE-bench Pro` without colliding with Princeton's `SWE-bench Multilingual`.

#### [MODIFY] [providers.yaml](data/registries/providers.yaml)
- Update `swebench`: `endpoint_or_url` → `https://raw.githubusercontent.com/SWE-bench/swe-bench.github.io/master/data/leaderboards.json`, `license_spdx` → `CC-BY-NC-4.0`, updated caveats.
- Update `terminal-bench`: `format` → `TS + Public Harbor Hub JSON API`, updated caveats documenting both `1.0` (`app/(home)/leaderboard/data.ts`) and `2.0–4.1` (`leaderboard-read` public edge API).

#### [MODIFY] [ATTRIBUTION.md](ATTRIBUTION.md)
- Correct `SWE-bench` leaderboard license to `CC-BY-NC-4.0` (noting MIT applies to the SWE-bench codebase) and document Harbor Hub public leaderboard API alongside `harbor-framework/terminal-bench-website` for Terminal-Bench `1.0–4.1`.

---

### 3. SWE-bench Sync Adapter

#### [NEW] [swebench.ts](packages/pipeline/src/adapters/swebench.ts)
- **Endpoint**: `GET https://raw.githubusercontent.com/SWE-bench/swe-bench.github.io/master/data/leaderboards.json` (`providerId: 'swebench'`).
- **Source**: Emits 1 `PrimarySource` (`src-swebench-leaderboards-<YYYY-MM-DD>`, `source_kind: 'dataset'`, `license_spdx: 'CC-BY-NC-4.0'`, `storage_mode: 'structured_digest_only'`, exact SHA-256).
- **Split Mapping**:
  - `Verified` → `bench/swe-bench-verified` (`benchmark_version: 'verified'`)
  - `Lite` → `bench/swe-bench-lite` (`benchmark_version: 'lite'`)
  - `Test` → `bench/swe-bench-full` (`benchmark_version: 'test'`)
  - `Multimodal` → `bench/swe-bench-multimodal` (`benchmark_version: 'multimodal'`)
  - `Multilingual` → `bench/swe-bench-multilingual` (`benchmark_version: 'multilingual'`)
- **Screening & Anti-Contamination**:
  - Ignores `per_instance_details` completely.
  - Excludes `model_display === 'Undisclosed'` or missing model identity (`undisclosed_base_model`).
  - Excludes `model_display === 'Multiple'`, combined model strings (`+` / `&` multi-model titles like `Qwen2.5 (7B + 72B)`), or rows with `>1` distinct `Model:` tags (`multi_model_ensemble`).
  - Excludes invalid/missing `resolved` scores outside `[0, 100]` (`invalid_score`).
- **Field Mapping**:
  - `obs_id`: deterministic `obs-swe-<splitShort>-<sanitizedFolder>` (with 6-char hash suffix if truncated past 118 chars).
  - `harness_name`: exact `row.agent.trim()`.
  - `harness_version`: `row['mini-swe-agent_version']` if present, else `Attempts - 2+` tag qualifier if present (`attempts-2plus`), else `null` (combined as `mini-<ver>|attempts-2plus` if both exist).
  - `elicitation_mode`: `'agent_scaffold'`.
  - `reasoning_effort`: normalized `'none' | 'low' | 'medium' | 'high' | 'xhigh' | 'max' | null` from `row.reasoning_effort`.
  - `inference_cost_usd_per_task`: `round4(row.instance_cost)` when finite `>= 0`, else `null`.
  - `inference_tokens_per_task`: `null` (not published in `leaderboards.json`).
  - `source_type`:
    - `mini-SWE-agent` (`/^mini-swe-agent$/i` or `row['mini-swe-agent_version']` set) → `'independent'`
    - `row.checked === true` (non-mini) → `'reproduced'`
    - `row.checked !== true` → `'self_reported'`
- **Model Reconciliation (Zero Replay Drift)**:
  - Reconciles strictly against `models ∪ models_tier2` (zero auto-minting) using a pre-pass `bestMappedOrgByRawModel` map + static anchor overrides + dated-checkpoint priority (`YYYYMMDD` / `YYYY-MM-DD` from `Model:` tag before undated `model_display`), plus Claude `3-5`/`4-5`/`4-6` normalization.
  - Emits `EntityAlias` (`provider_id: 'swebench'`) only for matched external IDs so offline replay is 100% idempotent.

---

### 4. Terminal-Bench Sync Adapter

#### [NEW] [terminal-bench.ts](packages/pipeline/src/adapters/terminal-bench.ts)
- **Sources & Endpoints (All 6 Versions)**:
  1. **TB `1.0`**: `GET https://raw.githubusercontent.com/harbor-framework/terminal-bench-website/main/app/(home)/leaderboard/data.ts`
     - Parsed via a deterministic, zero-`eval` TypeScript object-literal scanner extracting both `rawLaunchLeaderboardData` and `rawLiveLeaderboardData` arrays while deduplicating the `...rawLaunchLeaderboardData` spread.
  2. **TB `2.0`, `2.1`, `3.0`, `4.0`, `4.1`**: `POST https://ofhuhcpkvzjlejydnvyd.supabase.co/functions/v1/leaderboard-read` with `{ package, name }` for each of the 5 Harbor Hub suites (`terminal-bench-2/2-0`, `terminal-bench-2-1/main`, `terminal-bench/3-0-0`, `terminal-bench/4-0-0`, `terminal-bench/4-1-0`).
  - Emits 6 `PrimarySource` records (1 per version, each with exact payload `content_sha256`, `storage_mode: 'structured_digest_only'`, and canonical `tbench.ai` / GitHub URL).
- **Screening**:
  - Skips hidden rows (`row.status !== 'display'`).
  - Excludes routers (`is_router === true` or `copilot fusion`) with PRISMA code `dynamic_router_model`.
  - Excludes multi-model entries (`Array.isArray(model) && model.length > 1`, `model_names.length > 1`, `model_display === 'Multiple'`, or `+` ensemble names) with PRISMA code `multi_model_ensemble`.
  - Excludes missing/invalid accuracy values (`invalid_score`).
- **Field Mapping**:
  - `benchmark_id`: `'bench/terminal-bench'`.
  - `benchmark_version`: `'1.0' | '2.0' | '2.1' | '3.0' | '4.0' | '4.1'`.
  - `score` & 95% CI:
    - `1.0`: `score = round2(accuracy * 100)`, `ci = score ± 1.96 * stderr * 100` clamped to `[0, 100]`.
    - `2.0–4.1`: `score = round2(metrics.accuracy)`, `ci = score ± accuracy_ci95_half_width` (fallback `1.96 * accuracy_stderr`) clamped to `[0, 100]`.
  - `harness_name`: exact agent label (`agent` on `1.0`; `agent_display.label` on `2.0–4.1`).
  - `harness_version`: `metadata.agent_version` when present and not `'unknown'`, else `null`.
  - `elicitation_mode`: `'agent_scaffold'`.
  - `reasoning_effort`: normalized `'none' | 'low' | 'medium' | 'high' | 'xhigh' | 'max' | null`.
  - `inference_cost_usd_per_task`: on `2.1–4.1`, `n_trials > 0 && total_cost_usd >= 0 ? round4(total_cost_usd / n_trials) : null` (exact mean cost per task rollout).
  - `inference_tokens_per_task`: on `2.1–4.1`, `n_trials > 0 && total_tokens >= 0 ? Math.round(total_tokens / n_trials) : null` (exact mean tokens per task rollout).
  - `source_type`:
    - `2.1`, `3.0`, `4.0`, `4.1` (Harbor Hub audited runs) → `'independent'`
    - `1.0` & `2.0`: `verified === true && /^terminus\b/i.test(harnessName)` → `'independent'`; `verified === true` (external) → `'reproduced'`; `verified !== true` → `'self_reported'`.
  - `obs_id`:
    - `2.0–4.1`: `obs-tb-<verSlug>-<row.id.slice(0, 12)>` (stable immutable Harbor Hub UUID prefix — prevents collisions across identical `(model, harness, effort)` re-runs!).
    - `1.0`: `obs-tb-1-0-<agentSlug>-<modelSlug>-<date>` (truncated cleanly with 6-char hash if >118 chars).
- **Model Reconciliation (Zero Replay Drift)**:
  - Strict match-only against `models ∪ models_tier2` (zero auto-minting) with cross-suite `bestMappedOrgByRawModel` pre-pass, Anthropic short-name expansion (`Opus X` → `Claude Opus X`, `Sonnet X` → `Claude Sonnet X`, `Fable X` → `Claude Fable X`, `Haiku X` → `Claude Haiku X`), OpenAI/Google/Meta/Z.ai/Tencent/Thinking-Machines/Reflection/Fireworks org & name normalization (`GPT-6.1 Terra` → `openai/gpt-6.1-skydive`, `Inkling Small 2` → `thinking-machines/inkling-2-small`, `Amazon Ergo 1.0` → `amazon/ergo-1.0`, `Beam 1.0` → `other-industry/beam-1.0`, `Ember-1` → `other-industry/ember-1`, `Hy4` → `tencent/hy4`).
  - Emits `EntityAlias` (`provider_id: 'terminal-bench'`) for matched canonical models.

---

### 5. Pipeline Registry Wiring & Unit Tests

#### [MODIFY] [index.ts](packages/pipeline/src/index.ts)
- Register `swebenchAdapter` and `terminalBenchAdapter` in `ADAPTER_REGISTRY` and re-export both adapters.

#### [NEW] [swebench.test.ts](packages/pipeline/test/swebench.test.ts)
- Offline synthetic fixture tests covering all 5 splits, `per_instance_details` stripping, `Undisclosed` / `Multiple` / multi-`Model:` tag exclusion, 3-tier `source_type`, `instance_cost` extraction, same-model multi-harness preservation, and 0-diff offline replay idempotency.

#### [NEW] [terminal-bench.test.ts](packages/pipeline/test/terminal-bench.test.ts)
- Offline synthetic fixture tests covering `TB 1.0` TS literal parser + `...rawLaunchLeaderboardData` dedupe, Harbor Hub `2.0–4.1` POST caching & parsing, `is_router` & multi-model exclusion, per-trial cost/token arithmetic, orthogonal `reasoning_effort` (`none`–`max`), Anthropic short-name expansion, and 0-diff offline replay idempotency.

#### [MODIFY] [harness.test.ts](packages/pipeline/test/harness.test.ts)
- Add test coverage for `HttpCacheClient` `POST` JSON body-keyed caching, distinct cache slots for same URL + different body, offline replay hit/miss, and `GET` hash invariance.

---

## Verification Plan

### Automated Tests
1. `bun test` — verify all existing `42` tests plus new `swebench`, `terminal-bench`, and `http-cache` POST tests pass with `0` failures.
2. `bun run typecheck && bun run lint` — strict TypeScript + Biome clean (`0` errors).

### Live Data Ingestion, Stage 3–5 Scientific Audit & Replay Verification
1. **Stage 2 (Stage Live Runs)**:
   - `bun run sync swebench`
   - `bun run sync terminal-bench`
2. **Stage 3 (Live Inspection & Anomaly Hunt)**:
   - Inspect exact PRISMA counts, `unresolved_aliases` (fixing any legitimate frontier model aliases before merging!), score/CI bounds (`0` inverted CIs), cost/token distributions, and multi-harness density.
3. **Stage 4 (Cross-Verification & Counter-Evidence)**:
   - Cross-verify overlapping models across `SWE-bench Verified` (`mini-SWE-agent` vs `P2.03` `epoch-inspect-ai`) and `Terminal-Bench 2.0` (`Harbor Hub` vs `P2.03` Epoch `v2`).
   - Quantify **same-model scaffold inflation** (spread across harnesses on identical base models), **unverified `self_reported` vs. `independent`/`reproduced` gap**, and **reasoning-effort (`low → max`) cost-per-task vs. accuracy slope** (including non-monotonic / diminishing returns counter-evidence!).
4. **Stage 5 (Findings Ledger)**:
   - Append verified high-signal empirical finding(s) with primary `source_ids`, counter-evidence, and falsification triggers to `data/synthesis/findings.jsonl`.
5. **Stage 6 (Canonical Merge, Replay Idempotency & CI)**:
   - `bun run merge <swebench-runId> --apply` and `bun run merge <tb-runId> --apply`
   - Verify exact **0-diff offline replay idempotency**:
     - `bun run sync swebench --offline --dry-run` → `0 added, 0 updated, 0 conflicts`
     - `bun run sync terminal-bench --offline --dry-run` → `0 added, 0 updated, 0 conflicts`
   - Remove merged `staging/<runId>` directories, run `bun run ci` (must exit `0`), and update `ROADMAP.md` (`P2.08` `[x]`) + `walkthrough.md`.

---

## Verification Plan
- Verified at original execution date (`2026-12-24`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
