# Implementation Plan — `P4.22` (Validate Historical Tech-Bubble & Equity-Cycle Cliometrics, 1840–2025 vs. 2026–2027+ AI Cycle)

## Goal Description
Benchmark the live `2022–2026` AI infrastructure supercycle empirically against all seven canonical historical GPT/tech-bubble cycles (`1840s UK Railways`, `1890s Electrification`, `1920s Radio/RCA`, `1995–2002 Telecom Dark Fiber`, `2000 Genomics`, `2008 Cleantech 1.0`, `2015–2023 Autonomous Vehicles`) across CapEx % GDP, Shiller CAPE / TR CAPE / ECY, S&P 500 top-10 concentration, financing/SPV/private-credit/vendor-financing regimes (contrasted against `1999–2000` Lucent/Nortel and `2008` ABCP shadow credit), real yields & credit spreads, asset useful life, and the Investor Patience clock — analyzing neutral implications for `2027–2030` market cycles. Keep the **`55`-table manifest**, exact **`8`-row `historical_bubbles` registry** (`pipeline.test.ts:44`), **`13`-blocker constitution**, **`5` regimes**, **`0` rows in `data/audits/forecasts.jsonl`** (`P4.32`), `automation-demand-paradox.md` (`P4.23`), `sovereign-macro.jsonl` (`P7.01`), and `analysis/bubble_cliometrics.py` (`P7.11`) untouched.

**`ROADMAP.md` Completion Gate**: Enrich `data/registries/historical-bubbles.yaml` with FK-verified primary citations and cliometric attributes, expose reproducible SQLite view **`#43 v_historical_bubble_cliometrics`** (`viewsWritten.length: 43 -> 44`) and zero-dependency CLI engine **`bun run analyze:bubbles [--json]`** (`packages/cli/src/bubble-cliometrics.ts` + tests), harden **`validator.ts` Pass `4ab`** (+ negative tests), author the 8-section capstone dossier **`content/macro/historical-tech-bubbles-cliometrics.md`**, append Paper VIII **Finding #57** (`56 -> 57`), cross-link `blk/capex-depreciation-patience` & `mech-deflation-capex-margin-squeeze` if warranted, update `ATTRIBUTION.md` and `AGENTS.md` §5/§6, and mark `P4.22` `[x]` in `ROADMAP.md`.

---

