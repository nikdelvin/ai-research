# Implementation Plan — `P2.15` (Validate Epochs 0–4 Discontinuities, 4-Factor Growth, 3-Stage Proliferation Lag & Biological Efficiency Baseline)

- **Provenance**: `Retrospective Reconstruction (2026-12-30)`
- **Original Execution Date**: `2026-12-24`
- **Phase / Unit**: Phase `2` · `phase_2_step_15`
- **Source**: Interactive session `sess-87a5d0876d7e` & `implementation_plan_p2_15.md`

## Goal Description
Query all Ring 1A data in SQLite; inspect real scaling slopes, RLVR/test-time-compute inflection vs. cost-per-task, Closed → Open-Weight → Consumer-Hardware lag curves, Academic vs. Industry share drop, and Biological ~20W/token efficiency gap. Record anomalies and refine `SPEC.md` if evidence surprises us.

## Locked Decisions From `grill.md`
- **Q1 (we compute and verify the quantitative statistics for P2.15)**: (Recommended) Add a deterministic TS analyzer (packages/cli/src/ring1a-analysis.ts + `bun run analyze:ring1a` + math unit tests) so every slope, Chow structural-break F-test, 4-factor regression, proliferation lag, and bio-efficiency ratio in the dossier is 100% reproducible from SQLite
- **Q2 (P2.15 operationalize Lag 2 (Consumer Hardware) and the Biological)**: (Recommended) Measure Lag 2 across two explicit total-parameter 4-bit envelopes (Consumer 24-32GB GPU <=36B total params AND Prosumer 128GB unified-memory <=125B total params, excluding >=400B MoEs), without fabricating Tier-2 consumer_hw_runnable_date; derive Biological ratios from exact training tokens/MW in compute.jsonl plus transparent first-principles Joules/task bounds (low/mid/high) from measured evals inference_tokens_per_task vs. 20W human METR task time
- **Q3 (P2.15 handle Stage 5 hypothesis refinements across SPEC.md and)**: (Recommended) Keep the 5 canonical era_ids intact in eras.yaml (noting Epoch 4A RLVR vs. 4B Agentic/Computer Use in SPEC.md & the dossier), refine contradicted priors in SPEC.md (v1.3.1-spec) & data/synthesis/mechanisms.yaml (updating the 2-6mo lag prior to the audited 4.3-8.0mo U-curve), populate ~25-30 primary-source-cited rows in milestones.jsonl, and append 2-3 non-duplicative capstone Ring 1A findings to data/synthesis/findings.jsonl

---

## Original Approved Plan Artifact (Sanitized Verbatim Record)

### Implementation Plan — Step `P2.15`: Ring 1A Empirical Theory Validation (Epochs 0–4, 4-Factor Growth, 3-Stage Proliferation Lag & Biological Efficiency Baseline)

## Goal Description

Execute atomic step **`P2.15`** (`[THEORY]`), closing **Phase 2 / Ring 1A** (`15 / 15` steps, `17 / 114` total). This step synthesizes and empirically stress-tests all **21,981** canonical records gathered across `P2.01`–`P2.14` (`1,236` models, `8,226` evals, `5,197` composites, `2,507` pricing points, `544` training compute records, `127` primary sources, `10` academic-share rows, `4` real-world RCTs) to test our core Ring 1A hypotheses in `SPEC.md` Sections 1, 2, and 6:

