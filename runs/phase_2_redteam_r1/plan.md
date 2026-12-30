# Implementation Plan — `P2-RT1` (Phase 2 Red-Team Round 1 — 10-Vector Forensic Audit & Root-Cause Hardening)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Phase / Unit**: Phase `2` · `phase_2_redteam_r1`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_phase2_revalidation.md`

## Goal Description
Remediate 7 flaws found across all 22,012 rows & 17 adapters: Terra/Skydive separation, 16 split-identity twins, SWE-bench/EEE temporal errors, Pass 4 guards, and `P2.15` Quandt-Andrews sweep.

## Locked Decisions From `grill.md`
- **Q1 (should we remediate the 7 Phase 2 flaws before)**: (Recommended) Full Root-Cause Remediation: fix all 7 flaws at their adapter/canonical/validator/econometric source (dedupe split models & fix openness, fix SWE/EEE/LiveBench/LiteLLM dates & mappings, backfill Epoch reasoning_effort/ttc_max, upgrade validator.ts Pass 4 invariants, add Quandt-Andrews sup-F & epoch-stratified saturation to P2.15, and refresh all canonical JSONL/YAML via clean offline adapter replay)
- **Q2 (we handle GPT-6.1 Terra/Skydive's release date and pre-release correction)**: (Recommended) Set openai/gpt-6.1-skydive release_date to "2026-10-26" (GPT-6.1 Terra model launch, keeping Dec 2026 Skydive rollout in summary/milestone) AND cleanly rewrite/replace the corrupted pre-release rows in data/ via fixed offline adapter code so zero buggy rows survive into v1.0.0 (preserving 0-diff offline replay across all 15 adapters)
- **Q3 (new invariants should become hard CI errors in packages/cli/src/validator.ts)**: Wait, regarding previous question: but Skydive was indeed released to public at december
- **Q4 (we separate GPT-6.1 Terra (Oct 2026) and GPT-6.1 Skydive)**: (Recommended) Split cleanly: keep Tier-1 openai/gpt-6.1-skydive on "2026-12-01" strictly as the December Skydive desktop computer-use release, and register Tier-2 openai/gpt-6.1-terra on "2026-10-26" (matching openai/gpt-6.1-terra-pro) for all Oct 2026 GPT-6.1 Terra evals, pricing, and ECI rows
- **Q5 (new invariants should become hard CI failures in packages/cli/src/validator.ts)**: (Recommended) Full Scientific Integrity Suite in validator.ts Pass 4: hard-fail on score bounds, CI containment, params_active <= params_total, pricing blended/cached math, PRISMA zero-diff arithmetic, >90d pre-release model anachronisms, AND >30d pre-benchmark-intro anachronisms (after fixing Epoch's missing-timestamp fallback)

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan — Phase 2 Comprehensive Red-Team Revalidation & Root-Cause Hardening

## Goal Description

Before entering Phase 3 (`Ring 1B`), execute a complete root-cause remediation of all **7 hidden flaws** uncovered by our 10-vector forensic audit of Phase 2 (`P2.01`–`P2.15`, `22,012` canonical rows), and mechanically lock every invariant into `packages/cli/src/validator.ts` Pass 4 so none of these defect classes can ever silently return in Phases 3–8.

```mermaid
flowchart TD
    A["1. Entity & Identity Cleanup\n- Split GPT-6.1 Terra (Oct 26) vs Skydive (Dec 1)\n- Merge 16 OpenRouter/Epoch split-identity twins\n- Fix Gemma-2/3, Mistral-Large-4, Nemotron openness"] --> B["2. Adapter Root-Cause Fixes\n- epoch-benchmarks: reasoning_effort + ttc_max + max(rel, intro)\n- swebench: Jun vs Oct Sonnet 3.5 + subset dates\n- evaleval-eee: guard -347d upstream timestamp\n- frontier-suites: LiveBench/LCB max(ver, rel) dates\n- metr, osworld, litellm-history, openrouter, hf-cards"]
    B --> C["3. Clean Offline Canonical Refresh\n- Rebuild affected canonical JSONL/YAML cleanly\n- Verify exact 0-diff offline replay across all 15 adapters"]
    C --> D["4. Validator Pass 4 Hardening\n- Score bounds & CI containment\n- params_active <= params_total\n- Pricing blended/cached math & PRISMA diff=0\n- Temporal guards (<=90d pre-release, <=30d pre-bench-intro)"]
    D --> E["5. P2.15 Econometric & Dossier Refresh\n- Quandt-Andrews sup-F sweep + Bonferroni caveat\n- Era-stratified saturation (exclude launch-saturated)\n- Dual-scope cost deflation (All-Host vs Major-Cloud)\n- Refresh dossier, milestones, findings, SPEC & CI"]
```

---

## User Review Required

> [!IMPORTANT]
> **Locked `/grill-me` Remediation Decisions Reflected Below:**
> 1. **Full Root-Cause Remediation**: Fix all 7 verified Phase 2 flaws directly in their upstream adapters, canonical registries/observations, `validator.ts`, and `ring1a-analysis.ts` (rather than patching around them in analysis queries).
> 2. **Clean Separation of `GPT-6.1 Terra` (`2026-10-26`) vs. `GPT-6.1 Skydive` (`2026-12-01`)**: Keep Tier-1 `openai/gpt-6.1-skydive` on `"2026-12-01"` strictly as OpenAI's December 2026 Skydive desktop computer-use release, and register Tier-2 `openai/gpt-6.1-terra` on `"2026-10-26"` (matching sibling `openai/gpt-6.1-terra-pro`) for all Oct 2026 `GPT-6.1 Terra` evaluations, composites, and pricing.
> 3. **Pre-Release Clean Rewrite**: Cleanly replace corrupted pre-release JSONL rows via fixed offline adapter replay so zero buggy rows survive into `v1.0.0`, while verifying exact `0`-diff offline replay across all 15 adapters afterward.
> 4. **Full Scientific Integrity Suite in `validator.ts` Pass 4**: Promote all 6 audited invariants (score bounds & CI containment, `params_active <= params_total`, pricing `blended_3to1` & cached-input math, PRISMA zero-diff arithmetic, `<= 90d` pre-release temporal guard, and `<= 30d` pre-benchmark-intro temporal guard) into hard CI errors.

---

## Proposed Changes

### Component 1 — Entity Identity Deduplication & `GPT-6.1 Terra` / `Skydive` Separation

#### [MODIFY] `data/registries/models.yaml`, `data/registries/models-tier2.jsonl`, `data/registries/aliases.yaml`
1. **Separate `GPT-6.1 Terra` vs. `GPT-6.1 Skydive`**:
   - Keep Tier-1 `openai/gpt-6.1-skydive` (`release_date: "2026-12-01"`, title updated to `"GPT-6.1 Skydive (Desktop Computer Use)"`).
   - Add Tier-2 `openai/gpt-6.1-terra` (`release_date: "2026-10-26"`, matching `openai/gpt-6.1-terra-pro`) and re-point `GPT-6.1 Terra` / `openai/gpt-6.1-terra` / `GPT-6.1 Terra (Max)` aliases and Oct 2026 `evals`/`composites`/`pricing_perf` from `openai/gpt-6.1-skydive` → `openai/gpt-6.1-terra`.
   - Update `packages/pipeline/src/adapters/epoch-models.ts` (remove the hard-coded `GPT-6.1 Terra → openai/gpt-6.1-skydive` seed override if present) and `lmarena.ts` / `terminal-bench.ts` static anchors accordingly.
2. **Consolidate `16` Confirmed Split-Identity Tier-2 Duplicates (Merging Aliases, Pricing, Evals, Composites, Compute & Sources Onto One Canonical ID)**:
   - `mistral-ai/mistral-large-4-0` → `mistral-ai/mistral-large-4` (`L1_open_weights_restricted`, `Custom-Open-Weights`, `1050B` / `52B`)
   - `nvidia/nemotron-3-ultra-550b-a55b` → `nvidia/nemotron-3-ultra` (upgrade Epoch's wrong `L2` → live HF-verified `L1_open_weights_restricted`, `openmdw-1.1`, `550B` / `55B`)
   - `nvidia/nemotron-3-super-120b-a12b` → `nvidia/nemotron-3-super` (`120B` / `12B`)
   - `amazon/ergo-1.0` → `amazon/amazon-ergo` (`L1_open_weights_restricted`, `1100B` / `55B`)
   - `alibaba-qwen/qwen3-coder` → `alibaba-qwen/qwen3-coder-480b-a35b` (`480B` / `35B`)
   - `deepseek/deepseek-chat-v3.1` → `deepseek/deepseek-v3.1`
   - `mistral-ai/mistral-small-24b-instruct-2501` → `mistral-ai/mistral-small-3`
   - `mistral-ai/mistral-small-3.1-24b-instruct` → `mistral-ai/mistral-small-3.1`
   - `mistral-ai/mistral-small-3.2-24b-instruct` → `mistral-ai/mistral-small-3.2`
   - `google-deepmind/gemma-3-27b-it` → `google-deepmind/gemma-3-27b` (`L1_open_weights_restricted`, `Gemma-Terms-of-Use`)
   - `google-deepmind/gemma-3-12b-it` → `google-deepmind/gemma-3-12b` (`L1_open_weights_restricted`, `Gemma-Terms-of-Use`)
   - `google-deepmind/gemma-3-4b-it` → `google-deepmind/gemma-3-4b` (`L1_open_weights_restricted`, `Gemma-Terms-of-Use`)
   - `google-deepmind/gemma-2-27b-it` → `google-deepmind/gemma-2-27b` (`L1_open_weights_restricted`, `Gemma-Terms-of-Use`)
   - `google-deepmind/gemma-4-26b-a4b-it` → `google-deepmind/gemma-4-26b-a4b` (`L2_open_weights_permissive`)
   - `openai/gpt-4o-mini-2024-07-18` → `openai/gpt-4o-mini`
   - `other-industry/beam-1.0-501b-a23b` → `other-industry/beam-1.0` (`501B` / `23B`)
   - *(Note: distinct variants like `gemini-3-pro-image-preview`, `gpt-5.1-codex-mini`, `grok-4-heavy`, `glm-4.5-air`, `inkling-small` are genuinely different models and remain separate.)*

---

### Component 2 — Root-Cause Fixes Across Phase 2 Ingestion Adapters (`packages/pipeline/src/adapters/`)

#### [MODIFY] `packages/pipeline/src/adapters/openrouter.ts`
- Tighten same-org canonical matching to strip trailing `-it`, `-instruct`, `-0`, `-\d+b-a\d+b`, `-24b-instruct(-\d{4})?`, and `-YYYY-MM-DD` suffixes before auto-minting new Tier-2 rows, preventing future split-identity duplicates.
- Fix `inferOpennessFromSlug`: classify `gemma-2`/`gemma-3`, `llama-3`/`llama-4`, `mistral-large-4`, `nemotron-3-ultra`, `glm-5.3`, `kimi-k3`, `minimax-m3`, and `amazon-ergo` as `L1_open_weights_restricted` (never defaulting restricted families to `L2_open_weights_permissive`).

#### [MODIFY] `packages/pipeline/src/adapters/epoch-benchmarks.ts`
- **Orthogonal `reasoning_effort` & `ttc_max` Backfill**: Map Epoch effort suffixes cleanly (`_none` → `zero_shot` + `reasoning_effort: 'none'`; `_low` → `ttc_low` + `'low'`; `_medium` → `ttc_med` + `'medium'`; `_high` → `ttc_high` + `'high'`; `_xhigh` → `ttc_high` + `'xhigh'`; `_max` → `ttc_max` + `'max'`), eliminating all `~112` ambiguous duplicate-key effort rows on `FrontierMath`, `GPQA Diamond`, and `AIME 2025`.
- **Temporal Floor for Missing `Started at`**: When an Epoch CSV row lacks an explicit `Started at` timestamp, clamp fallback `observed_at` to `max(model.release_date, benchmark.introduced_date)` (bounded by `snapshotDate`), eliminating all `422` synthetic pre-benchmark-introduction eval dates.

#### [MODIFY] `packages/pipeline/src/adapters/swebench.ts`
- Fix `Claude 3.5 Sonnet` (`2024-06-20`) mapping so submissions dated `< 2024-10-22` resolve strictly to Tier-1 `anthropic/claude-3.5-sonnet-2024-06` (fixing the `4` `-124d` wrong-checkpoint rows).
- For subset back-scoring on `swe-bench-verified` (`2024-08-13`) and `swe-bench-lite` (`2024-04-02`), clamp `observed_at` to `max(submissionDate, splitIntroducedDate)` so subset evaluations cannot precede subset creation.

#### [MODIFY] `packages/pipeline/src/adapters/evaleval-eee.ts`
- Add model-release temporal sanity guard: if `evaluation_timestamp < model.release_date - 30 days` (catching the `3` `alibaba-qwen/qwen3-max` `tau-bench` rows carrying bogus `"2024-09-23"` `-347d` upstream timestamps), fall back to `retrieved_timestamp → snapshotDate`.

#### [MODIFY] `packages/pipeline/src/adapters/frontier-suites.ts`
- For both `LiveBench` (`71` early rows, up to `-178d`) and `LiveCodeBench` (`14` early rows, up to `-170d`), compute `observed_at = min(snapshotDate, max(suiteVersionDate, model.release_date))`, cleanly distinguishing `benchmark_version` (the question cutoff date) from `observed_at` (when a newer model was evaluated against that version).

#### [MODIFY] `packages/pipeline/src/adapters/metr.ts` & `osworld.ts` & `litellm-history.ts` & `hf-cards.ts`
- **`metr.ts`**: Use actual run timestamp from `runs.jsonl` if present, otherwise `max(model.release_date, '2024-11-22')` for `RE-Bench` (eliminating all `21` pre-2024 `RE-Bench` dates like `GPT-2` dated `2019-11-05`).
- **`osworld.ts`**: Inspect and fix the single `-96d` self-reported row (`src-osworld-self-reported-2026-12-24`).
- **`litellm-history.ts`**: Fix the `2` pre-release moving-pointer pricing dates (`gemini-1.5-pro-may-2024` `-45d` on `2024-03-30` → `google-deepmind/gemini-1.5-pro`; `gemini-omni-1.1-flash` `-35d` on `2026-09-30` skipped/re-anchored).
- **`hf-cards.ts`**: Point the 3 consolidated HF targets (`mistral-ai/mistral-large-4`, `nvidia/nemotron-3-ultra`, `google-deepmind/gemma-3-27b`) to their canonical post-merge IDs (updating `src-hf-card-*` metadata & alias links cleanly).

---

### Component 3 — Hardening `validator.ts` Pass 4 Scientific Integrity Suite

#### [MODIFY] `packages/cli/src/validator.ts` & `packages/cli/test/pipeline.test.ts`
Add **6 mechanical Pass 4 hard-fail invariants** (alongside the existing Pass 4 `full_markdown_snapshot` disk SHA-256 guard):
1. **Eval Bounds & CI Containment**: `score >= benchmark.scale_min` and (if `scale_max !== null`) `score <= benchmark.scale_max`; when both `ci_low` and `ci_high` are non-null, enforce `ci_low <= ci_high` and `ci_low - 0.05 <= score <= ci_high + 0.05`.
2. **Model Active vs. Total Parameters**: Across `models` and `models_tier2`, enforce `params_active_b <= params_total_b * 1.001` when both non-null.
3. **Pricing Formula & Cache Sanity**: On `pricing_perf`, enforce `|blended_3to1_usd - (0.75 * in + 0.25 * out)| <= 0.01` when all 3 are non-null, and `price_cached_input <= price_input + 0.001`.
4. **PRISMA Zero-Diff Accounting**: On `prisma_logs`, enforce `n_identified - n_deduplicated === n_screened` and `n_screened - sum(Object.values(n_excluded_by_reason)) === n_included`.
5. **Temporal Model Release Guard**: On `evals` and `pricing_perf`, hard-fail if `observed_at` precedes `model.release_date` by **more than `90` days** (permits legitimate `<= 90d` pre-GA beta/preview evals like `grok-3-mini-beta` while mechanically blocking wrong-checkpoint mappings and bogus upstream timestamps).
6. **Temporal Benchmark Introduction Guard**: On `evals`, hard-fail if `observed_at` precedes `benchmark.introduced_date` by **more than `30` days** (permits pre-publication paper drafts while blocking retroactive release-date fallback pollution).

Add unit tests in `packages/cli/test/pipeline.test.ts` asserting each of the 6 guards rejects injected invalid rows cleanly.

---

### Component 4 — `P2.15` Econometric & Dossier Refinements

#### [MODIFY] `packages/cli/src/ring1a-analysis.ts` & `packages/cli/test/ring1a-analysis.test.ts`
1. **Quandt-Andrews Sup-F Breakpoint Sweep (`quandtAndrewsSweep`)**: Scan EVERY candidate breakpoint (`3 <= idx <= n - 3`) across the closed ECI frontier, returning the ranked sup-F profile (`supF` peak at `2024-05-13` `GPT-4o`, `Claude 3.5 Sonnet`, and `2024-09-12` `o1-mini`) alongside a **Bonferroni-corrected sup-F upper bound (`p_bonf = min(1, m * p)`)** so we never overstate naive single-date Chow significance or over-attribute Q2 2024 acceleration solely to `o1`.
2. **Era-Stratified Benchmark Saturation**: Separate `alreadySaturatedAtLaunch (halfLifeMonths <= 1.0)` from genuine post-launch saturation half-lives, and report era-stratified medians (`2018–2022` vs. `2023–2024` vs. `2025–2026`).
3. **Dual-Scope Cost-for-Constant-Capability**: Report BOTH **All-Host Live Floor** (`OpenRouter` / `Models.dev` / `LiteLLM`) AND **First-Party / Major-Cloud Floor** (excluding ultra-discounted single-aggregator outliers) side-by-side, harmonizing `P2.06` (`652×`) and `P2.15` (`865.8×`).
4. **Effort-Ladder Upgrade**: Leverage backfilled `reasoning_effort` (`low → medium → high → xhigh → max`) across `Epoch FrontierMath` and `GPQA Diamond`.

#### [MODIFY] `content/eras/epoch-0-to-4-validation.md`, `data/observations/milestones.jsonl`, `data/synthesis/findings.jsonl`, `SPEC.md`, `AGENTS.md`
- Re-run `bun run analyze:ring1a --json` on the freshly cleaned & validated database and update every number in [epoch-0-to-4-validation.md](content/eras/epoch-0-to-4-validation.md), [milestones.jsonl](data/observations/milestones.jsonl) (`ms-2024-09-o1-epoch4-structural-break` + `ms-2026-12-wave3-skydive-vs-frontierrsi-asymmetry`), [findings.jsonl](data/synthesis/findings.jsonl) (`P2.06` & `P2.15` cost reconciliation + Q2–Q3 2024 sup-F profile), [SPEC.md](SPEC.md) (`v1.3.2-spec`), and [AGENTS.md](AGENTS.md) (documenting the verified Phase 2 audit invariants).

---

## Verification Plan

### Automated Tests
1. **Clean Offline Replay Across All `15` Phase 2 Adapters**: Run `bun run sync <adapter> --offline --dry-run` on EVERY registered adapter (`epoch-models`, `epoch-benchmarks`, `openrouter`, `models-dev`, `litellm-history`, `lmarena`, `swebench`, `terminal-bench`, `arc-prize`, `osworld`, `browsergym-leaderboard`, `screenspot-pro`, `metr-horizon`, `evaleval-eee`, `frontier-suites`, `hf-cards`, `arxiv`) — **ALL `17` adapters MUST report `0` added, `0` updated, `0` conflicts, `0` schema errors!**
2. **Full CI Gate**: `bun run format && bun run ci` (`typecheck`, `lint`, `bun test` incl. all new Pass 4 & sup-F tests, hardened `validate`, `build:db`, `export:parquet`) — MUST exit `0`.
3. **Zero-Anomaly Re-Audit**: Re-run our 10-vector forensic SQLite probe confirming: `0` split-identity duplicate pairs, `0` wrong-checkpoint/time-travel evals (`>90d` pre-release or `>30d` pre-bench-intro), `0` ambiguous Epoch effort duplicates, `0` PRISMA diffs, `0` CI/scale/pricing errors, and `staging/` empty.

---

## Verification Plan
- Verified at original execution date (`2026-12-24`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
