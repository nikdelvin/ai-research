# Implementation Plan — `P12.04` (Build Lens 3 (`/lens/03-economics`) — Economics, Compute-Normalized Pareto & 3-Stage Proliferation Lag)

## Goal Description
Build Lens 3 (`/lens/03-economics` — *Economics, Pareto & Proliferation Lag*) as a static-deployable 5-band Obsidian Telemetry HUD route (`apps/playground/DESIGN_SYSTEM.md` §1–§7) backed by a segregated `<= 250 KB` (`<= 256,000 B`) build-time JSON slice (`apps/playground/src/data/generated/economics.json`) built deterministically over `analyzeRing1a(DIST_DB_PATH)` and read-only `dist/ai-research.sqlite` (`models UNION ALL models_tier2`, `evals`, `pricing_perf`, `composites`, `human_ai_bandwidth`, and `sources` `src-hf-card-*`). Deliver unit-safe Score vs. `$/task`, `$/suite`, `Tokens/task`, and strict `2 × N_active × T_tokens` FLOPs/task Pareto frontiers across `10` canonical non-duplicate independent suites (`1,212` runs; `165` Terminal-Bench token runs; `42` exact active-param MoE FLOPs runs with `123` undisclosed-active runs quarantined incl. `2` `xai/grok-4.7` rows), dual-scope `All-Host` vs. `Major-Cloud` Cost-for-Constant-Capability deflation (`14` quarters × `5` ECI bands `120–160`), `2026-12-24` API pricing vs. ECI (`n=190`, `90.0%` median cache discount across `n=677`), same-day multi-host dispersion (`n=232`, max `15.65×`), honest `0 / 2,598` live `throughput_tok_s` / `ttft_ms` disclosure paired with `9` audited `human_ai_bandwidth` MLPerf v6.0 / production SLA anchors, 3-stage `Closed → Open-Weight → Consumer/Prosumer HW` proliferation lag (`10` ECI thresholds, `16`-quarter gap U-curve, `N=410` HF OSI W-curve), searchable 4-tab evidence table, and `5`-bullet counter-evidence drawer — passing both `bun run playground:ci` and `bun run ci` (`0` errors, `0` regressions).

**`ROADMAP.md` Completion Gate**:
- Segregated `<= 250 KB` (`<= 256,000 B`) slice + 5-band Obsidian Telemetry HUD page (`DESIGN_SYSTEM.md`) with Score vs. `$/task` & FLOPs/task Pareto frontiers, Cost-for-Constant-Capability deflation, blended `$/M` vs. throughput/TTFT, and Closed → Open → Consumer-Hardware proliferation lag charts, passing `bun run playground:ci` and `bun run ci` (`0` errors, `0` regressions) with `packages/cli/src/db-builder.ts`, `data/`, `content/`, `../portfolio`, and `apps/playground/DESIGN_SYSTEM.md` untouched.

---