1. **Epoch 0–4 Discontinuities & Structural Breaks**: Statistically test whether the Epoch 3 → Epoch 4 RLVR/TTC shift (`2024-09-12`) altered the latent capability slope (Epoch ECI & METR Time Horizons) vs. smooth trend continuation, and inspect whether `2025–2026` splits Epoch 4 into `4A (RLVR Reasoning)` vs. `4B (Long-Horizon Agents & Computer Use)`.
2. **4-Factor Growth Accounting ($C_{\text{train}} \times A_{\text{algo}} \times D_{\text{eff}} \times C_{\text{test-time}}$)**: Quantify pre-training FLOP/token slopes (`2017–2026`), run a matched cross-sectional log-linear decomposition on `compute × epoch_eci` (`n = 52`), and isolate within-model test-time compute (`C_test-time`) vs. solved-task USD cost (`ARC-AGI-1/2/3`, `Terminal-Bench`, `FrontierMath`, `LiteLLM × ECI` deflation).
3. **3-Stage Proliferation Lag (`Closed → Open-Weight → Local Consumer Hardware`)**: Measure exact `Lag 1` and dual-envelope `Lag 2` curves in months across `ECI 115–160`, reconciling open-weight capability lag against late-2026 custom-license retrenchment (`P2.14`) and MoE total-VRAM barriers.
4. **Academic vs. Industry Frontier Collapse & Citation Asymmetry**: Synthesize Epoch pure-academic share (`34.55% → 0.00%`), compute-FLOP opacity (`80% → 25%`), and OpenAlex `15×–32×` industrial-vs-`L4`-open-science citation velocity asymmetry.
5. **Biological Efficiency Baseline (~20W / 100M–1B Linguistic Tokens)**: Benchmark empirical training tokens (`50T`), training cluster power (`232.7 MW`), and first-principles `Terminal-Bench` multi-turn inference energy (`160K–83.2M` tokens/task) against the human brain power/sample envelope.
6. **Measurement Validity, Benchmark Saturation Half-Life & Ecological Reality**: Cross-check benchmark saturation half-lives and summarize the Ring 1A measurement-validity stack (`LMArena` style drift, scaffold & self-report inflation, `EEE` cross-harness cliffs, `LiveCodeBench` DiD contamination, `METR` `p50/p80` cliff, OSS Dev RCT paradox, `FrontierRSI` post-train stall).

---

## User Review Required

> [!IMPORTANT]
> **Locked `/grill-me` Design Decisions Reflected Below:**
> 1. **Reproducible Bun/TS Analysis Engine**: Build a zero-dep deterministic SQLite analyzer ([ring1a-analysis.ts](packages/cli/src/ring1a-analysis.ts)) wired to `bun run analyze:ring1a [--json]` with unit-tested math helpers (OLS, multiple regression, Chow structural-break F-test + exact incomplete-beta p-values, lag calculators), ensuring every number in `content/eras/epoch-0-to-4-validation.md` is 100% reproducible from `dist/ai-research.sqlite`.
> 2. **Dual Consumer-Hardware Envelopes & Transparent Bio-Energy Bounds**: Measure Lag 2 using two explicit 4-bit total-parameter envelopes (**Consumer 24–32 GB GPU `<= 36B` total params** and **Prosumer 128 GB unified-memory `<= 125B` total params**, explicitly excluding `>= 400B` MoEs regardless of small active parameters) without fabricating Tier-2 `consumer_hw_runnable_date` values. Derive Biological ratios from exact `compute.jsonl` training tokens/MW plus transparent first-principles low/mid/high Joules/task bounds from `165` measured `Terminal-Bench` token-count runs vs. `20W` human task time.
> 3. **Stage 5 Empirical Refinements (Preserving Canonical `era_id` Stability)**: Keep the 5 canonical `era_id`s in `data/registries/eras.yaml` intact (noting `Epoch 4A` RLVR vs. `Epoch 4B` Agents/Computer Use in `SPEC.md` and the dossier), refine empirically contradicted priors in `SPEC.md` (`v1.3.1-spec`) and `data/synthesis/mechanisms.yaml` (`mech-open-weight-proliferation-security-asymmetry` updating the `2–6` mo lag prior to the audited `4.3–8.0` mo U-curve), populate `~28` primary-source-cited milestones in `data/observations/milestones.jsonl`, and append `3` non-duplicative Ring 1A capstone findings to `data/synthesis/findings.jsonl`.

```mermaid
flowchart LR
    DB["dist/ai-research.sqlite\n(21,981 canonical rows)"] --> AN["packages/cli/src/ring1a-analysis.ts\n(bun run analyze:ring1a)"]
    AN --> TEST["packages/cli/test/ring1a-analysis.test.ts\n(OLS, Chow F, Lag, Bio-Energy tests)"]
    AN --> DOSSIER["content/eras/epoch-0-to-4-validation.md\n(6-Pillar Theory Validation Dossier)"]
    AN --> REFINE["Stage 5 Canonical Updates\n- data/observations/milestones.jsonl (~28 rows)\n- data/synthesis/findings.jsonl (+3 capstone)\n- data/synthesis/mechanisms.yaml (Lag 1 U-curve)\n- SPEC.md (v1.3.1-spec calibration notes)"]
    REFINE --> CI["bun run ci (0 errors)\nPhase 2 Complete: 15 / 15"]
```

