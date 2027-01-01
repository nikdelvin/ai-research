# Implementation Plan — `P7.02` (Ingest UN World Population Prospects & OECD Revenue Statistics)

## Goal Description
Build and execute zero-auth Adapter **#53** (`packages/pipeline/src/adapters/un-oecd.ts`) to populate `data/history/demographics-fiscal.jsonl` across **`36` entities** (`32` sovereign countries = strict superset of `P7.01`'s `21` economies plus `11` EU-East and Global South demographic anchors, alongside `4` official non-synthetic macro-blocs: `EU`, `SSA`, `GLOBAL`, and `OECD`) over **`1950–2100`** (`5,346` dense rows). Combine UN World Population Prospects 2024 Medium-variant multi-member gzipped CSVs (`CC-BY-3.0-IGO`) with OECD SDMX REST API v1 Revenue Statistics (`DF_RSOECD v2.0` and `DF_RSGLOBAL v2.1`, `S13` General Government, `CC-BY-4.0`, `1965–2025`), plus cached World Bank `source=40` triangulation. Keep `DATASET_MANIFEST.length === 59` locked via backward-compatible additive fields on `DemographicTaxProfileSchema`, enforce multi-member gzip integrity, placeholder-zero quarantine, `T_1300` exclusion, and `<= 2025` tax caps via Validator **Pass `4ay`**, expose SQLite View **`#62 v_demographics_fiscal_stress`** (`62` SQL views / `63` JSON exports), author SQLite-anchored dossier `content/macro/demographics-labor-tax-collision-1950-2100.md`, and append Paper X Finding **#84**.

**`ROADMAP.md` Completion Gate**: Ingest working-age population shrinkage (China, EU, Japan, Korea, US vs. Global South) alongside OECD 60–75% labor/payroll tax revenue shares.

---

