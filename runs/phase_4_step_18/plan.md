# Implementation Plan — `P4.18` (Ingest LBNL *Queued Up* Grid Queues & U.S. EIA / IEA Electricity Data)

## Goal Description
Populate canonical `data/macro/macro-labor-series.jsonl` (currently `0` rows) via zero-auth Adapter **#40** (`packages/pipeline/src/adapters/energy-grid.ts`) across four verified public streams — **DOE OSTI / LBNL *Queued Up* (2025 & 2026 Editions) & *U.S. Data Center Energy Usage Report: 2025 Update***, **U.S. EIA Form 861M live XLSX (`2010–2026-10`)**, **IEA *Energy and AI* & *Electricity 2026* embedded `data-chart-csv` tables**, and **reused CSO Ireland metered grid-share records (`2015–2025`)**. Quantify empirical **3–7 year utility transmission interconnection wait times**, **regional industrial vs. commercial vs. residential electricity prices** across the top `P4.03` data-center hub states (plus international large-industrial benchmarks), and **national/global data-center electricity consumption & share**. Expose SQLite views **#37 `v_grid_interconnection_queues`** and **#38 `v_electricity_prices_and_dc_load`** (**`39` JSON exports** including `summary.json`), enforce 6 cross-field unit/bounds/granularity/YTD-isolation invariants via `validator.ts` **Pass `4aa`**, author SQLite-anchored Ring 2 dossier **`content/macro/grid-queues-and-electricity-reality-2026.md`**, enrich `blk/energy-grid-zoning-ceilings`, and append Paper VIII Finding **#53** (`find-grid-queue-gpu-cycle-mismatch-regional-tariff-divergence-and-dc-load-concentration-2026`, `E1_DISCLOSED_EXACT`).

**`ROADMAP.md` Completion Gate**: Measure empirical 3–7 year utility transmission interconnection wait times, regional industrial electricity prices in data-center hubs, and national data-center electricity share.

---

