# Implementation Plan — `P4.20` (Ingest FRED & U.S. BLS Macro-Labor & Investment Series)

## Goal Description
Populate canonical `data/macro/macro-labor-series.jsonl` (`0` `fred-bls` rows today alongside `2,823` `P4.18` energy-grid rows) and extend `data/geopolitics/sociology-indicators.jsonl` (`0` `entry_level_white_collar_hiring_share_pct` rows today alongside `765` Ring 1B rows) via zero-auth Adapter **#41** (`packages/pipeline/src/adapters/fred-bls.ts`) across **five verified official U.S. public data streams**: (1) **St. Louis FRED `fredgraph.csv`** (BEA NIPA GDP/GDI/COE/ICT/Software/IPP + BLS Labor Share + U-3/U-6/EPOP/sector employment/wages/CPI/JOLTS + monthly-averaged Indeed Hiring Lab indices), (2) **U.S. BLS Public Data API v1** (granular NAICS 51/54 employment, hourly wages & Information JOLTS hires rate), (3) **U.S. Census Bureau C30 `privsatime.xlsx`** (seasonally adjusted private `Data center`, `Office`, `General`, and `Computer/electronic/electrical` construction put-in-place), (4) **Federal Reserve Bank of New York College Labor Market CSVs** (recent-grad vs. all-college unemployment/underemployment, real early-career wages, and `14`-major snapshot), and (5) **U.S. BLS CPS Table 11b (`2019–2025`)** (annual Age `20–24` & `16–24` white-collar employment shares as the Apprenticeship Cliff stock proxy). Expose SQLite views **#40 `v_macro_capex_and_labor_share`** and **#41 `v_white_collar_and_apprenticeship_cliff`** (**`42` JSON exports** including `summary.json`), harden `validator.ts` **Pass `4aa`** & **Pass `4k`**, author SQLite-anchored 7-section Ring 2 dossier **`content/macro/fred-bls-macro-labor-and-investment-2026.md`**, enrich `blk/macro-demand-fiscal-shock` and `mech-dual-front-displacement-fiscal-contraction`, and append Paper VIII Finding **#55** (`find-ict-capex-dotcom-breakout-labor-share-sub50-and-apprenticeship-cliff-flow-stock-paradox-2026`, `E1_DISCLOSED_EXACT`).

**`ROADMAP.md` Completion Gate**: Pull ICT/AI CapEx % of nominal GDP, labor share of GDP, white-collar sector employment/wages, and entry-level hiring shares (Apprenticeship Cliff proxy).

---