---

## Proposed Changes

### Component 1 — Deterministic Ring 1A SQLite Statistical Analyzer & CLI (`packages/cli/`)

#### [NEW] `packages/cli/src/ring1a-analysis.ts`
Read-only statistical engine reading `dist/ai-research.sqlite` (`new Database(dbPath, { readonly: true })`) with pure-TS, zero-dependency mathematical primitives and structured JSON output (`Ring1aAnalysisReport`):

- **Pure-TS Statistical Primitives (exported for unit tests)**:
  - `fitSimpleOls(xs, ys)` → `{ n, slope, intercept, r2, rss, seSlope }`.
  - `fitMultipleOls(X, y)` → Gauss-Jordan normal-equations solver `(X'X)^-1 X'y` returning `{ n, k, beta, se, tStats, r2, adjR2, rss }`.
  - `chowStructuralBreakTest(xs, ys, splitX)` → splits into `x < splitX` and `x >= splitX`, fits pooled vs. two-segment OLS, computes exact Chow $F = \frac{(RSS_p - RSS_1 - RSS_2)/2}{(RSS_1 + RSS_2)/(n - 4)}$, and computes exact upper-tail p-value via regularized incomplete beta $I_{d_2/(d_2 + d_1 F)}(d_2/2, d_1/2)$ (Lanczos `logGamma` + Lentz continued fraction).
  - `computeProliferationLags(rows, thresholds)` → strict total-parameter 4-bit envelopes (`<= 36B` consumer GPU, `<= 125B` prosumer unified RAM; excludes `params_total_b === null` or `> envelope` so `671B–2,800B` MoEs are never misclassified as local consumer hardware).
- **Seven Audited Analytical Sections**:
  1. **Epoch 0–4 Structural Breaks**:
     - Strict running-max frontier `epoch_eci` record-setters (`2023-03-14` `gpt-4-0314` → `2026-12-21` `gpt-ada`), pre- vs. post-`2024-09-12` (`o1`) piecewise OLS slopes + Chow F-test, plus `2025-Q3 → 2026-Q4` late-frontier velocity check.
     - `METR Time Horizon` `v1.0` & `v1.1` log-linear doubling times (`p50` and `p80`, in days & months), pre- vs. post-`2024-09-12` slope comparison, and `p50 / p80` reliability cliff ratios.
     - `compute` annual frontier `training_flops_mid` (`OOM/yr` across `2017–2026`), `training_tokens_trillions`, and `training_power_mw` trajectories.
  2. **4-Factor Growth Accounting (`C_train × A_algo × D_eff × C_test-time`)**:
     - Cross-sectional multiple OLS on matched `compute × epoch_eci` models (`n = 52` with `training_flops_mid`): `ECI ~ log10(FLOPs) + release_year + is_epoch4_ttc`, plus sub-sample check including `log10(training_tokens_trillions)` (`n = 30`) and explicit FLOP-disclosure-rate missingness audit (`2017–2026`).
     - Within-model `C_test-time` effort-ladder gains & marginal cost ratios across `Epoch FrontierMath/GPQA`, `Terminal-Bench 2.1/4.0/4.1`, and `ARC-AGI-1/2/3`, paired with audited `Cost-for-Constant-Capability` (`LiteLLM × ECI`) deflation floors.
  3. **3-Stage Proliferation Lag**:
     - `ECI ∈ [115, 120, 125, 130, 135, 140, 145, 150, 155, 160]` table reporting exact crossing dates, models, total params, `Lag 1` (Closed → Open-Weight), `Lag 2A` (`<= 36B` 24–32 GB GPU), `Lag 2B` (`<= 125B` 128 GB Prosumer), and total Closed → Local lag.
     - Quarterly Closed vs. Open-Weight contemporaneous ECI gap (`2023-Q1` → `2026-Q4`), plus OSI-permissive (`L2/L4`) vs. restricted/custom (`L1`) open-weight frontier split (`P2.14` license verification).
  4. **Academic vs. Industry Share & Citation Velocity Asymmetry**:
     - `metascience_tfp` (`2017–2026` pure-academic & industry-collab share), `compute` FLOP-disclosure decay, and `sources` OpenAlex CC0 citation counts & trailing-2yr velocities contrasting industrial releases vs. `L4` open-science models (`Pythia`, `OLMo 1/2`).
  5. **Biological Efficiency Baseline (~20W / 100M–1B Linguistic Tokens)**:
     - Developmental sample efficiency (`training_tokens_trillions / 0.0001..0.001 T` human childhood words across `2019–2026` frontier models).
     - Peak power ratio (`training_power_mw / 20e-6 MW` across `2017–2026`, `n = 212`).
     - First-principles inference task energy bounds (`165` audited `Terminal-Bench` runs with exact `inference_tokens_per_task` × low `0.1`, mid `0.5`, high `2.0 J/token` blended prefill/decode envelopes) vs. `20 W` human brain expenditure across `15–60 min` (`18–72 kJ`) and `METR` task horizons.
  6. **Benchmark Saturation Half-Life**:
     - Months from `benchmarks.introduced_date` to first verified eval crossing `>= 90%` of `human_baseline` (or `>= 90%` ceiling where `scale_max = 100` & `human_baseline` is null) across populated benchmarks, contrasting saturated suites vs. active holdouts (`FrontierMath`, `HLE`, `OSWorld-v2`, `WorkArena-L3`, `FrontierRSI`, `PaperBench`).
  7. **Ring 1A Ecological & Measurement Validity Digest**:
     - Pulls live summary stats from `real_world_rcts` (`4` studies) and `synthesis_findings` (`P2.02`–`P2.14`) to anchor the Steelmanned Counter-Evidence section directly in canonical SQLite rows.

