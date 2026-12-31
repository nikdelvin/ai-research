# Implementation Plan — `P12.02` (Build Lens 1 (`/lens/01-progress`) — Progress, Epochs & 4-Factor Growth Explorer)

## Goal Description
Build Lens 1 (`/lens/01-progress` — *Progress, Epochs & 4-Factor Growth Explorer*) as a static-deployable 5-band Obsidian Telemetry HUD route (`apps/playground/DESIGN_SYSTEM.md` §1–§7) backed by a segregated `<= 250 KB` (`<= 256,000 B`) build-time JSON slice (`apps/playground/src/data/generated/progress.json`) derived deterministically from `analyzeRing1a(DIST_DB_PATH)` plus read-only `dist/ai-research.sqlite` queries and `data/registries/eras.yaml`. Deliver interactive Apache ECharts capability curves (`291` `epoch_eci` points w/ `95%` CIs + `2` pinned IRT scale anchors + `25`-point strict closed frontier + `8` version-locked independent benchmark trajectories), structural-break markers (`GPT-4o` Quandt-Andrews peak `supF=32.50`, `o1-mini` Chow `F=28.45`, `GPT-4`, `DeepSeek-R1`), METR `50%/80%` time horizons (`116` points across `v1.0`/`v1.1` and `2019–2026` vs `2022–2026 >=0.5 min` windows), 4-factor growth accounting (`n=54` `Compute × ECI` OLS scatter, `2017–2026` FLOPs & disclosure collapse, controlled within-model TTC effort deltas), benchmark saturation waves (`43` saturated across `99` populated, `34.2 → 16.3 → 4.3 mo` + `15` Epoch `4B` holdouts), biological efficiency baseline (`20 W` / `100M–1B` childhood words / `165` Terminal-Bench inference runs at `0.1/0.5/2.0 J/tok`), searchable 4-tab evidence table, and `5`-bullet counter-evidence drawer — passing both `bun run playground:ci` and `bun run ci` (`0` errors, `0` regressions).

**`ROADMAP.md` Completion Gate**:
- Segregated Ring 1A `<= 250 KB` (`<= 256,000 B`) build-time JSON slice + 5-band Obsidian Telemetry HUD page (`DESIGN_SYSTEM.md`) with interactive Apache ECharts capability curves (ECI/evals), epoch structural-break markers, METR 50%/80% time horizons, saturation waves, and biological baseline comparison, passing `bun run playground:ci` and `bun run ci` (`0` errors, `0` regressions) with `packages/cli/src/db-builder.ts`, `data/`, `content/`, `../portfolio`, and `apps/playground/DESIGN_SYSTEM.md` untouched.

---