## Locked Decisions From `grill.md`
- **`P4.20-Q1` (Additive `MacroEconomicSeriesSchema` & `sociology_indicators` FTS5 Indexing)**: Keep `DATASET_MANIFEST.length === 55`, keep `append_only` on both `macro_labor_series` (`2,823` `P4.18` rows untouched) and `sociology_indicators` (`765` existing rows untouched). Extend `MacroEconomicSeriesSchema` additively with `'quarterly'` in `period_granularity` and `5` new `metric_name` values (`'white_collar_employment_k'`, `'ict_capex_usd_b'`, `'job_postings_index'`, `'jolts_hires_rate_pct'`, `'recent_grad_underemployment_pct'`). Leave `SociologyIndicatorSchema` unchanged and wire FTS5 `searchFields` (`title: 'record_id'`, `body: ['country_iso2', 'period', 'segment', 'metric_name', 'unit']`) on `sociology_indicators` in `packages/schema/src/manifest.ts`.
- **`P4.20-Q2` (Zero-Auth Five-Stream Official Government Adapter #41 `fred-bls.ts`)**: `id: 'fred-bls'`, `providerId: 'fred-bls'`, `ring: '2'`, `paperId: 'paper_3'`, `requiredEnvVars: []`, `optionalEnvVars: ['FRED_API_KEY', 'BLS_API_KEY']`, caching all raw payloads under `.cache/raw/fred-bls/<YYYY-MM-DD>/`: (1) FRED `fredgraph.csv` (`1990-Q1..2026-Q3` quarterly NIPA/BLS labor share, annual `W270RE1A156NBEA`, macro/sector labor series, and daily Indeed Hiring Lab indices aggregated to monthly means); (2) 1 batched BLS API v1 `POST` (`2017–2026`, `17` NAICS 51/54 & JOLTS series); (3) Census C30 `privsatime.xlsx` (`Private SA`, `2017-01..2026-10` monthly + `2014–2016` annual means + quarterly DC construction % GDP); (4) 4 NY Fed College Labor Market CSVs (`2017-01..2026-09` monthly + `1990–2016` annual means + `1990–2025` annual real wages + `14`-major outcomes snapshot); and (5) 7 BLS CPS Table 11b HTML tables (`2019–2025` Age `20–24` & `16–24` shares emitted into both `sociology_indicators` and `macro_labor_series`). Target disciplined row volume (`~5,500–7,000` `macro_labor_series` + `~100–130` `sociology_indicators`).
- **`P4.20-Q3` (Three-Layer ICT CapEx Attribution, Real-vs-Nominal Wage Deflation, Labor-Share Dual-Series Hygiene & Flow-vs-Stock Counter-Evidence)**: Stratify CapEx % GDP across 3 explicit layers (`B935` Computers `1.55%` GDP; `B935 + Census C30 Data center` `1.87%` GDP; broad `A679` ICT `5.38%` GDP, reconciled against `P4.12` 5-hyperscaler FY2025 `$378.72B`); emit both nominal (`usd_per_hour`) and `CPIAUCSL`-deflated real (`real_usd_per_hour_2022`, `2022-11` base) BLS CES wages; isolate BEA `COE/GDP` & `COE/GDI` (`percent`) from BLS `PRS85006173` (`index_2017_100`); frame the Apprenticeship Cliff as a **Flow-vs-Stock Paradox** and steelman non-AI confounders (2021–2022 ZIRP over-hiring unwind, higher-for-longer `DFII10`, CS/CE degree supply surge, pre-2019 secular labor-share decline, and `80.7%` prime-age EPOP).
- **`P4.20-Q4` (SQLite Views `#40`–`#41`, Dossier, Blocker #11, Mechanism & Finding #55)**: Add `#40 v_macro_capex_and_labor_share` and `#41 v_white_collar_and_apprenticeship_cliff` (`39 → 41` SQL views / `40 → 42` JSON exports incl. `summary.json`); author 7-section SQLite-anchored dossier `content/macro/fred-bls-macro-labor-and-investment-2026.md`; enrich `blk/macro-demand-fiscal-shock` (severity `3/5`) and `mech-dual-front-displacement-fiscal-contraction` (`empirical_status: 'partially_observed'`); append Paper VIII Finding **#55** (`find-ict-capex-dotcom-breakout-labor-share-sub50-and-apprenticeship-cliff-flow-stock-paradox-2026`, `finding_kind: 'cross_ring_paradox'`, `evidence_tier: 'E1_DISCLOSED_EXACT'`).
- **`P4.20-Q5` (Hardened `validator.ts` Pass `4aa` & Pass `4k` + Deterministic Offline-Replay Tests)**: Extend Pass `4aa` (`quarterly` regex, canonical units & domain bounds on all `P4.20` metrics, required metadata fields on `fred-bls`) and Pass `4k` (composite uniqueness on `sociology_indicators`); bump `viewsWritten.length` `40 → 42` and add negative Pass `4aa` / Pass `4k` tests in `packages/cli/test/pipeline.test.ts`; add `packages/pipeline/test/fred-bls.test.ts` verifying all 5 stream parsers and `0`-diff / `0`-conflict `append_only` offline replay across both tables.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Zero `.env` / Zero Auth Secrets (`V02`/`V11`)**: `requiredEnvVars: []` — never create `.env` or require `FRED_API_KEY` / `BLS_API_KEY`.
  - **License & Storage Hygiene**: `FRED`/`BEA`, `U.S. BLS`, `U.S. Census C30`, and `NY Fed` public data are `Public-Domain` / public research metadata (`structured_digest_only` for web summaries where appropriate; raw CSV/JSON/XLSX/HTML cached strictly under gitignored `.cache/raw/fred-bls/<YYYY-MM-DD>/` with real SHA-256 hashes; zero raw binary dumps committed to Git).
  - **Append-Only Temporal Immutability**: Both `macro_labor_series` and `sociology_indicators` use **`append_only`** (`staging.ts:65,71`). Deterministic `obs_id` / `record_id` keys guarantee `0`-diff / `0`-conflict offline replay and leave all `2,823` `P4.18` rows and `765` Ring 1B rows untouched.
  - **Canonical Source Preservation**: Reuse existing FRED credit/yield sources (`src-fred-{baa10y,bamlc0a0cm,bamlh0a0hym2,dfii10}-2026`) only as read-only references (never overwrite); emit distinct `P4.20` `PrimarySource` IDs and rely on `preserveCanonicalSourceEnrichments()`.
  - **Non-Investment-Advice & Bidirectional Falsification**: Purely academic macro-labor & capital-cycle research; explicitly steelman ZIRP over-hiring unwind, real-yield tightening, CS-major supply surges, pre-2019 intangible shifts, and stable stock employment against displacement hypotheses.
- **All 8 Verified Live Upstream Quirks (`AGENTS.md` §6)**:
  1. **FRED `W209RC1Q027SBEA` is `DISCONTINUED`**: Title explicitly reports `Compensation of employees (DISCONTINUED)`. Always use active **`COE`** (`1990-01-01..2026-07-01`, `147` quarters, `$16,452.489B` SAAR Q3 2026).
  2. **FRED `404` on Granular NAICS 2022 Tech Series**: `CES5051320001/03` (Software Publishers), `CES5051800003` (Data Processing/Hosting avg hourly earnings), and `JTS5100HIR` return `HTTP 404` on FRED `fredgraph.csv`, whereas **U.S. BLS Public Data API v1** serves them live through `2026-M11`.
  3. **BLS `CES5051820001` Retired Under NAICS 2022**: BLS API v1 returns `"Series does not exist for Series CES5051820001"`; use 4-digit **`CES5051800001` / `CES5051800003`** (Computing Infrastructure Providers, Data Processing, Web Hosting, and Related Services).
  4. **Census C30 `privsatime.xlsx` Layout & Preliminary Flag**: Sheet `"Private SA"` stores rows **reverse-chronologically** (`Oct-26p` first, `Jan-14` last) with `p` (preliminary) / `r` (revised) suffixes on date labels; `Data center` is **`col_9`**, `Office` is `col_7`, `General` is `col_8`, and `Computer/electronic/electrical` Manufacturing is `col_66` (values in USD millions SAAR — divide by `1,000` for `usd_billions_saar`). Tag `p`-suffixed months as `observation_kind: 'actual_preliminary'`, and drop `NA` pre-2014 cells cleanly.
  5. **NY Fed Broken `.xlsx` & Frozen Legacy File**: `.../college-labor-market-data.xlsx` returns `text/html` (not ZIP), and `College-labor-data_historical` froze at **July 28, 2023**. Always read the 4 live interactive CSVs (`college-labor-{unemployment,underemployment,wages,outcomes-by-major}-data.csv`) through `9/1/2026`, parsing `M/D/YYYY` dates safely.
  6. **BLS CPS Table 11b Path Shift, `Total employed` Label & `2019→2020` SOC Break**: `2019–2022` live at `/cps/aa{YYYY}/cpsaat11b.htm`, `2023–2024` live at `/cps/data/aa{YYYY}/cpsaat11b.htm`, and `2025` lives at `/cps/cpsaat11b.htm`. Aggregate row label is **`Total employed`** (not `Total, 16 years and over`), and **`Software developers`** starts in **`2020`** (Census 2018-SOC transition — emit honest absence for `2019`, never backfill with `Computer programmers`).
  7. **Daily Indeed Hiring Lab FRED Series Bloat**: `IHLIDXUS`, `IHLIDXUSTPSOFTDEVE`, `IHLIDXUSTPMARK`, and `IHLIDXUSTPMATH` emit ~`2,506` daily observations each (`2020-02-01..2026-12-11`). Aggregate deterministically to **monthly arithmetic means** (`YYYY-MM`) to avoid ~`10k` noisy daily rows.
  8. **BLS Public Data API v1 Unauthenticated Quota**: Limited to `25` series/call, `10`-year span/call, and `25` req/day per IP without `BLS_API_KEY`. Pack all `17` `2017–2026` series into **one single batched `POST`** (with optional `registrationkey` from `BLS_API_KEY` if set in `.env`, never required).
- **YAML / Canonical Preservation**: Preserve all comments in `data/registries/providers.yaml` and `data/registries/blockers.yaml`. Leave existing `P4.18` `macro_labor_series` and Ring 1B `sociology_indicators` rows byte-for-byte untouched.

---

## Proposed Changes

### Component 1 — Schemas, Registries & Pipeline (`packages/schema`, `packages/pipeline`)

#### [MODIFY] `packages/schema/src/macro.ts`
- Extend `MacroEconomicSeriesSchema.period_granularity` additively: add `'quarterly'` (`z.enum(['annual', 'quarterly', 'monthly', 'ytd', 'multi_year_cohort']).nullable().default(null)`).
- Extend `MacroEconomicSeriesSchema.metric_name` additively with `5` metrics:
  - `'white_collar_employment_k'`
  - `'ict_capex_usd_b'`
  - `'job_postings_index'`
  - `'jolts_hires_rate_pct'`
  - `'recent_grad_underemployment_pct'`

#### [MODIFY] `packages/schema/src/manifest.ts`
- Keep `DATASET_MANIFEST.length === 55`.
- Add FTS5 `searchFields` to the `sociology_indicators` entry:
  ```ts
  searchFields: {
    title: 'record_id',
    body: ['country_iso2', 'period', 'segment', 'metric_name', 'unit']
  }
  ```

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add positive/negative tests for `'quarterly'` granularity and all `5` new `MacroEconomicSeriesSchema` metrics; assert `DATASET_MANIFEST.length === 55`.

#### [MODIFY] `packages/pipeline/src/rate-limiter.ts`
- Confirm existing `'fred-bls': { minIntervalMs: 250, maxConcurrent: 2 }` entry (already at line 41) — keep untouched unless adding polite pacing for BLS HTML fetches (use `minIntervalMs: 350` or sequential CPS Table 11b fetches inside `fred-bls.ts`).

#### [NEW] `packages/pipeline/src/adapters/fred-bls.ts`
- Adapter **#41**: `id: 'fred-bls'`, `providerId: 'fred-bls'`, `ring: '2'`, `paperId: 'paper_3'`, `requiredEnvVars: []`, `optionalEnvVars: ['FRED_API_KEY', 'BLS_API_KEY']`.
- Exported URL & config constants:
  - `FRED_SERIES_CONFIG` (`28` active series via `https://fred.stlouisfed.org/graph/fredgraph.csv?id=<ID>&cosd=1990-01-01`: quarterly `GDP`, `GDI`, `COE`, `A679RC1Q027SBEA`, `Y034RC1Q027SBEA`, `B935RC1Q027SBEA`, `B985RC1Q027SBEA`, `Y001RC1Q027SBEA`, `Y006RC1Q027SBEA`, `PNFI`, `PRS85006173`, `PRS84006173`; annual `W270RE1A156NBEA`; monthly `UNRATE`, `U6RATE`, `LNS12300060`, `LNS14000036`, `LNS14027662`, `PAYEMS`, `USINFO`, `USPBS`, `USFIRE`, `MANEMP`, `CES0500000003`, `CES5000000003`, `CES6000000003`, `CES5500000003`, `CPIAUCSL`, `JTSHIR`, `JTS540099HIR`).
  - `INDEED_FRED_SERIES = ['IHLIDXUS', 'IHLIDXUSTPSOFTDEVE', 'IHLIDXUSTPMARK', 'IHLIDXUSTPMATH'] as const`.
  - `BLS_API_V1_URL = 'https://api.bls.gov/publicAPI/v1/timeseries/data/'` + `BLS_API_BATCH_SERIES` (`17` series: `CES5051320001/03`, `CES5051800001/03`, `CES6054000001/03`, `CES6054110001/03`, `CES6054120001/03`, `CES6054150001/03`, `CES6054160001/03`, `CES6054170001/03`, `JTS510000000000000HIR`, `2017`–`2026`).
  - `CENSUS_C30_PRIVSA_URL = 'https://www.census.gov/construction/c30/xlsx/privsatime.xlsx'`.
  - `NYFED_CSV_URLS` (`unemployment`, `underemployment`, `wages`, `outcomes-by-major` under `https://www.newyorkfed.org/medialibrary/research/interactives/data/college-labor-market/`).
  - `BLS_CPS_11B_URLS` (`2019`–`2022` `/cps/aa{YYYY}/cpsaat11b.htm`, `2023`–`2024` `/cps/data/aa{YYYY}/cpsaat11b.htm`, `2025` `/cps/cpsaat11b.htm`).
- Pure, deterministic, unit-testable parser exports:
  - `buildFredBlsObsId(seriesTag, segment, metricName, period, observationKind)` → collision-free `sanitizeSlug(...)`.
  - `buildSociologyRecordId(segment, period, metricName)` → collision-free `sanitizeSlug(...)`.
  - `parseFredCsv(csvText: string)` → filters `'.'` / empty / non-finite sentinels, returns `{ date, value }[]`.
  - `aggregateDailyFredToMonthly(rows)` → groups `YYYY-MM-DD` to `YYYY-MM` arithmetic means (rounded to 3 decimals).
  - `parseBlsApiV1Response(jsonBytes: Uint8Array)` → validates `status === 'REQUEST_SUCCEEDED'`, skips `M13` annual average duplicates, converts `YYYY` + `M01..M12` to `YYYY-MM` and `footnotes` containing `'P'` to `actual_preliminary`.
  - `parseCensusC30PrivSaWorkbook(bytes: Uint8Array)` → parses sheet `'Private SA'` reverse-chronologically, locates `Data center` (`col_9`), `Office` (`col_7`), `General` (`col_8`), and `Computer/electronic/electrical` (`col_66`) dynamically by header text with column index verification, parses `MMM-YY[pr]?` labels safely, marks `p` as `actual_preliminary`, skips `'NA'`, converts USD millions → `usd_billions_saar`.
  - `parseNyFedCollegeCsv(csvText: string)` & `parseNyFedMajorsCsv(csvText: string)` → parses `M/D/YYYY` dates into `YYYY-MM` (or `YYYY` for annual wages), selects `14` target majors from `outcomes-by-major`.
  - `parseBlsCpsTable11bHtml(html: string, year: number)` → extracts `Total employed`, `Management, professional, and related occupations`, `Computer and mathematical occupations`, `Software developers` (when present, `>=2020`), `Computer programmers`, `Web developers`, `Accountants and auditors`, `Paralegals and legal assistants`, and `Customer service representatives`; computes exact `age_20_24_pct` and `age_16_24_pct` rounded to 2 decimals.
- Exact derived series computed deterministically inside the adapter:
  - Quarterly `% of nominal GDP` (`unit: 'percent'`, `period_granularity: 'quarterly'`): `A679/GDP`, `Y034/GDP`, `B935/GDP`, `B985/GDP`, `Y001/GDP`, `Y006/GDP`, `PNFI/GDP`, `COE/GDP`, plus `COE/GDI` (`percent`).
  - Quarterly Census C30 Data Center Construction (`2014-Q1..2026-Q3` quarterly mean of `col_9` SAAR ÷ `GDP` × `100`), plus combined `B935 + C30 Data Center` (`usd_billions_saar` and `percent` of `GDP`).
  - `CPIAUCSL`-deflated real hourly wages (`unit: 'real_usd_per_hour_2022'`, `base = 2022-11` CPI) alongside nominal `usd_per_hour` for all BLS CES supersector & NAICS 51/54 hourly wage series (`2017-01..2026-10/11`).
- Cadence discipline to prevent bloat:
  - Full quarterly history `1990-Q1..2026-Q3` (`147` quarters) for BEA NIPA & BLS labor share.
  - Annual means (`1990–2016`) + full monthly (`2017-01..2026-12`) for macro/sector labor (`UNRATE`, `U6RATE`, `LNS*`, `PAYEMS`, `US*`, `MANEMP`, `CES*`, `JTS*`, `NY Fed` unemp/underemp) and `2014–2016` annual + `2017-01..2026-10` monthly for Census C30.
  - Monthly-averaged Indeed Hiring Lab (`2020-02..2026-12`).
  - `outcomes-by-major` tagged `period: '2025'` / `'2026'` verified from NY Fed release caption in Tick 2 (do NOT assume without checking the HTML release note!).
- `PrimarySource` emissions: mint SHA-256-verified `metadata_only` / `structured_digest_only` `PrimarySource` entries for FRED BEA/BLS bundles, BLS API v1, Census C30 `privsatime.xlsx`, NY Fed College Labor Market, Indeed Hiring Lab (via FRED), and BLS CPS Table 11b (`2019–2025`). Do NOT touch existing `src-fred-{baa10y,bamlc0a0cm,bamlh0a0hym2,dfii10}-2026`. Emit exact `PrismaScreeningLog` counts (`identified`, `screened`, `included`, `excluded`).

#### [MODIFY] `packages/pipeline/src/index.ts`
- Import, register, and export `fredBlsAdapter` as Adapter **#41** in `ADAPTER_REGISTRY`.

#### [NEW] `packages/pipeline/test/fred-bls.test.ts`
- Deterministic fixture unit tests covering:
  1. `parseFredCsv` (missing `'.'` sentinel skipping, valid float parsing) & `aggregateDailyFredToMonthly` (exact monthly mean).
  2. `parseBlsApiV1Response` (`M13` skipping, `P` preliminary footnote tagging, error-status rejection).
  3. `parseCensusC30PrivSaWorkbook` (reverse-chronological `Oct-26p` → `actual_preliminary`, `col_9` `Data center` USD-M→USD-B conversion, `NA` filtering).
  4. `parseNyFedCollegeCsv` (`M/D/YYYY` parsing) & `parseNyFedMajorsCsv` (`14`-major selection).
  5. `parseBlsCpsTable11bHtml` (`Total employed` label, `2019` missing `Software developers` handled cleanly, `2020+` `age_20_24_pct` exact math).
  6. Double offline replay (`runAdapter(fredBlsAdapter, { mode: 'offline' })`) verifying **`0` added / `0` updated / `0` conflicts** across both `macro_labor_series` and `sociology_indicators`.

---

### Component 2 — Validation, SQLite Views & CLI (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Extend **Pass `4aa`** (`macro_labor_series`, preserving all 6 `P4.18` checks untouched):
  1. Add `quarterly: /^\d{4}-Q[1-4]$/` to `GRANULARITY_REGEX`.
  2. Add canonical unit & domain-bound rules for all `P4.20` metrics:
     - `ict_capex_pct_gdp`: `unit === 'percent'`, value `(0, 50]`
     - `ict_capex_usd_b`: `unit === 'usd_billions_saar'`, value `>= 0`
     - `labor_share_gdp`: `unit === 'percent'` `(10, 95]` OR `unit === 'index_2017_100'` `(40, 200]`
     - `white_collar_employment_k` / `manufacturing_employment_k` / `warehousing_employment_k`: `unit === 'thousands'`, value `> 0`
     - `white_collar_wage_index`: `unit ∈ {'usd_per_hour', 'real_usd_per_hour_2022', 'usd_annual_real', 'index_2022_100'}`, value `> 0`
     - `unemployment_rate_u3_pct` / `unemployment_rate_u6_pct` / `prime_age_epop_pct` / `recent_grad_underemployment_pct` / `jolts_hires_rate_pct` / `entry_level_hiring_share`: `unit === 'percent'`, value `[0, 100]`
     - `job_postings_index`: `unit === 'index_feb2020_100'`, value `(0, 1000]`
  3. Require non-null `region_or_segment`, `observation_kind`, `period_granularity`, and `evidence_tier` on all `provider_id === 'fred-bls'` rows.
- Extend **Pass `4k`** (`sociology_indicators`): add composite uniqueness check on `(country_iso2, period, segment ?? '', metric_name, source_id)`.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Add 2 SQLite analytical views (**`39 → 41` SQL views**, **`40 → 42` JSON exports** incl. `summary.json`):
  - **#40 `v_macro_capex_and_labor_share`**: quarterly `1990-Q1..2026-Q3` wide panel pivoting BEA `GDP`, `GDI`, `A679` / `Y034` / `B935` / `B985` / `Y001` (`usd_b` & `pct_gdp`), Census C30 `Data center` construction (`usd_b` & `pct_gdp`), derived `computers_plus_dc_pct_gdp`, `ict_vs_2000q4_peak_pp` (computed against `2000-Q4` `A679/GDP`), `coe_pct_gdp`, `coe_pct_gdi`, and BLS `PRS85006173` (`index_2017_100`).
  - **#41 `v_white_collar_and_apprenticeship_cliff`**: unified monthly/annual panel joining BLS CES white-collar employment (`k`) & nominal/real hourly wages (`usd_per_hour`, `real_usd_per_hour_2022`), JOLTS hires rates (`Total`, `Info`, `Prof/Sci/Tech`), monthly-averaged Indeed Hiring Lab postings indices, NY Fed recent-grad vs. all-college unemployment/underemployment, and BLS CPS Table 11b `entry_level_white_collar_hiring_share_pct` (plus `outcomes-by-major` segment rows).

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(40)` → `42`.
- Add negative unit tests for Pass `4aa` (`quarterly` bad format `"2026-Q5"`, `labor_share_gdp` wrong unit, `ict_capex_pct_gdp` out-of-range `65`, missing `evidence_tier` on `fred-bls`) and Pass `4k` (duplicate `sociology_indicators` composite tuple).

---

### Component 3 — Canonical Data, Dossiers & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/providers.yaml`
- Update `fred-bls` `canonical_targets` (`["macro_labor_series", "sociology_indicators", "equity_valuations", "sources"]`) and `caveats` summarizing all 8 verified quirks (`W209RC1Q027SBEA` discontinued → `COE`; FRED 404 → BLS API v1 `CES5051320001/03`, `CES5051800001/03`, `JTS510000000000000HIR`; Census C30 `privsatime.xlsx` `col_9` `Data center` / `p` flag; NY Fed 4 live CSVs; BLS CPS 11b archive shift + `2020` `Software developers` break; Indeed monthly aggregation). Preserve all YAML comments.

#### [MODIFY] `data/macro/macro-labor-series.jsonl`, `data/geopolitics/sociology-indicators.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Populate via `bun run sync fred-bls && bun run merge <run-id> --apply` (expect `~5,500–7,000` new `macro_labor_series` rows, `~100–130` new `sociology_indicators` rows, `+7–10` new SHA-256-verified `PrimarySource`s, and `1` `PrismaScreeningLog` `71 → 72`).

#### [MODIFY] `data/registries/blockers.yaml` & `data/synthesis/mechanisms.yaml`
- Enrich `blk/macro-demand-fiscal-shock` in `data/registries/blockers.yaml` (preserving YAML comments; keep `current_severity_1_5: 3`) with verified Q3 2026 `COE/GDP` (`49.75%`), `PRS85006173` (`93.279`), `A679` (`5.38%`), `B935` (`1.55%`), Census C30 DC construction (`$105.19B` SAAR), NY Fed recent-grad/CS/CE rates, and BLS CPS 11b `20–24` stock shares + new `source_ids`.
- Update `mech-dual-front-displacement-fiscal-contraction` in `data/synthesis/mechanisms.yaml`: upgrade `empirical_status` from `'structural_hypothesis'` to `'partially_observed'`, append quantitative cognitive-front baselines & counter-mechanism evidence (stable `80.7%` prime-age EPOP, `4.0%` U-3, Legal/Consulting growth, `20–24` Software Dev stock share), and add `P4.20` `source_ids`.

#### [NEW] `content/macro/fred-bls-macro-labor-and-investment-2026.md`
- 7-section SQLite-anchored Ring 2 dossier (strictly academic non-investment-advice):
  1. **Executive Summary & Three-Layer AI CapEx-to-GDP Breakout** (`B935` `1.55%`, `B935 + C30 DC` `1.87%`, broad `A679` `5.38%` vs. `2000-Q4` `4.46%` Dot-Com peak & `P4.12` 5-hyperscaler `$378.72B` FY25 CapEx).
  2. **Census C30 Physical Data-Center Construction Surge (`2014–Oct 2026p`)**: `$1.64B → $105.19B` SAAR (`68.28%` of all U.S. Private Office) vs. General Office stagnation & Semiconductor/Electronic Manufacturing (`col_66`).
  3. **Secular vs. AI-Era Labor Share of GDP (`1990-Q1..2026-Q3`)**: BEA `COE/GDP` (`49.75%`), `COE/GDI`, and BLS `PRS85006173` (`93.279`), separating the `-426 bps` `2000–2019` pre-AI secular trend from `-138 bps` `2024-Q4..2026-Q3`.
  4. **White-Col Sector Employment & Nominal vs. Real Wages (`2017–2026-11`)**: NAICS 51/54 divergence (Software Publishers, Computing Infra/Data Processing, Computer Systems Design vs. Legal, Consulting, Scientific R&D, Accounting) with `CPIAUCSL`-deflated `2022-11` real wages.
  5. **The Apprenticeship Cliff — Flow-vs-Stock Paradox (`2019–2026`)**: NY Fed recent-grad unemployment/underemployment & real median wages, `14`-major outcomes (`CE 7.78%`, `CS 6.99%` vs. `Overall 4.21%`), Indeed postings (`82.4` vs. `233.9` peak), JOLTS hires rates, contrasted directly with BLS CPS Table 11b `20–24` employment stock (`Software developers` `6.21%` vs. `6.38%`).
  6. **Steelmanned Counter-Evidence & Bidirectional Falsification**: 2021–2022 ZIRP tech over-hiring unwind, higher-for-longer real yields (`DFII10`), CS/CE graduation supply wave, `4.0%` U-3 / `80.7%` prime-age EPOP resilience, and explicit triggers separating `Equilibrium 1–3` ahead of `P4.23`.
  7. **Methodology, All 8 Upstream Quirks & Non-Investment-Advice Note**.

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Finding #55** (`find-ict-capex-dotcom-breakout-labor-share-sub50-and-apprenticeship-cliff-flow-stock-paradox-2026`, `finding_kind: 'cross_ring_paradox'`, `rings: ['2', '2B', '3']`, `paper_ids: ['paper_3', 'paper_4', 'paper_6', 'paper_8']`, `evidence_tier: 'E1_DISCLOSED_EXACT'`).
- Update `ATTRIBUTION.md` for St. Louis FRED / BEA NIPA, U.S. BLS API v1 & CPS Table 11b, U.S. Census Bureau C30, NY Fed College Labor Market, and Indeed Hiring Lab (via FRED).
- Update `AGENTS.md` §5/§6 (`41` SQL views / `42` JSON exports, Adapter #41 `fred-bls`, extended Pass `4aa`/`4k`, 8 verified quirks).
- Mark `P4.20` as `[x]` in `ROADMAP.md` with `2026-12-26` date and concise verified empirical summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT provider_id, metric_name, period_granularity, observation_kind, COUNT(*) AS n, MIN(period) AS min_p, MAX(period) AS max_p FROM macro_labor_series WHERE provider_id = 'fred-bls' GROUP BY 1,2,3,4 ORDER BY 2,3;"`
   - `bun run query "SELECT metric_name, segment, COUNT(*) AS n, MIN(period) AS min_p, MAX(period) AS max_p FROM sociology_indicators WHERE metric_name = 'entry_level_white_collar_hiring_share_pct' GROUP BY 1,2 ORDER BY 2;"`
   - `bun run query "SELECT period, gdp_usd_b, ict_pct_gdp, computers_pct_gdp, dc_construction_usd_b, computers_plus_dc_pct_gdp, ict_vs_2000q4_peak_pp, coe_pct_gdp, bls_labor_share_idx FROM v_macro_capex_and_labor_share WHERE period IN ('2000-Q3','2000-Q4','2019-Q4','2022-Q4','2024-Q4','2025-Q4','2026-Q1','2026-Q2','2026-Q3');"`
   - `bun run query "SELECT COUNT(*) AS p418_preserved FROM macro_labor_series WHERE provider_id IN ('lbnl-queued-up','iea-eia-energy');"` *(MUST equal `2823`!)*
   - `bun run query "SELECT COUNT(*) AS bad_2019_swdev FROM sociology_indicators WHERE segment LIKE '%software_developers%' AND period = '2019';"` *(MUST equal `0`!)*
   - `bun run search "Apprenticeship"` and `bun run search "B935RC1Q027SBEA"` *(verify FTS5 indexing on both tables)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Reconcile `B935` (`$513.2B` SAAR Q3 2026) + Census C30 Data Center (`$105.2B` SAAR Oct-26p) against `P4.12` `corporate_financials` 5-hyperscaler FY2025 CapEx (`$378.72B` global).
   - Compare `A679` (`5.38%` GDP) & `B935` (`1.55%`) against `historical-bubbles.yaml` (`dotcom-telecom-1995` `1.2%–1.6%`, `uk-railways-1840s` `4.0%–6.0%`).
   - Verify NY Fed `outcomes-by-major` reference year directly from the live NY Fed HTML page/footnote in Tick 2 before assigning `period`.
   - Confirm `COE/GDP` (`49.75%`) pre-2019 vs. post-2024 change in basis points, and explicitly contrast NY Fed / Indeed flow distress against BLS CPS Table 11b stock stability and Legal/Consulting/R&D expansion.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**:
   - `bun test packages/pipeline/test/fred-bls.test.ts packages/schema/test/schema.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run sync fred-bls --offline --dry-run` → verify `0` added / `0` updated / `0` conflicts across both `macro_labor_series` and `sociology_indicators`.
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.20): ingest FRED, BLS, Census C30 & NY Fed macro-labor and investment series" --branch auto/phases-4-8 --mode implement --unit phase_4_step_20 --step P4.20 --json`.
4. **Threaded Phase 4 Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 4 --step P4.20 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver via Gmail reply helper onto thread `1a2b099619d04fad`.
