# Implementation Plan — `P2-RT2` (Phase 2 Red-Team Round 2 — Deep Scientific & Data Remediation (Rounds 2–5))

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-25`
- **Phase / Unit**: Phase `2` · `phase_2_redteam_r2`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_phase2_revalidation_round2.md`

## Goal Description
Fix METR anchor-date artifact, retroactive EEE saturation inflation, 14 residual twins, 102 `<N>B` param backfills, corrupt LiteLLM pricing, Pass 4f/4g guards, and Rounds 3–5 oracle-feedback cleanup.

## Locked Decisions From `grill.md`
- **Q1 (Derived from approved P2-RT2 plan artifact (0 interactive askquestion)**: (Recommended) Execute the full approved specification covering User Review Required (packages/cli/src/ring1a-analysis.ts, content/eras/epoch-0-to-4-validation.md, data/synthesis/findings.jsonl)
- **Q2 (Derived from approved P2-RT2 plan artifact: enforce full verification)**: (Recommended) Enforce deterministic unit tests, validator invariants, and full bun run ci before closing P2-RT2

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan — Phase 2 Round-2 Deep Scientific & Data Remediation

## Goal Description

Remediate all **8 genuine hidden flaws** surfaced by our second-pass 10-vector adversarial audit of Phase 2 (`P2.01`–`P2.15`, `22,037` rows), correcting **3 major scientific errors** in [ring1a-analysis.ts](packages/cli/src/ring1a-analysis.ts) / [epoch-0-to-4-validation.md](content/eras/epoch-0-to-4-validation.md) / [findings.jsonl](data/synthesis/findings.jsonl), consolidating **`14` residual split-identity model groups** (`15` duplicate Tier-2 rows, recovering `Kimi K2`, `Mistral Large 4`, and `Qwen3-235B` into the `compute × ECI` regression), eliminating corrupt upstream pricing & `QwQ-32B-Preview` conflation, extending Pass 4 validation to `composites` and `compute`, and resynchronizing PRISMA screening counts — while preserving exact **`0`-diff offline replay across all `17 / 17` Phase 2 adapters**.

```mermaid
flowchart TD
    A["1. Split-Identity & Param Backfill\n- Consolidate 14 residual twin groups (15 rows)\n- Backfill explicit <N>B params (105 open models)\n- Preserve non-null params in epoch-models"] --> B["2. Adapter Root-Cause Fixes\n- epoch-benchmarks + openrouter: inferParamsFromModelName\n- litellm-history: exclude $125/M pplx-70b & swapped command-r7b\n- lmarena: block QwQ-32B-Preview -> QwQ-32B (-66d)\n- Static maps: frontier-suites, arc-prize, evaleval-eee, hf-cards, models-dev"]
    B --> C["3. Clean Offline Replay & PRISMA Sync\n- Clean canonical cleanup + 17-adapter offline replay\n- Rename qwen3-235b-a22b-2507 open-card cleanly\n- Reconcile PRISMA n_included counts with live DB\n- Assert 17/17 exact 0-diff offline replay"]
    C --> D["4. Validator Pass 4f & 4g Hardening\n- Pass 4f: composites bounds, CI containment & temporal guard\n- Pass 4g: compute monotonic FLOP bounds (low<=mid<=high)\n- Regression unit tests in pipeline.test.ts"]
    D --> E["5. Ring 1A Econometric & Dossier Corrections\n- METR horizons sorted/fitted on cp.observed_at (v1.0 p=0.39 smooth!)\n- Lag 2 fixed via backfilled Gemma-4-31B & Qwen-3.8-27B\n- Benchmark saturation on max(intro, model.release_date)\n- Add Durbin-Watson + Quarterly non-running-max Quandt-Andrews\n- Refresh dossier, findings, milestones, SPEC v1.3.3 & AGENTS"]
```

---

## User Review Required

> [!IMPORTANT]
> **Key Scientific Revisions Entering Canonical Dossiers & `findings.jsonl`:**
> 1. **METR `v1.0` `p50` Correction**: Fitting METR horizons on METR's own publication anchor dates (`cp.observed_at`, restoring the `2022-03-15` `gpt-3.5-turbo-instruct` proxy point that `m.release_date` silently dropped) changes `METR v1.0 p50` from an artifactual `p = 0.0047` break to a **smooth ~169-day exponential (`186.5d → 145.7d`, $F = 1.02, p = 0.392$, $R^2 = 0.9695$)**. We will state transparently that the statistically significant METR break holds only on `v1.1` (`222.6d → 105.4d, p = 3.38×10⁻⁴`), which also reflects the `v1.0 → v1.1` Inspect/suite scissor shift, while `Epoch ECI` independently sustains the Q2–Q3 2024 acceleration (`p_bonf <= 7.44×10⁻⁶`).
> 2. **Lag 2 Consumer-GPU Correction**: Backfilling explicit `<N>B` parameter sizes from model names/metadata onto `105` open-weight models fixes `ECI >= 145` (`Gemma 4 31B`, `2026-04-02`: Lag 2 = **`+4.8 mo`**, total **`11.5 mo`** instead of overstated `+12.5 / 19.2 mo`), `ECI >= 150` (`Qwen 3.8 27B`, `2026-08-14`: Lag 2 = **`+4.2 mo`**, total **`12.2 mo`** instead of `+7.5 / 15.4 mo`), and `ECI >= 125` 128GB prosumer (`Llama 3.1 70B`: **`+0.0 mo`**).
> 3. **Benchmark Saturation Crossing Date Correction**: Computing saturation crossing dates via `max(benchmark.introduced_date, model.release_date)` (bounded by `observed_at` for pre-GA evaluations) removes `+10` to `+29` months of retroactive `EvalEval EEE` 2026-run inflation on `PIQA`, `WinoGrande`, `OpenBookQA`, `MATH`, and `HumanEval`, while documenting explicitly that 2018–2021 pre-GPT-4 suites remain upper bounds where early-model scores are absent.
> 4. **Keeping `other-industry/*` Canonical IDs Stable**: For the `9` early `P2.02` Tier-2 models whose `org_id` was later refined (`databricks`, `stepfun`, `upstage`, `perplexity`, etc.), we keep their existing stable `id`s (avoiding unnecessary churn on historical compute/pricing keys) while documenting the provenance note cleanly.

---

## Proposed Changes

### Component 1 — Residual Split-Identity Consolidation (`14` Groups / `15` Duplicate Rows) & Parameter Backfill

#### [MODIFY] `data/registries/models-tier2.jsonl`, `data/registries/aliases.yaml`, `data/observations/{evals,composites,pricing-perf,compute,sources}.jsonl`, `content/sources/open-cards/`
Consolidate all `14` verified same-date/split-identity groups onto single surviving canonical IDs (merging non-null `context_window_tokens`, `params_total_b`, `params_active_b`, `openness_level`, `license_spdx`, and `primary_source_ids`):

| Duplicate Tier-2 ID(s) Removed | Surviving Canonical ID | Key Scientific Recovery |
| :--- | :--- | :--- |
| `mistral-ai/mistral-large-4-preview` | `mistral-ai/mistral-large-4` | Rejoins `ECI 152.47` + `17` evals with `1050B` & `1.24e25` FLOPs compute (`compute × ECI`) |
| `moonshot-ai/kimi-k2-jul-2025` | `moonshot-ai/kimi-k2` | Rejoins `ECI 140.45` + `6` evals with `1000B` & `2.98e24` FLOPs / `15.5T` compute (`compute × ECI`) |
| `alibaba-qwen/qwen3-235b-a22b-2507` + `alibaba-qwen/qwen3-235b-a22b-instruct-jul-2025` | `alibaba-qwen/qwen3-235b-a22b-jul-2025` | Resolves triple-split; rejoins `ECI 138.35` + `19` evals + `18` comp + `13` price + HF Apache-2.0 card with `235B` & `4.75e24` FLOPs / `36T` compute (`compute × ECI`) |
| `openai/gpt-4o-2024-08-06` | `openai/gpt-4o-aug-2024` | Merges `128k` context & OpenRouter/Models.dev pricing onto Epoch/LMArena canonical ID |
| `openai/gpt-4o-2024-11-20` | `openai/gpt-4o-nov-2024` | Merges `128k` context & OpenRouter/Models.dev pricing onto Epoch/LMArena canonical ID |
| `deepseek/deepseek-r1-0528` | `deepseek/deepseek-r1-may-2025` | Merges `163k` context, `17` pricing rows & `2` evals onto `671B` Epoch/LMArena ID |
| `deepseek/deepseek-chat-v3-0324` | `deepseek/deepseek-v3-mar-2025` | Merges `163k` context & `7` OpenRouter/Models.dev pricing rows onto `671B` Epoch ID |
| `google-deepmind/gemini-2.5-pro-preview` | `google-deepmind/gemini-2.5-pro-jun-2025` | Merges `1M` context, `6` evals & `8` pricing rows onto June 2025 GA/06-05 checkpoint |
| `mistral-ai/mistral-large-2-jul-2024` | `mistral-ai/mistral-large-2` | Un-orphans `123B` Epoch model (`+6` evals, `+31` comp, `+8` price) |
| `alibaba-qwen/qwen3-30b-a3b-instruct-2507` | `alibaba-qwen/qwen3-30b-a3b-instruct-jul-2025` | Merges `262k` context, `18` LMArena comp & `6` pricing rows onto Epoch ECI ID |
| `google-deepmind/gemini-3.0-flash-lite` | `google-deepmind/gemini-3.1-flash-lite` | Removes zero-row `2026-03-03` Epoch-notable duplicate of `Gemini 3.1 Flash-Lite` |
| `amazon/nova-pro-v1` | `amazon/amazon-nova-pro` | Un-orphans `Amazon Nova Pro` (`+25` evals, `+1` price, `300k` context) |
| `openai/gpt-5.4-image-2` | `openai/gpt-image-2` | Merges `2026-04-21` image duplicate (`272k` context + pricing) |
| `google-deepmind/gemini-3-pro-image-preview` | `google-deepmind/gemini-3-pro-image-nano-banana-pro` | Merges `2025-11-20` Nano Banana Pro duplicate (`65k` context + pricing) |

- Replace `content/sources/open-cards/alibaba-qwen-qwen3-235b-a22b-2507.md` with `content/sources/open-cards/alibaba-qwen-qwen3-235b-a22b-jul-2025.md` via clean `hf-cards` offline replay so Pass 4 disk SHA-256 passes cleanly.

---

### Component 2 — Adapter Root-Cause Fixes (`packages/pipeline/src/adapters/`)

#### [MODIFY] `packages/pipeline/src/adapters/epoch-benchmarks.ts` & `packages/pipeline/src/adapters/openrouter.ts` & `packages/pipeline/src/adapters/epoch-models.ts`
- **Deterministic Explicit Parameter Extraction (`inferParamsFromModelName`)**: Extract explicit `<N>B-A<M>B` (`total = N, active = M`) and dense `<N>B` (`total = N, active = N`, keeping `active = null` when name contains `moe` or `\dx`) whenever `params_total_b` is `null` in `epoch-benchmarks.ts` and `openrouter.ts`, and preserve non-null `params_total_b`/`params_active_b` in `epoch-models.ts` (alongside `context_window_tokens` and verified SPDX licenses) so `epoch-models` never wipes enriched parameter counts on replay.
- **Canonical Matching Hardening**:
  - In `openrouter.ts`: normalize `YYYY-MM-DD` / `MMDD` / `2507` / `-preview` / `-v1` suffixes cleanly against existing Epoch `mon-YYYY` models (`gpt-4o-aug-2024`, `gpt-4o-nov-2024`, `deepseek-r1-may-2025`, `deepseek-v3-mar-2025`, `gemini-2.5-pro-jun-2025`, `qwen3-235b-a22b-jul-2025`, `qwen3-30b-a3b-instruct-jul-2025`, `amazon-nova-pro`) so OpenRouter never re-mints split duplicates.
  - In `epoch-models.ts`: preserve existing `aliases.yaml` links for `Gemini 3.0 Flash-lite → google-deepmind/gemini-3.1-flash-lite` cleanly without re-creating `gemini-3.0-flash-lite`.

#### [MODIFY] `packages/pipeline/src/adapters/litellm-history.ts`
- Add `6` verified corrupt upstream entries to `UPSTREAM_KNOWN_CORRUPT_ENTRIES` (excluded cleanly under PRISMA `corrupt_upstream_price`, never fabricating corrected numbers):
  - `'2023-Q4|perplexity|perplexity/pplx-70b-online'` (`$125.00/M` per-request typo vs. `$0.70/M` actual)
  - `'2025-Q1|cohere|command-r7b-12-2024'` through `'2026-Q1|cohere|command-r7b-12-2024'` (`5` quarters with swapped input `$0.15/M` / output `$0.0375/M`)
- Update static anchor `'mistral:mistral-large-2407': 'mistral-ai/mistral-large-2'`.

#### [MODIFY] `packages/pipeline/src/adapters/lmarena.ts`
- Update static anchor `'mistral-ai:mistral-large-2407': 'mistral-ai/mistral-large-2'`.
- Add a temporal release guard (`observedAt < model.release_date - 45d` skipped as `unmapped_provider_sku` without emitting a static alias) AND explicitly skip `qwq-32b-preview` (`Nov 2024`) from matching final `alibaba-qwen/qwq-32b` (`Mar 2025`), eliminating all `3` `-66d` wrong-checkpoint LMArena rows cleanly.

#### [MODIFY] `packages/pipeline/src/adapters/{frontier-suites,arc-prize,evaleval-eee,hf-cards}.ts`
- Update the `5` static-map references to the consolidated canonical IDs:
  - `frontier-suites.ts`: `'deepseek-r1-0528' → 'deepseek/deepseek-r1-may-2025'`, `'amazon.nova-pro-v1:0' → 'amazon/amazon-nova-pro'`.
  - `arc-prize.ts`: `'alibaba-qwen:qwen3-235b-a22b-instruct' → 'alibaba-qwen/qwen3-235b-a22b-jul-2025'`.
  - `evaleval-eee.ts`: `'amazon:nova-pro' → 'amazon/amazon-nova-pro'`.
  - `hf-cards.ts`: `{ canonicalModelId: 'alibaba-qwen/qwen3-235b-a22b-jul-2025', hfRepoId: 'Qwen/Qwen3-235B-A22B-Instruct-2507' }`.

---

### Component 3 — Validator Pass 4f & 4g Hardening (`packages/cli/src/validator.ts`)

#### [MODIFY] `packages/cli/src/validator.ts` & `packages/cli/test/pipeline.test.ts`
Add **2 new Pass 4 scientific-integrity passes** alongside Pass 4a–4e:
1. **Pass 4f (`composites` Integrity)**:
   - Enforce CI containment when both bounds non-null: `ci_low <= ci_high + 1e-6` and `ci_low - 0.1 <= value <= ci_high + 0.1`.
   - Enforce `vote_count > 0` when non-null.
   - Enforce sane index value ranges (`epoch_eci ∈ [0, 300]`, `lmarena_* ∈ [400, 2600]`, `metr_horizon_* > 0`).
   - Enforce temporal release guard (`observed_at >= model.release_date - 90d`) across `epoch_eci` and `lmarena_*` (documenting `metr_horizon_*`'s explicit historical proxy release dates separately).
2. **Pass 4g (`compute` Monotonic FLOP Bounds)**:
   - Enforce `training_flops_low <= training_flops_mid * 1.001`, `training_flops_mid <= training_flops_high * 1.001`, and `training_flops_low <= training_flops_high * 1.001`.
- Add dedicated Pass 4f & 4g negative regression assertions in `packages/cli/test/pipeline.test.ts`.

---

### Component 4 — `ring1a-analysis.ts` Scientific Corrections & Dossier/Findings/PRISMA Refresh

#### [MODIFY] `packages/cli/src/ring1a-analysis.ts`, `packages/cli/src/index.ts`, `packages/cli/test/ring1a-analysis.test.ts`
1. **METR Anchor Date Alignment**: Order and regress `metr_horizon_50` / `metr_horizon_80` (`v1.0` & `v1.1`) on `cp.observed_at` (METR's official benchmark publication dates, restoring `2022-03-15` `gpt-3.5-turbo-instruct` proxy so `v1.0 p50` reflects its true smooth ~169-day exponential with $p = 0.392$).
2. **Benchmark Saturation Crossing Date**: Compute `crossingDate` per eval as `max(benchmark.introduced_date, model.release_date)` (or `observed_at` when `observed_at < model.release_date` for pre-GA testing), eliminating retroactive 2025–2026 EEE harness-run inflation on 2018–2023 benchmarks.
3. **Non-Running-Max Sensitivity Metrics**: Expose `eciFrontierDurbinWatson` (residual autocorrelation diagnostic) and `eciQuarterlyClosedQuandtAndrews` (non-running-max quarterly sup-F sweep) directly on `Ring1aAnalysisReport.epochDiscontinuities`.
4. **Updated `compute × ECI` & Lag 2**: Automatically incorporates the `3` recovered `compute × ECI` models (`Kimi K2`, `Mistral Large 4`, `Qwen3-235B`, raising `n = 52 → 55`) and `105` backfilled open-weight parameter counts (`Gemma 4 31B`, `Qwen 3.8 27B`, `Llama 3.1 70B`, etc.).

#### [MODIFY] `content/eras/epoch-0-to-4-validation.md`, `data/observations/milestones.jsonl`, `data/synthesis/findings.jsonl`, `data/audits/prisma-logs.jsonl`, `SPEC.md`, `AGENTS.md`
- Reconcile `prisma-logs.jsonl` (`openrouter`, `litellm-history`, `lmarena`, etc.) to exact live deterministic counts (zero PRISMA diff, Pass 4e verified).
- Re-run `bun run analyze:ring1a --json` and refresh EVERY affected table, statistical figure, and steelmanned caveat across [epoch-0-to-4-validation.md](content/eras/epoch-0-to-4-validation.md), [milestones.jsonl](data/observations/milestones.jsonl), [findings.jsonl](data/synthesis/findings.jsonl) (`find-epoch4-eci-structural-break-and-4factor-growth-2026` & `find-three-stage-proliferation-lag-u-curve-2026`), [SPEC.md](SPEC.md) (`v1.3.3-spec`), and [AGENTS.md](AGENTS.md).

---

## Verification Plan

### Automated Tests
1. **Exact `0`-Diff Offline Replay Across All `17 / 17` Phase 2 Adapters**: Run `runAdapter(..., { mode: 'offline', dryRun: true })` across every registered adapter confirming `0` added, `0` updated, `0` conflicts, `0` schema errors.
2. **Full CI Gate**: `bun run format && bun run ci` (`0` warnings, `0` errors across `typecheck`, `lint`, `bun test` incl. new Pass 4f/4g & Ring 1A tests, hardened `validate`, `build:db`, `export:parquet`).
3. **Round-2 Adversarial Zero-Anomaly Re-Audit**: Re-run the full 10-vector forensic probe confirming:
   - `0` residual same-date split-identity duplicates across `models ∪ models_tier2`
   - `0` open-weight ECI models with explicit `<N>B` in name still having `params_total_b: null`
   - `0` `composites` CI/bounds/temporal (`lmarena`/`epoch_eci`) anomalies and `0` `compute` inverted FLOP bounds
   - `0` corrupt `$125/M` `pplx-70b-online` or swapped `command-r7b` pricing rows
   - Exact PRISMA `n_included` alignment with live canonical counts & `staging/` empty.

---

## Verification Plan
- Verified at original execution date (`2026-12-25`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
