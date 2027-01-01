# Implementation Plan — `P5.04` (Ingest Comparative Unemployment, Labor Participation & Repetitive-Sector Employment Series (`US / China / EU / Japan-Korea`))

## Goal Description
Build and execute zero-auth Adapter **#46** (`packages/pipeline/src/adapters/labor-unemployment.ts`) to ingest longitudinal comparative unemployment (U-3 / youth 15–24 / U-6 / Eurostat `SLACK` / ILO `LU2`–`LU4`), prime-age employment-to-population ratios, manufacturing and warehousing employment and wages, and Fed H.10 FX series across **6 economies (`US`, `CN`, `EU`, `DE`, `JP`, `KR`)** into canonical `data/macro/macro-labor-series.jsonl`, aligned with historical (`2015–2022` + `EU` `2023`/`2025`) country-level **IFR industrial robot density per 10,000 manufacturing workers** in canonical `data/robotics/deployments.jsonl`. Keep `DATASET_MANIFEST.length === 55` intact via `3` additive wage metric names in `MacroEconomicSeriesSchema`, isolate Phase 4's certified `652`-source / `7,856`-cell inventory (`phase4-cards.ts`), harden validator **Pass `4aa`**, expose SQLite View **`#52 v_comparative_labor_and_robot_density`** (`52` SQL views / `53` JSON exports), author SQLite-anchored dossier `content/robotics/comparative-labor-and-robot-density.md`, and append Paper VIII Finding **#71**.

**`ROADMAP.md` Completion Gate**: Pull longitudinal U-3/U-6 unemployment, prime-age employment-to-population ratios, and manufacturing/warehousing headcount & wages across **US** (FRED/BLS), **EU/Germany** (Eurostat/OECD), **China** (ILOSTAT/NBS), and **Japan/South Korea** (ILOSTAT/OECD) aligned with country-level IFR robot density per 10,000 workers.

---