## Locked Decisions From `grill.md`
- **`P7.02-Q1` (Additive Demographic-Fiscal Decomposition & Regional Scope — `59`-Table Manifest Lock)**: Keep `DATASET_MANIFEST.length === 59` and all 7 existing `DemographicTaxProfileSchema` fields intact while leaving global `CountryIso2Schema` and `CountryOrGlobalSchema` untouched. Widen `DemographicTaxProfileSchema.country_iso2` locally to `z.union([CountryOrGlobalSchema, z.literal('SSA'), z.literal('OECD')])`, and add backward-compatible nullable/defaulted volume/driver fields (`total_population_thousands`, `working_age_pop_15_64_thousands`, `pop_65_plus_thousands`, `total_fertility_rate`, `median_age_years`), OECD `S13` tax-structure shares (`pit_share_pct`, `ssc_share_pct`, `payroll_tax_share_pct`, `cit_share_pct`, `unallocable_income_tax_share_pct`, `goods_services_tax_share_pct`, `vat_share_pct`, `broad_household_tax_share_pct`, `tax_to_gdp_pct`), provenance/regime tags (`region_group`, `demographic_kind`, `tax_source_tag`), and `secondary_source_ids` FK array to `sources` (keeping `demographics_fiscal` `append_only` without FTS5 row bloat).
- **`P7.02-Q2` (36-Entity Country/Bloc Spine & Live-Verified 3-Stream Zero-Auth Adapter #53)**: Build zero-auth `packages/pipeline/src/adapters/un-oecd.ts` (`id: 'un-oecd'`, `providerId: 'un-wpp'`, `ring: '3'`, `paperId: 'paper_4'`, `requiredEnvVars: []`) caching raw `HTTP 200` artifacts under `.cache/raw/un-oecd/<YYYY-MM-DD>/` (`timeoutMs: 90_000`) across `32` sovereign countries (`AU, BE, CA, CH, DE, DK, ES, FI, FR, GB, IE, IT, JP, NL, NO, PT, SE, US, CN, KR, IN` + `PL, MX, BR, ID, VN, PH, BD, ZA, EG, NG, ET`) + `4` official non-synthetic macro-blocs (`EU` `LocID=1551`, `SSA` `LocID=1834`, `GLOBAL` `LocID=900`, `OECD` `OECD_REP` `1965–2025`), ingesting UN WPP 2024 `PopulationByAge5GroupSex_Medium.csv.gz` + `Demographic_Indicators_Medium.csv.gz` (`node:zlib.gunzipSync`, UTF-8 BOM stripped), OECD `DF_RSOECD v2.0` + `DF_RSGLOBAL v2.1`, and cached World Bank `source=40` triangulation (`5,346` dense rows, deterministic `record_id: 'demo-<iso2_lower>-<year>'`).
- **`P7.02-Q3` (Strict Tax-Breakdown Integrity, Placeholder-Zero Quarantine & Empirical Refinement of `60–75%` Prior)**: Store canonical narrow direct labor (`T_1100+T_2000+T_3000`) in `labor_payroll_tax_share_of_total_rev_pct`, separate `VAT` (`T_5111`) and `broad_household_tax_share_pct` (`narrow + T_5000`); quarantine `labor_payroll_tax_share_of_total_rev_pct = null` and `broad_household_tax_share_pct = null` whenever `T_1100` is missing, `(T_1100 === 0 && T_1200 === 0 && T_5000 === 0)` (`CHN 2007–2018` placeholder zeros), or `T_1300 > 15%` (`IDN 1997–2001`, `MEX 1980–2001`, `PRT 1965–1988`); keep all tax fields strictly `null` for `year >= 2026`; stamp `demographic_kind: 'historical_estimate'` for `1950–2023` and `'wpp2024_medium_projection'` for `2024–2100`.
- **`P7.02-Q4` (Phase 2–6 Boundary Isolation, `src-p702-*` Provenance, Dossier & Paper X Finding #84)**: Emit `5` fresh non-colliding `src-p702-*` `metadata_only` `PrimarySource` rows (`0` URL collisions, `dup_urls = 4` exact, zero edits to Phase 3–6 tables/cards/inventories), `1` `PrismaScreeningLog` (`paper_id: 'paper_4'`, `142 -> 143`), SQLite-anchored dossier `content/macro/demographics-labor-tax-collision-1950-2100.md` with **4 Steelmanned Counter-Evidence Pillars** (`60–75%` definition sensitivity, non-monolithic Global South, automation/tax-base broadening & older-worker participation, and `2050–2100` fertility/migration sensitivity), and Paper X Finding **#84** (`find-demographic-inversion-and-labor-tax-definition-asymmetry-1950-2100`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, citing strictly `src-p702-*`).
- **`P7.02-Q5` (Mechanical Validator Pass `4ay`, SQLite View `#62` & `0`-Diff Offline-Replay Gate)**: Add Validator **Pass `4ay`** (+ 6 negative unit tests in `packages/cli/test/pipeline.test.ts`), append SQLite View **`#62 v_demographics_fiscal_stress`** (`61 -> 62` SQL views / `62 -> 63` JSON exports, updating `packages/cli/test/pipeline.test.ts:142` `62 -> 63`), and add deterministic multi-member gzip/BOM, placeholder-zero/`T_1300` quarantine, URL-collision, and `0`-diff `append_only` offline-replay tests in `packages/pipeline/test/un-oecd.test.ts`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **SPDX Snapshot Allowlist**: Use `storage_mode: 'metadata_only'` with real lowercase 64-hex SHA-256 hashes from `.cache/raw/un-oecd/<YYYY-MM-DD>/` for all `5` new `src-p702-*` sources (`canonical_url` non-bare-root, `published_at <= captured_at`). Never fabricate synthetic JSON-metadata SHA-256 hashes and never store bulk `.csv.gz` binaries in Git.
  - **Write Policies (`packages/pipeline/src/staging.ts`)**: `demographics_fiscal`, `prisma_logs`, and `synthesis_findings` are strictly **`append_only`**; `sources` and `providers` are **`upsert`** (`preserveCanonicalSourceEnrichments()` protects existing source enrichments).
  - **Non-Investment-Advice Rule**: Ring 3 demographic and tax-structure analyses are strictly academic economic research anchored in official public statistical releases (`UN DESA`, `OECD`, `World Bank`).
  - **Phase 2–6 Boundary Isolation**: `phase4-cards.ts`, `phase5-cards.ts`, and `phase6-cards.ts` neither read `demographics_fiscal` nor index `P7.*` findings; preserve `dup_urls = 4` exact and keep all `52` existing adapters `0`-diff offline replayable.
- **Verified Upstream Quirks (All Live-Probed `2026-12-29`)**:
  1. **UN Data Portal Auth Gate & Legacy Download `404`**: `https://population.un.org/dataportalapi/api/v1/data/...` returns `HTTP 401` and legacy `https://population.un.org/wpp/Download/Files/...` returns `HTTP 404` (never bypass). Official zero-auth `CC-BY-3.0-IGO` UN WPP 2024 CSVs live at `https://population.un.org/wpp/assets/Excel%20Files/1_Indicator%20(Standard)/CSV_FILES/WPP2024_{PopulationByAge5GroupSex,Demographic_Indicators}_Medium.csv.gz` (`HTTP 200`, `29.9 MB` and `16.6 MB`).
  2. **Multi-Member Gzip Truncation & UTF-8 BOM**: `Bun.gunzipSync` silently stops after gzip member #1 (`634` B on `WPP2024_Demographic_Indicators_Medium.csv.gz`). MUST use `node:zlib.gunzipSync` (guarded via `0x1f 0x8b` magic-byte detection in `decompressIfGzip`) + strip leading `\uFEFF`, and pass `timeoutMs: 90_000`.
  3. **UN WPP 2024 Estimate vs. Projection Cutoff & `OADR > 100`**: All rows carry `Variant === 'Medium'` across `1950–2100`; stamp `year <= 2023` `'historical_estimate'` and `year >= 2024` `'wpp2024_medium_projection'`. `KOR` peaks at `OADR = 113.71` (`working_age_share = 42.88%`) in `2083` — do NOT cap `old_age_dependency_ratio` at `100`. `Age5` bracket sum matches `TPopulation1July` within `0.000200%` (`IRL 1971`). Official regional `LocID`s: `1551` (`EU-27`), `1834` (`Sub-Saharan Africa`), `900` (`World`).
  4. **OECD SDMX `DF_RSOECD v2.0` (`CC-BY-4.0`)**: Official 38-country average code is `OECD_REP` (NOT `OAVG`, which returns empty). `OECD_REP 2025` reports only `Tax/GDP = 34.2%` (`T_1100`/`T_2000` `null`). `JPN 2024` is now complete (`56.13%` narrow labor, `15.0%` CIT, `32.4%` Tax/GDP); `JPN` and `AUS` stop at `2024` for category breakdowns.
  5. **OECD `DF_RSGLOBAL v2.1` (`CC-BY-4.0`) `CHN 2007–2018` Placeholder-Zero Quirk**: `CHN 2007–2018` emits `T_1000=T_1100=T_1200=T_5000=0.00` and `T_2000=null` with only `Tax/GDP` populated; genuine disaggregated `S13` + SSC reporting starts in `2019` (`32.30% -> 39.05%` in `2024`). Quarantine placeholder zeros to `null`.
  6. **Unallocable Income Tax (`T_1300`) Quarantine**: `IDN 1997–2001` (`47%–55%`), `MEX 1980–2001` (`20%–37%`), and `PRT 1965–1988` (`22%–25%`) report `T_1100=null` because PIT and CIT are pooled in `T_1300`. Quarantine `labor_payroll_tax_share_of_total_rev_pct` and `broad_household_tax_share_pct` to `null` whenever `T_1100 === null` or `T_1300 > 15%`.
  7. **`IND` & `ETH` Absent From OECD `DF_RSGLOBAL v2.1`**: Neither country appears in any sector of `DF_RSGLOBAL v2.1`; record honest `null` tax columns with zero synthetic imputation.
  8. **World Bank `source=40` Triangulation (`lastupdated 2026-07-01`)**: Matches UN WPP 2024 through `2050` to 4 decimal places (`CHN 2050`: `59.1365%` / `52.2853`). Cached strictly for independent verification using `SP.POP.1564.TO.ZS` (`0` URL collisions with `P5.08`'s `SP.POP.1564.TO`).
  9. **YAML & Canonical Preservation**: Preserve all YAML comments in `data/registries/providers.yaml`; zero mutations to Phase 3–6 canonical tables; `sources` `upsert` adds strictly `5` `src-p702-*` rows with `0` `canonical_url` collisions (`dup_urls = 4` unchanged).

---

## Proposed Changes

### Component 1 — Schemas, Registries & Pipeline (`packages/schema`, `packages/pipeline`)

#### [MODIFY] `packages/schema/src/history.ts`
- Keep all 7 existing `DemographicTaxProfileSchema` fields intact and widen `country_iso2` locally to `z.union([CountryOrGlobalSchema, z.literal('SSA'), z.literal('OECD')])` (leaving global `CountryIso2Schema` / `CountryOrGlobalSchema` untouched).
- Add backward-compatible nullable/defaulted fields:
  - `total_population_thousands: z.number().positive().nullable().default(null)`
  - `working_age_pop_15_64_thousands: z.number().positive().nullable().default(null)`
  - `pop_65_plus_thousands: z.number().nonnegative().nullable().default(null)`
  - `total_fertility_rate: z.number().nonnegative().nullable().default(null)`
  - `median_age_years: z.number().positive().nullable().default(null)`
  - `pit_share_pct: z.number().min(0).max(100).nullable().default(null)`
  - `ssc_share_pct: z.number().min(0).max(100).nullable().default(null)`
  - `payroll_tax_share_pct: z.number().min(0).max(100).nullable().default(null)`
  - `cit_share_pct: z.number().min(0).max(100).nullable().default(null)`
  - `unallocable_income_tax_share_pct: z.number().min(0).max(100).nullable().default(null)`
  - `goods_services_tax_share_pct: z.number().min(0).max(100).nullable().default(null)`
  - `vat_share_pct: z.number().min(0).max(100).nullable().default(null)`
  - `broad_household_tax_share_pct: z.number().min(0).max(100).nullable().default(null)`
  - `tax_to_gdp_pct: z.number().min(0).max(100).nullable().default(null)`
  - `region_group: z.enum(['oecd_advanced', 'east_asia_aging', 'eu_bloc', 'global_south_emerging', 'global_south_ssa', 'global_aggregate']).default('oecd_advanced')`
  - `demographic_kind: z.enum(['historical_estimate', 'wpp2024_medium_projection']).nullable().default(null)`
  - `tax_source_tag: z.enum(['oecd_rsoecd_v2_s13', 'oecd_rsglobal_v2_1_s13']).nullable().default(null)`
  - `secondary_source_ids: z.array(SlugIdSchema).default([])`
- Export `DemographicTaxProfileInput = z.input<typeof DemographicTaxProfileSchema>`.

#### [MODIFY] `packages/schema/src/manifest.ts`
- Keep `DATASET_MANIFEST.length === 59` unchanged and add `{ field: 'secondary_source_ids', targetTable: 'sources', isArray: true }` to the `demographics_fiscal` entry's `fks` array. Keep `demographics_fiscal` without `searchFields` (avoiding FTS5 row bloat).

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add positive and negative `DemographicTaxProfileSchema` assertions (defaulted backward-compat parsing, `'SSA'`/`'OECD'`/`'EU'`/`'GLOBAL'` macro-blocs, `OADR > 100` allowed, invalid `region_group`/`tax_source_tag`, negative shares and `> 100` percentage shares rejected) and confirm `DATASET_MANIFEST.length === 59`.

#### [NEW] `packages/pipeline/src/adapters/un-oecd.ts`
- Export deterministic pure helpers for unit testing:
  - `WPP_ENTITY_MAP_35` (`32` sovereign ISO3 -> ISO2 + `3` official UN `LocID`s `1551->EU`, `1834->SSA`, `900->GLOBAL`), `REGION_GROUP_BY_CODE_36`, and `REQUIRED_CODES_36` (`35` + `'OECD'`)
  - `decompressIfGzip(bytes)` -> uses `node:zlib.gunzipSync` when `0x1f 0x8b` gzip magic bytes are present (handles multi-member gzip without Bun truncation), strips leading UTF-8 BOM `\uFEFF`
  - `parseWppAge5Csv(csvText)` -> aggregates `21` 5-year age brackets (`0-4..100+`) into `total_population_thousands`, `working_age_pop_15_64_thousands` (`15–64`), and `pop_65_plus_thousands` (`65+`) over `1950–2100` for the `35` UN entities
  - `parseWppDemoIndicatorsCsv(csvText)` -> extracts `TFR`, `MedianAgePop`, and `TPopulation1July` parity check across `1950–2100`
  - `parseOecdRevenueCsv(csvText, sourceTag)` -> parses `DF_RSOECD v2.0` (`OECD_REP -> OECD`, `21` OECD members) and `DF_RSGLOBAL v2.1` (`9` non-OECD members) for `S13`, strictly `year <= 2025`, mapping `T_1100`, `T_2000`, `T_3000`, `T_1200`, `T_1300`, `T_5000`, `T_5111`, and `_T` (`PT_B1GQ`)
  - `composeDemographicsFiscalPanel(inputs)` -> builds deterministic `record_id: 'demo-<iso2_lower>-<year>'` rows enforcing exact `<= 2023` `'historical_estimate'` vs. `>= 2024` `'wpp2024_medium_projection'` tags, placeholder-zero and `T_1300 > 15%` quarantines, `broad_household = narrow + T_5000`, `year >= 2026` null taxes, and `source_id` / `secondary_source_ids` attribution (`5,346` rows total)
- Implement `unOecdAdapter: SyncAdapter` (`id: 'un-oecd'`, `providerId: 'un-wpp'`, `ring: '3'`, `paperId: 'paper_4'`, `requiredEnvVars: []`):
  - Fetch/cache all `5` raw `HTTP 200` artifacts under `.cache/raw/un-oecd/<YYYY-MM-DD>/` (`HttpCacheClient` GET with honest `User-Agent`, `timeoutMs: 90_000` for large `.csv.gz`, zero bypass):
    1. `WPP2024_PopulationByAge5GroupSex_Medium.csv.gz`
    2. `WPP2024_Demographic_Indicators_Medium.csv.gz`
    3. `DF_RSOECD v2.0` CSV (`21` OECD members + `OECD_REP`, `1965–2025`)
    4. `DF_RSGLOBAL v2.1` CSV (`9` non-OECD economies, `1990–2025`)
    5. World Bank `source=40` `SP.POP.1564.TO.ZS` (`2025–2050`, triangulation only)
  - Emit `5` fresh `src-p702-*` `metadata_only` `PrimarySource` records anchored with real lowercase 64-hex SHA-256 hashes from cached payloads:
    - `src-p702-un-wpp2024-age5-medium`
    - `src-p702-un-wpp2024-demo-indicators-medium`
    - `src-p702-oecd-rsoecd-v2-s13`
    - `src-p702-oecd-rsglobal-v2-1-s13`
    - `src-p702-wb-source40-triangulation`
  - Record `1` `PrismaScreeningLog` (`databasesQueried: ['un-wpp', 'oecd-revenue', 'world-bank']`) documenting candidate entity-years, quarantined `CHN 2007–2018` placeholder zeros, quarantined `T_1300 > 15%` rows (`IDN`/`MEX`/`PRT`), `OECD_REP 2025` Tax/GDP-only row, `IND`/`ETH` OECD absence, and `Age5`-vs-`TPopulation1July` parity diff (`<= 0.001%`).

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Register and export `unOecdAdapter` as Adapter **#53** in `ADAPTER_REGISTRY`.
- Add polite provider rate limits in `DEFAULT_PROVIDER_LIMITS`:
  - `'un-oecd': { minIntervalMs: 500, maxConcurrent: 1 }`
  - `'un-wpp': { minIntervalMs: 500, maxConcurrent: 1 }`
  - `'oecd-revenue': { minIntervalMs: 400, maxConcurrent: 2 }`

#### [NEW] `packages/pipeline/test/un-oecd.test.ts`
- Deterministic unit tests covering:
  1. `decompressIfGzip` multi-member gzip round-trip (via concatenated `gzipSync` buffers) and UTF-8 BOM `\uFEFF` stripping.
  2. `parseWppAge5Csv` bracket summing (`15–64`, `65+`, `0–100+`), regional `LocID` mapping (`1551`/`1834`/`900`), and `KOR 2083` `OADR > 100` preservation.
  3. `parseOecdRevenueCsv` + `composeDemographicsFiscalPanel`: `OECD_REP -> OECD`, `CHN 2007–2018` placeholder-zero quarantine (`null` narrow/broad, retained `tax_to_gdp_pct`), `IDN`/`MEX`/`PRT` `T_1300 > 15%` quarantine, `narrow` vs. `broad` sum parity, `year >= 2026` null taxes, and `<= 2023` estimate vs. `>= 2024` projection tags.
  4. Zero `canonical_url` collisions across all `5` `src-p702-*` sources against canonical `data/observations/sources.jsonl`.
  5. `0`-diff / `0`-conflict `append_only` offline replay running `runAdapter` twice against mocked cached responses.

---

### Component 2 — Validation, SQLite Views & CLI (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Add **Pass `4ay`** enforcing `P7.02` Demographic-Fiscal invariants:
  1. Uniqueness of `(country_iso2, year)`, temporal bounds `1950 <= year <= 2100`, all `36` required entities present, and row floor `>= 5,200`.
  2. UN WPP 2024 bounds & regime tags:
     - `working_age_share_15_64_pct` in `[35, 85]` when non-null; `old_age_dependency_ratio` in `[0, 150]` when non-null (permitting `KOR 2083 = 113.71`)
     - `working_age_pop_15_64_thousands <= total_population_thousands` and `pop_65_plus_thousands <= total_population_thousands`
     - `country_iso2 === 'OECD'` requires null demographics; non-`OECD` rows require `demographic_kind === 'historical_estimate'` for `year <= 2023` and `'wpp2024_medium_projection'` for `year >= 2024`.
  3. OECD `S13` tax-share integrity:
     - `labor_payroll_tax_share_of_total_rev_pct !== null` requires `year <= 2025`, `tax_source_tag !== null`, `pit_share_pct !== null`, `value > 0` (blocking `CHN 2007–2018` placeholder zeros), and `(unallocable_income_tax_share_pct ?? 0) <= 15` (blocking `IDN`/`MEX`/`PRT` `T_1300` contamination)
     - Sum parity: `|labor_payroll - (pit + ssc + payroll)| <= 0.05` and `|broad_household - (labor_payroll + goods_services)| <= 0.05`
     - Honest null tax enforcement on `IN`, `ET`, `EU`, `SSA`, and `GLOBAL`.
  4. `src-p702-*` provenance hygiene: zero duplicate `canonical_url`, zero bare-root URLs (`pathname === '/'`), `metadata_only` or permissive `full_markdown_snapshot`, and zero synthetic JSON-metadata SHA-256 hashes.
  5. Dossier disk/URI/encoding/anti-bash-`$` lock on `content/macro/demographics-labor-tax-collision-1950-2100.md` + Finding #84 (`step_id === 'P7.02'`) `src-p702-*` isolation, non-empty `counter_evidence_and_limits`, and non-empty `falsification_trigger`.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Append **SQLite View `#62 v_demographics_fiscal_stress`** (`61 -> 62` SQL views / `62 -> 63` JSON exports including `summary.json`):
  - Exposes all `demographics_fiscal` columns plus computed:
    - `wa_pop_index_2025_100` (`ROUND(working_age_pop_15_64_thousands / base2025.wa_2025 * 100.0, 2)` via CTE joining `year = 2025` per entity)
    - `narrow_plus_vat_share_pct` (`ROUND(labor_payroll_tax_share_of_total_rev_pct + vat_share_pct, 4)` when both non-null)
    - `labor_to_cit_ratio` (`ROUND(labor_payroll_tax_share_of_total_rev_pct / cit_share_pct, 4)` when `cit_share_pct > 0`)
    - `era_horizon_tag` (`'1950_1979_postwar_boom'`, `'1980_2009_demographic_dividend'`, `'2010_2023_inflection_historical'`, `'2024_2040_ai_transition_proj'`, `'2041_2050_midcentury_proj'`, `'2051_2100_long_horizon_proj'`)
    - Live `LEFT JOIN` to `v_sovereign_macro_headroom` on `(country_iso2, year)` bringing `public_debt_pct_gdp` and `fiscal_headroom_gap_pct`
    - Joined primary `source_title`, `source_url`, `source_sha256` from `sources`.
  - Zero synthetic cross-country grand-mean row.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(62)` -> **`63`** (line 142) and assert `v_demographics_fiscal_stress.json` exists with `>= 5,200` rows, `36` distinct entities, and `KOR 2040` / `USA 2040` / `DEU 2025` sanity bounds.
- Add **`6` negative unit tests** for **Pass `4ay`**: (a) missing required entity (`SSA`), (b) `old_age_dependency_ratio = 160` (`> 150`), (c) `year = 2026` non-null `labor_payroll_tax_share_of_total_rev_pct`, (d) `CHN` placeholder-zero `labor_payroll_tax_share_of_total_rev_pct = 0`, (e) `T_1300 > 15%` contamination with non-null narrow labor share, and (f) `P7.02` finding citing a non-`src-p702-*` source.

---

### Component 3 — Canonical Data, Dossiers & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/providers.yaml`
- Update `caveats` for `un-wpp` and `oecd-revenue` with live-verified `2026-12-29` endpoints, licenses (`CC-BY-3.0-IGO`, `CC-BY-4.0`), `HTTP 401` Data Portal note, multi-member gzip `node:zlib` requirement, `OECD_REP` code, `CHN 2007–2018` placeholder-zero and `T_1300` quarantines, and `IND`/`ETH` OECD absence. Preserve all YAML comments.

#### [MODIFY] `data/history/demographics-fiscal.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Populate via `bun run sync un-oecd && bun run merge <run-id> --apply` (expected: `5,346` rows in `demographics-fiscal.jsonl`, `+5` `src-p702-*` rows in `sources.jsonl` `2,295 -> 2,300`, `+1` `PrismaScreeningLog` `142 -> 143`).

#### [NEW] `content/macro/demographics-labor-tax-collision-1950-2100.md`
- Concise, SQLite-anchored monograph covering:
  1. Working-age (`15–64`) headcount & `OADR` trajectory table (`1950`, `2000`, `2025`, `2040`, `2050`, `2100`) across `US, CN, DE, JP, KR, EU, IN, BR, ID, NG, ET, SSA, GLOBAL` from `v_demographics_fiscal_stress`.
  2. Latest OECD `S13` General Government revenue decomposition (`narrow`, `narrow+VAT`, `broad`, `PIT`, `SSC`, `payroll`, `CIT`, `labor_to_cit_ratio`, `Tax/GDP`) empirically testing `SPEC.md`'s `60–75%` prior (`OECD_REP 2024 = 51.07%` narrow vs. `81.97%` broad; `35/38` `narrow+VAT` in `60%–85%`).
  3. Cross-join table pairing `2025–2040` aging stress with `P7.01` `v_sovereign_macro_headroom` sovereign debt & fiscal headroom (`JP, IT, FR, US, CN, DE, KR`).
  4. Methodological integrity notes: UN WPP `Age5`-vs-`TPopulation1July` parity (`<= 0.0002%`), World Bank `source=40` triangulation (`0.00 pp` through `2050` + `P5.08` reconciliation), `CHN 2007–2018` placeholder-zero quarantine, `IDN`/`MEX`/`PRT` `T_1300` quarantine, and `IND`/`ETH` OECD absence.
  5. **4 Steelmanned Counter-Evidence Pillars** (`60–75%` definition sensitivity; non-monolithic Global South `BR`/`IN` vs. low-Tax/GDP `SSA`; automation productivity, resource/CIT tax bases & older-worker participation; and `2050–2100` fertility/migration projection variance).

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `SPEC.md`, `ROADMAP.md`
- Append Paper X Finding **#84** (`find-demographic-inversion-and-labor-tax-definition-asymmetry-1950-2100`, `step_id: 'P7.02'`, `finding_kind: 'empirical_law'`, `rings: ['3', '2', '2B']`, `paper_ids: ['paper_4', 'paper_3', 'paper_6']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, citing strictly `src-p702-*` sources).
- Update `ATTRIBUTION.md` with UN WPP 2024 (`CC-BY-3.0-IGO`), OECD Revenue Statistics `DF_RSOECD v2.0` & `DF_RSGLOBAL v2.1` (`CC-BY-4.0`), and World Bank `source=40`.
- Append `P7.02` upstream quirks (UN Data Portal `401`, legacy WPP `404`, `Bun.gunzipSync` multi-member gzip truncation vs. `node:zlib`, `OADR > 100` in `KR`, `OECD_REP` vs. `OAVG`, `CHN 2007–2018` placeholder zeros, `T_1300` pooling, `IND`/`ETH` absence) to `AGENTS.md` §6.
- Add concise precision note in `SPEC.md` clarifying `60–75%` labor-tax reliance (`OECD S13` narrow `51.07%` vs. `narrow+VAT` `60–85%` vs. federal-only `84%–86%`) only if warranted by live verified numbers.
- Mark **`P7.02`** as `[x]` with date and empirical summary in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT country_iso2, region_group, COUNT(*) AS n, MIN(year) AS min_y, MAX(year) AS max_y, SUM(CASE WHEN working_age_share_15_64_pct IS NOT NULL THEN 1 ELSE 0 END) AS n_demo, SUM(CASE WHEN labor_payroll_tax_share_of_total_rev_pct IS NOT NULL THEN 1 ELSE 0 END) AS n_narrow_tax, SUM(CASE WHEN tax_to_gdp_pct IS NOT NULL THEN 1 ELSE 0 END) AS n_tax_gdp FROM demographics_fiscal GROUP BY country_iso2, region_group ORDER BY region_group, country_iso2"`
   - `bun run query "SELECT country_iso2, year, working_age_share_15_64_pct, working_age_pop_15_64_thousands, wa_pop_index_2025_100, old_age_dependency_ratio, total_fertility_rate, median_age_years FROM v_demographics_fiscal_stress WHERE country_iso2 IN ('US','CN','DE','JP','KR','EU','IN','BR','NG','ET','SSA','GLOBAL') AND year IN (1950, 2000, 2025, 2040, 2050, 2100) ORDER BY country_iso2, year"`
   - `bun run query "SELECT country_iso2, year, labor_payroll_tax_share_of_total_rev_pct, narrow_plus_vat_share_pct, broad_household_tax_share_pct, pit_share_pct, ssc_share_pct, cit_share_pct, labor_to_cit_ratio, tax_to_gdp_pct, public_debt_pct_gdp, fiscal_headroom_gap_pct FROM v_demographics_fiscal_stress WHERE (country_iso2, year) IN (SELECT country_iso2, MAX(year) FROM demographics_fiscal WHERE labor_payroll_tax_share_of_total_rev_pct IS NOT NULL GROUP BY country_iso2) ORDER BY labor_payroll_tax_share_of_total_rev_pct DESC"`
   - `bun run query "SELECT SUM(CASE WHEN country_iso2='CN' AND year BETWEEN 2007 AND 2018 AND labor_payroll_tax_share_of_total_rev_pct IS NOT NULL THEN 1 ELSE 0 END) AS chn_zero_leak, SUM(CASE WHEN year >= 2026 AND (labor_payroll_tax_share_of_total_rev_pct IS NOT NULL OR tax_to_gdp_pct IS NOT NULL) THEN 1 ELSE 0 END) AS post2025_tax_leak, (SELECT COUNT(*) - COUNT(DISTINCT canonical_url) FROM sources) AS dup_urls FROM demographics_fiscal"`
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check UN WPP 2024 `15–64` shares against cached World Bank `source=40` (`SP.POP.1564.TO.ZS`, `2025–2050`) and reconcile against `P5.08` `SP.POP.1564.TO` deltas (`US +1.98%` vs. `DE -11.09%`, `CN -13.23%`, `JP -16.49%`, `KR -20.95%`).
   - Test all 4 disconfirming hypotheses against a simplistic "aging + 70% labor-tax wall" narrative (narrow vs. broad/federal definitions, `BR`/`IN` vs. `SSA` heterogeneity, CIT/resource/VAT bases & older-worker participation, and UN Medium-variant `2050–2100` sensitivity).

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**:
   - `bun test packages/pipeline/test/un-oecd.test.ts packages/schema/test/schema.test.ts packages/cli/test/pipeline.test.ts packages/pipeline/test/jst-maddison-imf.test.ts packages/pipeline/test/phase4-cards.test.ts packages/pipeline/test/phase5-cards.test.ts packages/pipeline/test/phase6-cards.test.ts`
   - `bun run sync un-oecd --offline --dry-run` (`0` diffs / `0` conflicts)
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P7.02): ingest UN WPP 2024 demographics & OECD Revenue Statistics S13 panel (1950-2100)" --branch auto/phases-4-8 --mode implement --unit phase_7_step_02 --step P7.02 --json`.
