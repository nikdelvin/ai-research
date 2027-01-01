# Implementation Plan — `P7.03` (Ingest SIPRI Military Expenditure & Sovereign AI Defense Budgets)

## Goal Description
Build and execute zero-auth Adapter **#54** (`packages/pipeline/src/adapters/sipri-defense.ts`) to populate `data/geopolitics/defense-budgets.jsonl` across **`26` geopolitical entities** (`24` sovereign countries plus `2` official macro-blocs: `GLOBAL` and `EU`) over **`1949–2026`** (`~1,620–1,700` dense rows, omitting all-null entity-years). Combine SIPRI Military Expenditure Database `1949–2025 v1.2` (`© SIPRI 2026`, multi-banner XLSX parsed strictly via Excel coordinate indices) with independently cached World Bank WDI (`MS.MIL.XPND.CD`, `MS.MIL.XPND.GD.ZS`), FRED `FDEFX`, USAspending Agency `097`, and verified official sovereign AI/autonomy and compute budgets (`DARPA`, `DoD FY2026 $13.4B` standalone AI/autonomy request, `EU InvestAI` / `AI Factories`, `UK AIRR`, `IndiaAI`, `NSF NAIRR`, `UAE MGX`, `Saudi HUMAIN`, `NATO Hague 2025`). Keep `DATASET_MANIFEST.length === 59` locked via backward-compatible additive fields on `DefenseGeopoliticsRecordSchema`, enforce `$M -> $B` and decimal `-> %` scaling, `AE`/`RU`/`GLOBAL` null-integrity locks, and annualized-flow vs. multi-year-pledge separation via Validator **Pass `4az`**, expose SQLite View **`#63 v_sovereign_defense_floor`** live-joined against 5-hyperscaler CapEx (`63` SQL views / `64` JSON exports), author SQLite-anchored dossier `content/macro/sovereign-defense-floor-1949-2026.md`, and append Paper X Finding **#85**.

**`ROADMAP.md` Completion Gate**: Pull 1949–Present defense budgets and sovereign compute/DARPA allocations to compute the **Sovereign Defense Floor Ratio** vs. private frontier CapEx.

---