## Locked Decisions From `grill.md`
- **`P5.04-Q1` (Additive Wage Metrics & IFR Density SSOT)**: Keep `DATASET_MANIFEST.length === 55` intact. Extend `MacroEconomicSeriesSchema.metric_name` (`packages/schema/src/macro.ts`) additively with `manufacturing_wage`, `warehousing_wage`, and `economy_average_wage`; store youth (`15–24`) unemployment inside `unemployment_rate_u3_pct` via explicit `region_or_segment` matching `P4.20`. Keep `data/robotics/deployments.jsonl` (`append_only`) as the single canonical source of truth for IFR robot density (NEVER duplicate density rows into `macro_labor_series`), joining both tables inside SQLite View `#52 v_comparative_labor_and_robot_density`.
- **`P5.04-Q2` (Phase 4 ↔ Phase 5 Cross-Table Boundary Isolation)**: Define `export const PHASE4_MACRO_LABOR_PROVIDERS: ReadonlySet<string> = new Set(['fred-bls', 'iea-eia-energy', 'lbnl-queued-up'])` in `packages/pipeline/src/adapters/phase4-cards.ts` and filter `table === 'macro_labor_series'` to `PHASE4_MACRO_LABOR_PROVIDERS` inside BOTH `computePhase4SourceIds()` and `indexAllTableRefs()`. Emit all `P5.04` `macro_labor_series` rows strictly under Ring 2B providers (`ilostat`, `eurostat-labor`, and new `labor-unemployment-comparative` in `data/registries/providers.yaml`) with fresh `src-labor-*` `source_id`s (zero `fred-bls` writes, zero duplication of `P4.20` US `UNRATE`/`U6RATE`/`LNS12300060`/`MANEMP`, zero Phase 4 `src-fred-*` reuse in `macro_labor_series` or Finding #71), and emit strictly disjoint keys in `robotics_deployments` — preserving `phase4-cards.test.ts` (`p4.size === 652`), `phase4-inventory.test.ts` (`0 / 7,856`), and `0`-diff replays across `phase4-cards`, `fred-bls`, `energy-grid`, `robotics-deployments`, and `ring1b-cards`.
- **`P5.04-Q3` (5-Stream Zero-Auth Adapter #46 & Quirk Routing)**: Build zero-auth Adapter #46 (`packages/pipeline/src/adapters/labor-unemployment.ts`) caching raw `HTTP 200` artifacts under `.cache/raw/labor-unemployment/<YYYY-MM-DD>/` across 5 live-verified streams (FRED + BLS API v1 + Fed H.10 FX; Eurostat JSON-stat 2.0; OECD SDMX CSV; ILOSTAT RPlumber + World Bank API v2; 5 verified IFR historical density press releases + reused `EU` `2023`/`2025` `src-rob-ifr-density-{2024,2026}`). Zero WAF/TLS bypass on China NBS (`data.stats.gov.cn` `HTTP 403`, `www.stats.gov.cn/english/` TLS verification failure).
- **`P5.04-Q4` (Non-Pooling, China Measurement Gap, Dossier & Finding #71)**: Segregate incompatible definitions by `region_or_segment`, `observation_kind`, and `evidence_tier` (zero cross-country pooled grand means; `methodology_break_flag: true` on China `2024–2025` vs `false` on `2015–2023`). Author SQLite-anchored dossier `content/robotics/comparative-labor-and-robot-density.md` covering all 6 economies, China's triple measurement gap, steelmanned demographic-shortage & US warehousing-expansion counter-evidence, and append Paper VIII Finding **#71** (`find-comparative-four-region-labor-and-robot-density-divergence-2026`, `E4_EMPIRICAL_FORENSIC`, citing ONLY `src-labor-*` / `src-rob-*` sources).
- **`P5.04-Q5` (Pass `4aa` Hardening, SQLite View `#52` & Replay Gate)**: Extend `validator.ts` Pass `4aa` (+ negative tests in `packages/cli/test/pipeline.test.ts`) for wage/density units & bounds, Ring 2B provider required metadata, `ILO_MODEL_`/`WB_ILO_` epistemic isolation, and post-`2026` cap. Append SQLite View **`#52 v_comparative_labor_and_robot_density`** (`52` SQL views / `53` JSON exports, updating `packages/cli/test/pipeline.test.ts:140` `52 → 53`), and add deterministic parser + `0`-diff `append_only` offline-replay tests in `packages/pipeline/test/labor-unemployment.test.ts`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **SPDX Snapshot Allowlist**: Use `storage_mode: 'metadata_only'` with real lowercase 64-hex SHA-256 hashes from `.cache/raw/labor-unemployment/<YYYY-MM-DD>/` for all new `src-labor-*` sources (dedicated non-bare-root canonical URLs, `published_at <= captured_at`). Never store `full_markdown_snapshot` on `Report-Attribution` or non-OSI HTML.
  - **Pass `4ag` Hygiene**: Zero `U+FFFD`/control characters, zero shell-`$` corruption, zero bare-root URLs (`pathname === '/'`), zero duplicate `canonical_url` against `data/observations/sources.jsonl`.
  - **Write Policies (`packages/pipeline/src/staging.ts`)**: `macro_labor_series`, `robotics_deployments`, `prisma_logs`, and `synthesis_findings` are strictly **`append_only`**; `sources` and `providers` are **`upsert`** (`preserveCanonicalSourceEnrichments()` protects existing source enrichments).
  - **Non-Bypass Rule**: NEVER bypass `data.stats.gov.cn` (`HTTP 403`) or disable TLS verification on `www.stats.gov.cn/english/`. Document China NBS direct-portal gaps honestly while anchoring China on zero-auth ILOSTAT + World Bank APIs.
  - **Phase 3/4 Lock Isolation**: Leave `fred-bls.ts`, `energy-grid.ts`, `robotics-deployments.ts`, `data/corpora/sources.yaml`, and all certified Phase 3/4 tables untouched (only add the `PHASE4_MACRO_LABOR_PROVIDERS` filter to `phase4-cards.ts`).
- **Verified Upstream Quirks (All Live-Probed `2026-12-27`)**:
  1. **FRED `404`s**: `CES4349300003` (US warehousing hourly wage) and `LREM25TTDEM156S` (Germany 25–54 EPOP) return HTTP `404` on `fredgraph.csv` → fetch `CES4349300003` via **BLS Public Data API v1** `POST` (`2017–2026`) and Germany 25–54 EPOP via **Eurostat `lfsi_emp_q`** + **OECD `DF_IALFS_EMP_WAP_Q`**.
  2. **BLS Public Data API v1**: `<=25` series / `10` yrs / `25` req-day unauthenticated. Batch all `4` new series (`CES4349300003`, `CES4300000001`, `CES4300000003`, `CES3133600101`) in a single `POST` (`2017–2026`), skipping `M13` annual average rows and tagging `'P'` footnotes `actual_preliminary`.
  3. **Eurostat REST API v1.0 JSON-stat 2.0**: Uses `EU27_2020` (normalize to ISO2 `EU`) and `DE`. `lfsi_sla_q` `wstatus` codes are `UNE`, `UEMP_PT`, `SEEK_NAVL`, `NSEEK_AVL`, and `SLACK` (`Labour market slack`, EU U-6 analog). `lc_lci_lev` (`lcstruct=D1_D4_MD5`, `unit=EUR`) covers `2016–2025` (convert to USD/hr comparator via annual-mean `DEXUSEU`).
  4. **OECD SDMX REST API**: `OECD.ELS.SAE,DSD_EARNINGS@AV_AN_WAGE,1.0` returns HTTP `403` `"Not enough key values"` unless all 7 dimensions are provided (`USA+DEU+JPN+KOR......?startPeriod=2015&format=csvfilewithlabels`). `OECD.SDD.TPS,DSD_ALFS@DF_ALFS_EMP,1.0` returns HTTP `404` (use Eurostat `lfsq_egan2`/`lfsq_egan22d` and ILOSTAT `EMP_TEMP`/`EMP_2EMP` instead).
  5. **ILOSTAT RPlumber (`rplumber.ilo.org`)**:
     - `EAR_4MTH_SEX_ECO_CUR_NB_A` and `EAR_4HRL_SEX_ECO_CUR_NB_A` are deprecated (`HTTP 400`) → use **`EAR_EMTA_SEX_ECO_CUR_NB_A`** (`3,357` rows across `CHN/DEU/JPN/KOR/USA`, check exact `CUR_TYPE_USD`/`CUR_TYPE_PPP`/`CUR_TYPE_LCU` codes in Tick 2 cached CSV and translate `LCU` via FRED H.10 `DEX{CH,JP,KO}US` / `DEXUSEU` where needed).
     - `LUU_2LU4_SEX_RT_A` returns `0` rows → use **`LUU_2LU2_SEX_RT_A`** (ILO modelled `LU2` across all 5 economies) + national **`LUU_XLU3_SEX_AGE_RT_A`** (`DEU/KOR/USA`) + national **`LUU_XLU4_SEX_AGE_RT_A`** (`DEU/USA`).
     - `EMP_DWAP_SEX_AGE_RT_A` covers national `25–54` EPOP for `DEU/JPN/KOR/USA` (not `CHN`); `EMP_2WAP_SEX_AGE_RT_A` provides `CHN` modelled **`AGE_YTHADULT_YGE15` (`15+`)** and **`AGE_YTHADULT_YGE25` (`25+`)** — NEVER mislabel `25+` as `25–54`!
     - `UNE_2EAP_SEX_AGE_RT_A`, `EMP_2WAP_SEX_AGE_RT_A`, and `LUU_2LU2_SEX_RT_A` emit post-`2026` projection rows (e.g., `2027–2029`) → strictly filter `year <= 2026` and tag `observation_kind: 'estimate'`, `evidence_tier: 'E5_STRUCTURAL_ESTIMATE'`, with `ILO_MODEL_` series prefix!
     - `UNE_DEAP_SEX_AGE_RT_A` covers `CHN` `2016–2022` (total & youth `15–24`).
  6. **World Bank API v2**: `SL.UEM.TOTL.NE.ZS` (national, `CHN` `2015–2022`), `SL.UEM.1524.NE.ZS` (national youth `15–24`, `CHN` `2018–2021`), `SL.UEM.TOTL.ZS` (ILO modelled, `2015–2025`), `SL.UEM.1524.ZS` (ILO modelled youth, `2015–2025`). Prefix modelled WB series with `WB_ILO_`.
  7. **China NBS Direct Portals (Never Bypass)**: `data.stats.gov.cn` returns `HTTP 403` and `www.stats.gov.cn/english/` fails TLS verification (`unknown certificate verification error`). Record gap honestly in dossier and `providers.yaml`.
  8. **IFR Historical Density Press Releases & Collision-Free `robotics_deployments` Keys**:
     - Always verify `<h1>` title & numeric tokens (guarding against `ifr.org` soft-`200` `"President's Report by Jane Heffner"`).
     - Live-verified `HTTP 200` URLs:
       - `https://ifr.org/ifr-press-releases/news/robot-density-rises-globally` (`Feb 07, 2018`, 2015–2016 data)
       - `https://ifr.org/ifr-press-releases/news/robot-race-the-worlds-top-10-automated-countries` (`Jan 27, 2021`, 2019 data)
       - `https://ifr.org/ifr-press-releases/news/robot-density-nearly-doubled-globally` (`Dec 14, 2021`, 2020 data)
       - `https://ifr.org/ifr-press-releases/news/china-overtakes-usa-in-robot-density` (`Dec 05, 2022`, 2021 data)
       - `https://ifr.org/ifr-press-releases/news/global-robotics-race-korea-singapore-and-germany-in-the-lead` (`Jan 10, 2024`, 2022 data)
     - **Existing `append_only` keys that MUST NOT be re-emitted** (verified via live SQLite query):
       - `GLOBAL` `all_industries` `industrial_all` `ifr_industrial_final`: `2015, 2017, 2019, 2020, 2021, 2022, 2023, 2024, 2025`
       - `CN`: `2022` (`402`), `2023` (`470`), `2024` (`prelim 166`), `2025` (`193`)
       - `DE`: `2023` (`429`), `2024` (`prelim 449`), `2025` (`469`)
       - `JP`: `2022` (no density), `2023` (`419`), `2024` (`prelim 446`), `2025` (`452`)
       - `KR`: `2023` (`1,012`), `2024` (`prelim 1,220`), `2025` (`1,066`)
       - `US`: `2023` (`295`), `2024` (`prelim 307`), `2025` (`323`)
     - Safe new `robotics_deployments` keys (`EU` has `0` rows!): `EU` `2022`/`2023`/`2025` (reusing `src-rob-ifr-density-2024` for `2023` and `src-rob-ifr-density-2026` for `2025` if `EU` figure is present in cached HTML — verify verbatim in Tick 2!), plus `CN` `2015–2021`, `DE` `2015–2022`, `JP` `2015–2021`, `KR` `2015–2022`, and `US` `2015–2022` wherever verbatim values appear in those 5 live-cached IFR releases (zero imputed years!).

---

## Proposed Changes

### Component 1 — Schemas, Boundary Guard & Pipeline (`packages/schema`, `packages/pipeline`)

#### [MODIFY] `packages/schema/src/macro.ts`
- Keep `DATASET_MANIFEST.length === 55` intact. Extend `MacroEconomicSeriesSchema.metric_name` enum additively with `3` entries:
  - `'manufacturing_wage'`
  - `'warehousing_wage'`
  - `'economy_average_wage'`

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add positive and negative assertions for the 3 new `MacroEconomicSeriesSchema.metric_name` values and confirm `DATASET_MANIFEST.length === 55`.

#### [MODIFY] `packages/pipeline/src/adapters/phase4-cards.ts`
- Export `PHASE4_MACRO_LABOR_PROVIDERS: ReadonlySet<string> = new Set(['fred-bls', 'iea-eia-energy', 'lbnl-queued-up'])`.
- In `computePhase4SourceIds()`: add `if (table === 'macro_labor_series' && (typeof row.provider_id !== 'string' || !PHASE4_MACRO_LABOR_PROVIDERS.has(row.provider_id))) continue`.
- In `indexAllTableRefs()`: apply the identical `PHASE4_MACRO_LABOR_PROVIDERS` filter on `table === 'macro_labor_series'`.

#### [NEW] `packages/pipeline/src/adapters/labor-unemployment.ts`
- Export pure deterministic parsers for unit tests:
  - `parseEurostatJsonStat(jsonBytes)` → decodes JSON-stat 2.0 flat-index `value` dictionary across dimension strides into typed `{ geo, time, extraDims, value }[]` (normalizing `EU27_2020 -> EU`).
  - `parseOecdSdmxCsv(csvText)` → RFC-4180 CSV parser returning `{ refArea, measure, unitMeasure, priceBase, timePeriod, obsValue }[]` (normalizing `EU27_2020 -> EU`).
  - `parseIlostatCsv(csvText)` → parses RPlumber CSV (`ref_area,indicator,sex,classif1,[classif2],time,obs_value,obs_status`), skipping blank/non-finite `obs_value` and mapping ISO3 → ISO2 (`CHN->CN`, `DEU->DE`, `JPN->JP`, `KOR->KR`, `USA->US`).
  - `parseWorldBankJson(jsonBytes)` → parses WB API v2 `[meta, rows]` array, dropping `null` values and mapping ISO3 (`CHN/DEU/EUU/JPN/KOR/USA`) → ISO2 (`CN/DE/EU/JP/KR/US`).
  - `parseIfrHistoricalDensityHtml(html, expectedTitleFragment, expectedTokens)` → rejects soft-`200` `"President's Report by Jane Heffner"` pages and verifies every expected anchor token before extracting verbatim densities.
  - `buildLaborObsId(providerTag, seriesTag, countryIso2, segment, metricName, period, obsKind)` → deterministic `SlugIdSchema` key (`<= 118` chars).
- Implement `laborUnemploymentAdapter: SyncAdapter` (`id: 'labor-unemployment'`, `providerId: 'labor-unemployment-comparative'`, `ring: '2B'`, `paperId: 'paper_6'`, `requiredEnvVars: []`, `optionalEnvVars: ['BLS_API_KEY']`):
  - **Stream 1**: FRED CSVs (`CES4349300001`, `CES3000000003`, `LRHUTTTT{DE,JP,KR}M156S`, `LREM25TT{JP,KR}M156S`, `DEX{USEU,CHUS,JPUS,KOUS}` — computing annual mean FX rates cleanly for USD translation) + 1 batched BLS API v1 `POST` (`CES4349300003`, `CES4300000001`, `CES4300000003`, `CES3133600101`, `2017–2026`). Emit under `provider_id: 'labor-unemployment-comparative'` with `src-labor-fred-*` / `src-labor-bls-*` `source_id`s (zero `fred-bls` writes!).
  - **Stream 2**: Eurostat REST API v1.0 (`une_rt_m`, `lfsi_sla_q` `wstatus=SLACK`, `lfsi_emp_q` `Y25-54`, `lfsq_egan2` `C,H`, `lfsq_egan22d` `H52`, `lc_lci_lev` `C,H` `EUR` + `DEXUSEU`-translated `usd_per_hour` comparator). Emit under `provider_id: 'eurostat-labor'` with `src-labor-eurostat-*` `source_id`s.
  - **Stream 3**: OECD SDMX REST API (`DF_IALFS_UNE_M`, `DF_IALFS_EMP_WAP_Q`, `DSD_EARNINGS@AV_AN_WAGE` `USD_PPP` & `USD` constant prices). Emit under `provider_id: 'labor-unemployment-comparative'` with `src-labor-oecd-*` `source_id`s.
  - **Stream 4**: ILOSTAT RPlumber (`UNE_DEAP_SEX_AGE_RT_A`, `UNE_2EAP_SEX_AGE_RT_A`, `LUU_2LU2_SEX_RT_A`, `LUU_XLU3_SEX_AGE_RT_A`, `LUU_XLU4_SEX_AGE_RT_A`, `EMP_DWAP_SEX_AGE_RT_A`, `EMP_2WAP_SEX_AGE_RT_A`, `EMP_TEMP_SEX_ECO_NB_A`, `EMP_2EMP_SEX_ECO_NB_A`, `EAR_EMTA_SEX_ECO_CUR_NB_A`) + World Bank API v2 (`SL.UEM.{TOTL,1524}.{NE.,}ZS`). Emit under `provider_id: 'ilostat'` (and `labor-unemployment-comparative` for World Bank) with `src-labor-ilo-*` / `src-labor-wb-*` `source_id`s; strictly prefix modelled series with `ILO_MODEL_` / `WB_ILO_`, filter `year <= 2026`, tag `observation_kind: 'estimate'`, `evidence_tier: 'E5_STRUCTURAL_ESTIMATE'`.
  - **Stream 5**: 5 live-verified `HTTP 200` IFR historical density press releases (`src-labor-ifr-density-*`), extracting ONLY verbatim reported country densities for non-overlapping `(country_iso2, period)` keys (`robotics_deployments`), plus `EU` `2023`/`2025` reusing existing `src-rob-ifr-density-2024` / `src-rob-ifr-density-2026` if `EU` values appear verbatim in those cached files (zero duplicate URLs; `methodology_break_flag: false` pre-census).
  - Emit `1` `PrismaScreeningLog` summarizing all identified, deduplicated, screened, included, and excluded rows (e.g., post-`2026` ILO projections, China NBS `403`/TLS portals, deprecated `EAR_4MTH_*`, overlapping `P4.20`/`P5.01` series).
  - **Note on `macro_labor_series` size & cadence**: Keep annual series for full `2015–2026` panel plus monthly/quarterly `2015–2026` series cleanly filtered to `period >= '2015'` (avoiding unnecessary bloat; target ~`3,000–6,000` high-signal, zero-duplicate rows).

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Register & export `laborUnemploymentAdapter` as Adapter **#46** (`ADAPTER_REGISTRY`).
- Add polite rate limits: `'labor-unemployment': { minIntervalMs: 350, maxConcurrent: 2 }`, `'labor-unemployment-comparative': { minIntervalMs: 350, maxConcurrent: 2 }`, `'eurostat-labor': { minIntervalMs: 400, maxConcurrent: 2 }`, `'ilostat': { minIntervalMs: 400, maxConcurrent: 2 }`, `'oecd-labor': { minIntervalMs: 500, maxConcurrent: 1 }`, `'world-bank': { minIntervalMs: 300, maxConcurrent: 2 }`.

#### [NEW] `packages/pipeline/test/labor-unemployment.test.ts`
- Deterministic unit tests verifying:
  1. `parseEurostatJsonStat` multi-dimensional stride decoding and `EU27_2020 -> EU` mapping.
  2. `parseOecdSdmxCsv` quoted-label parsing and ISO2 normalization.
  3. `parseIlostatCsv` blank-value dropping, ISO3→ISO2 conversion, and `CUR_TYPE_*` extraction.
  4. `parseWorldBankJson` null filtering and `EUU -> EU` conversion.
  5. `parseIfrHistoricalDensityHtml` accepts real IFR press release HTML and throws on soft-`200` `"President's Report by Jane Heffner"`.
  6. Zero `canonical_url` collisions against existing `data/observations/sources.jsonl` and zero `robotics_deployments` key collisions against `P5.01`'s `80` rows.
  7. `0`-diff / `0`-conflict `append_only` offline replay running `runAdapter` twice against mocked cached responses.

---

### Component 2 — Validation, SQLite Views & CLI (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Extend **Pass `4aa`**:
  1. Add `COMPARATIVE_WAGE_METRICS = new Set(['manufacturing_wage', 'warehousing_wage', 'economy_average_wage'])` requiring `unit` in `{'usd_per_hour', 'eur_per_hour', 'usd_per_month', 'usd_ppp_per_month', 'usd_annual_real', 'usd_annual_ppp'}` and finite `value > 0`.
  2. Add `industrial_robot_density_per_10k` requiring `unit === 'robots_per_10k_workers'` and `0 <= value <= 5000`.
  3. Add `RING2B_LABOR_PROVIDERS = new Set(['ilostat', 'eurostat-labor', 'labor-unemployment-comparative'])` requiring non-null `region_or_segment`, `observation_kind`, `period_granularity`, and `evidence_tier` (mirroring `FRED_BLS_PROVIDERS`).
  4. Enforce **ILO-modelled epistemic isolation**: if `series_id.startsWith('ILO_MODEL_') || series_id.startsWith('WB_ILO_')`, require `observation_kind` in `{'estimate', 'projection_base'}` and `evidence_tier === 'E5_STRUCTURAL_ESTIMATE'` (blocking `actual_final` / `E1_DISCLOSED_EXACT`).
  5. Extend the `2026` temporal ceiling check to cover `obsKind === 'estimate'` alongside `'actual_final'` / `'actual_preliminary'`.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Append SQLite View **`#52 v_comparative_labor_and_robot_density`** (`52` SQL views / `53` JSON exports including `summary.json`):
  - Spine: distinct `(country_iso2, period)` annual rows (`2015–2026`) across `('US', 'CN', 'EU', 'DE', 'JP', 'KR')`.
  - Columns (keeping national survey actuals strictly separate from ILO modelled estimates, and zero cross-country pooled grand mean):
    - `country_iso2`, `period`
    - `u3_national_pct` (US `UNRATE` annual mean from `P4.20`, Eurostat `une_rt_m` annual mean, FRED `LRHUTTTT*` annual mean, ILO `UNE_DEAP` total for `CN`)
    - `u3_ilo_modelled_pct` (`ILO_MODEL_UNE_2EAP`)
    - `youth_unemp_national_pct` / `youth_unemp_ilo_modelled_pct` (`15–24`, noting `US` `LNS14000036` `20–24` separately or via ILO `UNE_DEAP` `15–24`)
    - `broad_slack_u6_or_lu4_pct` (US `U6RATE` annual mean, EU/DE `lfsi_sla_q` `SLACK` annual mean, ILO `LUU_XLU4`)
    - `broad_slack_metric_note` (explicit definition label preventing cross-region conflation)
    - `lu2_ilo_modelled_pct` (`ILO_MODEL_LUU_2LU2`)
    - `prime_age_epop_25_54_pct` (US `LNS12300060`, EU/DE `lfsi_emp_q`, JP/KR FRED `LREM25TT*`, `NULL` for `CN`!)
    - `cn_epop_25plus_ilo_modelled_pct` (`ILO_MODEL_EMP_2WAP` `25+`, strictly isolated from `25–54`!)
    - `manufacturing_emp_k` (US `MANEMP` annual mean, EU/DE `lfsq_egan2` `C`, JP/KR `EMP_TEMP` `C`, `CN` `ILO_MODEL_EMP_2EMP` `C` flagged separately via `manufacturing_emp_is_modelled`)
    - `warehousing_or_transport_emp_k` (`US` `CES4349300001` warehousing vs `EU/DE` `H52` / `H` and `JP/KR/CN` `ISIC4_H`)
    - `mfg_wage_usd_hr_or_mo`, `mfg_wage_unit`, `warehousing_wage_usd_hr`, `avg_annual_wage_usd_ppp`
    - `ifr_robot_density_per_10k` (LEFT JOIN `robotics_deployments` `sector='all_industries'`, `robot_category='industrial_all'`, preferring `ifr_industrial_final` over `ifr_industrial_preliminary` with explicit `ifr_observation_kind`)
    - `ifr_methodology_break_flag` (`1` on China `2024–2025` census revision)
    - `ifr_annual_installations_units`

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(52)` → **`53`** (line 140), assert `v_comparative_labor_and_robot_density.json` exists with `>= 60` rows (`6 economies × 10–12 years`).
- Add negative unit tests for extended **Pass `4aa`**: (a) `manufacturing_wage` with invalid unit (`percent`), (b) `ILO_MODEL_` series mislabeled `actual_final` / `E1_DISCLOSED_EXACT`, (c) `observation_kind: 'estimate'` with period `'2028'`, and (d) `eurostat-labor` row missing `observation_kind`/`evidence_tier`.

---

### Component 3 — Canonical Data, Dossiers & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/providers.yaml`
- Append `labor-unemployment-comparative` (`tier: A4`, `ring: "2B"`, `auth_mode: none`, `license_spdx: "Mixed-Open-Public-Domain"`, documenting FRED/BLS v1/OECD/World Bank streams, China NBS `403`/TLS gaps, and `phase4-cards.ts` isolation).
- Update `ilostat` and `eurostat-labor` `caveats` with live-verified `2026-12-27` endpoint quirks (`EAR_EMTA_*`, empty `LUU_2LU4_*`, `EMP_2WAP` `25+` vs `25–54`, `lfsi_sla_q` `SLACK`, `EU27_2020 -> EU`). Preserve all YAML comments.

#### [MODIFY] `data/macro/macro-labor-series.jsonl`, `data/robotics/deployments.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Populate via `bun run sync labor-unemployment && bun run merge <run-id> --apply`. (Keep all existing `P4.18`, `P4.20`, and `P5.01` `append_only` rows byte-for-byte untouched!)

#### [NEW] `content/robotics/comparative-labor-and-robot-density.md`
- SQLite-anchored Ring 2B dossier:
  1. **Executive Summary & Cross-Country Comparability Rules** (why U-6 ≠ `SLACK` ≠ `LU2`, `25–54` ≠ `25+`, national survey ≠ ILO modelled).
  2. **6-Economy Panel Table (`US`, `CN`, `EU`, `DE`, `JP`, `KR`, `2015–2026`)**: Exact SQLite values from `v_comparative_labor_and_robot_density` (unemployment, slack, EPOP, manufacturing & warehousing headcount, wages, USD/PPP comparisons, IFR robot density + break flag).
  3. **China's Triple Measurement Gap**: Urban-only NBS vs ~290M+ rural hukou migrants, 2023–2024 youth-unemployment break excluding students, and manufacturing denominator divergence (`~38M` above-scale vs `~105M` 5th Census vs `~133M` ILO total manufacturing → driving `470 → 166 → 193` density break). Note `data.stats.gov.cn` `403` / `www.stats.gov.cn/english/` TLS failure honestly.
  4. **Repetitive-Sector Headcount & Wage Benchmarks (`P5.07` Feeder Table)**: Regional manufacturing & warehousing wage spreads in USD/hr and USD PPP feeding `P5.07` robot-FTE breakevens.
  5. **Steelmanned Counter-Evidence & Non-Causal Warning**: Aging-workforce pull (`JP`/`KR`/`DE` record density alongside tight unemployment & record EPOP), U.S. NAICS 493 warehousing expansion during Amazon's `1M` AMR rollout, and explicit statement that macro panel correlation cannot identify causal displacement (motivating `P5.06`).
  6. **Bidirectional Falsification Signals (`2027–2030`)**.

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append Paper VIII Finding **#71** (`find-comparative-four-region-labor-and-robot-density-divergence-2026`, `finding_kind: 'empirical_law'`, `step_id: 'P5.04'`, `rings: ['2B']`, `paper_ids: ['paper_6', 'paper_8']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, citing ONLY `src-labor-*` / `src-rob-*` sources — zero Phase 3/4 source IDs).
- Update `ATTRIBUTION.md` with Eurostat (`CC-BY-4.0`), OECD SDMX, ILOSTAT (`CC-BY-4.0`), World Bank (`CC-BY-4.0`), and additional IFR press releases.
- Update `AGENTS.md` §6 with verified `P5.04` upstream quirks.
- Mark **`P5.04`** as `[x]` in `ROADMAP.md` with `2026-12-27` date and verified SQLite metrics.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT provider_id, country_iso2, metric_name, period_granularity, observation_kind, evidence_tier, COUNT(*) AS n, MIN(period) AS min_p, MAX(period) AS max_p FROM macro_labor_series WHERE provider_id IN ('ilostat','eurostat-labor','labor-unemployment-comparative') GROUP BY 1,2,3,4,5,6 ORDER BY 1,2,3;"`
   - `bun run query "SELECT * FROM v_comparative_labor_and_robot_density WHERE period IN ('2015','2019','2022','2023','2024','2025','2026') ORDER BY country_iso2, period;"`
   - `bun run query "SELECT COUNT(*) AS bad_ilo FROM macro_labor_series WHERE (series_id LIKE 'ILO_MODEL_%' OR series_id LIKE 'WB_ILO_%') AND (observation_kind NOT IN ('estimate','projection_base') OR evidence_tier <> 'E5_STRUCTURAL_ESTIMATE');"` *(must equal `0`)*
   - `bun run query "SELECT country_iso2, period, robot_density_per_10k_workers, observation_kind, methodology_break_flag, source_id FROM robotics_deployments WHERE sector='all_industries' AND robot_density_per_10k_workers IS NOT NULL ORDER BY country_iso2, period;"`
   - `bun run query "SELECT COUNT(*) AS dup_urls FROM (SELECT canonical_url, COUNT(*) c FROM sources GROUP BY canonical_url HAVING c > 1);"` *(must stay `4` unchanged)*
   - `bun run search "eurostat"` / `bun run search "ILOSTAT"` / `bun run search "warehousing"` (verify FTS5 indexing).
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check FRED vs. OECD vs. Eurostat vs. World Bank U-3 levels for `US`/`DE`/`EU`/`JP`/`KR` (`2015–2025`), flagging any `> 0.3pp` definitional discrepancy.
   - Reconcile China manufacturing headcount (`ILO ~133M` vs `NBS 5th Census ~105M` vs `pre-2024 above-scale ~38M`).
   - Verify U.S. NAICS 493 warehousing headcount growth alongside Amazon AMR buildout and aging-demographics tightness in `JP`/`KR`/`DE` as steelmanned counter-evidence against simplistic robot-causes-unemployment claims.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**:
   - `bun test packages/pipeline/test/labor-unemployment.test.ts packages/schema/test/schema.test.ts packages/cli/test/pipeline.test.ts packages/pipeline/test/phase4-cards.test.ts packages/cli/test/phase4-inventory.test.ts packages/cli/test/ring1b-inventory.test.ts packages/pipeline/test/fred-bls.test.ts packages/pipeline/test/robotics-deployments.test.ts`
   - `bun run sync labor-unemployment --offline --dry-run` → `0` added / `0` updated / `0` conflicts.
   - `bun run sync fred-bls --offline --dry-run`, `bun run sync energy-grid --offline --dry-run`, `bun run sync robotics-deployments --offline --dry-run`, `bun run sync phase4-cards --offline --dry-run`, `bun run sync ring1b-cards --offline --dry-run` → `0` diffs.
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0` across `typecheck`, `lint`, `test`, `validate`, `build:db`, `export:parquet`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P5.04): ingest comparative 4-region labor series and IFR historical density" --branch auto/phases-4-8 --mode implement --unit phase_5_step_04 --step P5.04 --json`
4. **Phase 5 Threaded Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 5 --step P5.04 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver as a reply on Phase 5 thread `1a2b7f9a35d9415e`.