## Locked Decisions From `grill.md`
- **`P12.04-Q1` (Canonical Economics Slice Scope, `analyzeRing1a()` Reuse & Locked `db-builder.ts` View Count)**: Keep `packages/cli/src/db-builder.ts` untouched at `86` SQL / `87` JSON views (`0` churn to `pipeline.test.ts` or `DESIGN_SYSTEM.md`). Build `apps/playground/src/data/builders/economics.ts` reusing `analyzeRing1a(dbPath)` alongside read-only `bun:sqlite` (`new Database(dbPath, { readonly: true })`, closed in `finally`) across `models UNION ALL models_tier2`, `evals`, `pricing_perf`, `composites`, `human_ai_bandwidth`, and `sources` (`src-hf-card-*`) to emit `apps/playground/src/data/generated/economics.json` (`<= 256,000 B`, ~`115–155 KB`). Flip `LENSES[2]` (`03-economics`) to `status: 'live'`, retaining `primaryViews: ['v_gpu_spot_depreciation', 'v_benchmark_catalog', 'analyze:ring1a']` so Overview's `primaryViewRows: 295` stays stable while deferring full GPU cloud/secondary depreciation modeling to Lens 6 (`/lens/06-macro`).
- **`P12.04-Q2` (Unit-Safe Pareto Frontier Scope (`$/task` vs `$/suite` vs `Tokens/task` vs `2·N_active·T` FLOPs/task) & Zero-Cost / Undisclosed-Active Guards)**: Implement pure TS `apps/playground/src/features/economics/pareto-engine.ts` + `ParetoFrontierHero.tsx` (`client:load`, `heightPx={440}`) covering `10` canonical non-duplicate independent suites (`1,212` runs, excluding `114` redundant Epoch `arc-agi-1 v1` / `arc-agi-2 v2` mirrors): `8` **`usd_per_task`** suites (`arc-agi-1`, `arc-agi-2`, `terminal-bench-4.1`, `terminal-bench-4.0`, `swe-bench-verified`, `weirdml-v1`, `weirdml-v3`, `re-bench`) and `2` strictly isolated **`usd_total_suite`** suites (`arc-agi-3` `77/77` Adapter dominance, `rsi-bench` `frontierrsi-overall`), never merging `$/task` and `$/suite` on one axis. Exclude `7` `$0`-cost eval rows from log-scale axes with explicit badge counts (`1` `TB 4.0`, `1` `SWE-Verified`, `5` `WeirdML v1`). On `Terminal-Bench` (`165` token-tagged runs across `2.1/3.0/4.0/4.1`), expose `Tokens/task` (`n=165`) and strict **`FLOPs/task = 2 × N_active × T_tokens`** requiring `params_active_b IS NOT NULL` OR (`architecture_type = 'dense' AND params_total_b IS NOT NULL`) — yielding **`42` exact active-parameter MoE runs (`23` models, `2.72×10¹⁶ → 8.36×10¹⁸` FLOPs/task)** and cleanly quarantining **`123` undisclosed-active runs**, including **`2` `xai/grok-4.7` (`2,100B` total, `null` arch/active)** rows. Add reference overlays for the `$17/task` `ARC-1` human panel, `Refinement` scaffolds, and `TB 4.1` `xhigh→max` saturation arrows.
- **`P12.04-Q3` (Dual-Scope Cost-for-Constant-Capability Deflation (`All-Host` vs `Major-Cloud`) & Honest `0 / 2,598` Live Throughput/TTFT Disclosure)**: Render `CostDeflationChart.tsx` (`14` quarterly/snapshot dates `2023-09-30 → 2026-12-24` × `5` ECI bands `120–160`) with URL-synced **`?scope=all|major`** toggling exact `analyzeRing1a()` parity (`865.8× / 681.8×` `ECI>=120`, `138.5× / 109.1×` `130`, `606.1× / 477.3×` `140`, `79.4× / 38.2×` `150`, `548.8× / 337.5×` `160` in 9 mo). Pair with `ApiEconomicsPanel.tsx` (`?apiView=eci|dispersion|mlperf`) featuring an explicit **`0 / 2,598 pricing_perf tok/s & TTFT disclosed (paywalled upstream)`** honesty banner: (1) `eci` shows `2026-12-24` `ECI vs Min Blended $/M` (`n=190` matched paid models, excluding `68` `$0` free-tier rows, noting `90.0%` median prompt-cache discount across `n=677` rows); (2) `dispersion` shows top-20 same-day multi-host price spreads (`n=232` multi-host models, `53 >= 2×`, `16 >= 4×`, max **`15.65×`** `mistral-small-3`, `13.13×` `deepseek-v4.1-flash-1214`); (3) `mlperf` shows the `9` audited `human_ai_bandwidth` MLPerf v6.0 & production decode/prefill/TTFT SLA anchors (`DeepSeek-R1`, `DeepSeek-V3`, `gpt-oss-120b`, `Llama-3.1-405B`) strictly without fabricating per-host speed columns.
- **`P12.04-Q4` (3-Stage Proliferation Lag, HF License W-Curve & 5-Band Obsidian Telemetry HUD Layout)**: Deliver the 5-band Obsidian Telemetry HUD (`DESIGN_SYSTEM.md` §6.2 & §7 copy budgets) with `ProliferationLagChart.tsx` (`?lagView=stages|gap|licenses`: `10` ECI thresholds `115–160` separating `Lag 1 Any`, `Lag 1 OSI`, `Lag 2 <=36B 24GB GPU`, and `Lag 2 <=125B 128GB`; `16` quarterly gap rows `2023-Q1 → 2026-Q4` highlighting `-5.56 → -16.17/-18.50` re-widening; `N=410` HF OSI W-curve `2018–2026`) and 4-tab `EconomicsEvidenceTable.tsx` (`?tab=pareto|deflation|pricing|proliferation`, searchable/sortable, `<= 15 words`/cell, RFC-4180 CSV export). Band 1 `LensHeader` (`<= 22`-word thesis); Band 2 `LensKpiStrip` (`4` cards: `ECI≥120 Deflation` `865.8× / 681.8×` [`all-host / major-cloud · 2023–2026`], `ARC-AGI-1 Peak` `$0.059/task` [`98.5% · 287× under $17 human`], `API Speed / Spread` `0% / 15.65×` [`0/2,598 tok/s · 232 multi-host`], `Lag 1 / 24GB Total` `4.3→8.0 / 12.2m` [`U-curve · -16.17 ECI Q4 gap`]); Band 5 `CounterEvidenceDrawer` (`5` tight `[Caveat] -> [Anchor] -> [Impact]` bullets covering `0/2,598` live tok/s & TTFT, `123/165` undisclosed active FLOPs incl. `xai/grok-4.7`, `$0`/suite-total/mirror exclusions, `15.65×` host dispersion & `90%` cache-hit distortion, and U-curve proliferation + custom-license re-fragmentation).
- **`P12.04-Q5` (Mechanical Parity Test Suite, Pure Pareto Engine Tests & Zero-Regression Boundary)**: Add `apps/playground/test/economics-lens.test.ts` verifying: (1) `LENSES[2]` (`03-economics`) has `status === 'live'`, `primaryViews[0] === 'v_gpu_spot_depreciation'`, and `LENSES.length === 15`; (2) exact live SQLite & `analyzeRing1a()` parity (`2,598` API pricing rows, `2,530` paid, `68` zero-cost, **`0` `throughput_tok_s`**, **`0` `ttft_ms`**, `295` `v_gpu_spot_depreciation`, `865.8×`/`681.8×` `ECI>=120` deflation, `1,212` canonical Pareto runs across `10` suites [`8` `usd_per_task`, `2` `usd_total_suite`], `165` TB token runs, **`42` exact active-param MoE FLOPs runs** / `123` quarantined, `77/77` ARC-AGI-3 Adapter dominance, `232` multi-host models / max `15.65×`, `677` cache-priced rows / median `0.100×`, `9` MLPerf bandwidth rows, `10` proliferation thresholds, `16` quarterly gaps, `410` HF license repos / `237` OSI); (3) pure `pareto-engine.ts` unit tests (frontier monotonicity, `$0` exclusion on log axes, `costUnit` isolation, **`xai/grok-4.7` quarantined from exact FLOPs**); (4) `writeGeneratedSlice()` in `mkdtempSync` and live `generated/economics.json` both `<= 256,000 B`; (5) zero drift in `packages/cli/src/db-builder.ts` (`86` SQL views) and `apps/playground/DESIGN_SYSTEM.md`. Keep `data/`, `packages/`, `content/`, `../portfolio`, and `DESIGN_SYSTEM.md` byte-untouched.