## Locked Decisions From `grill.md`
- **`P4.22-Q1` (Additive Schema & `8`-Row Registry Lock)**: Keep the `55`-table manifest and exact `8` canonical bubble IDs (`pipeline.test.ts:44` locked at `8`). Extend `HistoricalTechBubbleSchema` (`packages/schema/src/macro.ts`) additively with valuation/spread, CapEx/asset-life/drawdown-scope, financing-regime, `linked_long_wave_id`, `perez_phase_classification`, `evidence_tier` (default `'E5_STRUCTURAL_ESTIMATE'`), and `source_ids` FK fields; wire FKs and expanded FTS5 `searchFields.body` in `packages/schema/src/manifest.ts`.
- **`P4.22-Q2` (Primary Historical Sources & Live SQLite Anchoring)**: Anchor all post-1881 US broad-market CAPE/ECY/real-drawdown, credit-spread, S&P 500 concentration, and BEA/Census CapEx % GDP series directly to live SQLite (`equity_valuations`, `v_macro_capex_and_labor_share`, `v_macro_debt_reconsolidation`, `v_investor_patience_thermometer`, `v_private_credit_contagion`), reusing existing verified Ring 2 `sources.jsonl` IDs; live-fetch/cache `8–12` open academic/official primary cliometric `PrimarySource` rows (`metadata_only`, real SHA-256 on HTTP-200, honest `null` on WAF-403 hosts, zero anti-bot/paywall bypass, zero synthetic SHAs) under `.cache/raw/cliometrics/<YYYY-MM-DD>/` covering every non-SQLite historical bubble + Carlota Perez, and emit `1` `PrismaScreeningLog` (`72 -> 73`).
- **`P4.22-Q3` (Strict Anti-Conflation & Right-Censored Patience Clock)**: Enforce four hard rules: (1) **4-Tier AI CapEx % GDP Ladder** (`2026-Q3` GDP `$33,067.806B`: Tier 1 `B935` `1.552%`, Tier 2 `B935+C30 DC` `1.822%`, Tier 2B Memo global 5-hyperscaler CapEx / US GDP `2.15%` TTM / `2.82%` Q-ann., Tier 3 Broad `A679 ICT` `5.382%` while `Y034` Info Equip `2.844%` stays `-0.068 pp` below `2000-Q4` `2.912%`; set `ai-cycle-2022-present` `low: 1.55`, `high: 2.82` with `capex_gdp_scope_note`); (2) **Sector/Flagship vs. Broad-Market Drawdowns** (`equity_drawdown_pct` scoped via `equity_drawdown_scope`, `broad_market_drawdown_pct` strictly from live SQLite Shiller S&P 500 real drawdowns: `80.61%`, `46.82%`, `51.70%`, `25.54%`); (3) **Dual Asset Useful-Life Calibration** (`4.5 yr` silicon `[3.0–6.0]`, `'short_obsolescence_silicon'` vs. `~11.5–15.5 yr` CapEx-weighted blend noting shells, interconnects & *open weights* — not GPUs — as surviving Perez deployment assets); and (4) **Right-Censored Ongoing Neutrality** (`peak_year`, `trough_year`, `equity_drawdown_pct`, `broad_market_drawdown_pct`, `buildout_to_productivity_lag_years`, `investor_patience_quarters` all `null`, `debt_default_severity: 'ongoing'` on `ai-cycle-2022-present`, computing `elapsed_quarters = 16` dynamically in SQL view & CLI).
- **`P4.22-Q4` (Cliometrics Engine, SQL View #43 & Validator Pass `4ab`)**: Ship zero-dependency artifacts on Bun 1.4.2 (leaving `analysis/bubble_cliometrics.py` for `P7.11`): (1) SQLite view **`#43 v_historical_bubble_cliometrics`** (`viewsWritten.length: 43 -> 44`, updating `pipeline.test.ts:131`); (2) **`packages/cli/src/bubble-cliometrics.ts`** exposed via **`bun run analyze:bubbles [--json]`** (`packages/cli/src/index.ts`, `package.json`, + `packages/cli/test/bubble-cliometrics.test.ts`) computing 145-yr Shiller percentiles/z-scores, 8-cycle cross-axis scorecard, weighted standardized multi-axis similarity distance + leave-one-out sensitivity, and 3 neutral academic `2027–2030` scenarios mapped to Regimes `A–E`; and (3) **Validator Pass `4ab`** (`packages/cli/src/validator.ts` + negative tests in `pipeline.test.ts`).
- **`P4.22-Q5` (8-Section Dossier, Paper VIII Finding #57 & Step Boundaries)**: Author `content/macro/historical-tech-bubbles-cliometrics.md` with prominent Academic Non-Investment-Advice Notice, steelmanned bull counter-evidence, and bidirectional falsification; append Finding #57 (`find-ai-cliometric-hybrid-anomaly-short-silicon-life-extreme-concentration-and-patience-clock-2026`, `finding_kind: 'cross_ring_paradox'`, `evidence_tier: 'E5_STRUCTURAL_ESTIMATE'`, `rings: ['2', '3', '4']`, `paper_ids: ['paper_3', 'paper_4', 'paper_5', 'paper_8']`) to `data/synthesis/findings.jsonl` (`56 -> 57`); cross-link `P4.22` baselines into `blk/capex-depreciation-patience` (keeping `4/5` severity) and `mech-deflation-capex-margin-squeeze` if warranted; update `ATTRIBUTION.md`, `AGENTS.md` §5/§6, and mark `P4.22` `[x]` in `ROADMAP.md` — keeping `forecasts.jsonl` (`0`), `P4.23`, `P7.01`, and `P7.11` untouched.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Academic Non-Investment-Advice Notice**: Prominent disclaimer in both `bun run analyze:bubbles` stdout and `content/macro/historical-tech-bubbles-cliometrics.md` stating all comparisons and `2027–2030` scenarios are strictly academic economic research — never investment advice or crash timing calls.
  - **Zero Synthetic SHAs & Non-Bypass Rule**: All newly added `PrimarySource` entries in `data/observations/sources.jsonl` use `storage_mode: 'metadata_only'` with real SHA-256 hashes of bytes cached in `.cache/raw/cliometrics/<YYYY-MM-DD>/`, or honest `content_sha256: null` on WAF-403 / paywalled hosts. NEVER bypass Cloudflare, CAPTCHAs, or paywalls.
  - **`E1` vs. `E5` Discipline & No Subjective Crash Probabilities**: Label live SQLite series (`equity_valuations`, `macro_labor_series`, `corporate_financials`, `SEC` filings) `E1_DISCLOSED_EXACT` and historical cross-cycle range blends, similarity scores, and forward `2027–2030` scenarios strictly `E5_STRUCTURAL_ESTIMATE`. Assign **zero** Brier probabilities in `P4.22` (reserved strictly for `P4.32`).
  - **Append-Only Immutability & Step Boundaries**: Do NOT modify existing rows in `equity_valuations` (`1,887`), `corporate_financials` (`121`), `structured_financing_deals` (`52`), `macro_labor_series` (`13,877`), `long_waves` (`7`), `regimes` (`5`), or `forecasts.jsonl` (`0`). Keep `historical_bubbles` strictly at **`8` rows** (`pipeline.test.ts:44`).
- **Verified Live SQLite Quirks (Must Not Rediscover)**:
  1. **Exact `equity_valuations` Values (Always Query Live, Never Copy Older Prose)**:
     - `1929-09` `CAPE 32.56`, `TR CAPE 39.50`, `ECY -0.61%`, `GS10 3.39%` → `1932-06` `CAPE 5.57`, `ECY 12.41%`, real S&P 500 drawdown **`80.61%`**.
     - `1999-12` `CAPE 44.20`, `TR CAPE 48.11`, `ECY -1.09%`, `GS10 6.28%`, `BAA10Y 173 bps` → `2000-08` real peak `2905.07` (`BAA10Y 251 bps`) → `2002-10` `BAA10Y 382 bps` → `2003-02` `CAPE 21.21`, real S&P 500 drawdown **`46.82%`**.
     - `2007-06` `CAPE 27.42`, `ECY 1.20%`, `DFII10 2.65%`, `BAA10Y 159 bps` → `2007-10` real peak `2490.29` → `2008-12` `BAA10Y 582 bps` → `2009-03` `CAPE 13.32`, `TR CAPE 14.59`, `ECY 7.26%`, `BAA10Y 574 bps`, real S&P 500 drawdown **`51.70%`**.
     - `2021-11` `CAPE 38.58`, `TR CAPE 42.05`, `ECY 3.11%`, `DFII10 -1.07%`, `BAA10Y 181 bps` → `2022-10` `CAPE 27.08`, `DFII10 1.58%`, `BAA10Y 228 bps`, real S&P 500 drawdown **`25.54%`**.
     - `2026-08` `CAPE 41.09` (`98.92nd` pctile, `1,733/1,752` below), `TR CAPE 43.83`, `ECY 1.11%`, `DFII10 2.44%`, `HY OAS 263 bps`, `IG OAS 80 bps`, `BAA10Y 159 bps` → `2026-10` tightest `ECY 0.75%` → `2026-12` `CAPE 38.33` (`97.77th` pctile, `1,713/1,752` below), `TR CAPE 40.78`, `ECY 0.96%`, `DFII10 2.86%`, `HY OAS 355 bps`, `IG OAS 96 bps`, `BAA10Y 158 bps`, real pullback **`-4.80%`**.
  2. **FRED Public Rolling 3Y OAS Truncation**: `BAMLH0A0HYM2` (`HY OAS`) and `BAMLC0A0CM` (`IG OAS`) truncate before `2023-12-26` (`37` monthly rows), so cross-era credit stress (`1999–2002`, `2007–2009`, `2021–2022`, `2026`) anchors on Moody's 41-year **`BAA10Y`** (`1986–2026`) paired with `2026` `HY OAS 355 bps` / `IG OAS 96 bps` as side-by-side memo columns.
  3. **Divergent BEA Sub-Series (`2026-Q3` vs. `2000-Q4`)**: `Y034` Info Processing Equip (`2.844%` GDP) remains **`-0.068 pp` *below*** `2000-Q4` (`2.912%`), whereas `B935` Computers (`1.552%` vs. `1.001%`) is `+55%` higher, `B935+C30 DC` is `1.822%` (`$602.485B` SAAR; `Oct-26p` DC `$105.186B` SAAR = `0.318%` of `Q3` GDP), `B985` Software is `2.538%` (`+0.989 pp`), and broad `A679 ICT` is `5.382%` (`+0.921 pp`).
  4. **SEC EDGAR Akamai `User-Agent` Rule**: When caching Ford FY2022 `10-K` (Argo AI) or GM FY2024 `10-K` (Cruise), use `App/Version (email)` format (no `(+https://...)` URL in `User-Agent`) and stay `<= 10 req/s`.
  5. **Formatting & TypeScript Rules**: `strict: true`, `noUncheckedIndexedAccess: true`, `verbatimModuleSyntax: true`, `noExplicitAny: error`, no semicolons, single quotes, no trailing commas, 2-space indent, `import type`, `node:` prefix. Preserve YAML comments in `data/synthesis/mechanisms.yaml`.

---

## Proposed Changes

### Component 1 — Schema, Manifest & Validator (`packages/schema`, `packages/cli`)

#### [MODIFY] `packages/schema/src/macro.ts`
- Extend `HistoricalTechBubbleSchema` additively (keeping all existing required/default fields 100% intact and making every new field optional/nullable or defaulted so existing consumers stay unbroken):
  - `peak_shiller_cape`: `z.number().positive().nullable().default(null)`
  - `trough_shiller_cape`: `z.number().positive().nullable().default(null)`
  - `peak_excess_cape_yield_pct`: `z.number().nullable().default(null)`
  - `peak_index_top10_concentration_pct`: `z.number().min(0).max(100).nullable().default(null)`
  - `peak_real_10y_yield_pct`: `z.number().nullable().default(null)`
  - `peak_credit_spread_bps`: `z.number().nonnegative().nullable().default(null)`
  - `trough_credit_spread_bps`: `z.number().nonnegative().nullable().default(null)`
  - `credit_spread_metric_note`: `z.string().min(1).nullable().default(null)`
  - `capex_gdp_scope_note`: `z.string().min(1).nullable().default(null)`
  - `asset_useful_life_years_low`: `z.number().positive().nullable().default(null)`
  - `asset_useful_life_years_high`: `z.number().positive().nullable().default(null)`
  - `asset_survival_class`: `z.enum(['multi_decade_physical', 'medium_decade_hybrid', 'short_obsolescence_silicon', 'ip_protocol_intangible']).nullable().default(null)`
  - `broad_market_drawdown_pct`: `z.number().min(0).max(100).nullable().default(null)`
  - `equity_drawdown_scope`: `z.string().min(1).nullable().default(null)`
  - `financing_regime`: `z.enum(['equity_calls_and_debentures', 'pyramided_holding_debt_and_margin', 'retail_margin_equity', 'vendor_financing_and_hy_telecom_debt', 'vc_and_public_biotech_equity', 'vc_subsidy_and_manufacturing_debt', 'corporate_rd_and_spac_equity', 'hyperscaler_ocf_spv_leases_and_private_credit']).nullable().default(null)`
  - `vendor_or_shadow_financing_intensity`: `z.enum(['low', 'moderate', 'high', 'extreme']).nullable().default(null)`
  - `financing_structure_notes`: `z.string().min(1).nullable().default(null)`
  - `linked_long_wave_id`: `SlugIdSchema.nullable().default(null)`
  - `perez_phase_classification`: `z.enum(['installation_frenzy_to_crash', 'deployment_boom_crash', 'sector_subcycle_within_wave', 'ongoing_installation_test']).nullable().default(null)`
  - `evidence_tier`: `EvidenceTierSchema.default('E5_STRUCTURAL_ESTIMATE')`
  - `source_ids`: `z.array(SlugIdSchema).default([])`

#### [MODIFY] `packages/schema/src/manifest.ts`
- On `historical_bubbles` manifest entry:
  - Add `fks`: `{ field: 'linked_long_wave_id', targetTable: 'long_waves', optional: true }` and `{ field: 'source_ids', targetTable: 'sources', isArray: true }`. *(Verify exact FK config property names matching adjacent entries in `manifest.ts` before editing!)*
  - Expand `searchFields.body` to include `debt_default_severity`, `financing_regime`, `asset_survival_class`, `financing_structure_notes`, `capex_gdp_scope_note`, and `post_crash_infra_survival_notes`.

#### [MODIFY] `packages/cli/src/validator.ts`
- Add **Pass `4ab`** for `historical_bubbles`:
  1. `peak_capex_pct_gdp_low <= peak_capex_pct_gdp_high` (when both non-null) and `asset_useful_life_years_low <= asset_useful_life_years <= asset_useful_life_years_high` (when present).
  2. Chronology: `era_start_year <= peak_year <= trough_year` (when non-null).
  3. Strict ongoing-vs-completed invariant: if `debt_default_severity === 'ongoing'`, require `peak_year === null`, `trough_year === null`, `equity_drawdown_pct === null`, `broad_market_drawdown_pct === null`, `buildout_to_productivity_lag_years === null`, `investor_patience_quarters === null`; if completed (`!== 'ongoing'`), require `peak_year`, `trough_year`, `equity_drawdown_pct`, `buildout_to_productivity_lag_years`, and `investor_patience_quarters` all non-null.
  4. Valuation sanity: if both `peak_shiller_cape` and `trough_shiller_cape` are non-null, require `trough_shiller_cape < peak_shiller_cape`.
  5. Provenance hygiene: deduped `source_ids` (no duplicates), `source_ids.length >= 1` on every bubble record, and non-null `linked_long_wave_id` (referencing a valid `long_waves` row via FK pass).
  6. Note: keep `peak_credit_spread_bps` / `trough_credit_spread_bps` unrestricted in order only if noting `BAA10Y` spikes at trough (`trough >= peak` is normal for credit spreads — assert `>= 0` only, NOT `trough < peak`!).

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(43)` → **`44`** (line `131`).
- Keep `expect(report.counts.historical_bubbles).toBe(8)` (line `44`) unchanged.
- Assert `v_historical_bubble_cliometrics.json` exists with `8` rows, `ai-cycle-2022-present` has `is_ongoing_cycle === 1`, `elapsed_or_completed_patience_quarters === 16`, and non-null `source_count >= 1`.
- Add negative validator tests covering Pass `4ab` (inverted CapEx % GDP bounds, ongoing cycle given a non-null `peak_year`, completed cycle missing `investor_patience_quarters`, `trough_shiller_cape >= peak_shiller_cape`, duplicate `source_ids`, empty `source_ids`).

---

### Component 2 — SQLite View #43, Deterministic Cliometrics Engine & CLI (`packages/cli`, `package.json`)

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Leave all `42` existing SQL views completely untouched.
- Append SQL view **`#43 v_historical_bubble_cliometrics`** to `ANALYTICAL_VIEWS_SQL` (`viewsWritten.length: 43 -> 44`):
  - CTE `ai_ref`: pulls `asset_useful_life_years` for `ai-cycle-2022-present` (`4.5`), latest `2026-08` peak `shiller_cape` (`41.09`), latest `2026-12` `shiller_cape` (`38.33`), `hy_credit_spread_bps` (`355`), `ig_credit_spread_bps` (`96`), `real_10y_yield_pct` (`2.86`), and `2026-Q3` `v_macro_capex_and_labor_share` scalars (`computers_pct_gdp`, `computers_plus_dc_pct_gdp`, `ict_pct_gdp`).
  - Join `historical_bubbles hb` with `LEFT JOIN long_waves lw ON lw.id = hb.linked_long_wave_id` and `CROSS JOIN ai_ref`.
  - Project: core bubble columns + `long_wave_number`, `long_wave_name`, `capex_pct_gdp_mid` (`ROUND((low+high)/2.0, 3)`), `asset_life_ratio_vs_ai` (`ROUND(hb.asset_useful_life_years / NULLIF(ai_ref.ai_life_yr, 0), 2)`), `is_ongoing_cycle` (`CASE WHEN hb.debt_default_severity = 'ongoing' THEN 1 ELSE 0 END`), `elapsed_or_completed_patience_quarters` (`COALESCE(hb.investor_patience_quarters, (2026 - hb.era_start_year) * 4)` → `16` for `2022..2026`), `shiller_cape_vs_2026_peak_pct` (`ROUND((hb.peak_shiller_cape / ai_ref.ai_peak_cape - 1.0) * 100.0, 2)`), `credit_spread_widening_bps` (`hb.trough_credit_spread_bps - hb.peak_credit_spread_bps`), `red_flag_count` (`json_array_length(hb.red_flags_present)`), `source_count` (`json_array_length(hb.source_ids)`), and `latest_ai_2026q3_b935_pct_gdp` / `latest_ai_2026q3_b935_dc_pct_gdp` / `latest_ai_2026q3_ict_pct_gdp` / `latest_ai_2026_12_hy_oas_bps` reference columns.
  - Ordered by `hb.era_start_year ASC`.

#### [NEW] `packages/cli/src/bubble-cliometrics.ts`
- Zero external dependencies (`Database` from `bun:sqlite`, `existsSync` from `node:fs`), mirroring `macro-debt-analysis.ts` and `spof-dag-analysis.ts`.
- Export pure typed functions + `analyzeHistoricalBubbles(dbPath)`:
  1. `computeShillerDistributionStats(sp500Rows)` -> exact 145-yr (`1,752` mo) mean, median, sample SD, percentile rank, and z-score for `1929-09`, `1999-12`, `2007-06`, `2021-11`, `2026-08`, and `2026-12` (both `CAPE`, `TR CAPE`, and `ECY`), plus verified real peak-to-trough drawdowns (`1929–32`, `2000–03`, `2007–09`, `2021–22`, `2026-08..12`).
  2. `computeCapexGdpFourTierLadder(macroRows, debtSummary)` -> Tier 1 `B935` (`1.552%` vs. `2000-Q4` `1.001%`), Tier 2 `B935+C30 DC` (`1.822%`), Tier 2B Memo global 5-hyperscaler CapEx / US GDP (`2.15%` True-TTM / `2.82%` Q-ann.), Tier 3 Broad `A679 ICT` (`5.382%` vs. `2000-Q4` `4.461%`), plus `Y034` Info Equip (`2.844%` vs. `2000-Q4` `2.912%`, `-0.068 pp`) & `B985` Software (`2.538%` vs. `1.549%`).
  3. `computeCompletedCycleBenchmarks(bubbleRows)` -> completed-only (`n=7`, strictly excluding `ongoing` AI!) min / median / mean / max for `peak_capex_pct_gdp_mid`, `asset_useful_life_years`, `buildout_to_productivity_lag_years`, `equity_drawdown_pct`, `broad_market_drawdown_pct` (`n=4` US post-1881 cycles), and `investor_patience_quarters` (`[10,14,16,18,20,24,26]`, median `18`) alongside AI's right-censored `16` elapsed quarters (`2022-Q4..2026-Q4`; `12` since `2024-Q1`).
  4. `computeMultiAxisSimilarity(bubbleRows)` -> computes standardized Euclidean distance (z-scored across observed values per axis, tracking `nAxesUsed` so missing pre-1881 CAPE/concentration never biases distances!) across 5 dimensions (`capex_gdp_mid`, `asset_useful_life_years`, `peak_shiller_cape`, `vendor_shadow_intensity_ordinal`, `debt_severity_or_financing`) under both equal weights AND **leave-one-out sensitivity sweeps**, plus **nearest-analog-per-axis** breakdown (proving the **AI Hybrid Anomaly**: Valuation/Vendor Loops ≈ `1995–2002 Telecom`, Asset Life ≈ `2015–2023 AVs`, Broad-ICT GDP ≈ `1840s UK Railways`, Cash-Flow Fortress ≈ *unprecedented*).
  5. `computeNeutral2027To2030Scenarios(context)` -> three strictly non-probabilistic, non-investment-advice academic scenario templates (`soft_landing_earnings_absorption` → Regimes `A`/`B`, `prolonged_digestion_and_capex_moderation` → Regimes `C`/`D`, `credit_tightening_and_capex_reset` → Regime `E`) with concrete observable triggers (`HY OAS`, `BAA10Y`, `CAPE`/`ECY`, hyperscaler CapEx YoY, `CoreWeave` `2027` maturity wall, AI gross profit vs. D&A).
  6. `analyzeHistoricalBubbles(dbPath)` -> combines all modules plus live `P4.21` anchors (`macro-debt-analysis` / SQLite `v_macro_debt_reconsolidation` & `v_investor_patience_thermometer` summary).

#### [NEW] `packages/cli/test/bubble-cliometrics.test.ts`
- Pure math tests: percentile/z-score invariants (`[0, 100]`), right-censored exclusion (`ai-cycle-2022-present` never enters completed-cycle median `18`), leave-one-out similarity determinism & zero NaN/Infinity, nearest-analog-per-axis assertions.
- Live SQLite tests: `8` rows in `v_historical_bubble_cliometrics`, `1,752` Shiller rows (`2026-08` `41.09` = `98.92nd` pctile, `2026-12` `38.33` = `97.77th` pctile), `4`-tier CapEx % GDP exact reconciliation (`1.552%`, `1.822%`, `2.15%–2.82%`, `5.382%`, `Y034` `-0.068 pp`), `elapsed_or_completed_patience_quarters === 16`, `0` NaN/Infinity across full JSON report.

#### [MODIFY] `packages/cli/src/index.ts` & `package.json`
- Add `analyze:bubbles [--json]` handler (printing concise Academic Non-Investment-Advice notice + 8-cycle table, 4-tier GDP ladder, Shiller percentiles, similarity & leave-one-out summary, and `2027–2030` scenario matrix; `--json` full payload), update CLI help text.
- Add `"analyze:bubbles": "bun packages/cli/src/index.ts analyze:bubbles"` to `package.json`.

---

### Component 3 — Primary Sources, Enriched `historical-bubbles.yaml`, Capstone Dossier, Finding #57 & Docs (`data/`, `content/`, Docs)

#### [MODIFY] `data/observations/sources.jsonl` & `data/audits/prisma-logs.jsonl`
- Live-fetch and cache `8–12` open academic/official primary cliometric sources under `.cache/raw/cliometrics/<YYYY-MM-DD>/` (`storage_mode: 'metadata_only'`, real SHA-256 on HTTP-200, honest `null` on WAF-403/paywall hosts, zero bypass):
  - `1840s UK Railways`: Andrew Odlyzko (*Collective Hallucinations and Inefficient Markets: The British Railway Mania of the 1840s* / UMN) and/or Campbell & Turner (Bank of England / open working paper on British Railway Mania).
  - `1890s Electrification`: Paul A. David (1990) *The Dynamo and the Computer: An Historical Perspective on the Modern Productivity Paradox* (open PDF/metadata) + SEC Public Utility Holding Company Act (PUHCA 1935) historical release / Federal Trade Commission utility report.
  - `1920s Radio/RCA`: Eugene N. White (1990) *The Stock Market Boom and Crash of 1929 Revisited* (*JEP* open AEA PDF) and/or Fed historical banking/margin note.
  - `1995–2002 Telecom Dark Fiber`: SEC `WorldCom` enforcement/litigation release (`LR-17588` / `2002-94` on `sec.gov`) and/or Federal Reserve / FCC telecom investment report (complementing existing `src-sec-lucent-2004-67-lr18715` and `src-sec-nortel-lr20333-2007`).
  - `2000 Genomics`: NHGRI *The Cost of Sequencing a Human Genome* (`genome.gov` open data page).
  - `2008 Cleantech 1.0`: Gaddy, Sivaram, Jones & Wayman (2017) *Venture Capital and Cleantech* (MIT Energy Initiative / *Energy Policy* open metadata) and/or NREL/OWID solar PV cost curve.
  - `2015–2023 AVs`: Ford Motor Company FY2022 `10-K` (Argo AI `$2.7B` impairment, SEC EDGAR with `App/Version (email)` UA) and General Motors FY2024 `10-K` (Cruise robotaxi wind-down charge, SEC EDGAR).
  - Theoretical Anchor: Carlota Perez (2002) *Technological Revolutions and Financial Capital* (official `carlotaperez.org` / Edward Elgar metadata record).
- Emit `1` `PrismaScreeningLog` entry (`72 -> 73`) recording exact fetched/cached/WAF-null counts.

#### [MODIFY] `data/registries/historical-bubbles.yaml`
- Keep exact **`8` canonical IDs** (`uk-railways-1840s`, `electrification-1890s`, `radio-rca-1920s`, `dotcom-telecom-1995`, `genomics-biotech-2000`, `cleantech-solar-2008`, `av-hype-2015`, `ai-cycle-2022-present`).
- Populate ALL new `HistoricalTechBubbleSchema` fields faithfully from live SQLite (`equity_valuations`, `v_macro_capex_and_labor_share`) and the verified primary sources (`source_ids` + `linked_long_wave_id` → `wave-2..wave-6`), strictly preserving right-censored `null`s & `'ongoing'` status on `ai-cycle-2022-present`.

#### [NEW] `content/macro/historical-tech-bubbles-cliometrics.md`
- Complete 8-section monograph dossier anchored 100% to `bun run analyze:bubbles --json` and `v_historical_bubble_cliometrics`:
  1. **Executive Summary, Academic Non-Investment-Advice Disclaimer & The AI Cliometric Hybrid Anomaly**
  2. **Full 8-Cycle Empirical Matrix (`v_historical_bubble_cliometrics`)** (`1840s`–`2026`, sector vs. S&P 500 real drawdowns, `long_waves` mapping, `source_ids`)
  3. **4-Tier CapEx % GDP Reconciliation** (`B935 1.552%`, `B935+C30 DC 1.822%`, `5-Hyperscaler 2.15%–2.82%`, `A679 ICT 5.382%`, `Y034 -0.068 pp` vs. `2000-Q4`, `Oct-26p` DC `$105.19B`, vs. `1847` UK Railways `4%–6%`)
  4. **145-Year Shiller CAPE/TR CAPE/ECY, Real Yields & `38.3%–40.7%` S&P 500 Concentration** (`1881–2026` percentiles/z-scores, `2026-08` #2 all-time `41.09`, `ECY 0.75%–0.96%` vs. `2021-11` `3.11%` & `1999-12` `-1.09%`)
  5. **Financing & Shadow-Credit Comparison** (`1840s` equity calls → `1929` Insull pyramids & margin → `1999–2000` Lucent/Nortel/WorldCom → `2008` ABCP `-$350B` → `2026` `$728.1B` OCF + `$1.28T` uncommenced leases + `$271.1B` SPV/backstops + `~$1.5T` BIS debt & `94×` NAIC/Solvency II wedge)
  6. **The Asset-Life Inversion & Perez Survival Paradox** (`4.5 yr [3–6]` silicon vs. `25–50 yr` fiber/grids/rails, `~11.5–15.5 yr` blended asset pool, shells/interconnects/*open weights* as surviving deployment-phase assets)
  7. **Investor Patience Clock (`16` Elapsed vs. `18` Median), Multi-Axis Similarity Sensitivity & Neutral `2027–2030` Scenarios** (leave-one-out similarity, `P4.21` `p_5d=0.0083` patience fatigue, 3 non-probabilistic scenarios mapped to Regimes `A–E`)
  8. **Steelmanned Bull Counter-Evidence, Bidirectional Falsification & Handoffs** (`$728.1B` self-funded OCF vs. profitless 1999 CLECs, `NVDA 16.1×` P/E on `$226.3B` NI vs. `Cisco >100×`, `A100` `6.5-yr` tail, calm `355 bps` HY OAS / `158 bps` BAA10Y, `$819.5B` sovereign pledges; explicit handoffs to `P4.23`, `P4.32`, `P7.01`, `P7.11`)

#### [MODIFY] `data/synthesis/findings.jsonl`, `data/registries/blockers.yaml`, `data/synthesis/mechanisms.yaml`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append Paper VIII **Finding #57** (`find-ai-cliometric-hybrid-anomaly-short-silicon-life-extreme-concentration-and-patience-clock-2026`, `step_id: 'P4.22'`, `finding_kind: 'cross_ring_paradox'`, `evidence_tier: 'E5_STRUCTURAL_ESTIMATE'`, `rings: ['2', '3', '4']`, `paper_ids: ['paper_3', 'paper_4', 'paper_5', 'paper_8']`) (`56 -> 57`).
- Cross-link `P4.22` cliometric baselines into `blk/capex-depreciation-patience` (keeping calibrated severity `4/5` and deduping `source_ids`) and `mech-deflation-capex-margin-squeeze` (preserving YAML comments!).
- Update `ATTRIBUTION.md` for new primary historical providers, `AGENTS.md` §5 (`43` SQL views / `44` JSON exports incl. `v_historical_bubble_cliometrics`, `bun run analyze:bubbles [--json]`) and §6 (verified `P4.22` quirks: `Y034` `-0.068 pp`, `BAA10Y` 41-yr bridge, right-censored `ongoing` rule, Ford/GM SEC UA), and mark **`P4.22` as `[x]`** in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite & `analyze:bubbles` Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT id, era_start_year, peak_year, capex_pct_gdp_mid, asset_useful_life_years, asset_life_ratio_vs_ai, peak_shiller_cape, broad_market_drawdown_pct, elapsed_or_completed_patience_quarters, is_ongoing_cycle, source_count FROM v_historical_bubble_cliometrics;"` *(MUST return `8` rows, `ai-cycle-2022-present` `is_ongoing_cycle=1`, `elapsed=16`, `source_count>=1`!)*
   - `bun run query "SELECT COUNT(*) AS n_bubbles FROM historical_bubbles;"` *(MUST equal `8`!)*
   - `bun run query "SELECT COUNT(*) AS n_forecasts FROM forecasts;"` *(MUST remain `0` until `P4.32`!)*
   - `bun run query "SELECT COUNT(*) AS n_prisma FROM prisma_logs;"` *(MUST equal `73`!)*
   - `bun run analyze:bubbles` and `bun run analyze:bubbles --json` *(verify 0 `NaN`/`Infinity`, exact parity with SQLite & `macro-audit`)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Reconcile every figure in `content/macro/historical-tech-bubbles-cliometrics.md` and `Finding #57` 1:1 against `bun run analyze:bubbles --json` and live SQLite (`0` prose-vs-SQLite drift).
   - Actively steelman the non-bubble / sustainable-diffusion hypothesis: `$728.1B/yr` self-funded OCF (vs. cash-burning 1999 CLECs), `NVDA` `16.1×` trailing P/E on `$226.3B` NI (vs. `Cisco >100×`), `Y034` Info Equip still `-0.068 pp` *below* `2000-Q4`, `A100` `6.5-yr` revenue tail, calm `HY OAS 355 bps` / `BAA10Y 158 bps`, `20–30 yr` shell/substation share, `open weights` as surviving Perez public good, and `$819.5B` sovereign compute pledges.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Regression Tests**:
   - `bun test packages/cli/test/pipeline.test.ts packages/cli/test/bubble-cliometrics.test.ts packages/cli/test/macro-debt-analysis.test.ts`
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0` across `typecheck`, `lint`, `test`, `validate`, `build:db`, `export:parquet`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.22): validate historical tech-bubble cliometrics (1840-2026)" --branch auto/phases-4-8 --mode implement --unit phase_4_step_22 --step P4.22 --json`
4. **Threaded Phase 4 Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 4 --step P4.22 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver via Gmail reply helper onto thread `1a2b099619d04fad`.