## Locked Decisions From `grill.md`
- **`P4.18-Q1` (Additive `MacroEconomicSeriesSchema` Extension)**: Keep `DATASET_MANIFEST.length === 55` and `TABLE_WRITE_POLICY.macro_labor_series = 'append_only'`; widen `country_iso2` additively from `CountryIso2Schema` to `CountryOrGlobalSchema` (`common.ts:23`) to support `'GLOBAL'` IEA aggregates cleanly alongside ISO-2 codes (`US`, `CN`, `EU`, `IE`, `JP`, `IN`, `NO`); expand `metric_name` additively with 7 energy-grid metrics (`'commercial_electricity_price'`, `'residential_electricity_price'`, `'electricity_retail_sales_twh'`, `'datacenter_electricity_twh'`, `'datacenter_electricity_share_pct'`, `'grid_queue_active_gw'`, `'grid_queue_completion_rate_pct'`) alongside existing `'industrial_electricity_price'` and `'grid_interconnection_queue_years'`; append 5 nullable/defaulted metadata columns (`region_or_segment`, `observation_kind`, `period_granularity`, `evidence_tier`, `notes`); and wire FTS5 `searchFields` on `macro_labor_series` in `manifest.ts`.
- **`P4.18-Q2` (Zero-Auth Four-Stream Provenance & Cloudflare-403 Compliance)**: Implement zero-auth Adapter #40 (`id: 'energy-grid'`, `providerId: 'iea-eia-energy'`, `requiredEnvVars: []`, `optionalEnvVars: ['EIA_API_KEY']`) emitting each row under its exact canonical `provider_id` (`'lbnl-queued-up'` for LBNL *Queued Up* & LBNL US DC Energy reports; `'iea-eia-energy'` for EIA Form 861M, IEA *Energy and AI* / *Electricity 2026*, and CSO Ireland): Stream 1 via DOE OSTI API v1 JSON (`3376147`, `3008763`, `3374245` with `Accept: application/json`) + live-cached PURL PDFs (`3376147` `18.5 MB`, `3374245` `4.56 MB`, `timeoutMs: 120_000`, verbatim-verifying national/regional wait times, active GW, completion/withdrawal rates, and US DC energy inside Tick 2 — zero bypass of `emp.lbl.gov/queues` or `escholarship.org` Cloudflare `403`); Stream 2 via EIA Form 861M `sales_revenue.xlsx` (`2.30 MB`, `HTTP 200`, `2010–2026-10` via `parseXlsxWorkbook`); Stream 3 via IEA `energy-and-ai/energy-demand-from-ai` (`;` CSVs) and `electricity-2026/{demand,grids,prices}` (`,` CSVs) + prose-verified global DC electricity shares; Stream 4 reusing cached `src-doe-energy-lbnl-dc-report-2024`, `src-cso-ie-dc-electricity-2024`, and `src-cso-ie-dc-electricity-2025` (`preserveCanonicalSourceEnrichments()`).
- **`P4.18-Q3` (Hub-State Scope, Commercial-vs-Industrial Split & `2026-YTD10` Temporal Hygiene)**: Anchor EIA Form 861M selection to live `P4.03` `data_centers` planned-GW hubs: national `US` + top `16` `P4.03` US hub states (`TX`, `OH`, `WI`, `IN`, `LA`, `TN`, `IA`, `NM`, `VA`, `MS`, `MI`, `NE`, `GA`, `AZ`, `OK`, `UT`) + `OR` & `CA` (`19` geos). Extract from `State-YTD-States` (`2010–2025` `annual` `actual_final` + `2026-YTD10` `ytd` `actual_preliminary`) all three tariff sectors (`industrial_electricity_price`, `commercial_electricity_price`, `residential_electricity_price` in `cents_per_kwh`) plus full-year `2010–2025` `electricity_retail_sales_twh` (`industrial`, `commercial`, `total_all_sectors`, excluding 10-month `2026-YTD10` from annual TWh). Extract monthly `2022-01..2026-10` Industrial & Commercial prices from `US-YTD` (for `US`, since `Monthly-States` omits `US`) and `Monthly-States` for `5` market-structure benchmarks (`TX` ERCOT, `VA` PJM-Dominion, `OH` PJM-AEP, `GA` regulated Southeast, `CA` CAISO). Keep EIA all-industrial retail averages (`cents_per_kwh`) distinct from IEA large-industrial energy-intensive net prices (`usd_per_mwh`).
- **`P4.18-Q4` (SQLite Views `#37`–`#38`, Dossier, Blocker #8 & Finding #53)**: Add SQLite views `#37 v_grid_interconnection_queues` (incl. `grid_to_gpu_cycle_ratio = wait_years / 1.75`) and `#38 v_electricity_prices_and_dc_load` (joining EIA state/US tariffs & load growth with `P4.03` `data_centers` active/planned GW + IEA large-industrial prices + US/IE/EU/CN/Global DC TWh & share) yielding `39` JSON exports; author `content/macro/grid-queues-and-electricity-reality-2026.md` reconciling LBNL `2025 Update`, IEA `Energy and AI` / `Electricity 2026`, `P4.03`, and `P4.04` alongside steelmanned counter-evidence; enrich `blk/energy-grid-zoning-ceilings` in `data/registries/blockers.yaml`; and append Paper VIII Finding `#53` (`find-grid-queue-gpu-cycle-mismatch-regional-tariff-divergence-and-dc-load-concentration-2026`, `E1_DISCLOSED_EXACT`).
- **`P4.18-Q5` (Mechanical CI Gate `Pass 4aa` & Offline Replay Tests)**: Add `validator.ts` Pass `4aa` enforcing 6 invariants on `parsed.macro_labor_series` (composite uniqueness, canonical unit per metric, domain bounds, `period` vs. `period_granularity` regex alignment, YTD/forecast isolation, required `region_or_segment` on energy-grid rows); add negative tests & update `viewsWritten.length` `37 -> 39` in `packages/cli/test/pipeline.test.ts`; add `packages/pipeline/test/energy-grid.test.ts` testing EIA XLSX parsing, IEA `;` vs. `,` CSV parsing, OSTI JSON/PDF anchor verification, `2026-YTD10` annual-TWh exclusion, and `0`-diff / `0`-conflict `append_only` offline replay.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Zero Cloudflare / WAF Bypass**: `emp.lbl.gov/queues` and `escholarship.org` return Cloudflare Managed Challenge `HTTP 403` (NEVER bypass!). Anchor strictly to official `HTTP 200` `Public-Domain` DOE OSTI API v1 & PURL PDFs.
  - **License & Storage Hygiene**: `DOE OSTI` / `LBNL` and `U.S. EIA Form 861M` are `Public-Domain`; `IEA` public web chapters use `structured_digest_only` (cache raw HTML/PDF/XLSX strictly under gitignored `.cache/raw/{lbnl-queued-up,iea-eia-energy}/<YYYY-MM-DD>/` with exact SHA-256 hashes; never commit raw PDFs/XLSXs or full proprietary IEA text into Git).
  - **Zero `.env` / Offline Replay (`V02`/`V11`)**: `requiredEnvVars: []` — never require `EIA_API_KEY` or create `.env`.
  - **Append-Only Temporal Immutability**: `macro_labor_series` uses **`append_only`** (`staging.ts:65`). Deterministic `obs_id` slugs guarantee `0`-diff / `0`-conflict offline replay.
  - **Non-Investment-Advice & Bidirectional Falsification**: Purely academic energy-systems & industrial-economics research; steelman queue attrition, FERC/ISO reforms, GETs upgrades, and IEA Headwinds/High-Efficiency downside cases.
- **All 7 Verified Live Upstream Quirks (`AGENTS.md` §6)**:
  1. **`emp.lbl.gov/queues` & `escholarship.org` Cloudflare `403` vs. DOE OSTI `HTTP 200`**: Pass `Accept: application/json` to `osti.gov/api/v1/records/{3376147,3008763,3374245}` (without `Accept: application/json`, OSTI may return XML as seen on `3008763`!). PURL PDFs `osti.gov/servlets/purl/3376147` (`18,501,615` bytes) and `3374245` (`4,556,234` bytes) exceed the default `30_000`ms timeout in `http-cache.ts` — always pass `timeoutMs: 120_000` in `ctx.http.fetch`.
  2. **Stale EIA `avgprice_annual.xlsx`**: `https://www.eia.gov/electricity/data/state/avgprice_annual.xlsx` stops at `2020`. Always use live Form 861M `https://www.eia.gov/electricity/data/eia861m/xls/sales_revenue.xlsx` (`2,300,885` bytes, `HTTP 200`, `2010–2026-10`).
  3. **EIA `sales_revenue.xlsx` Sheet Layout (`US` Missing From `Monthly-States`)**: `Monthly-States` covers `51` states/DC (`AK..WY` + `DC`) and **omits `US`**. National `US` monthly + annual/YTD rows live in `US-YTD`, where `MONTH === '.'` denotes the annual/YTD rollup and `1..12` denote standalone months.
  4. **EIA `State-YTD-States` `2026` Is 10-Month Preliminary YTD**: `2010–2025` rows are 12-month `Final` full years, whereas `2026` rows are `Preliminary` `Jan–Oct 2026` (`10` months). Label them `period: '2026-YTD10'`, `period_granularity: 'ytd'`, `observation_kind: 'actual_preliminary'`, and exclude `2026-YTD10` from annual `electricity_retail_sales_twh` so volume curves never show a fake `-17%` drop.
  5. **Commercial-vs-Industrial AI Tariff Split**: `VA` (`+61.8%` Commercial TWh `2020→2025` to `86.6 TWh` = `58.7%` of state load while Industrial fell `-22.9%` to `13.5 TWh`), `OR` (`+89.0%`), `ND` (`+72.9%`), `NE` (`+64.8%`), and `OH` (`+33.6%`) bill major data-center load under Commercial tariffs, whereas `TX` (`+50.4%` Industrial TWh to `188.1 TWh`) bills heavily under Industrial.
  6. **IEA Embedded `data-chart-csv` Delimiter & Whitespace Quirks**: `energy-and-ai/energy-demand-from-ai` uses **semicolon `;`** delimiters (with stray `\t` whitespace around numbers such as `;	7` and literal `null` strings), whereas `electricity-2026/{demand,grids,prices}` uses **comma `,`** delimiters. `electricity-2026/prices`'s `estimated-final-electricity-price-for-large-industrial-customers-in-energy-intensive-industries-2019-2025` chart is **wide-format** with years `2019..2025` as column headers and regions as rows.
  7. **`CountryIso2Schema` Rejects `'GLOBAL'`**: `MacroEconomicSeriesSchema.country_iso2` must widen to `CountryOrGlobalSchema` (`packages/schema/src/common.ts:23`). `'EU'` already satisfies `/^[A-Z]{2}$/`.
- **YAML / Canonical Preservation**: Preserve all comments in `data/registries/providers.yaml` and `data/registries/blockers.yaml`. Protect existing `sources.jsonl` metadata (`src-doe-energy-lbnl-dc-report-2024`, `src-cso-ie-dc-electricity-2024`, `src-cso-ie-dc-electricity-2025`) via `preserveCanonicalSourceEnrichments()`.

---

## Proposed Changes

### Component 1 — Schemas, Registries & Pipeline (`packages/schema`, `packages/pipeline`)

#### [MODIFY] `packages/schema/src/macro.ts`
- Import `CountryOrGlobalSchema` from `./common.ts`.
- Widen `MacroEconomicSeriesSchema.country_iso2` from `CountryIso2Schema` to `CountryOrGlobalSchema`.
- Add 7 energy-grid entries to `MacroEconomicSeriesSchema.metric_name`:
  - `'commercial_electricity_price'`
  - `'residential_electricity_price'`
  - `'electricity_retail_sales_twh'`
  - `'datacenter_electricity_twh'`
  - `'datacenter_electricity_share_pct'`
  - `'grid_queue_active_gw'`
  - `'grid_queue_completion_rate_pct'`
- Append 5 nullable/defaulted columns (preserving backward compatibility):
  - `region_or_segment: z.string().min(1).nullable().default(null)`
  - `observation_kind: z.enum(['actual_final', 'actual_preliminary', 'estimate', 'projection_base', 'projection_low', 'projection_high']).nullable().default(null)`
  - `period_granularity: z.enum(['annual', 'monthly', 'ytd', 'multi_year_cohort']).nullable().default(null)`
  - `evidence_tier: EvidenceTierSchema.nullable().default(null)`
  - `notes: z.string().min(1).nullable().default(null)`

#### [MODIFY] `packages/schema/src/manifest.ts`
- Add FTS5 `searchFields` to the `macro_labor_series` entry (keeping `DATASET_MANIFEST.length === 55`):
  ```ts
  searchFields: {
    title: 'series_id',
    body: ['provider_id', 'country_iso2', 'region_or_segment', 'metric_name', 'period', 'observation_kind', 'notes']
  }
  ```

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add positive/negative tests for extended `MacroEconomicSeriesSchema`: `'GLOBAL'` accepted, new metrics accepted, invalid `observation_kind` / `period_granularity` rejected, `DATASET_MANIFEST.length === 55`.

#### [MODIFY] `packages/pipeline/src/rate-limiter.ts`
- Add provider pacing entries to `DEFAULT_PROVIDER_LIMITS`:
  - `'lbnl-queued-up': { minIntervalMs: 500, maxConcurrent: 1 }`
  - `'iea-eia-energy': { minIntervalMs: 350, maxConcurrent: 2 }`

#### [NEW] `packages/pipeline/src/adapters/energy-grid.ts`
- Adapter **#40**: `id: 'energy-grid'`, `providerId: 'iea-eia-energy'`, `ring: '2'`, `paperId: 'paper_3'`, `requiredEnvVars: []`, `optionalEnvVars: ['EIA_API_KEY']`.
- Pure testable exports:
  - `EIA_SALES_REVENUE_XLSX_URL = 'https://www.eia.gov/electricity/data/eia861m/xls/sales_revenue.xlsx'`
  - `OSTI_RECORD_URLS` (`3376147`, `3008763`, `3374245`), `OSTI_PDF_URLS` (`3376147`, `3374245`)
  - `IEA_REPORT_URLS` (`energy-and-ai/energy-demand-from-ai`, `electricity-2026/{demand,grids,prices}`)
  - `EIA_HUB_STATES = ['US', 'TX', 'OH', 'WI', 'IN', 'LA', 'TN', 'IA', 'NM', 'VA', 'MS', 'MI', 'NE', 'GA', 'AZ', 'OK', 'UT', 'OR', 'CA'] as const`
  - `EIA_MONTHLY_BENCHMARK_STATES = ['US', 'TX', 'VA', 'OH', 'GA', 'CA'] as const`
  - `buildMacroSeriesObsId(providerId, countryIso2, regionOrSegment, metricName, period, observationKind)` → deterministic `sanitizeSlug(...)`
  - `parseEiaSalesRevenueWorkbook(bytes: Uint8Array)` → parses `State-YTD-States` (`2010–2025` `actual_final` + `2026-YTD10` `actual_preliminary`, excluding `2026-YTD10` from annual TWh), `US-YTD` (`2022-01..2026-10` monthly `US` Industrial & Commercial prices), and `Monthly-States` (`2022-01..2026-10` for `TX`/`VA`/`OH`/`GA`/`CA`), returning clean rows + counts of excluded rows for PRISMA.
  - `extractIeaEmbeddedCharts(html: string)` & `parseIeaDelimitedChart(csvText: string, delimiter: ';' | ',')` → decodes HTML entities, trims stray `\t`, converts `'null'` / `'.'` to `null`, handles both long-year (`2020..2035`) and wide-year (`2019..2025`) layouts.
  - `verifyOstiRecordMetadata(jsonBytes: Uint8Array, expectedOstiId: string, expectedDoi: string)` → validates OSTI API JSON response integrity (throws if XML or mismatched DOI/OSTI ID).
  - `LBNL_OSTI_VERIFIED_SERIES` — **Tick 2 MUST first inspect the cached OSTI PDFs (`3376147` and `3374245`) directly** (via pure zlib PDF stream inspection or Python script in scratch if needed; note `pdftotext` is absent) to confirm every national + regional ISO/RTO wait-time, active queue GW, gas surge, completion/withdrawal rate, and US DC TWh/share figure verbatim before hardcoding and recording exact page references in `notes`.
  - `CSO_IE_DC_SERIES` — Ireland `2015–2025` metered grid-share & GWh→TWh series reusing `src-cso-ie-dc-electricity-2024` & `src-cso-ie-dc-electricity-2025` (verifying cached HTML anchors in Tick 2).
- Emit `PrimarySource` entries for DOE OSTI `3376147`, `3008763`, `3374245`, EIA Form 861M `sales_revenue.xlsx`, IEA *Energy and AI* (`energy-demand-from-ai`), and IEA *Electricity 2026* (`demand`, `grids`, `prices`) with real SHA-256 hashes (plus reused CSO/DOE sources protected by `preserveCanonicalSourceEnrichments()`), and emit exact PRISMA accounting (`identified`, `screened`, `included`, `excluded`).

#### [MODIFY] `packages/pipeline/src/index.ts`
- Import, register, and export `energyGridAdapter` as Adapter **#40** in `ADAPTER_REGISTRY`.

#### [NEW] `packages/pipeline/test/energy-grid.test.ts`
- Deterministic fixture unit tests covering:
  1. `parseEiaSalesRevenueWorkbook` (`State-YTD-States` multi-sector tariffs + `2010–2025` TWh, `2026-YTD10` tagged `ytd`/`actual_preliminary` and excluded from annual TWh, `US-YTD` national monthly extraction, `Monthly-States` benchmark extraction).
  2. `extractIeaEmbeddedCharts` & `parseIeaDelimitedChart` (`;` vs. `,` delimiters, `\t` whitespace trimming, `null` handling, wide-format `2019..2025` industrial price table).
  3. `verifyOstiRecordMetadata` positive/negative test (rejects mismatched DOI / non-JSON XML).
  4. `buildMacroSeriesObsId` determinism and uniqueness across `observation_kind` / `region_or_segment`.
  5. `0`-diff / `0`-conflict `append_only` offline replay executing `runAdapter` twice against cached fixtures.

---

### Component 2 — Validation, SQLite Views & CLI (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Add **Pass `4aa`** right after Pass `4z` validating `parsed.macro_labor_series`:
  1. Composite uniqueness on `(provider_id, series_id, country_iso2, region_or_segment ?? '', metric_name, period, observation_kind ?? '')`.
  2. Canonical unit enforcement per energy-grid `metric_name`: `*_electricity_price` ∈ `{cents_per_kwh, usd_per_mwh}`; `grid_interconnection_queue_years === 'years'`; `datacenter_electricity_share_pct` & `grid_queue_completion_rate_pct === 'percent'`; `electricity_retail_sales_twh` & `datacenter_electricity_twh === 'twh'`; `grid_queue_active_gw === 'gw'`.
  3. Domain physical/economic bounds: `grid_interconnection_queue_years ∈ [0.1, 20]`, `*_pct ∈ [0, 100]`, `cents_per_kwh ∈ (0, 100]`, `usd_per_mwh ∈ (0, 1000]`, `*_twh >= 0`, `*_gw >= 0`.
  4. Strict `period` vs. `period_granularity` regex alignment: `annual` `/^\d{4}$/`, `monthly` `/^\d{4}-(0[1-9]|1[0-2])$/`, `ytd` `/^\d{4}-YTD(0[1-9]|1[0-2])$/`, `multi_year_cohort` `/^\d{4}-\d{4}$/`.
  5. Forecast / YTD isolation: `period_granularity === 'ytd'` forbids `observation_kind === 'actual_final'`; `observation_kind ∈ {'actual_final', 'actual_preliminary'}` requires start year `<= 2026`.
  6. Required `region_or_segment !== null` on all `lbnl-queued-up` and `iea-eia-energy` rows.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Add 2 SQLite analytical views (**`36 → 38` SQL views**, **`37 → 39` JSON exports** incl. `summary.json`):
  - **#37 `v_grid_interconnection_queues`**: selects LBNL/IEA queue metrics (`grid_interconnection_queue_years`, `grid_queue_active_gw`, `grid_queue_completion_rate_pct`) joined with `sources`, computing `grid_to_gpu_cycle_ratio = CASE WHEN m.metric_name = 'grid_interconnection_queue_years' THEN ROUND(m.value / 1.75, 2) END` (midpoint of `1.5–2.0 yr` GPU refresh cycle per `SPEC.md` §566).
  - **#38 `v_electricity_prices_and_dc_load`**: joins EIA state/US tariffs & retail load (`industrial_electricity_price`, `commercial_electricity_price`, `residential_electricity_price`, `electricity_retail_sales_twh`) with aggregated `P4.03` `data_centers` state active/planned GW (`LEFT JOIN` by `country_iso2` + `region_state`), plus IEA large-industrial international prices (`usd_per_mwh`) and US/IE/EU/CN/Global DC electricity TWh & share (`datacenter_electricity_twh`, `datacenter_electricity_share_pct`).

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(37)` → `39`.
- Add negative unit tests for **Pass `4aa`**: (a) duplicate composite tuple, (b) invalid unit (`usd_per_mwh` on `datacenter_electricity_share_pct`), (c) out-of-bounds queue years (`25`) or share pct (`105`), (d) `period` vs. `period_granularity` mismatch (`"2026-YTD10"` marked `'annual'`), (e) `ytd` marked `'actual_final'`, (f) missing `region_or_segment` on an `iea-eia-energy` row.

---

### Component 3 — Canonical Data, Dossiers & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/providers.yaml`
- Update `lbnl-queued-up` and `iea-eia-energy` `canonical_targets` (`["macro_labor_series", "sources"]`) and caveats documenting `emp.lbl.gov`/`escholarship` Cloudflare `403` → DOE OSTI API/PURL mirror, stale `avgprice_annual.xlsx` → Form 861M `sales_revenue.xlsx`, `Monthly-States` omitting `US`, `2026-YTD10` prelim split, and IEA `;` vs. `,` embedded `data-chart-csv` formats. Preserve all YAML comments.

#### [MODIFY] `data/macro/macro-labor-series.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Populate via `bun run sync energy-grid && bun run merge <run-id> --apply` (expect ~`1,700–2,000` audited rows across LBNL *Queued Up* 2025/2026, LBNL *US DC Energy Usage 2025 Update*, EIA Form 861M annual/YTD/monthly, IEA *Energy and AI* / *Electricity 2026*, and CSO Ireland, plus `+8` new SHA-256-verified `PrimarySource`s and `1` `PrismaScreeningLog`).

#### [MODIFY] `data/registries/blockers.yaml`
- Enrich `blk/energy-grid-zoning-ceilings` (preserving YAML comments): update `mechanism` and append new `P4.18` OSTI/EIA/IEA `source_ids` reflecting verified `2025` `61`-mo (`5.08 yr`) median queue wait, `2,061 GW` active US queue, `VA +61.8%` Commercial / `TX +50.4%` Industrial load shifts, LBNL `2025 Update` `11.8%` (`9.5%–15.3%`) US 2030 DC share, and IEA `946 TWh` (`~3%`) global 2030 base case.

#### [NEW] `content/macro/grid-queues-and-electricity-reality-2026.md`
- 7-section SQLite-anchored Ring 2 dossier (strictly academic non-investment-advice):
  1. **Executive Summary & Grid-to-Silicon Lead-Time Gap** (LBNL `2008 → 2015 → 2024 → 2025` wait curve vs. `1.5–2.0 yr` GPU generation cadence = `2.9×–3.4×` mismatch).
  2. **LBNL *Queued Up* (2025 & 2026 Editions)**: National & regional ISO/RTO wait times, active queue contraction (`2,290 → 2,061 GW`), natural gas surge (`136 → 253 GW`), `13%` completion / `77%` withdrawal attrition, and IEA `2,323 GW` global advanced-stage queue.
  3. **U.S. EIA Form 861M Hub-State Tariff & Load Divergence (`19` Geos, `2010–2026-YTD10`)**: Industrial vs. Commercial vs. Residential rates joined with `P4.03` active/planned GW; Virginia/Oregon/Ohio/Nebraska/North Dakota Commercial billing shift vs. Texas Industrial surge.
  4. **International Large-Industrial Electricity Price Gap (IEA *Electricity 2026*)**: US (`$50/MWh`) & Norway (`$36`) vs. China (`$68`), India (`$70`), EU (`$107`), Japan (`$123`); negative-price hours in TX/CA/EU; EIA retail avg vs. IEA energy-intensive net methodology note.
  5. **National & Global Data-Center Electricity Share Triangulation**: LBNL `2024` (`176 TWh`) vs. `2025 Update` (`192 TWh / 4.7%` 2024 → `464 TWh` 2028 → `649 TWh / 11.8%` [`521–843 TWh`, `9.5%–15.3%`] 2030) vs. IEA `Energy and AI` (`416 → 946 TWh` global; `182.6 → 425.7 TWh` US) vs. CSO Ireland (`23%` `7.663 TWh`) vs. `P4.03` (`21.25 → 54.47 GW`) & `P4.04` (`22.46 GW` chip TDP → `40.5–46.3 GW` facility).
  6. **Steelmanned Counter-Evidence & Bidirectional Falsification**: speculative queue attrition, ERCOT connect-and-manage & FERC Order 2023 / PJM TC1–TC2 / MISO ERAS reforms, behind-the-meter gas/nuclear/BESS & IEA `450–700 GW` GETs/reconductoring unlock, modest `~3%` global 2030 share vs. local hub congestion, and IEA `707–972 TWh` efficiency/headwinds cases.
  7. **Methodology, Upstream Quirks & Non-Investment-Advice Note**.

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Finding #53** (`find-grid-queue-gpu-cycle-mismatch-regional-tariff-divergence-and-dc-load-concentration-2026`, `finding_kind: 'empirical_law'`, `rings: ['2', '3', '4']`, `paper_ids: ['paper_3', 'paper_4', 'paper_5', 'paper_8']`, `evidence_tier: 'E1_DISCLOSED_EXACT'`, linked to `blk/energy-grid-zoning-ceilings`, `mech-spof-geopolitics-vs-defense-floor`, and competing regimes).
- Update `ATTRIBUTION.md` with DOE OSTI / LBNL (`Public-Domain`), U.S. EIA Form 861M (`Public-Domain`), and IEA *Energy and AI* / *Electricity 2026* (`structured_digest_only`).
- Update `AGENTS.md` §5/§6 (`38` SQL views / `39` JSON exports, Adapter #40 `energy-grid`, Pass `4aa`, 7 verified upstream quirks).
- Mark `P4.18` as `[x]` in `ROADMAP.md` with `2026-12-26` date and concise verified empirical summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT provider_id, metric_name, observation_kind, period_granularity, COUNT(*) AS rows, MIN(period) AS min_p, MAX(period) AS max_p FROM macro_labor_series GROUP BY 1,2,3,4 ORDER BY 1,2,3,4;"`
   - `bun run query "SELECT country_iso2, region_or_segment, period, value AS wait_years, grid_to_gpu_cycle_ratio FROM v_grid_interconnection_queues WHERE metric_name = 'grid_interconnection_queue_years' ORDER BY period, region_or_segment;"`
   - `bun run query "SELECT country_iso2, region_or_segment, planned_gw, period, ind_price_ckwh, com_price_ckwh, res_price_ckwh, com_sales_twh, ind_sales_twh FROM v_electricity_prices_and_dc_load WHERE period IN ('2020','2025','2026-YTD10') ORDER BY planned_gw DESC, period;"`
   - `bun run query "SELECT COUNT(*) AS ytd_final_leaks FROM macro_labor_series WHERE period_granularity = 'ytd' AND observation_kind = 'actual_final';"` *(MUST equal `0`!)*
   - `bun run query "SELECT COUNT(*) AS ytd_twh_leaks FROM macro_labor_series WHERE metric_name = 'electricity_retail_sales_twh' AND period_granularity = 'ytd';"` *(MUST equal `0`!)*
   - `bun run search "Queued Up"` *(verify FTS5 indexing on `macro_labor_series`)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Reconcile LBNL `2025 Update` (`192 TWh` 2024 → `649 TWh` 2030 US) against IEA `Energy and AI` (`182.6 TWh` 2024 → `425.7 TWh` 2030 US — quantify and explain the `+52%` 2030 gap!).
   - Reconcile LBNL `2024 Report` (`176 TWh`) vs. `2025 Update` (`192 TWh`) and `P4.04` chip TDP implied facility draw (`248–325 TWh/yr`).
   - Cross-check EIA all-industrial retail averages (`8.51¢/kWh` `2025`) vs. IEA large-industrial energy-intensive net rates (`$50/MWh = 5.0¢/kWh` `2025`).
   - Verify cached OSTI PDFs (`3376147`, `3374245`) contain exact printed queue waits, completion rates, and US DC TWh before locking `LBNL_OSTI_VERIFIED_SERIES`.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**:
   - `bun test packages/pipeline/test/energy-grid.test.ts packages/schema/test/schema.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run sync energy-grid --offline --dry-run` → verify `0` added / `0` updated / `0` conflicts / `0` staged file drift.
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.18): ingest LBNL Queued Up, EIA 861M & IEA electricity data" --branch auto/phases-4-8 --mode implement --unit phase_4_step_18 --step P4.18 --json`.
4. **Threaded Phase 4 Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 4 --step P4.18 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver via Gmail reply helper onto thread `1a2b099619d04fad`.