---

## Guardrails & Upstream Quirks Verified
- **Codebase Locks (`packages/cli/test/pipeline.test.ts`)**: Keep `packages/cli/src/db-builder.ts` (`86` SQL / `87` JSON views), `data/`, `content/`, `../portfolio`, and `apps/playground/DESIGN_SYSTEM.md` byte-untouched.
- **Data Hygiene Quirks Verified Live**:
  1. **`0 / 2,598` `pricing_perf.throughput_tok_s` & `ttft_ms` populated (`NULL` everywhere)**: Upstream live speed/latency APIs are paywalled (Artificial Analysis); NEVER fabricate or bypass. Display an explicit `0 / 2,598` honesty banner and show the `9` audited `human_ai_bandwidth` MLPerf v6.0 / production SLA anchors as an orthogonal reference tab.
  2. **Strict Unit Isolation & Mirror Deduplication**: NEVER mix `inference_cost_usd_per_task` (`8` suites) and `inference_cost_usd_total` (`arc-agi-3`, `rsi-bench`) on a shared USD axis (`costUnit` tag required). Exclude `114` redundant Epoch mirror rows (`arc-agi-1 v1` `56`, `arc-agi-2 v2` `58`). Exclude `7` `$0`-cost eval rows (`1` `TB 4.0`, `1` `SWE-Verified`, `5` `WeirdML v1`) and `68` `$0` free-tier API rows from log-scale axes and surface counts explicitly.
  3. **Strict `2 × N_active × T_tokens` FLOPs/task Guard**: Only compute exact active FLOPs when `params_active_b IS NOT NULL` OR (`architecture_type === 'dense' && params_total_b IS NOT NULL`). This yields `42` exact MoE runs (`23` models) on Terminal-Bench and cleanly quarantines `123` undisclosed-active runs, including `2` `xai/grok-4.7` rows (`params_total_b = 2100`, `architecture_type = null`, `params_active_b = null`).
  4. **Compile-Time Isolation**: `.astro` and `.tsx` modules import ONLY `import type` from `@data/builders/economics` and static JSON from `@data/generated/economics.json` so Vite never bundles `bun:sqlite`.