## Locked Decisions From `grill.md`
- **`P7.03-Q1` (Additive Schema Extension on `DefenseGeopoliticsRecordSchema` & `59`-Table Manifest Lock)**: Keep `DATASET_MANIFEST.length === 59` and all 8 core fields intact while leaving global `CountryIso2Schema` untouched. Widen `DefenseGeopoliticsRecordSchema.country_iso2` locally to `CountryOrGlobalSchema`, add 10 backward-compatible nullable/defaulted fields (`military_spend_const_2024_usd_b`, `military_spend_pct_govt`, `darpa_or_defense_rd_usd_b`, `sovereign_compute_pledge_total_usd_b`, `sovereign_compute_horizon_years`, `geopolitical_bloc`, `spend_source_tag`, `ai_budget_evidence_tier`, `budget_scope_notes`, `secondary_source_ids`), export `DefenseGeopoliticsRecordInput`, and register `{ field: 'secondary_source_ids', targetTable: 'sources', isArray: true }` in `manifest.ts` (`append_only`, no FTS5 bloat).
- **`P7.03-Q2` (26-Entity Geopolitical Spine, Multi-Banner SIPRI `v1.2` Coordinate Parser & Zero-Auth Adapter #54)**: Add zero-breaking `parseXlsxSheetGrids(bytes)` in `packages/pipeline/src/xlsx.ts` so SIPRI multi-banner headers map year columns strictly by Excel `colIdx`. Build zero-auth `packages/pipeline/src/adapters/sipri-defense.ts` across `24` sovereign countries (`US, CN, RU, IN, DE, GB, FR, JP, KR, SA, AE, IL, UA, PL, TW, AU, CA, IT, ES, NL, SE, NO, TR, SG`; `RU >= 1992` with zero USSR splice; `AE` honest `null` post-2014 per Footnote 98) + `GLOBAL` (SIPRI `World` `1988–2025` constant 2024 `$B` + `2025` current `$2,886.572B` + WB `WLD` current/`% GDP` strictly for `1980–2024`) + `EU` (WB `EUU` `1960–2025`, `$460.556B`). Enforce `÷ 1000` (`$M -> $B`), `× 100` (decimal -> `%`), `"..."`/`"…"`/`"xxx"` -> `null`, and cache WB/FRED/USAspending strictly for independent triangulation without splicing.
- **`P7.03-Q3` (Sovereign AI/Autonomy & Compute Accounting Discipline, Dual Floor Ratio & `P7.04` `append_only` Coordination)**: Separate annualized public flows (`sovereign_compute_fund_usd_b`) from multi-year commitments (`sovereign_compute_pledge_total_usd_b` + `sovereign_compute_horizon_years`); separate `darpa_or_defense_rd_usd_b` from `ai_autonomy_defense_budget_usd_b`; cite verified `HTTP 200` primaries (honest `null`-SHA fallback only if an official `.gov`/`.mil` source is WAF-`403` and no `HTTP 200` mirror verifies the figure); flag `UAE MGX` and `Saudi HUMAIN` as SWF equity vehicles; keep `CN` AI/compute lines honest `null` (`def-cn-2026` omitted) for clean `P7.04` `append_only` handoff; report dual ratios (Headline Total Military / 5-Hyperscaler CapEx AND Dedicated Sovereign AI+Compute Floor / 5-Hyperscaler CapEx).
- **`P7.03-Q4` (Phase 2–6 Boundary Isolation, `src-p703-*` Provenance, Dossier & Paper X Finding #85)**: Emit `11–14` fresh, non-colliding `src-p703-*` `metadata_only` `PrimarySource` rows (`dup_urls = 4` exact, zero edits to Phase 2–6 tables/cards/inventories), `1` `PrismaScreeningLog` (`paper_id: 'paper_4'`, `143 -> 144`), SQLite-anchored dossier `content/macro/sovereign-defense-floor-1949-2026.md` with **4 Steelmanned Counter-Evidence Pillars** (classified NIP/MIP black budgets & JWCC; Survival Floor vs. CapEx-Parity Floor; NATO Hague `5%` GDP & kinetic-escalation upside vs. `P7.01`/`P7.02` fiscal walls; Gulf SWFs, China civil-military fusion & open-weight cost deflation), and Paper X Finding **#85** (`find-sovereign-defense-floor-compositional-asymmetry-1949-2026`, `E4_EMPIRICAL_FORENSIC`, citing strictly `src-p703-*`).
- **`P7.03-Q5` (Mechanical Validator Pass `4az`, SQLite View `#63` & `0`-Diff Offline-Replay Gate)**: Add Validator **Pass `4az`** (+ `6` negative unit tests in `packages/cli/test/pipeline.test.ts`), append live-joined SQLite View **`#63 v_sovereign_defense_floor`** (`62 -> 63` SQL views / `63 -> 64` JSON exports, updating `packages/cli/test/pipeline.test.ts:142` `63 -> 64`), and add deterministic coordinate-grid XLSX, unit-scaling, Unicode `"…"` sentinel, URL-collision, and `0`-diff `append_only` offline-replay tests in `packages/pipeline/test/sipri-defense.test.ts`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **SPDX Snapshot Allowlist**: Use `storage_mode: 'metadata_only'` with real lowercase 64-hex SHA-256 hashes from `.cache/raw/sipri-defense/<YYYY-MM-DD>/` for all reachable `src-p703-*` sources (honest `content_sha256: null` ONLY if a WAF-`403` official `.gov`/`.mil` filing is needed as fallback; zero synthetic JSON-metadata SHA-256 hashes; never commit raw `.xlsx` binaries to Git).
  - **Write Policies (`packages/pipeline/src/staging.ts`)**: `defense_budgets`, `prisma_logs`, and `synthesis_findings` are strictly **`append_only`**; `sources` and `providers` are **`upsert`** (`preserveCanonicalSourceEnrichments()` protects existing source enrichments).
  - **Non-Investment-Advice & Defensive-Only Rule**: Academic economic/geopolitical budget analysis strictly from public statistical databases and official government releases; zero operational weaponization or tactical targeting content.
  - **Phase 2–6 Boundary Isolation**: `phase4-cards.ts`, `phase5-cards.ts`, and `phase6-cards.ts` neither read `defense_budgets` nor index `P7.*` findings; preserve `dup_urls = 4` exact and keep all `53` existing adapters `0`-diff offline replayable.
- **Verified Upstream Quirks (All Live-Probed `2026-12-29`)**:
  1. **Active SIPRI `v1.2` Workbook URL**: `https://www.sipri.org/databases/milex` links to `https://www.sipri.org/sites/default/files/SIPRI-Milex-data-1949-2025_v1.2.xlsx` (`HTTP 200`, `922,552` B, `© SIPRI 2026`, `10` sheets; note legacy `_0.xlsx` returns `404`).
  2. **Multi-Banner Headers & Blank `Notes` Column Shift**: Header rows live at grid row indices `10` (`Regional totals`), `3` (`Current US$`, `Constant (2024) US$`, `Share of GDP`), and `4`/`5` (`Per capita` / `Share of Govt. spending`). Blank `Notes` cells omit `col_1` in XML, causing positional `Object.values()` drift — MUST parse via `parseXlsxSheetGrids()` keyed strictly by `colIdx`.
  3. **Mixed Sheet Units (`$M` vs. `$B` vs. Decimals)**: `Current US$` and `Constant (2024) US$` country sheets are in **US$ millions** (`÷ 1000` -> `$B`), `Regional totals` is in **US$ billions** (`World 2025 current = $2,886.572B`, `constant 2024 = $2,771.294B`), and `Share of GDP` / `Share of Govt. spending` are **decimal fractions** (`× 100` -> `%`: `US 2025 = 0.031173 -> 3.1173%`, `UA 2025 = 0.395610 -> 39.5610%` GDP & `62.9043%` Govt).
  4. **Three Missing-Value Sentinels**: Cells encode unavailable/non-existent observations as ASCII `"..."`, Unicode ellipsis `"…"` (U+2026, e.g., `World 1991` constant USD), and `"xxx"` — normalize all three to `null`.
  5. **US Footnote 44 FY2024->FY2025 Roll-Off vs. BEA `FDEFX`**: SIPRI US uses Oct–Sep fiscal years (`FY2024 = $1,004.901B` -> `FY2025 = $954.387B`) reflecting Ukraine supplemental appropriations roll-off, whereas calendar-year BEA `FDEFX` climbs to `$1,232.567B` SAAR in `2026-Q3` (broader NIPA scope including consumption of fixed capital and atomic-energy defense activities). Never splice `FDEFX` into SIPRI US series.
  6. **`USSR`/`RU` Break & `AE` Footnote 98 Omission**: `RU` begins in `1992` (`1993` in `Current US$`); never splice `USSR` (`1987–1990`). `AE` (`United Arab Emirates`) ends at `2014` (`$22.755B`) and is omitted from `2015–2025` per Footnote 98 — leave `2015–2025` honest `null`.
  7. **World Bank `WLD` vs. SIPRI `World` `-$30.56B` Gap**: World Bank `MS.MIL.XPND.CD` (`lastupdated 2026-12-16`, `per_page=2000` single page) mirrors SIPRI country rows bit-for-bit (`US`, `CN`, `DE`) and supplies official `EUU 2025 = $460.556B`, but `WLD 2025 = $2,856.013B` omits non-WB entities such as `Taiwan` (`$18.188B`). Never overwrite SIPRI `World 2025 = $2,886.572B` with WB `WLD`.
  8. **Verified WAF-`403` & `404` Hosts (NEVER Bypass)**: `comptroller.defense.gov` (`403`), `defense.gov` (`403`), `war.gov` (`403`), `congress.gov` (`403`), `gao.gov` (`403`), `ai.mil` (`403`), `nitrd.gov/pubs/` (`403`), `pib.gov.in` (`403`), `darpa.mil/about/budget` (`404`), `pif.gov.sa` slug (`404`), `mediaoffice.abudhabi` slug (`404`), `csis.org` / `cset.georgetown.edu` slugs (`404`). Route through verified `HTTP 200` primary equivalents (`darpa.mil/about`, `everycrsreport.com/reports/R45178.html`, `ec.europa.eu/commission/presscorner/api/documents?reference=IP/25/467&language=en`, `eurohpc-ju.europa.eu/ai-factories_en`, `gov.uk/api/content/government/publications/ai-opportunities-action-plan`, `nato.int/cps/en/natohq/official_texts_236705.htm`, `nsf.gov/focus-areas/artificial-intelligence/nairr`, `indiaai.gov.in/`, `api.usaspending.gov/api/v2/agency/097/budgetary_resources/`, Wikipedia REST `MGX_Fund_Management_Limited`), inspecting cached payloads verbatim in Tick 2.
  9. **`P7.04` `append_only` Coordination**: Leave `CN` AI/autonomy/sovereign-compute lines honest `null` and omit `def-cn-2026` so `P7.04` (`Depends On: P7.03`) can append China's parallel domestic silicon / Big Fund III / `2026` rows cleanly without key collisions.

---

## Proposed Changes

### Component 1 — Schemas, Registries & Pipeline (`packages/schema`, `packages/pipeline`)

#### [MODIFY] `packages/schema/src/history.ts`
- Keep all 8 core `DefenseGeopoliticsRecordSchema` fields intact and widen `country_iso2` locally to `CountryOrGlobalSchema` (leaving global `CountryIso2Schema` untouched).
- Add 10 backward-compatible nullable/defaulted fields:
  - `military_spend_const_2024_usd_b: z.number().nonnegative().nullable().default(null)`
  - `military_spend_pct_govt: z.number().min(0).max(100).nullable().default(null)`
  - `darpa_or_defense_rd_usd_b: z.number().nonnegative().nullable().default(null)`
  - `sovereign_compute_pledge_total_usd_b: z.number().nonnegative().nullable().default(null)`
  - `sovereign_compute_horizon_years: z.number().int().min(1).max(15).nullable().default(null)`
  - `geopolitical_bloc: z.enum(['us_nato_allies', 'eu_bloc', 'china_russia_axis', 'indo_pacific_democracies', 'gulf_sovereign_capital', 'middle_east_frontline', 'global_south_major', 'global_aggregate']).default('us_nato_allies')`
  - `spend_source_tag: z.enum(['sipri_v1_2_country', 'sipri_v1_2_world_regional', 'world_bank_sipri_agg', 'national_sovereign_budget_only']).nullable().default(null)`
  - `ai_budget_evidence_tier: EvidenceTierSchema.nullable().default(null)`
  - `budget_scope_notes: z.string().min(1).nullable().default(null)`
  - `secondary_source_ids: z.array(SlugIdSchema).default([])`
- Export `DefenseGeopoliticsRecordInput = z.input<typeof DefenseGeopoliticsRecordSchema>`.

#### [MODIFY] `packages/schema/src/manifest.ts`
- Keep `DATASET_MANIFEST.length === 59` unchanged and add `{ field: 'secondary_source_ids', targetTable: 'sources', isArray: true }` to the `defense_budgets` entry's `fks` array. Keep `defense_budgets` without `searchFields` (no FTS5 row bloat).

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add positive and negative `DefenseGeopoliticsRecordSchema` assertions (defaulted backward-compat parsing, `'GLOBAL'` / `'EU'` acceptance, invalid `geopolitical_bloc`/`spend_source_tag`, `horizon_years > 15` or `< 1`, `military_spend_pct_govt > 100`, negative USD fields rejected) and confirm `DATASET_MANIFEST.length === 59`.

#### [MODIFY] `packages/pipeline/src/xlsx.ts`
- Export zero-breaking `parseXlsxSheetGrids(bytes: Uint8Array): Map<string, readonly ReadonlyMap<number, string>[]>` returning coordinate-indexed `Map<colIdx, trimmedText>` rows per worksheet (reusing `extractZipEntries`, `parseSharedStrings`, `parseWorkbookSheetTargets`, and `colLettersToIndex`). Leave `parseXlsxWorkbook` signature and behavior completely untouched.

#### [NEW] `packages/pipeline/src/adapters/sipri-defense.ts`
- Export deterministic pure helpers for unit testing:
  - `SIPRI_ENTITY_MAP_24` (exact SIPRI country labels -> ISO-2, e.g., `'United States of America' -> 'US'`, `'Korea, South' -> 'KR'`, `'Türkiye' -> 'TR'`), `GEOPOLITICAL_BLOC_BY_CODE_26`, and `REQUIRED_DEFENSE_CODES_26` (`24` sovereign + `'GLOBAL'` + `'EU'`)
  - `parseSipriNumber(raw: string | undefined): number | null` (converts `'...'`, `'…'` U+2026, `'xxx'`, and empty strings to `null`; validates finite numeric value)
  - `parseSipriCountrySheet(grid, entityMap, divisor)` (locates header row containing `'Country'`, resolves year columns strictly by `colIdx`, divides `$M` sheets by `1000` -> `$B` or multiplies ratio sheets by `100` -> `%`, enforces `RU >= 1992` and `AE <= 2014`)
  - `parseSipriRegionalTotals(grid)` (locates `'Region'` header row, extracts `World` `1988–2025` constant 2024 `$B` and `'2025 (current prices)'` = `$2,886.572B` — never touching `'…'` 1991)
  - `parseWorldBankMilexJson(jsonText)` (extracts `EUU` and `WLD` current `$B` (`÷ 1e9`) and `% GDP`, keeping `WLD` strictly `<= 2024` so SIPRI `2025` `$2,886.572B` is never overwritten)
  - `composeDefenseBudgetsPanel(inputs)` -> emits deterministic `record_id: 'def-<iso2_lower>-<year>'` rows (`~1,620–1,700` dense rows), omitting all-null entity-years and `def-cn-2026`, attaching verified sovereign AI/autonomy/DARPA/compute rows with explicit `ai_budget_evidence_tier` and `budget_scope_notes` (strictly keeping annualized `sovereign_compute_fund_usd_b` `<= pledge_total / horizon_years + 0.5`).
- Implement `sipriDefenseAdapter: SyncAdapter` (`id: 'sipri-defense'`, `providerId: 'sipri-milex'`, `ring: '3'`, `paperId: 'paper_4'`, `requiredEnvVars: []`):
  - Fetch/cache raw `HTTP 200` artifacts under `.cache/raw/sipri-defense/<YYYY-MM-DD>/` (polite `User-Agent`, `timeoutMs: 60_000`, zero WAF bypass):
    1. `SIPRI-Milex-data-1949-2025_v1.2.xlsx`
    2. `trends-world-military-expenditure-2025` HTML fact sheet
    3. `milex/frequently-asked-questions` HTML
    4. World Bank `MS.MIL.XPND.CD` (`per_page=2000`, `1960:2025`)
    5. World Bank `MS.MIL.XPND.GD.ZS` (`per_page=2000`, `1960:2025`)
    6. FRED `FDEFX` CSV (triangulation only)
    7. USAspending `agency/097/budgetary_resources/` JSON (triangulation only)
    8. `darpa.mil/about` HTML (`$4.322B` FY2026 / `$5.039B` FY2027)
    9. `everycrsreport.com/reports/R45178.html` (CRS *AI and National Security*)
    10. `nato.int/cps/en/natohq/official_texts_236705.htm` (The Hague Summit Declaration `5%` GDP)
    11. `ec.europa.eu/commission/presscorner/api/documents?reference=IP/25/467&language=en` (EU InvestAI)
    12. `eurohpc-ju.europa.eu/ai-factories_en` (EuroHPC AI Factories)
    13. `gov.uk/api/content/government/publications/ai-opportunities-action-plan` (UK Action Plan / AIRR)
    14. `nsf.gov/focus-areas/artificial-intelligence/nairr` & `indiaai.gov.in/` & Wikipedia REST `MGX_Fund_Management_Limited` (emitting only those whose cached Tick 2 content verifiably backs quantitative figures; `11–14` total `src-p703-*` rows, all checked for `0` URL collisions against `sources.jsonl` and `0` synthetic SHAs).
  - Record `1` `PrismaScreeningLog` (`paper_id: 'paper_4'`, `databasesQueried: ['sipri-milex', 'world-bank', 'fred-bls', 'usaspending', 'darpa', 'nato', 'eu-investai', 'gov-uk', 'indiaai']`) documenting entity-years scanned, `USSR`/`RU` & `AE` exclusions, WB-vs-SIPRI `-$30.56B` `WLD` reconciliation, WAF-`403` unbypassed `.gov`/`.mil` endpoints, and annualized-flow conversions.

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Register and export `sipriDefenseAdapter` as Adapter **#54** in `ADAPTER_REGISTRY`.
- Add polite provider rate limits in `DEFAULT_PROVIDER_LIMITS`:
  - `'sipri-defense': { minIntervalMs: 500, maxConcurrent: 1 }`
  - `'sipri-milex': { minIntervalMs: 500, maxConcurrent: 1 }`
  - `nato: { minIntervalMs: 500, maxConcurrent: 1 }`
  - `darpa: { minIntervalMs: 500, maxConcurrent: 1 }`
  - `'ec-presscorner': { minIntervalMs: 400, maxConcurrent: 2 }`
  - `'gov-uk': { minIntervalMs: 300, maxConcurrent: 2 }`
  - `usaspending: { minIntervalMs: 400, maxConcurrent: 2 }`

#### [NEW] `packages/pipeline/test/sipri-defense.test.ts`
- Deterministic unit tests covering:
  1. `parseXlsxSheetGrids()` coordinate alignment when optional `Notes` cell (`col_1`) is omitted on alternating rows.
  2. `parseSipriNumber()` handling `'...'`, Unicode `'…'` (U+2026), `'xxx'`, blanks, and scientific notation (`3.1173E-2`).
  3. Unit scaling (`÷ 1000` on `$M`, `× 100` on decimal `% GDP`/`% Govt`), `RU >= 1992` (zero USSR splice), `AE` post-2014 null, and SIPRI `World 2025` preservation over WB `WLD`.
  4. Annualized-flow vs. multi-year-pledge check (`sovereign_compute_fund_usd_b <= pledge_total / horizon_years + 0.5`) and `CN` AI/compute null handoff (`def-cn-2026` omitted).
  5. Zero `canonical_url` collisions across all `src-p703-*` sources against canonical `data/observations/sources.jsonl`.
  6. `0`-diff / `0`-conflict `append_only` offline replay running `runAdapter` twice against mocked cached responses.

---

### Component 2 — Validation, SQLite Views & CLI (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Add **Pass `4az`** enforcing `P7.03` Defense & Sovereign AI Floor invariants:
  1. Uniqueness of `(country_iso2, year)`, `1949 <= year <= 2026`, all `26` required entities present, row floor `>= 1,500`, and zero all-null metric rows.
  2. Unit-scaling & null-integrity guards:
     - `US 2025` `military_spend_usd_b` in `[800, 1200]`; `GLOBAL 2025` in `[2500, 3500]`; max single-country `military_spend_usd_b <= 5000` (catches `1000×` `$M`/`$B` bugs).
     - `US 2025` `military_spend_pct_gdp` in `[2.0, 5.0]`; `UA 2025` in `[25, 50]`; all rows `military_spend_pct_gdp <= 60` and `military_spend_pct_govt <= 80` (catches `100×` decimal/`%` bugs).
     - Honest `null` SIPRI milex on `AE` for `2015 <= year <= 2025`, `RU` for `year <= 1991`, and `GLOBAL 1991` `military_spend_const_2024_usd_b`.
  3. Sovereign AI/compute flow discipline:
     - Non-null `ai_budget_evidence_tier` and non-empty `budget_scope_notes` whenever `ai_autonomy_defense_budget_usd_b`, `sovereign_compute_fund_usd_b`, or `darpa_or_defense_rd_usd_b` is non-null.
     - Whenever `sovereign_compute_pledge_total_usd_b !== null && sovereign_compute_horizon_years !== null && sovereign_compute_fund_usd_b !== null`, enforce `sovereign_compute_fund_usd_b <= sovereign_compute_pledge_total_usd_b / sovereign_compute_horizon_years + 0.5`.
  4. `src-p703-*` provenance hygiene: zero duplicate `canonical_url`, zero bare-root URLs (`pathname === '/'`), `metadata_only` or permissive `full_markdown_snapshot`, and zero synthetic JSON-metadata SHA-256 hashes.
  5. Dossier disk/encoding/anti-bash-`$` lock on `content/macro/sovereign-defense-floor-1949-2026.md` + Finding #85 (`step_id === 'P7.03'`) `src-p703-*` isolation, non-empty `counter_evidence_and_limits`, and non-empty `falsification_trigger`.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Append **SQLite View `#63 v_sovereign_defense_floor`** (`62 -> 63` SQL views / `63 -> 64` JSON exports including `summary.json`):
  - CTE `hyp_annual`: sums `capex_usd_b` across `('microsoft','alphabet','meta-ai','amazon','oracle')` where `period_kind = 'annual'` and `COUNT(DISTINCT org_id) = 5` (`FY2021–FY2025`: `$127.140B..$378.723B`).
  - CTE `hyp_ttm_2026`: sums latest 4 quarterly `capex_usd_b` per hyperscaler across all 5 (`$678.060B` live as of `Q3-FY2026`), applied to `year = 2026` with explicit `hyperscaler_capex_basis = 'ttm_4q_latest'` vs. `'annual_fy_5_complete'`.
  - Exposes all `defense_budgets` columns plus computed:
    - `total_sovereign_ai_compute_usd_b` (sum of non-null `ai_autonomy_defense_budget_usd_b`, `sovereign_compute_fund_usd_b`, and `darpa_or_defense_rd_usd_b` when at least one is non-null; `NULL` otherwise)
    - `headline_defense_to_hyperscaler_capex_ratio` (`ROUND(military_spend_usd_b / hyperscaler_capex_usd_b, 4)`)
    - `dedicated_ai_floor_to_hyperscaler_capex_pct` (`ROUND(100.0 * total_sovereign_ai_compute_usd_b / hyperscaler_capex_usd_b, 4)`)
    - `ai_share_of_defense_pct` (`ROUND(100.0 * ai_autonomy_defense_budget_usd_b / military_spend_usd_b, 4)` when `military_spend_usd_b > 0`)
    - `era_geopolitics_tag` (`'1949_1991_cold_war'`, `'1992_2013_peace_dividend'`, `'2014_2021_great_power_return'`, `'2022_2026_rearmament_ai_era'`)
    - Live `LEFT JOIN` to `v_sovereign_macro_headroom` (`public_debt_pct_gdp`, `fiscal_headroom_gap_pct`), `v_demographics_fiscal_stress` (`old_age_dependency_ratio`, `wa_pop_index_2025_100`), and `sources` (`source_title`, `source_url`, `source_sha256`).
  - Zero synthetic cross-country grand-mean row.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(63)` -> **`64`** (line 142) and assert `v_sovereign_defense_floor.json` exists with `>= 1,500` rows, `26` distinct entities, and `US 2025` / `GLOBAL 2025` / `EU 2025` sanity bounds.
- Add **`6` negative unit tests** for **Pass `4az`**: (a) missing required entity (`EU`), (b) `US 2025` `military_spend_usd_b = 954387` (`1000×` `$M` bug), (c) `US 2025` `military_spend_pct_gdp = 0.0312` (`100×` decimal bug), (d) non-null `AE 2025` SIPRI milex, (e) annualized `sovereign_compute_fund_usd_b` exceeding `pledge_total / horizon_years + 0.5`, and (f) `P7.03` finding citing a non-`src-p703-*` source.

---

### Component 3 — Canonical Data, Dossiers & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/providers.yaml`
- Update `caveats` for `sipri-milex` with live-verified `2026-12-29` `v1.2` XLSX URL, multi-banner `colIdx` header layout, `$M`/`$B`/decimal unit conversions, Unicode `"…"` sentinel, `USSR`/`RU` & `AE` Footnote 98 breaks, US Footnote 44 vs. BEA `FDEFX`, and WB `WLD` `-$30.56B` non-WB gap. Preserve all YAML comments.

#### [MODIFY] `data/geopolitics/defense-budgets.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Populate via `bun run sync sipri-defense && bun run merge <run-id> --apply` (expected: `~1,620–1,700` rows in `defense-budgets.jsonl`, `+11–14` `src-p703-*` rows in `sources.jsonl` `2,300 -> ~2,311–2,314`, `+1` `PrismaScreeningLog` `143 -> 144`).

#### [NEW] `content/macro/sovereign-defense-floor-1949-2026.md`
- Concise, SQLite-anchored monograph covering:
  1. Long-durée `1949–2025` SIPRI military expenditure trajectory (`1953/1960`, `1988`, `2000`, `2014`, `2021`, `2024`, `2025`) across `US, CN, RU, DE, GB, FR, PL, UA, IL, SA, AE, IN, JP, KR, TW, EU, GLOBAL` from `v_sovereign_defense_floor`.
  2. Sovereign AI/autonomy, DARPA/R&D & annualized public compute fund table (`US`, `EU`, `GB`, `IN`, `AE`, `SA`, `CN` honest `null` handoff to `P7.04`) clearly separating single-year flows from multi-year pledges and SWF equity vehicles.
  3. **Dual Sovereign Defense Floor Ratios** vs. live 5-hyperscaler CapEx (`FY2021–FY2025` annual + `TTM-2026`), contrasting Headline Total Military (`US 2025 = 2.52×`, `Global 2025 = 7.62×`) vs. Dedicated AI+Compute Floor (`US ~3.5%–4.7%` of `FY2025`, `~2.0%–2.6%` of `TTM-2026`).
  4. Triangulation & Fiscal-Headroom Cross-Join: SIPRI vs. World Bank `WLD`/`EUU` (`-$30.56B` non-WB gap), US Footnote 44 vs. BEA `FDEFX`, USAspending Agency `097`, plus NATO Hague `5%` GDP target paired with `P7.01` debt headroom & `P7.02` aging/tax stress.
  5. **4 Steelmanned Counter-Evidence Pillars** (classified NIP/MIP & JWCC black budgets; Survival Floor vs. CapEx-Parity Floor echoing DoD/NASA semiconductor history; kinetic-escalation & NATO `5%` GDP step-function upside vs. fiscal walls; Gulf SWFs, China civil-military fusion & open-weight cost deflation).

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append Paper X Finding **#85** (`find-sovereign-defense-floor-compositional-asymmetry-1949-2026`, `step_id: 'P7.03'`, `finding_kind: 'empirical_law'`, `rings: ['3', '2', '4']`, `paper_ids: ['paper_4', 'paper_3', 'paper_5']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, citing strictly `src-p703-*` sources).
- Update `ATTRIBUTION.md` with SIPRI `v1.2`, World Bank WDI (`MS.MIL.XPND.*`), FRED `FDEFX`, USAspending Agency `097`, NATO Hague Declaration, EU InvestAI/EuroHPC, UK AI Opportunities Action Plan, DARPA, CRS `R45178`, NSF NAIRR, IndiaAI, and MGX citations.
- Append `P7.03` upstream quirks (SIPRI `v1.2` multi-banner `colIdx`, `$M`/`$B`/decimal conversions, Unicode `"…"` sentinel, Footnote 44 vs. `FDEFX`, `RU >= 1992`, `AE` Footnote 98, WB `WLD` `-$30.56B` gap, WAF-`403` `.gov`/`.mil` hosts) to `AGENTS.md` §6.
- Mark **`P7.03`** as `[x]` with date and empirical summary in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT country_iso2, geopolitical_bloc, COUNT(*) AS n, MIN(year) AS min_y, MAX(year) AS max_y, SUM(CASE WHEN military_spend_usd_b IS NOT NULL THEN 1 ELSE 0 END) AS n_cur, SUM(CASE WHEN military_spend_const_2024_usd_b IS NOT NULL THEN 1 ELSE 0 END) AS n_const, SUM(CASE WHEN ai_autonomy_defense_budget_usd_b IS NOT NULL OR sovereign_compute_fund_usd_b IS NOT NULL OR darpa_or_defense_rd_usd_b IS NOT NULL THEN 1 ELSE 0 END) AS n_ai FROM defense_budgets GROUP BY country_iso2, geopolitical_bloc ORDER BY geopolitical_bloc, country_iso2"`
   - `bun run query "SELECT country_iso2, year, military_spend_usd_b, darpa_or_defense_rd_usd_b, ai_autonomy_defense_budget_usd_b, sovereign_compute_fund_usd_b, total_sovereign_ai_compute_usd_b, hyperscaler_capex_usd_b, hyperscaler_capex_basis, headline_defense_to_hyperscaler_capex_ratio, dedicated_ai_floor_to_hyperscaler_capex_pct, ai_share_of_defense_pct FROM v_sovereign_defense_floor WHERE year IN (2024, 2025, 2026) AND (country_iso2 IN ('US','CN','EU','GLOBAL','GB','IN','AE','SA','DE','PL','UA') OR total_sovereign_ai_compute_usd_b IS NOT NULL) ORDER BY year DESC, military_spend_usd_b DESC"`
   - `bun run query "SELECT SUM(CASE WHEN country_iso2='AE' AND year BETWEEN 2015 AND 2025 AND military_spend_usd_b IS NOT NULL THEN 1 ELSE 0 END) AS ae_leak, SUM(CASE WHEN country_iso2='RU' AND year <= 1991 AND military_spend_usd_b IS NOT NULL THEN 1 ELSE 0 END) AS ru_leak, SUM(CASE WHEN country_iso2='GLOBAL' AND year = 1991 AND military_spend_const_2024_usd_b IS NOT NULL THEN 1 ELSE 0 END) AS wld_1991_leak, SUM(CASE WHEN military_spend_usd_b IS NULL AND military_spend_const_2024_usd_b IS NULL AND military_spend_pct_gdp IS NULL AND military_spend_pct_govt IS NULL AND darpa_or_defense_rd_usd_b IS NULL AND ai_autonomy_defense_budget_usd_b IS NULL AND sovereign_compute_fund_usd_b IS NULL THEN 1 ELSE 0 END) AS empty_rows FROM defense_budgets"`
   - `bun run query "SELECT COUNT(*) AS n_sources, COUNT(*) - COUNT(DISTINCT canonical_url) AS dup_urls FROM sources"`
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Reconcile SIPRI `v1.2` `US`, `CN`, `DE`, `EU`, and `GLOBAL` against World Bank `MS.MIL.XPND.CD`/`GD.ZS` (`lastupdated 2026-12-16`), FRED `FDEFX`, and USAspending Agency `097`.
   - Stress-test the "tiny Sovereign Defense Floor" interpretation against all 4 disconfirming hypotheses (classified black budgets, frontier survival-floor threshold vs. CapEx parity, NATO Hague `5%` GDP & kinetic escalation upside, and Gulf SWFs / China civil-military fusion / open-weight deflation).

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**:
   - `bun test packages/pipeline/test/sipri-defense.test.ts packages/schema/test/schema.test.ts packages/cli/test/pipeline.test.ts packages/pipeline/test/un-oecd.test.ts packages/pipeline/test/jst-maddison-imf.test.ts packages/pipeline/test/phase4-cards.test.ts packages/pipeline/test/phase5-cards.test.ts packages/pipeline/test/phase6-cards.test.ts`
   - `bun run sync sipri-defense --offline --dry-run` (`0` diffs / `0` conflicts)
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P7.03): ingest SIPRI v1.2 milex & sovereign AI defense floor panel (1949-2026)" --branch auto/phases-4-8 --mode implement --unit phase_7_step_03 --step P7.03 --json`.
