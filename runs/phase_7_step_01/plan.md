# Implementation Plan — `P7.01` (Ingest Jordà–Schularick–Taylor Macrohistory, Maddison Project & IMF Global Debt)

## Goal Description
Build and execute zero-auth Adapter **#52** (`packages/pipeline/src/adapters/jst-maddison-imf.ts`) to populate `data/history/sovereign-macro.jsonl` across **`21` major economies** (`18` JST countries `AU, BE, CA, CH, DE, DK, ES, FI, FR, GB, IE, IT, JP, NL, NO, PT, SE, US` plus `CN, KR, IN`) over **`1870–2026`**, synthesizing JST Macrohistory R6 (`1870–2020`), Maddison Project Database 2023 (`1870–2022` constant `2011 Int-$ PPP`), IMF DataMapper (`FPP` Dec 2025, `GDD` Sep 2025, `WEO` Oct 2026, `FM` Oct 2026; strictly `year <= 2026`), and FRED 10Y sovereign yields (`2025–2026` rate-reset window). Keep `DATASET_MANIFEST.length === 59` locked via backward-compatible additive fields on `SovereignMacroFiscalSchema`, enforce zero-splice basis segregation and 100× JST scaling via Validator **Pass `4ax`**, expose SQLite View **`#61 v_sovereign_macro_headroom`** (`61` SQL views / `62` JSON exports), author SQLite-anchored dossier `content/macro/sovereign-debt-fiscal-headroom-1870-2026.md`, and append Paper X Finding **#83**.

**`ROADMAP.md` Completion Gate**: Populate 1870–Present sovereign debt/GDP, interest-service ratios, real long rates, and financial crisis indicators across major economies to contrast 1999 vs. 2026+ fiscal headroom.

---