- **Visual, Legibility & Copy Density (`DESIGN_SYSTEM.md` §1.1, §4.2, §7)**: `.hud-chroma` restricted strictly to hero titles, ring tags, and anomaly badges; `.font-mono-tabular` on all numeric cells/axes/KPIs; zero CRT/rain overlays; copy budgets (`<= 22` words header thesis, `<= 8` words KPI sub-label, `<= 16` words chart subtitle, `<= 15` words/cell, `3–5` tight `[Caveat] -> [Anchor] -> [Impact]` bullets); zero external CDNs, zero local paths, zero PII.
- **Biome `2.6.12` & Strict TS**: `strict: true`, `noUncheckedIndexedAccess: true`, `verbatimModuleSyntax: true`, `noExplicitAny: error`, `useImportType: error`, `useNodejsImportProtocol: error`, no semicolons, single quotes, no trailing commas, 2-space indent, 120 col width.
- **Anti-Contamination & Provenance (`AGENTS.md` §4)**: Aggregate benchmark scores, public API list prices, and audited MLPerf/citation metadata only — zero raw benchmark prompts, test inputs, or answer keys.

---

## Proposed Changes

### Component 1 — Build-Time Segregated Economics Data Pipeline (`apps/playground/src/data/builders/`, `scripts/`, `config/`)
#### [NEW] `apps/playground/src/data/builders/economics.ts`
- Export compact dictionary-interned types (`EconomicsPayload`, `EconomicsMeta`, `EconomicsDicts`, `ParetoSuite`, `ParetoPointTuple`, `TbFlopsPointTuple`, `DeflationQuarterRow`, `DeflationSummaryRow`, `PricingModelTuple`, `MlperfAnchorRow`, `ProliferationThresholdRow`, `QuarterlyGapRow`, `HfLicenseYearRow`) and `buildEconomicsData(paths?: { readonly dbPath?: string }): EconomicsPayload`.
- Reuses `analyzeRing1a(dbPath)` and opens `new Database(dbPath, { readonly: true })` (closed in `finally`):
  - `meta`: `generatedAt`, `pricingTotalRows` (`2,893`), `pricingApiRows` (`2,598`), `pricingApiPaidRows` (`2,530`), `pricingApiZeroRows` (`68`), `pricingGpuSpotRows` (`295`), `pricingTpsPopulated` (`0`), `pricingTtftPopulated` (`0`), `pricingModels2026Paid` (`396`), `pricingModels2026WithEci` (`190`), `pricingHosts2026` (`36`), `multiHostModels2026` (`232`), `multiHostGe2xCount` (`53`), `multiHostGe4xCount` (`16`), `maxHostSpreadX` (`15.65`), `cachePricedRows2026` (`677`), `cacheMedianRatio2026` (`0.1`), `cacheAvgRatio2026` (`0.179`), `canonicalParetoRuns` (`1,212`), `canonicalSuiteCount` (`10`), `zeroCostExcludedRuns` (`7`), `excludedMirrorRuns` (`114`), `tbTokenRuns` (`165`), `tbExactFlopsRuns` (`42`), `tbQuarantinedFlopsRuns` (`123`), `tbGrok47QuarantinedRuns` (`2`), `arc3PairedCount` (`77`), `arc3AdapterWins` (`77`), `arc3MedianDeltaPp` (`22.49`), `arc3MaxDeltaPp` (`80.58`), `arc3MedianCostRatio` (`0.82`), `mlperfAnchorCount` (`9`), `hfTotalRepos` (`410`), `hfOsiRepos` (`237`), `hfOsiPct` (`57.8`).
  - `dicts`: interned string arrays for `orgs`, `harnesses`, `modes`, `efforts`, `modelIds`, `modelNames` (or shared tuple table) to keep `economics.json` well below `256,000 B` (~`115–155 KB`).
  - `paretoSuites`: `10` canonical non-duplicate independent suites with `slug`, `benchmarkId`, `version`, `name`, `costUnit` (`'usd_per_task' | 'usd_total_suite'`), `totalRows`, `positiveRows`, `zeroCostRows`, `humanBaselineScore`, `humanCostUsd`, `points` (`[modelIdx, score, cost, tokens, harnessIdx, modeIdx, effortIdx, activeParamsBOrNull, isDense]`).
  - `tbTokenSeries`: all `165` `Terminal-Bench` (`2.1/3.0/4.0/4.1`) token-tagged runs carrying `version`, `modelIdx`, `score`, `costUsd`, `tokens`, `activeParamsB` (`null` if undisclosed active and not verified `dense` — guaranteeing `xai/grok-4.7` stays `null`), `totalParamsB`, `archKnown` (`'moe' | 'dense' | null`), `effortIdx`.
  - `tb41SaturationDeltas`: copied directly from `analyzeRing1a().fourFactorGrowth.ttcEffortDeltaSummary.terminalBench41HighToMaxDeltas`.
  - `deflation`: `{ quartersAll, quartersMajor, summaryAll, summaryMajor }` across `14` dates (`2023-09-30 → 2026-12-24`) and `5` ECI thresholds (`120, 130, 140, 150, 160`) reconciled 1:1 with `analyzeRing1a().fourFactorGrowth.costForConstantCapability{,MajorCloud}`.
  - `pricing2026`: compact tuples for all `396` paid `2026-12-24` models (`modelId`, `name`, `orgIdx`, `opennessCode`, `eci`, `minUsd`, `maxUsd`, `minIn`, `minOut`, `cacheRatio`, `hosts`, `spreadX`).
  - `mlperfAnchors`: all `9` AI-comparator rows from `human_ai_bandwidth` (`channel_category IN ('llm_text_generation','llm_context_ingestion','inner_speech','conscious_throughput') AND ai_metric_value IS NOT NULL`) with `obsId`, `label`, `category`, `modelId`, `aiValue`, `aiUnit`, `humanValue`, `humanUnit`, `ratio`.
  - `proliferation`: `{ thresholds, quarterlyGaps, hfLicenseByYear }` from `analyzeRing1a().proliferationLag` plus the `9` annual rows (`2018–2026`) from `sources WHERE source_id LIKE 'src-hf-card-%'`.