#### [MODIFY] `packages/cli/src/index.ts` & `package.json`
- Add `analyze:ring1a [--json]` command to `packages/cli/src/index.ts` (calling `analyzeRing1a(dbPath)` and printing compact console tables or full formatted JSON).
- Add `"analyze:ring1a": "bun packages/cli/src/index.ts analyze:ring1a"` to root `package.json` scripts and document it in CLI `--help`.

#### [NEW] `packages/cli/test/ring1a-analysis.test.ts`
- Deterministic math tests:
  - `fitSimpleOls` & `fitMultipleOls` exact recovery on synthetic linear & 3-predictor models.
  - `chowStructuralBreakTest` verifying high $F$ / tiny $p < 10^{-4}$ on a kinked piecewise-linear series and low $F$ / $p > 0.2$ on a continuous single-slope line.
  - `computeProliferationLags` verifying exact month deltas and mechanical exclusion of `671B–2,800B` MoE models from both `<= 36B` and `<= 125B` consumer-hardware tiers even when `params_active_b <= 36B`.
  - End-to-end smoke test executing `analyzeRing1a` against `dist/ai-research.sqlite` (when built, or via temp DB build) and asserting non-empty, finite, NaN-free outputs across all 7 modules.

---

### Component 2 — Canonical Ring 1A Milestones (`data/observations/milestones.jsonl`)

#### [MODIFY] `data/observations/milestones.jsonl`
Populate **`28` chronologically ordered Ring 1A inflection events (`2017-06-12` → `2026-12-21`)** across all 5 canonical epochs (`epoch-0-foundations` through `epoch-4-rlvr-agents-computer-use`) and valid categories (`architecture`, `scaling_law`, `model_launch`, `data_wave`, `infrastructure`), with **every `source_id` strictly validated against existing rows in `data/observations/sources.jsonl`**:

- **Epoch 0 (`2017–2019`, 3 events)**: Transformer (`1706.03762`), BERT-Large (`1810.04805`), GPT-2 XL (`src-paper-gpt2-radford-2019`).
- **Epoch 1 (`2020–2022`, 6 events)**: Kaplan Scaling Laws (`2001.08361`), GPT-3 175B (`2005.14165`), LoRA (`2106.09685`), InstructGPT RLHF (`2203.02155`), Chinchilla Compute-Optimal Scaling (`2203.15556`), FlashAttention (`2205.14135`).
- **Epoch 2 (`2022–2023`, 6 events)**: ChatGPT & Post-Nov-2022 Web Slop Boundary (`2203.02155` / `src-epoch-notable-ai-models-2026-12-24`), LLaMA-1 65B Open-Weight Catalyst (`2302.13971`), GPT-4 Closed Frontier Anchor (`2303.08774`), Pythia-12B L4 Open Science (`2304.01373`), DPO & Data-Constrained Scaling (`2305.18290` / `2305.16264`), Mixtral 8x7B Apache-2.0 MoE (`2401.04088`).
- **Epoch 3 (`2024`, 6 events)**: OLMo-7B L4 Open Science (`2402.00838`), DeepSeekMath GRPO (`2402.03300`), Gemini 1.5 Pro 2M Context (`2403.05530`), GPT-4o Omni Cost Break (`src-system-card-gpt-4o-2024`), Claude 3.5 Sonnet & First Computer Use (`src-model-card-claude-3-5-sonnet-2024`), Llama 3.1 405B & DeepSeek-V3 MLA/MoE (`2407.21783`, `2412.19437`).
- **Epoch 4 (`2024–2026`, 7 events)**: OpenAI o1 Epoch 4 RLVR/TTC Structural Break (`src-system-card-openai-o1-2024`), DeepSeek-R1 MIT RLVR Proliferation Trough (`2501.12948`), OpenAI o3 Tool-Integrated Reasoning (`src-system-card-openai-o3-2025`), Qwen3 & OpenAI gpt-oss Permissive Opening Wave (`2505.09388`, `2508.10925`), METR Early-2025 OSS Dev RCT Reality Gap (`src-metr-oss-dev-rct-early-2025`), Late-2026 Open-Weight License Retrenchment & FrontierRSI Post-Train Asymmetry (`src-hf-card-zhipu-ai-glm-5-3` / `src-frontier-rsi-2026-12-24`), GPT-6.1 Skydive Wave 3 Desktop Computer Use & GPT-Ada `ECI 177.25` (`src-lab-blog-gpt-6-1-skydive-2026`, `src-epoch-benchmark-data-2026-12-24`).

---

### Component 3 — Curated Epoch 0–4 Validation Dossier (`content/eras/`)

#### [NEW] `content/eras/epoch-0-to-4-validation.md`
Structured peer-review-grade `[THEORY]` validation dossier anchored strictly to live outputs of `bun run analyze:ring1a --json` and canonical `source_ids`:
1. **Executive Verdict Table**: Hypothesis-by-hypothesis status (`Confirmed`, `Refined`, `Partially Falsified`) across all 6 Ring 1A theses.
2. **Pillar 1 — Epoch 0–4 Discontinuities & Structural-Break Verification**: Frontier ECI record-setters, Chow F-test & p-value on the `2024-09-12` `o1` break, METR `v1.0`/`v1.1` doubling times (`p50` vs. `p80`), Epoch `4A` vs. `4B` evidence, and benchmark saturation half-lives.
3. **Pillar 2 — 4-Factor Growth Accounting ($C_{\text{train}} \times A_{\text{algo}} \times D_{\text{eff}} \times C_{\text{test-time}}$)**: FLOP/token/MW scaling curves (`2017–2026`), matched `compute × ECI` multiple regression results, disclosure-collapse missingness caveat (`80% → 25%`), within-model `C_test-time` effort-saturation curves (`Terminal-Bench`, `ARC-AGI-1/2/3`, `FrontierMath`), and `104×–714×` Cost-for-Constant-Capability deflation.
4. **Pillar 3 — 3-Stage Proliferation Lag (`Closed → Open-Weight → Local Consumer Hardware`)**: Full `ECI 115–160` lag table (`Lag 1`, `Lag 2A` 24–32 GB GPU, `Lag 2B` 128 GB Prosumer), contemporaneous closed-vs-open gap U-curve (`-22.1 → -5.6 → -16.2` ECI), MoE total-RAM barrier (`671B–2,800B`), and bidirectional license churn (`57.6%` OSI-permissive).
5. **Pillar 4 — Academic Collapse & Scientific Citation Asymmetry**: Pure-academic frontier collapse (`34.55% → 0.00%`), industry-collab decay (`30.88% → 0.84%`), and `15×–32×` industrial-vs-`L4` OpenAlex citation velocity gap.
6. **Pillar 5 — Biological Efficiency Baseline (~20W / 100M–1B Tokens)**: Sample efficiency (`~10^4×–10^5×`), peak power (`~10^7×`), and transparent first-principles `Terminal-Bench` inference Joules/task ratios vs. `20W` human brain energy.
7. **Pillar 6 — Steelmanned Counter-Evidence, Measurement Caveats & Open Questions for Phase 3–7**: Explicitly steelmanning the counter-cases (e.g., ECI benchmark-composition sensitivity, closed-lab FLOP opacity biasing `n=52` regressions toward open models, `FrontierRSI`/`WorkArena-L3`/`tau2-bench`/`OSS Dev RCT` ecological bottlenecks vs. rapid ECI/ARC/METR gains, and handoff to Phase 7 PyMC Bayesian IRT).