## Locked Decisions From `grill.md`
- **`P7.01-Q1` (Additive Fiscal-Headroom & Provenance Fields — `59`-Table Manifest Lock)**: Keep `DATASET_MANIFEST.length === 59` and all 9 existing `SovereignMacroFiscalSchema` fields intact. Extend `SovereignMacroFiscalSchema` (`packages/schema/src/history.ts`) additively with `primary_balance_pct_gdp`, signed `net_interest_pct_gdp`, `real_gdp_growth_pct`, `observation_kind` (`'historical_actual' | 'preliminary_or_weo_estimate'`), `gdp_ppp_basis`, `debt_source_tag`, `interest_basis`, `real_rate_basis`, `crisis_series_covered`, and `secondary_source_ids` (registered as FK array to `sources` in `packages/schema/src/manifest.ts`; `sovereign_macro` remains `append_only` without FTS5 row bloat).
- **`P7.01-Q2` (21-Economy Country Spine & 5-Stream Zero-Auth Adapter #52)**: Build zero-auth `packages/pipeline/src/adapters/jst-maddison-imf.ts` (`id: 'jst-maddison-imf'`, `providerId: 'jst-macrohistory'`, `ring: '3'`, `paperId: 'paper_4'`, `requiredEnvVars: []`) caching raw `HTTP 200` artifacts under `.cache/raw/jst-maddison-imf/<YYYY-MM-DD>/` across `21` economies (`18` JST + `CN, KR, IN`) over `1870–2026` (`year <= 2026`, deterministic `record_id: 'sov-<iso2>-<year>'`, emitting only rows with `>= 1` non-null quantitative series) from JST R6 XLSX, Maddison 2023 XLSX, IMF `FPP`, IMF `GDD`/`WEO`/`FM`, and FRED 10Y yields (`CN 2025–2026` `real_long_rate_pct: null`).
- **`P7.01-Q3` (Strict Zero-Splice Basis Segregation)**: Isolate constant `2011 Int-$ PPP` (`gdp_per_capita_ppp`, `<= 2022`, honest `null` in `2023–2026`), gross general-government interest (`interest_payments_pct_gdp`, FPP `ie`, `<= 2024`, honest `null` in `2025–2026`) vs. signed net interest (`net_interest_pct_gdp`, FM `GGXONLB - GGXCNL`, `1990–2026`, preserving negative values for `NO`/`DK`/`CH`/`CA`), deterministic `debt_source_tag` precedence (`1870–2020`: JST R6 → FPP → GDD; `2021–2024`: FPP → GDD → WEO; `2025–2026`: WEO `preliminary_or_weo_estimate`), `real_rate_basis` precedence (`1870–2024`: FPP `rltir` → JST Fisher; `2025–2026`: FRED 10Y + WEO `PCPIPCH` Fisher), and `crisis_series_covered: true` strictly on `18` JST economies `1870–2020`.
- **`P7.01-Q4` (Phase 2–6 Boundary Isolation, `src-p701-*` Provenance, Dossier & Paper X Finding #83)**: Emit `9` fresh non-colliding `src-p701-*` `metadata_only` `PrimarySource` rows (`0` URL collisions, `dup_urls = 4` exact, zero edits to Phase 3–6 tables/cards/inventories), `1` `PrismaScreeningLog` (`paper_id: 'paper_4'`, `141 → 142`), SQLite-anchored dossier `content/macro/sovereign-debt-fiscal-headroom-1870-2026.md` with dedicated **Steelmanned Counter-Evidence** (`DE`/`KR`/`NO`/`DK`/`CH` heterogeneity, `JP` `>200%` debt sustainability, `1999` higher real yields, post-WWII `1946–1973` deleveraging), and Paper X Finding **#83** (`find-sovereign-fiscal-headroom-asymmetry-1999-vs-2026`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, citing strictly `src-p701-*`).
- **`P7.01-Q5` (Validator Pass `4ax`, SQLite View `#61` & `0`-Diff Offline-Replay Gate)**: Add Validator **Pass `4ax`** (+ negative unit tests in `packages/cli/test/pipeline.test.ts`), append SQLite View **`#61 v_sovereign_macro_headroom`** (`60 → 61` SQL views / `61 → 62` JSON exports, updating `packages/cli/test/pipeline.test.ts:142` `61 → 62`), and add deterministic parser, 100× scaling, basis-isolation, URL-collision, and `0`-diff `append_only` offline-replay tests in `packages/pipeline/test/jst-maddison-imf.test.ts`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **SPDX Snapshot Allowlist**: Use `storage_mode: 'metadata_only'` with real lowercase 64-hex SHA-256 hashes from `.cache/raw/jst-maddison-imf/<YYYY-MM-DD>/` for all `9` new `src-p701-*` sources (`canonical_url` non-bare-root, `published_at <= captured_at`). Never fabricate synthetic JSON-metadata SHA-256 hashes and never store `full_markdown_snapshot` on non-OSI sources.
  - **Write Policies (`packages/pipeline/src/staging.ts`)**: `sovereign_macro`, `prisma_logs`, and `synthesis_findings` are strictly **`append_only`**; `sources` and `providers` are **`upsert`** (`preserveCanonicalSourceEnrichments()` protects existing source enrichments).
  - **Non-Investment-Advice Rule**: Ring 3 sovereign-debt, rate, and fiscal-headroom findings are strictly academic economic research anchored in public archives (`JST`, `Maddison`, `IMF`, `FRED`).
  - **Phase 2–6 Boundary Isolation**: `phase4-cards.ts`, `phase5-cards.ts`, and `phase6-cards.ts` neither read `sovereign_macro` nor index `P7.*` findings; preserve `dup_urls = 4` exact and keep all `51` existing adapters `0`-diff offline replayable.
- **Verified Upstream Quirks (All Live-Probed `2026-12-29`)**:
  1. **JST Macrohistory R6 `debtgdp` Decimal-Ratio 100× Quirk**: `https://www.macrohistory.net/app/download/9834512569/JSTdatasetR6.xlsx` (`1,408,158` B, `Sheet1`, `2,718` rows, `18` economies `1870–2020`, `88` `crisisJST === '1'` country-years) stores `debtgdp` as a **decimal ratio** (`US 1999 = 0.591`, `US 2020 = 1.281`, `GB 1946 = 2.698`) that MUST be multiplied by `100`, while `ltrate` is already in percent (`US 1999 = 5.637`). Six genuine wartime/hyperinflation Fisher real yields fall below `-50%` (`DEU 1920/1924`, `FIN 1918`, `ITA 1944`, `JPN 1945/1947`) — keep IMF FPP `rltir` primary and use JST Fisher only to backfill missing FPP years.
  2. **Maddison Project Database 2023 (`CC-BY-4.0`) Dataverse S3 Redirect Quirk**: `https://dataverse.nl/api/access/datafile/421302` returns `303 See Other` to a presigned `objectstore.surf.nl` S3 URL (`mpd2023_web.xlsx`, `4,903,804` B) that returns `HTTP 403` on `HEAD` requests but **`HTTP 200` on `GET`** (`HttpCacheClient` uses `GET` and follows redirects cleanly). Sheet `Full data` has `131,144` rows (`1870–2022`, constant `2011 Int-$ PPP`, ending in `2022` → honest `null` in `2023–2026`).
  3. **IMF DataMapper REST API v1 (`https://www.imf.org/external/datamapper/api/v1/`)**:
     - `FPP` (Dec 2025): `ie` (gross interest paid, `% GDP`, `0` negative values across all 21 economies), `rltir` (real long-term government bond yield, `%`), `d` (gross public debt, `% GDP`), `pb` (primary balance, `% GDP`), `rgc` (real GDP growth, `%`) through **`2024`**.
     - `GDD` (Sep 2025): `GG_DEBT_GDP` (`1950–2024`, `US 1999 = 59.03%`, `US 2024 = 120.79%`).
     - `WEO` (Oct 2026): `GGXWDG_NGDP`, `NGDP_RPCH`, `PCPIPCH` — returns **`2027–2031` forecasts**, which MUST be filtered strictly to `year <= 2026`.
     - `FM` (Oct 2026): `GGXONLB_G01_GDP_PT` (primary balance, `% GDP`) and `GGXCNL_G01_GDP_PT` (overall balance, `% GDP`) — returns **`2027–2031` forecasts**, filter strictly to `year <= 2026`.
  4. **Gross vs. Net Interest Split**: `FPP ie` is gross general-government interest (`US 2024 = 3.954%`, `JP = 1.494%`, `CA = 3.533%`) whereas `FM (GGXONLB - GGXCNL)` is net interest (`US 2024 = 3.186%`, `JP = 0.115%`, `CA = 0.006%`, `NO 2024 = -3.257%`, `NO 2025 = -4.941%`, `DK 2025 = -0.595%`, `CA 2025 = -0.232%`, `CH 2025 = -0.026%`). Never mix gross and net in a single column and never clamp negative net interest to `0`.
  5. **IMF WEO Oct 2026 vs. Dec 2025 FPP Benchmark Revision on Japan**: `JP 2024` gross debt/GDP is `236.66%` in Dec 2025 `FPP d` vs. `213.6%` in Oct 2026 `WEO GGXWDG_NGDP`. Stamp `debt_source_tag` on every row and document the revision explicitly in the dossier.
  6. **FRED 10Y Sovereign Yield Availability (`2025–2026`)**: `GS10`, `DFII10`, `FYOIGDA188S`, `GFDEGDQ188S`, all 18 OECD `IRLTLT01{AU,BE,CA,CH,DE,DK,ES,FI,FR,GB,IE,IT,JP,KR,NL,NO,PT,SE}M156N`, and `INDIRLTLT01STM` return `HTTP 200` through `2026-10/11`. `IRLTLT01CNM156N` and `IRLTLT01INM156N` return `HTTP 404`; `IR3TIB01CNM156N` is a 3-month interbank rate and MUST NOT be substituted for China 10Y yield (`CN 2025–2026` `real_long_rate_pct: null`).
  7. **YAML & Canonical Preservation**: Preserve all YAML comments in `data/registries/providers.yaml`; zero mutations to Phase 3–6 canonical tables; `sources` `upsert` adds strictly `9` `src-p701-*` rows with `0` `canonical_url` collisions (`dup_urls = 4` unchanged).

---

## Proposed Changes

### Component 1 — Schemas, Registries & Pipeline (`packages/schema`, `packages/pipeline`)

#### [MODIFY] `packages/schema/src/history.ts`
- Keep all 9 existing `SovereignMacroFiscalSchema` fields and add backward-compatible nullable/defaulted fields:
  - `primary_balance_pct_gdp: z.number().nullable().default(null)`
  - `net_interest_pct_gdp: z.number().nullable().default(null)`
  - `real_gdp_growth_pct: z.number().nullable().default(null)`
  - `observation_kind: z.enum(['historical_actual', 'preliminary_or_weo_estimate']).default('historical_actual')`
  - `gdp_ppp_basis: z.enum(['maddison_2011_int_usd']).nullable().default(null)`
  - `debt_source_tag: z.enum(['jst_r6', 'imf_fpp', 'imf_gdd', 'imf_weo_oct2026']).nullable().default(null)`
  - `interest_basis: z.enum(['gross_interest_paid_fpp']).nullable().default(null)`
  - `real_rate_basis: z.enum(['imf_fpp_rltir', 'jst_fisher_ltrate_cpi', 'fred_oecd_10y_weo_cpi_fisher']).nullable().default(null)`
  - `crisis_series_covered: z.boolean().default(false)`
  - `secondary_source_ids: z.array(SlugIdSchema).default([])`

#### [MODIFY] `packages/schema/src/manifest.ts`
- Keep `DATASET_MANIFEST.length === 59` unchanged and add `{ field: 'secondary_source_ids', targetTable: 'sources', isArray: true }` to the `sovereign_macro` entry's `fks` array. Keep `sovereign_macro` without `searchFields` (avoiding FTS5 row bloat).

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add positive and negative `SovereignMacroFiscalSchema` assertions (defaulted backward-compat parsing, negative signed `net_interest_pct_gdp`, invalid `debt_source_tag`/`observation_kind`, negative `interest_payments_pct_gdp` rejected) and confirm `DATASET_MANIFEST.length === 59`.

#### [NEW] `packages/pipeline/src/adapters/jst-maddison-imf.ts`
- Export deterministic pure helpers for unit testing:
  - `ISO3_TO_ISO2_21` (`18` JST ISO3s + `CHN->CN`, `KOR->KR`, `IND->IN`) and `JST_18_ISO2`
  - `parseJstXlsx(bytes)` → parses `Sheet1` via `parseXlsxWorkbook`, multiplies decimal-ratio `debtgdp * 100`, parses `ltrate`, `cpi`, `crisisJST === '1'`
  - `parseMaddisonXlsx(bytes)` → parses `Full data` via `parseXlsxWorkbook` for `year >= 1870 && year <= 2022` and `gdppc > 0`
  - `parseImfDataMapperJson(jsonText, indicator, maxYear = 2026)` → extracts `{ iso2, year, value }` strictly filtered to `21` economies and `1870 <= year <= maxYear`
  - `parseFredAnnualSeries(csvText, minYear = 2025, maxYear = 2026)` → skips `.` missing values and computes calendar-year arithmetic mean of monthly/daily observations
  - `computeFisherRealRate(nominalPct, inflationPct)` → `((1 + nominalPct / 100) / (1 + inflationPct / 100) - 1) * 100`
  - `composeSovereignMacroPanel(inputs)` → builds deterministic `record_id: 'sov-<iso2>-<year>'` rows enforcing exact precedence, zero-splice tags, `observation_kind`, `crisis_series_covered`, and `source_id` / `secondary_source_ids` attribution, omitting empty rows
- Implement `jstMaddisonImfAdapter: SyncAdapter` (`id: 'jst-maddison-imf'`, `providerId: 'jst-macrohistory'`, `ring: '3'`, `paperId: 'paper_4'`, `requiredEnvVars: []`):
  - Fetch/cache all raw files under `.cache/raw/jst-maddison-imf/<YYYY-MM-DD>/` (`HttpCacheClient` GET with honest `User-Agent`, zero bypass): JST R6 XLSX, Maddison 2023 XLSX, IMF DataMapper (`FPP`: `ie`, `rltir`, `d`, `pb`, `rgc`; `GDD`: `GG_DEBT_GDP`; `WEO`: `GGXWDG_NGDP`, `NGDP_RPCH`, `PCPIPCH`; `FM`: `GGXONLB_G01_GDP_PT`, `GGXCNL_G01_GDP_PT`), and FRED (`GS10`, `DFII10`, `FYOIGDA188S`, `GFDEGDQ188S`, 18 OECD `IRLTLT01*M156N`, `INDIRLTLT01STM`).
  - Emit `9` fresh `src-p701-*` `metadata_only` `PrimarySource` records anchored with real lowercase 64-hex SHA-256 hashes from cached payloads:
    - `src-p701-jst-macrohistory-r6`
    - `src-p701-maddison-mpd-2023`
    - `src-p701-imf-fpp-dec2025`
    - `src-p701-imf-gdd-sep2025`
    - `src-p701-imf-weo-oct2026`
    - `src-p701-imf-fm-oct2026`
    - `src-p701-fred-us-10y-gs10`
    - `src-p701-fred-oecd-india-10y-yields`
    - `src-p701-fred-us-fiscal-triangulation`
  - Record `1` `PrismaScreeningLog` (`databasesQueried: ['jst-macrohistory', 'maddison-project', 'imf-global-debt', 'fred-bls']`) detailing total candidate country-years, filtered `2027–2031` IMF forecasts, `HTTP 404` `CN/IN` FRED 10Y skips, and empty-row drops. Zero unresolved aliases.

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Register and export `jstMaddisonImfAdapter` as Adapter **#52** in `ADAPTER_REGISTRY`.
- Add polite provider rate limits in `DEFAULT_PROVIDER_LIMITS`:
  - `'jst-maddison-imf': { minIntervalMs: 350, maxConcurrent: 2 }`
  - `'jst-macrohistory': { minIntervalMs: 500, maxConcurrent: 1 }`
  - `'maddison-project': { minIntervalMs: 500, maxConcurrent: 1 }`
  - `'imf-global-debt': { minIntervalMs: 350, maxConcurrent: 2 }`

#### [NEW] `packages/pipeline/test/jst-maddison-imf.test.ts`
- Deterministic unit tests covering:
  1. `parseJstXlsx` 100× decimal-ratio `debtgdp` multiplication (`0.591 -> 59.1`), `ltrate` passthrough, and `crisisJST === '1'` flag.
  2. `parseMaddisonXlsx` `1870–2022` filtering, `2011 Int-$ PPP` preservation, and zero-splice `null` in `2023–2026`.
  3. `parseImfDataMapperJson` `year <= 2026` forecast exclusion and `21`-economy ISO3→ISO2 normalization.
  4. `composeSovereignMacroPanel` gross FPP (`<= 2024`) vs. signed net FM (`1990–2026`, preserving negative `NO` net interest), `debt_source_tag` precedence (`JP 2024` FPP vs. WEO), `crisis_series_covered` scoping (`18` JST `<= 2020`), and `CN 2025–2026` honest `null` real yield.
  5. Zero `canonical_url` collisions across all `9` `src-p701-*` sources against canonical `data/observations/sources.jsonl`.
  6. `0`-diff / `0`-conflict `append_only` offline replay running `runAdapter` twice against mocked cached responses.

---

### Component 2 — Validation, SQLite Views & CLI (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Add **Pass `4ax`** enforcing `P7.01` Sovereign Macro invariants:
  1. Uniqueness of `(country_iso2, year)`, temporal cap `1870 <= year <= 2026`, presence of all `21` required economies (`18` JST + `CN, KR, IN`), and row floor `>= 2,900`.
  2. JST 100× decimal-ratio guard: every non-null `public_debt_pct_gdp <= 350`, and per-country max `public_debt_pct_gdp >= 15` across all `21` economies.
  3. Zero-splice basis invariants:
     - `gdp_per_capita_ppp !== null` ⇒ `year <= 2022` AND `gdp_ppp_basis === 'maddison_2011_int_usd'`
     - `interest_payments_pct_gdp !== null` ⇒ `year <= 2024` AND `interest_basis === 'gross_interest_paid_fpp'` AND `value <= 25`
     - `crisis_series_covered === true` ⇔ `JST_18_ISO2.has(country_iso2)` AND `1870 <= year <= 2020`
     - `financial_crisis_flag === true` ⇒ `crisis_series_covered === true`
     - `year >= 2025` ⇒ `observation_kind === 'preliminary_or_weo_estimate'`
  4. `src-p701-*` provenance hygiene: zero duplicate `canonical_url`, zero bare-root URLs (`pathname === '/'`), `metadata_only` or permissive `full_markdown_snapshot`, and zero synthetic JSON-metadata SHA-256 hashes.
  5. Dossier disk/URI/encoding lock on `content/macro/sovereign-debt-fiscal-headroom-1870-2026.md` + Finding #83 (`step_id === 'P7.01'`) `src-p701-*` isolation, non-empty `counter_evidence_and_limits`, and non-empty `falsification_trigger`.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Append **SQLite View `#61 v_sovereign_macro_headroom`** (`60 → 61` SQL views / `61 → 62` JSON exports including `summary.json`):
  - Exposes all `sovereign_macro` columns plus computed:
    - `r_minus_g_pct` (`ROUND(real_long_rate_pct - real_gdp_growth_pct, 4)`)
    - `gross_vs_net_interest_gap_pct` (`ROUND(interest_payments_pct_gdp - net_interest_pct_gdp, 4)` when both non-null)
    - `debt_stabilizing_primary_balance_pct` (`ROUND(((real_long_rate_pct - real_gdp_growth_pct) / (100.0 + real_gdp_growth_pct)) * public_debt_pct_gdp, 4)` when `r, g, d` non-null and `100.0 + g > 0`)
    - `fiscal_headroom_gap_pct` (`ROUND(primary_balance_pct_gdp - debt_stabilizing_primary_balance_pct, 4)`)
    - `era_benchmark_tag` (`'1870_1913_gold_standard'`, `'1914_1945_wars_depression'`, `'1946_1973_postwar_bretton_woods'`, `'1974_1998_disinflation_ict'`, `'1999_dotcom_baseline'`, `'2000_2019_gfc_zlb'`, `'2020_2024_covid_reset'`, `'2025_2026_ai_capex_rate_reset'`)
    - Joined primary `source_title`, `source_url`, `source_sha256` from `sources`.
  - Zero pooled 21-country unweighted grand-mean rows.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(61)` → **`62`** (line 142) and assert `v_sovereign_macro_headroom.json` exists with `>= 2,900` rows, `21` distinct economies, and `US 1999` vs. `US 2026` sanity bounds.
- Add negative unit tests for **Pass `4ax`**: (a) un-multiplied JST decimal debt (`max < 15`), (b) `year = 2027` forecast leakage, (c) `gdp_per_capita_ppp` non-null in `2023`, (d) `interest_payments_pct_gdp` non-null in `2025`, (e) `financial_crisis_flag = true` with `crisis_series_covered = false`, and (f) `P7.01` finding citing a non-`src-p701-*` source.

---

### Component 3 — Canonical Data, Dossiers & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/providers.yaml`
- Update `caveats` for `jst-macrohistory`, `maddison-project`, and `imf-global-debt` with live-verified `2026-12-29` endpoints, licenses, `debtgdp * 100` scaling, Dataverse S3 GET quirk, FPP/GDD/WEO/FM vintage tags, and gross-vs.-net interest separation. Preserve all YAML comments.

#### [MODIFY] `data/history/sovereign-macro.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Populate via `bun run sync jst-maddison-imf && bun run merge <run-id> --apply` (expected: `~3,100–3,250` rows in `sovereign-macro.jsonl`, `+9` `src-p701-*` rows in `sources.jsonl` `2,286 → 2,295`, `+1` `PrismaScreeningLog` `141 → 142`).

#### [NEW] `content/macro/sovereign-debt-fiscal-headroom-1870-2026.md`
- Concise, SQLite-anchored monograph covering:
  1. `1999` vs. `2024/2026` fiscal-headroom comparison table (`US`, `CN`, `DE`, `JP`, `GB`, `FR`, `IT`, `CA`, `KR`, `IN`) from `v_sovereign_macro_headroom`.
  2. Long-durée `1870–2026` debt, real long rate, and `88` JST financial-crisis country-year synthesis (incl. WWII peak & post-war deleveraging).
  3. Blanchard `r - g` and debt-stabilizing primary-balance decomposition + gross-vs.-net interest gap analysis.
  4. Methodological integrity notes: Maddison `2011 Int-$ PPP` cutoff, IMF WEO Oct 2026 vs. FPP Dec 2025 Japan debt revision (`213.6%` vs. `236.7%`), `CN/IN` FRED 10Y `404` honest gaps, and independent US FRED triangulation (`GFDEGDQ188S`, `FYOIGDA188S`, `DFII10`).
  5. **Steelmanned Counter-Evidence** (cross-country heterogeneity, `JP` prolonged `>200%` debt sustainability, `1999` higher real yields, post-WWII `1946–1973` deleveraging precedent).

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append Paper X Finding **#83** (`find-sovereign-fiscal-headroom-asymmetry-1999-vs-2026`, `step_id: 'P7.01'`, `finding_kind: 'empirical_law'` or `'policy_or_macro_verdict'`, `rings: ['3', '2']`, `paper_ids: ['paper_4', 'paper_3']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, citing strictly `src-p701-*` sources).
- Update `ATTRIBUTION.md` with JST R6, Maddison Project Database 2023 (`CC-BY-4.0`), and IMF `FPP` / `GDD` / `WEO` / `FM` citations.
- Append `P7.01` upstream quirks (JST `debtgdp` decimal ratio, Dataverse S3 `HEAD 403` / `GET 200`, IMF DataMapper `2027–2031` cap, `JP` WEO-vs.-FPP revision, `CN/IN` FRED 10Y `404`) to `AGENTS.md` §6.
- Mark **`P7.01`** as `[x]` with date and empirical summary in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT country_iso2, COUNT(*) AS n, MIN(year) AS min_y, MAX(year) AS max_y, SUM(CASE WHEN public_debt_pct_gdp IS NOT NULL THEN 1 ELSE 0 END) AS n_debt, SUM(CASE WHEN gdp_per_capita_ppp IS NOT NULL THEN 1 ELSE 0 END) AS n_ppp, SUM(CASE WHEN interest_payments_pct_gdp IS NOT NULL THEN 1 ELSE 0 END) AS n_gross_int, SUM(CASE WHEN net_interest_pct_gdp IS NOT NULL THEN 1 ELSE 0 END) AS n_net_int, SUM(CASE WHEN crisis_series_covered = 1 AND financial_crisis_flag = 1 THEN 1 ELSE 0 END) AS n_crises FROM sovereign_macro GROUP BY country_iso2 ORDER BY country_iso2"`
   - `bun run query "SELECT country_iso2, year, public_debt_pct_gdp, debt_source_tag, interest_payments_pct_gdp, net_interest_pct_gdp, primary_balance_pct_gdp, real_long_rate_pct, real_gdp_growth_pct, r_minus_g_pct, debt_stabilizing_primary_balance_pct, fiscal_headroom_gap_pct FROM v_sovereign_macro_headroom WHERE country_iso2 IN ('US','CN','DE','JP','GB','FR','IT','CA','KR','IN') AND year IN (1999, 2024, 2026) ORDER BY country_iso2, year"`
   - `bun run query "SELECT MIN(public_debt_pct_gdp) AS min_d, MAX(public_debt_pct_gdp) AS max_d, MIN(interest_payments_pct_gdp) AS min_gi, MAX(interest_payments_pct_gdp) AS max_gi, MIN(net_interest_pct_gdp) AS min_ni, MAX(net_interest_pct_gdp) AS max_ni, MIN(real_long_rate_pct) AS min_r, MAX(real_long_rate_pct) AS max_r, SUM(CASE WHEN year > 2026 THEN 1 ELSE 0 END) AS post_2026 FROM sovereign_macro"`
   - `bun run query "SELECT COUNT(*) AS n, COUNT(DISTINCT canonical_url) AS distinct_urls, COUNT(*) - COUNT(DISTINCT canonical_url) AS dup_urls FROM sources"`
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check US `2024–2025` gross debt against FRED `GFDEGDQ188S` (`121.48%` Q3 `2026`), US gross interest against FRED `FYOIGDA188S` (`3.94%` `2025`), and US real 10Y yield against FRED TIPS `DFII10` (`2.87%` Dec `2026`).
   - Test strongest disconfirming hypotheses against a uniform "sovereign debt wall" narrative: Germany (`DE`) low debt/interest burden, South Korea (`KR`) low debt, Nordic/Swiss net-creditor status (`NO`, `DK`, `CH`), Japan's decade-plus `>200%` debt sustainability without acute crisis (alongside `2026` `2.64%` yield normalization), higher `1999` real yields (`3.4%–4.0%`), and post-WWII `1946–1973` deleveraging.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**:
   - `bun test packages/pipeline/test/jst-maddison-imf.test.ts packages/schema/test/schema.test.ts packages/cli/test/pipeline.test.ts packages/pipeline/test/phase4-cards.test.ts packages/pipeline/test/phase5-cards.test.ts packages/pipeline/test/phase6-cards.test.ts`
   - `bun run sync jst-maddison-imf --offline --dry-run` (`0` diffs / `0` conflicts)
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P7.01): ingest JST R6, Maddison 2023 & IMF sovereign macro panel (1870-2026)" --branch auto/phases-4-8 --mode implement --unit phase_7_step_01 --step P7.01 --json`.