#### [MODIFY] `apps/playground/scripts/build-data.ts`
- Invoke `buildEconomicsData()` and add `writeGeneratedSlice(GENERATED_DATA_DIR, 'economics.json', economics)` to `slices` inside `slice-budget.json` (hard-failing if `> 256,000 B`).

#### [MODIFY] `apps/playground/src/config/lenses.ts`
- Flip `LENSES[2]` (`slug: '03-economics'`) from `status: 'planned'` to `status: 'live'`.
- Set `primaryViews: ['v_gpu_spot_depreciation', 'v_benchmark_catalog', 'analyze:ring1a']` (retaining `primaryViews[0] === 'v_gpu_spot_depreciation'` so Overview's `primaryViewRows: 295` stays stable).

---

### Component 2 — Lens 3 Feature Slice (`apps/playground/src/features/economics/`)
#### [NEW] `apps/playground/src/features/economics/url-state.ts`
- Allowlist-validated `URLSearchParams` reader/writer (`suite`, `axis`, `openness`, `scaffold`, `scope`, `apiView`, `lagView`, `tab`) via `window.history.replaceState` with zero global store.

#### [NEW] `apps/playground/src/features/economics/pareto-engine.ts`
- Pure deterministic helpers (zero React/DOM/SQLite imports, directly unit-tested in `economics-lens.test.ts`):
  - `computeParetoFrontier(points)`: strictly positive X (`costOrCompute > 0`) sorted ascending by X, keeping monotonic score improvements (`score > bestSoFar`).
  - `computeExactFlopsPerTask(tokens, activeParamsB, totalParamsB, archKnown)`: returns `2 * activeParamsB * 1e9 * tokens` when `activeParamsB > 0`, or `2 * totalParamsB * 1e9 * tokens` strictly when `archKnown === 'dense' && totalParamsB > 0`; returns `null` otherwise (quarantining `xai/grok-4.7` and all undisclosed-active models).
  - `filterSuitePoints(suite, options)` returning positive plotted points, `zeroCostExcluded`, and active Pareto frontier.
  - `summarizeArc3AdapterPairs(suite)` computing paired `Standard` vs `Provider Adapter` dominance counts.
  - `formatUsd(v)`, `formatFlops(v)`, `formatTokens(v)`.

#### [NEW] `apps/playground/src/features/economics/ParetoFrontierHero.tsx`
- Full-width `HudChart` (`heightPx={440}`, hydrated `client:load`):
  - URL-synced `10`-suite selector (explicitly tagging `$/task` vs `$/suite` suites so units are never confused), axis toggle (`USD Cost` / `Tokens/task` / `FLOPs/task` — the latter two enabled on `Terminal-Bench` suites with `42` exact active-param MoE runs vs `123` quarantined badge), openness filter (`All / L0 / L1 / L2 / L4`), and `ARC-AGI-3` scaffold filter (`All / Standard / Provider Adapter`).
  - Overlays: monotone Pareto step line, `$17/task` human panel line (`ARC-AGI-1`), `Refinement` scaffold amber markers, and `TB 4.1` `xhigh→max` saturation callouts. Explicit pill showing excluded `$0` runs. PNG/CSV export.

#### [NEW] `apps/playground/src/features/economics/CostDeflationChart.tsx`
- `HudChart` (`heightPx={380}`): `14`-quarter (`2023-09-30 → 2026-12-24`) log-USD Cost-for-Constant-Capability deflation curves across `ECI >= 120, 130, 140, 150, 160`, with URL-synced **`?scope=all|major`** switch and compact multiplier badge strip (`865.8× / 681.8×` etc., annualized factors where `>= 0.9 yr`).

#### [NEW] `apps/playground/src/features/economics/ApiEconomicsPanel.tsx`
- `HudChart` (`heightPx={380}`) with URL-synced **`?apiView=eci|dispersion|mlperf`** toggle and persistent amber honesty strip **`0 / 2,598 live pricing_perf tok/s & TTFT disclosed (paywalled upstream)`**:
  1. `eci`: `2026-12-24` `ECI vs Min Blended $/M` log-Y scatter (`n=190` matched paid models, colored by openness, showing `90.0%` median prompt-cache discount badge across `n=677` rows).
  2. `dispersion`: top-20 same-day multi-host min–max price range chart (`n=232` multi-host models, `53 >= 2×`, max `15.65×` `mistral-small-3`).
  3. `mlperf`: horizontal log-scale bar chart of the `9` audited `human_ai_bandwidth` MLPerf v6.0 / production decode, prefill, and TTFT SLA anchors (`DeepSeek-R1`, `DeepSeek-V3`, `gpt-oss-120b`, `Llama-3.1-405B`) vs human baseline.

#### [NEW] `apps/playground/src/features/economics/ProliferationLagChart.tsx`
- `HudChart` (`heightPx={380}`) with URL-synced **`?lagView=stages|gap|licenses`**:
  1. `stages`: `10` ECI thresholds (`115–160`) comparing `Lag 1 Any`, `Lag 1 OSI`, `Lag 2 <=36B (24GB GPU)`, and `Lag 2 <=125B (128GB)`.
  2. `gap`: `16`-quarter (`2023-Q1 → 2026-Q4`) closed vs open-any vs OSI-permissive ECI gap highlighting the `-5.56` trough → `-16.17 / -18.50` U-curve re-widening.
  3. `licenses`: `N=410` official HF Hub SPDX repos (`2018–2026`) stacked bars + OSI-permissive `%` W-curve (`89.3% → 33.8% → 72.7% → 66.0%`).

#### [NEW] `apps/playground/src/features/economics/EconomicsEvidenceTable.tsx`
- Searchable, sortable 4-tab HUD table (`?tab=pareto|deflation|pricing|proliferation`, `<= 15 words`/cell, RFC-4180 CSV export) covering active-suite Pareto rows, dual-scope deflation bands, `2026-12-24` API pricing (`396` models w/ spread & cache ratio), and `10` proliferation thresholds.

#### [NEW] `apps/playground/src/features/economics/EconomicsBelowFoldDeck.tsx`
- Composable `client:visible` container housing Row 2 2-column grid (`CostDeflationChart` + `ApiEconomicsPanel`), Row 3 full-width (`ProliferationLagChart`), and Band 4 (`EconomicsEvidenceTable`) with fixed `min-height` containers (zero CLS).

---

### Component 3 — Dedicated Astro Route, Tests & ROADMAP Gate
#### [NEW] `apps/playground/src/pages/lens/03-economics.astro`
- Full 5-band Obsidian Telemetry HUD route importing `economics.json`, `overview.json`, and `search-index.json` statically:
  - Band 1: `LensHeader` (`ringLabel="Ring 1A"`, `paper="Paper I"`, `status="live"`, `stepId="P12.04"`, `<= 22`-word thesis: `ECI≥120 API prices fell 865.8× all-host (681.8× major-cloud) over 2023–2026 while Lag 1 traced a 4.3→8.0 mo U-curve.`, `views={['pricing_perf', 'evals', 'composites', 'human_ai_bandwidth', 'analyze:ring1a']}`).
  - Band 2: `LensKpiStrip` (`4` corner-bracketed cards: `ECI≥120 Deflation` `865.8× / 681.8×` [`all-host / major-cloud · 2023–2026`], `ARC-AGI-1 Peak` `$0.059/task` [`98.5% · 287× under $17 human`], `API Speed / Spread` `0% / 15.65×` [`0/2,598 tok/s · 232 multi-host`], `Lag 1 / 24GB Total` `4.3→8.0 / 12.2m` [`U-curve · -16.17 ECI Q4 gap`]).
  - Band 3 Hero: `ParetoFrontierHero` (`client:load`).
  - Band 3 Rows 2–3 + Band 4: `EconomicsBelowFoldDeck` (`client:visible`).
  - Band 5: `CounterEvidenceDrawer` (`5` tight `[Caveat] -> [Anchor] -> [Impact]` bullets: `0/2,598` live tok/s & TTFT; `123/165` undisclosed active FLOPs incl. `xai/grok-4.7`; `$0` / suite-total / `114` mirror exclusions; `15.65×` host dispersion & `90%` cache-hit distortion; Lag 1 U-curve & custom-license re-fragmentation).
  - Footer: `LensFooterNav` (`prev: 02 Lineage /lens/02-lineage`, `next: 04 Timeline /lens/04-timeline`).

#### [NEW] `apps/playground/test/economics-lens.test.ts`
- Pure-TS `bun:test` suite verifying:
  - `LENSES[2]` (`03-economics`) has `status === 'live'`, `primaryViews[0] === 'v_gpu_spot_depreciation'`, and `LENSES.length === 15`.
  - Exact live SQLite & `analyzeRing1a()` parity across every metric in `P12.04-Q5` (`2,598` API rows, `0` TPS/TTFT, `295` GPU spot, `865.8×`/`681.8×` deflation, `1,212` Pareto runs / `10` suites, `165` TB token runs, `42` exact active-param MoE FLOPs / `123` quarantined / `2` `grok-4.7`, `77/77` ARC-3 Adapter wins, `232` multi-host / `15.65×`, `677` cache-priced / `0.100×` median, `9` MLPerf anchors, `10` proliferation thresholds, `16` quarterly gaps, `410` HF repos / `237` OSI).
  - Pure `pareto-engine.ts` unit tests: monotonicity, `$0` log-axis exclusion, strict `costUnit` isolation, **`computeExactFlopsPerTask` returns `null` for `xai/grok-4.7` (`2,100B` total, `null` active/arch)**.
  - `writeGeneratedSlice()` in `mkdtempSync` and live `generated/economics.json` both `<= 256,000 B`.
  - Zero drift in `packages/cli/src/db-builder.ts` (`v_software_saas_forecast_scorecard`) and `apps/playground/DESIGN_SYSTEM.md` (`86` SQL / `87` JSON views).

#### [MODIFY] `ROADMAP.md` (Tick 2 Only)
- Mark **`P12.04`** `[x]` with completion date, exact `economics.json` byte size, test count, and zero-regression confirmation.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Parity & Budget Verification Queries**:
   - Confirm `bun run playground:data` emits `economics.json` (`<= 256,000 B`, expected `~115–155 KB`) and updates `slice-budget.json`.
   - `bun run query "SELECT COUNT(*) n, COUNT(throughput_tok_s) tps, COUNT(ttft_ms) ttft FROM pricing_perf WHERE pricing_kind='llm_api_token'"` (`2598`, `0`, `0`).
   - `bun run query "SELECT COUNT(*) n FROM evals WHERE benchmark_id='bench/terminal-bench' AND inference_tokens_per_task IS NOT NULL"` (`165`) and verify `42` exact active-param MoE rows vs `123` quarantined (`2` `xai/grok-4.7`).
   - `bun run query "SELECT COUNT(*) n FROM v_gpu_spot_depreciation"` (`295`).
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Reconcile dual-scope deflation (`865.8×`/`681.8×`), ARC-AGI-1 peak (`98.5%` @ `$0.0593/task`), ARC-AGI-3 paired Adapter wins (`77/77`, `+22.49pp`, `0.82×` cost), and Lag 1 U-curve (`13.2 → 4.3 → 8.0 mo`) 1:1 against `content/eras/epoch-0-to-4-validation.md` Pillars 2–3, and surface all `5` caveats inside Band 5 `CounterEvidenceDrawer`.

## Verification Plan (Tick 2 Stage 6)
1. **Observatory Build & Static Hygiene Gate**: `bun run playground:ci` (`playground:data`, `astro check`, `astro build`, `verify-build.ts` — `16/16` routes, `3` live routes placeholder-free, `0` CDN/PII/local paths, all slices `<= 256,000 B`).
2. **Unit & Regression Tests + Full CI**: `bun test apps/playground/test/economics-lens.test.ts apps/playground/test/lineage-lens.test.ts apps/playground/test/progress-lens.test.ts apps/playground/test/playground-shell.test.ts && bun run runner:clean-staging --json && bun run format && bun run ci` (`0` errors, `0` regressions).
3. **Read-Only Guard Checks**: `git diff --stat packages/cli/src/db-builder.ts apps/playground/DESIGN_SYSTEM.md data/ content/` (empty) and `git -C ../portfolio status --short` (unchanged).
4. **Commit Gate**: `bun run runner:commit --message "auto(P12.04): build Lens 3 (/lens/03-economics) Economics, Pareto & Proliferation Lag" --branch auto/phases-4-8 --mode implement --unit phase_12_step_04 --step P12.04 --json`.