---

### Component 4 — Stage 5 Hypothesis Refinements, Living Ledger & Roadmap

#### [MODIFY] `SPEC.md` (`v1.3.0-spec → v1.3.1-spec`)
- Add a concise **Ring 1A Empirical Calibration Note (`P2.15`, Dec 2026)** inside Section 2.1 (noting empirical confirmation of the `>3×` Epoch 3→4 ECI structural break and internal `4A RLVR Reasoning` vs. `4B Long-Horizon Agents / Computer Use` divergence while preserving canonical `era_id`s) and Section 6.3 (clarifying that Lag 2 requires total-parameter 4-bit VRAM envelopes rather than active-parameter counts for sparse MoEs, and noting the empirically observed Lag 1 U-curve).

#### [MODIFY] `data/synthesis/mechanisms.yaml`
- Update `mech-open-weight-proliferation-security-asymmetry`: refine `quantified_elasticity_or_threshold` from `"Frontier-to-open-weight lag compressed from >12 months (2023) to ~2-6 months (2025-2026)"` to the exact SQLite-verified Lag 1 U-curve & Lag 2 consumer-hardware spread, and add primary `P2.14` license-churn source citations.

#### [MODIFY] `data/synthesis/findings.jsonl`
- Append **3 non-duplicative Ring 1A capstone findings** (`18 → 21` total, all `E1_DISCLOSED_EXACT` or `E5_STRUCTURAL_ESTIMATE` where bio-energy priors enter, strictly anchored to verified `source_ids` & bidirectional falsification triggers):
  1. `find-epoch4-eci-structural-break-and-4factor-growth-2026`
  2. `find-three-stage-proliferation-lag-u-curve-2026`
  3. `find-biological-efficiency-gap-sample-power-energy-2026`

#### [MODIFY] `ROADMAP.md`
- Mark **`P2.15`** `[x]` with completion date `2026-12-25` and audited summary; update Progress Dashboard (**Phase 2: `15 / 15` — Complete**; **Total: `17 / 114`**; Next: `Phase 3 / P3.01`).

---

## Verification Plan

### Automated Tests
1. `bun run format` — Biome zero-warning check across all modified/new TS files.
2. `bun run ci` — Runs `typecheck && lint && test && validate && build:db && export:parquet` (MUST exit `0`, validating all `28` `milestones.jsonl` FKs, all `21` `findings.jsonl` rows, updated `mechanisms.yaml`, and all unit tests including `packages/cli/test/ring1a-analysis.test.ts`).
3. `bun run analyze:ring1a` and `bun run analyze:ring1a --json` — Re-run against the newly compiled `dist/ai-research.sqlite` and verify every headline figure in `content/eras/epoch-0-to-4-validation.md` matches the analyzer output identically.

### Manual Verification
- Inspect SQLite FTS5 indexing (`bun run search "structural break"` / `bun run query "SELECT COUNT(*) FROM milestones"`), verify `staging/` remains clean, confirm no unescaped `$` math glitches in `content/eras/epoch-0-to-4-validation.md`, and verify `git status -s` (without running `git commit` or `git push`).

---

## Verification Plan
- Verified at original execution date (`2026-12-24`) via `bun run format && bun run ci` and offline adapter replay checks as recorded in session walkthrough and git history.
- Retrospective self-containment lock (`2026-12-30`): validated via `inspectRunArtifacts()` and FAIR zero-PII/path portability guards in `packages/cli/test/phase-runner.test.ts` and `packages/cli/test/pipeline.test.ts`.