## Locked Decisions From `grill.md`
- **`P12.02-Q1` (Canonical Data Source Architecture vs. Locked `packages/cli/src/db-builder.ts` View Count)**: Keep `packages/cli/src/db-builder.ts` untouched at `86` SQL views / `87` JSON exports (avoiding churn across locked assertions in `packages/cli/test/pipeline.test.ts:148`, `10750`, `17463–17478` and `apps/playground/DESIGN_SYSTEM.md` §6.3). Add `DIST_DB_PATH = join(REPO_ROOT, 'dist', 'ai-research.sqlite')` to `apps/playground/src/data/builders/shared.ts` and implement `apps/playground/src/data/builders/progress.ts` to call `analyzeRing1a(dbPath)` directly from `../../../../packages/cli/src/ring1a-analysis.ts` alongside read-only `bun:sqlite` queries (`new Database(dbPath, { readonly: true })`) for exact point clouds (`291` `epoch_eci`, `116` `metr_horizon_{50,80}`, `54` matched `compute × ECI`, and `8` version-locked independent benchmark trajectories) plus `data/registries/eras.yaml`. Emit `apps/playground/src/data/generated/progress.json` (`<= 256,000 B`) during `bun run playground:data`, import strictly via `import type` + static JSON in Astro/React so zero runtime SQLite/Node modules reach client bundles, and flip `LENSES[0]` (`01-progress`) to `status: 'live'` (retaining `primaryViews[0] === 'v_model_coverage_inventory'` so Overview's `1,199 rows` badge remains exact while `pages/lens/[slug].astro` yields automatically).
- **`P12.02-Q2` (ECI Latent Trajectory (`95%` CIs + Pinned IRT Anchors), Structural Breaks & Version-Locked Benchmark Curves)**: Include ALL `291/291` `epoch_eci` points (`146` closed, `77` L2 open-permissive, `68` L1 open-restricted) with `[ci_low, ci_high]` (`289` w/ `95%` error whiskers + explicit `isAnchor: true` badge and zero synthetic whiskers for the 2 pinned IRT scale anchors `anthropic/claude-3.5-sonnet-2024-06`=`130.0` and `openai/gpt-5`=`150.0`), overlaying the `25`-point strict closed frontier, pre/post-`o1` piecewise OLS lines (`+4.96` vs `+17.10 ECI/yr`, Chow `F=28.45, p=1.05e-6`), and toggleable structural-break markers (`2024-05-13 GPT-4o` Quandt-Andrews peak `supF=32.50`, `2024-09-12 o1-mini` Epoch `3 -> 4A` break, `2023-03-14 GPT-4`, `2025-01-20 DeepSeek-R1`). Pair via URL-synced toggle (`?view=eci|evals`, `?openness=all|closed|open`, `?ci=1|0`, `?bench=<slug>`) with `8` strictly version-locked `source_type = 'independent'` benchmark trajectories (`bench/gpqa-diamond` `diamond`, `bench/mmlu-pro` `v1`, `bench/aime-2025` `otis-mock-2024-2025`, `bench/frontiermath` `tiers-1-3-v2`, `bench/arc-agi-1` `semi-private-v1`, `bench/arc-agi-2` `semi-private-v2`, `bench/swe-bench-verified` `verified|epoch-verified`, `bench/osworld-verified` `verified` excl. `multi-rollout`), projecting compact per-model peak + running SOTA frontier so `progress.json` stays `~110–155 KB` (`<= 60%` of `256,000 B`).
- **`P12.02-Q3` (METR 50%/80% Time-Horizon Sensitivity (`v1.0` vs `v1.1`, `2019–2026` vs `2022–2026`))**: Ship ALL `116/116` METR horizon observations (`32` `v1.0 p50`, `32` `v1.0 p80`, `26` `v1.1 p50`, `26` `v1.1 p80`; `100%` with `[ci_low, ci_high]`, anchor-dated on `observed_at`) on a log-scale minutes Y-axis with URL-synced version (`?metrVer=v1.1|v1.0`) and start-window (`?metrWin=full|post2022`) controls. Render both `p50` and `p80` SOTA frontiers + fitted exponential lines + live doubling-time/Chow-p badges so both the `~5–6×` `p50 → p80` reliability cliff and the honest `v1.0 post2022` (`>=0.5 min`) null-break sensitivity (`168.8d`, `p=0.392` n.s.) are transparently inspectable.
- **`P12.02-Q4` (5-Band HUD Deck Layout for 4-Factor Growth, Saturation Waves, Biological Baseline & Evidence Table)**: Deliver the mandatory 5-band Obsidian Telemetry HUD layout (`DESIGN_SYSTEM.md` §6.2 & §7 copy budgets): Band 1 `LensHeader` (`<= 22`-word empirical thesis); Band 2 `LensKpiStrip` (`4` corner-bracketed cards: Closed ECI Peak `177.25` / `3.45×` `o1` break, METR `v1.1 p50` `182.6d → 105.4d` post-`o1`, Frontier FLOPs `+0.65 OOM/yr` / `7.5%` closed disclosure, Saturation Compression `34.2 → 4.3 mo` / `50T` `50k–500k×` bio ratio); Band 3 Interactive ECharts Deck (`Row 1` full-width `client:load` Capability Hero Chart; `Row 2` 2-col `client:visible` METR Horizons + 4-Factor Growth Accounting [URL-synced `?growthMode=scatter|flops|ttc` switching `n=54` `Compute × ECI` OLS scatter, `2017–2026` FLOPs + disclosure collapse, and controlled within-model TTC effort deltas]; `Row 3` 2-col `client:visible` Saturation Waves [`43` saturated + `3` era medians `34.2/16.3/4.3 mo`] + Biological Efficiency Baseline [toggleable `?bioMode=pretrain|inference` + `0.1/0.5/2.0 J/tok` selector]); Band 4 searchable/sortable `ProgressEvidenceTable` (`?tab=saturation|holdouts|ols|epochs`, `<= 15 words`/cell); Band 5 `CounterEvidenceDrawer` (`5` tight `[Caveat] -> [Anchor] -> [Impact]` bullets from `epoch-0-to-4-validation.md` Pillar 6).
- **`P12.02-Q5` (Mechanical Parity Test Suite, Live Route Verification & Zero-Regression Boundary)**: Add `apps/playground/test/progress-lens.test.ts` (auto-run by root `bun test`) asserting: (1) `LENSES[0]` (`01-progress`) has `status === 'live'` while `14` remaining lenses stay `'planned'`; (2) `buildProgressData()` matches `analyzeRing1a(DIST_DB_PATH)` exactly (`eciFrontierCount === 25`, `eciLatest === 177.25`, `o1Break.fStat`, `qaPeak.fStat === 32.5`, `metr` doubling days `201.1/182.6/168.8`, `matchedEciComputeN === 54`, `saturatedReached90.length === 43`, `hardestActiveHoldouts.length === 15`, `bio` `50T` / `232.67 MW` / `165` Terminal-Bench runs); (3) all `291` ECI points (`289` w/ CI + `2` pinned anchors), all `116` METR points (`100%` w/ CI), and `8` independent benchmark curves contain `0` `self_reported` rows; (4) `writeGeneratedSlice()` writes `progress.json` `<= 256,000 B`. Extend `verify-build.ts` to confirm every `status === 'live'` lens HTML file omits the `Scheduled Feature Slice` placeholder marker while preserving `16/16` routes, `0` CDN, `0` local paths, `0` portfolio PII, and `<= 256,000 B` per slice. Keep `data/`, `packages/`, `content/`, `../portfolio`, and `apps/playground/DESIGN_SYSTEM.md` byte-untouched (`0` regressions across all `784+` existing tests).

---

## Guardrails & Upstream Quirks Verified
- **Codebase Locks (`packages/cli/test/pipeline.test.ts:148`, `10750`, `17463–17478`)**: Keep `packages/cli/src/db-builder.ts` (`86` SQL / `87` JSON views), `data/`, `content/`, `../portfolio`, and `apps/playground/DESIGN_SYSTEM.md` byte-untouched.
- **Data Hygiene Quirks**:
  1. `epoch_eci` has `2` pinned IRT scale-identification anchor models (`anthropic/claude-3.5-sonnet-2024-06`=`130.0`, `openai/gpt-5`=`150.0`) with `ci_low = ci_high = null` — render explicit anchor markers with zero synthetic whiskers.
  2. `evals` multi-split contamination guards: `osworld-verified` restricted to `benchmark_version = 'verified'`, `source_type = 'independent'`, excluding `multi-rollout`; `frontiermath` pinned to `tiers-1-3-v2`; `arc-agi-1` pinned to `semi-private-v1`; `arc-agi-2` pinned to `semi-private-v2`; `gpqa-diamond` pinned to `diamond`; `mmlu-pro` pinned to `v1`; `aime-2025` pinned to `otis-mock-2024-2025`; `swe-bench-verified` restricted to `source_type = 'independent'` with `benchmark_version IN ('verified','epoch-verified')`.
  3. Always source live counts from `analyzeRing1a(DIST_DB_PATH)` + SQLite (`99` populated benchmarks, `43` saturated, `15` hardest active holdouts, `9,162` eval rows) rather than older static numbers in `epoch-0-to-4-validation.md`.
- **Visual, Legibility & Copy Density (`DESIGN_SYSTEM.md` §1.1, §4.2, §7)**: `.hud-chroma` restricted strictly to hero titles, ring tags, and anomaly badges; `.font-mono-tabular` on all numeric cells/axes/KPIs; zero CRT/rain overlays; zero filler prose (`<= 22` words header thesis, `<= 8` words KPI sub-label, `<= 16` words chart subtitle, `<= 15` words/cell, `3–5` tight `[Caveat] -> [Anchor] -> [Impact]` bullets); zero external CDNs, zero local paths, zero PII.
- **Compile-Time Isolation**: `.astro` and `.tsx` modules import ONLY `import type` from `@data/builders/progress` and static JSON from `@data/generated/progress.json` so Vite never bundles `bun:sqlite` or `packages/cli/src/ring1a-analysis.ts`.
- **Biome `2.6.12` & Strict TS**: `strict: true`, `noUncheckedIndexedAccess: true`, `verbatimModuleSyntax: true`, `noExplicitAny: error`, `useImportType: error`, `useNodejsImportProtocol: error`, no semicolons, single quotes, no trailing commas, 2-space indent, 120 col width.
- **Non-Investment-Advice & Anti-Contamination (`AGENTS.md` §4)**: Aggregate scores and statistical summaries only — zero raw benchmark prompts/test items/answer keys.

---

## Proposed Changes

### Component 1 — Build-Time Segregated Ring 1A Data Pipeline (`apps/playground/src/data/builders/`, `scripts/`, `config/`)
#### [MODIFY] `apps/playground/src/data/builders/shared.ts`
- Export `DIST_DB_PATH = join(REPO_ROOT, 'dist', 'ai-research.sqlite')`.

#### [NEW] `apps/playground/src/data/builders/progress.ts`
- Export typed interfaces (`ProgressPayload`, `EciPoint`, `EciBreakSummary`, `BenchmarkCurve`, `MetrPoint`, `MetrFitSummary`, `MatchedComputePoint`, `ProgressEraRow`, etc.) and `buildProgressData(paths?: { readonly dbPath?: string; readonly dataDir?: string }): ProgressPayload`.
- Calls `analyzeRing1a(dbPath)` from `../../../../packages/cli/src/ring1a-analysis.ts` and opens `new Database(dbPath, { readonly: true })` (closed cleanly in `finally`) to project:
  - `meta`: `modelsTotal`, `evalsTotal`, `compositesTotal`, `computeRecordsTotal`, `eciCount` (`291`), `eciWithCiCount` (`289`), `metrCount` (`116`), `populatedBenchmarks` (`99`), `saturatedCount` (`43`), `holdoutsCount` (`15`).
  - `eciPoints`: all `291` compact rows (`id`, `name`, `org`, `date`, `era`, `openness`: `'closed' | 'open_permissive' | 'open_restricted'`, `value`, `ciLow`, `ciHigh`, `isAnchor`, `isFrontier`).
  - `eciFrontier`: all `25` strict closed-frontier points.
  - `breaks`: `o1Chow`, `qaPeak`, `qaTop5`, `quarterlyClosedO1`, `durbinWatson` (`1.249`), `lateSlope` (`18.63`), plus annotated `markers` (`2023-03-14 GPT-4`, `2024-05-13 GPT-4o` QA peak, `2024-09-12 o1-mini` Epoch `3 -> 4A`, `2025-01-20 DeepSeek-R1`).
  - `benchmarkCurves`: `8` strictly `source_type = 'independent'` version-locked trajectories (`gpqa-diamond`, `mmlu-pro`, `aime-2025`, `frontiermath`, `arc-agi-1`, `arc-agi-2`, `swe-bench-verified`, `osworld-verified`), storing compact per-model peak (`id`, `name`, `date`, `openness`, `score`), running SOTA frontier indices/points, `humanBaseline`, `versionLabel`, and `saturationStatus`.
  - `metr`: all `116` observations (`index`: `'p50' | 'p80'`, `version`: `'v1.0' | 'v1.1'`, `modelId`, `name`, `date`, `minutes`, `ciLow`, `ciHigh`, `isSotaFull`, `isSotaPost2022`) + `fitsFull` & `fitsPost2022` copied verbatim from `analyzeRing1a`.
  - `fourFactor`: `matchedPoints` (all `54` `compute × ECI` rows w/ `id`, `name`, `date`, `openness`, `log10Flops`, `tokensT`, `powerMw`, `eci`, `isTtc`), `computeByYear` (`2017–2026`), `flopsOomPerYear`, `disclosureByOpenness`, `olsModelA` (`n=54`), `olsModelB` (`n=35`), `ttcDeltas` (`frontierMath` `n=19`, `gpqa` `n=26`, `terminalBench41` `n=3`).
  - `saturation`: all `43` saturated benchmarks sorted by `halfLifeMonths`, `alreadySaturatedAtLaunchCount` (`4`), `medianAll` (`14.9`), `medianPostLaunch` (`16.5`), `eraMedians` (`34.2 / 16.3 / 4.3`), and `holdouts` (all `15` hardest active Epoch `4B` benchmarks).
  - `biological`: `humanRef` (`20 W`, `100M–1B` childhood words, `18 / 36 / 72 kJ`), `sampleEfficiencyByYear`, `peakTrainingPowerByYear`, and `inferenceEnergyProxy` (`n=165` Terminal-Bench runs across `0.1 / 0.5 / 2.0 J/tok`).
  - `eras`: `5` canonical epochs from `data/registries/eras.yaml` plus `epoch4Split` (`4A` verifiable RLVR vs `4B` long-horizon agents / continual learning).

#### [MODIFY] `apps/playground/scripts/build-data.ts`
- Invoke `buildProgressData()` and add `writeGeneratedSlice(GENERATED_DATA_DIR, 'progress.json', progress)` to `slices` inside `slice-budget.json` (hard-failing if `> 256,000 B`).

#### [MODIFY] `apps/playground/src/config/lenses.ts`
- Flip `LENSES[0]` (`slug: '01-progress'`) from `status: 'planned'` to `status: 'live'`.
- Update `primaryViews` to `['v_model_coverage_inventory', 'v_benchmark_catalog', 'analyze:ring1a']` (retaining `primaryViews[0] === 'v_model_coverage_inventory'` so Overview's `1,199 rows` badge remains exact).

---

### Component 2 — Interactive Ring 1A Feature Slice (`apps/playground/src/features/progress/`)
#### [NEW] `apps/playground/src/features/progress/url-state.ts`
- Allowlist-validated `URLSearchParams` reader/writer (`view`, `openness`, `ci`, `bench`, `metrVer`, `metrWin`, `growthMode`, `bioMode`, `jPerTok`, `tab`) via `window.history.replaceState`.

#### [NEW] `apps/playground/src/features/progress/CapabilityHeroChart.tsx`
- Full-width `HudChart` (`heightPx={420}`, hydrated `client:load` on `/lens/01-progress`):
  - URL-synced `ECI (n=291)` ↔ `8 Independent Benchmarks` toggle, `All / Closed / Open` filter, `95% CI` whisker toggle (custom ECharts series skipping synthetic whiskers on the 2 pinned IRT anchors and flagging them distinctly), piecewise pre/post-`o1` OLS lines (`+4.96` vs `+17.10 ECI/yr`), and toggleable structural-break `markLine`s (`GPT-4`, `GPT-4o` QA peak `supF=32.50`, `o1-mini` Chow `F=28.45`, `DeepSeek-R1`).
  - Full PNG/CSV export with RFC-4180 formula neutralization via `HudChart`.

#### [NEW] `apps/playground/src/features/progress/MetrHorizonChart.tsx`
- `HudChart` (`heightPx={360}`) plotting `p50` (`#22d3ee`) and `p80` (`#fb7185`) horizons on a log-scale minutes Y-axis with CI whiskers, SOTA frontier lines, URL-synced version (`v1.1` vs `v1.0`) and window (`2019–2026` vs `2022–2026 >=0.5 min`) toggles, plus compact live `doublingDays` / `R²` / `Chow p` telemetry pills (honestly showing `v1.0 post2022` `168.8d`, `p=0.392` n.s.).

#### [NEW] `apps/playground/src/features/progress/FourFactorChart.tsx`
- `HudChart` (`heightPx={360}`) with `3` URL-synced modes (`?growthMode=scatter|flops|ttc`):
  1. `scatter`: `n=54` `Compute × ECI` OLS scatter colored by year/openness + disclosure gap badge (`7.5%` closed vs `29.7%` open).
  2. `flops`: `2017–2026` dual-axis frontier `log10(FLOPs)` (`+0.65 OOM/yr`) vs FLOP disclosure rate collapse (`79.5% → 10.8%`).
  3. `ttc`: controlled within-model TTC effort deltas (`FrontierMath` `+14.14pp` median / `+40.71pp` max, `GPQA Diamond` `+6.28pp` / `+20.96pp`, `Terminal-Bench 4.1` `high/xhigh → max` saturation `-1.21pp..+0.30pp` at `0.98×–1.44×` cost).

#### [NEW] `apps/playground/src/features/progress/SaturationWavesChart.tsx`
- `HudChart` (`heightPx={360}`) plotting all `43` saturated benchmarks (`introduced_date` vs `halfLifeMonths`, colored by era window with `4` launch-saturated markers at `<=1.0 mo` and horizontal era-median lines `34.2 → 16.3 → 4.3 mo`, `8.0×` compression).

#### [NEW] `apps/playground/src/features/progress/BioBaselineChart.tsx`
- `HudChart` (`heightPx={360}`) with `2` URL-synced modes (`?bioMode=pretrain|inference`):
  1. `pretrain`: `2017–2026` dual log-scale ratio vs biological baseline (`50T` = `50k–500k×` human childhood words; `232.67 MW` = `11.63M×` `20 W` brain).
  2. `inference`: `Terminal-Bench` (`n=165` runs, median `11.98M` / max `83.24M` tok) energy multiple vs `36 kJ` 30-min `20 W` human brain with interactive `0.1 / 0.5 / 2.0 J/tok` selector (`?jPerTok=`).

#### [NEW] `apps/playground/src/features/progress/ProgressEvidenceTable.tsx`
- Searchable, sortable 4-tab HUD table (`?tab=saturation|holdouts|ols|epochs`, `<= 15 words`/cell, CSV export) covering all `43` saturated benchmarks, `15` Epoch `4B` active holdouts, 4-factor OLS/TTC parameter summaries, and `5` canonical Epochs (`0–4` + `4A/4B` split).

#### [NEW] `apps/playground/src/features/progress/ProgressBelowFoldDeck.tsx`
- Composable `client:visible` container arranging Row 2 (`MetrHorizonChart` + `FourFactorChart`), Row 3 (`SaturationWavesChart` + `BioBaselineChart`), and Band 4 (`ProgressEvidenceTable`) inside a responsive 2-column HUD grid with fixed `min-height` containers (zero CLS).

---

### Component 3 — Dedicated Astro Route, Static Hygiene Gate & Tests
#### [NEW] `apps/playground/src/pages/lens/01-progress.astro`
- Full 5-band Obsidian Telemetry HUD route importing `progress.json`, `overview.json`, and `search-index.json` statically:
  - Band 1: `LensHeader` (`ringLabel="Ring 1A"`, `paper="Paper I"`, `status="live"`, `stepId="P12.02"`, `<= 22`-word empirical thesis, `views={['epoch_eci', 'metr_horizon', 'evals', 'compute', 'analyze:ring1a']}`).
  - Band 2: `LensKpiStrip` (`4` corner-bracketed cards: Closed ECI Peak `177.25` [`3.45× o1 break · n=291`], METR `v1.1 p50` `182.6d → 105.4d` [`p=3.0e-7 · v1.0 smooth`], Frontier FLOPs `+0.65 OOM/yr` [`7.5% closed ECI disclosure`], Saturation / Bio `34.2 → 4.3 mo` [`50T · 50k–500k× words`]).
  - Band 3 Hero: `CapabilityHeroChart` (`client:load`).
  - Band 3 Rows 2–3 + Band 4: `ProgressBelowFoldDeck` (`client:visible`).
  - Band 5: `CounterEvidenceDrawer` (`5` tight `[Caveat] -> [Anchor] -> [Impact]` bullets drawn from `content/eras/epoch-0-to-4-validation.md` Pillar 6: DW `1.249` running-max autocorrelation & H1-2024 vs `o1` break timing; `METR v1.0 post2022` `p=0.392` smooth null & `v1.1` scissor shift; `7.5%` closed FLOP disclosure & `36T–50T` processed-vs-unique token conflation; `FrontierRSI` post-train `0–16.8%` ceiling & Early-2025 OSS RCT `-18.8%` slowdown; linguistic-only biological ratio omitting multimodal sensory bandwidth).
  - Footer: `LensFooterNav` (`prev: Overview /`, `next: 02 Lineage /lens/02-lineage`).

#### [MODIFY] `apps/playground/scripts/verify-build.ts`
- Add mechanical check confirming every `LENSES` entry with `status === 'live'` renders a built HTML file at `dist/lens/<slug>/index.html` that does NOT contain `Scheduled Feature Slice` (proving dedicated routes replaced `[slug].astro`).

#### [NEW] `apps/playground/test/progress-lens.test.ts`
- Pure-TS `bun:test` suite verifying:
  - `LENSES[0]` (`01-progress`) has `status === 'live'` and the remaining `14` lenses remain `'planned'`.
  - Live `buildProgressData()` matches `analyzeRing1a(DIST_DB_PATH)` exactly (`eciFrontierCount === 25`, `eciLatest === 177.25`, `o1Chow.fStat`, `qaPeak.fStat === 32.5`, METR doubling days `201.1`, `182.6`, `168.8`, `matchedEciComputeN === 54`, `saturated.length === 43`, `holdouts.length === 15`, `biological` `50T` / `232.67 MW` / `165` Terminal-Bench runs).
  - All `291` ECI rows (`289` w/ CI + `2` pinned IRT anchors with `isAnchor === true` and `null` CIs), all `116` METR rows (`100%` w/ CI), and all `8` benchmark curves (`0` `self_reported` rows).
  - `writeGeneratedSlice()` in a `mkdtempSync` directory outputs `progress.json` `<= 256,000 B`.
  - Zero drift in `apps/playground/DESIGN_SYSTEM.md` and `packages/cli/src/db-builder.ts` (`86` SQL views).

#### [MODIFY] `ROADMAP.md` (Tick 2 Only)
- Mark **`P12.02`** `[x]` with completion date, exact `progress.json` byte size, test count, and zero-regression confirmation.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite & `analyzeRing1a` Parity Checks**:
   - Confirm `bun run playground:data` emits `progress.json` (`<= 256,000 B`, expected `~110–155 KB`) alongside `overview.json` and `search-index.json`, and updates `slice-budget.json`.
   - Run `bun run query "SELECT COUNT(*) n, COUNT(ci_low) n_ci FROM composites WHERE index_id = 'epoch_eci'"` (`291`, `289`) and `bun run query "SELECT COUNT(*) n, COUNT(ci_low) n_ci FROM composites WHERE index_id IN ('metr_horizon_50','metr_horizon_80')"` (`116`, `116`).
   - Compare `progress.json` headline values 1:1 against `bun run analyze:ring1a --json` (`25` frontier, `177.25`, `F=28.45`, `supF=32.50`, `201.1/182.6/168.8d`, `n=54`, `43` saturated, `15` holdouts, `50T`, `232.67 MW`, `165` runs).
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Present all `5` disconfirming caveats transparently in Band 5 (`CounterEvidenceDrawer`), plus interactive `v1.0` vs `v1.1` / `2019–2026` vs `2022–2026` METR sensitivity toggles directly in Band 3 so users can inspect the smooth `v1.0 post2022` null-break (`p=0.392`) firsthand.

## Verification Plan (Tick 2 Stage 6)
1. **Observatory Build & Static Hygiene Gate**: `bun run playground:ci` (`playground:data`, `astro check`, `astro build`, `verify-build.ts` — `16/16` routes, `/lens/01-progress` live w/ zero `Scheduled Feature Slice` marker, `0` CDN/PII/local paths, all slices `<= 256,000 B`).
2. **Unit & Regression Tests + Full CI**: `bun test apps/playground/test/progress-lens.test.ts apps/playground/test/playground-shell.test.ts && bun run runner:clean-staging --json && bun run format && bun run ci` (`0` errors, `0` regressions across `784+` tests).
3. **Read-Only Guard Checks**: `git diff --stat packages/cli/src/db-builder.ts apps/playground/DESIGN_SYSTEM.md data/ content/` (empty) and `git -C ../portfolio status --short` (unchanged).
4. **Commit Gate**: `bun run runner:commit --message "auto(P12.02): build Lens 1 (/lens/01-progress) Progress, Epochs & 4-Factor Growth Explorer" --branch auto/phases-4-8 --mode implement --unit phase_12_step_02 --step P12.02 --json`.
