# Implementation Plan — `P5.05` (Ingest O*NET Physical Dexterity & Task-Routine Scores × BLS OEWS Occupational Employment (`8` Repetitive Sectors))

## Goal Description
Build and execute zero-auth Adapter **#47** (`packages/pipeline/src/adapters/onet-oews.ts`) to ingest **`O*NET 31.1` (December 2026, `CC-BY-4.0`)** physical dexterity, unstructured-environment, physical-proximity, routine-motion, and manual-handling descriptors joined to **`BLS OEWS May 2025` (`USDL-26-0725`, released `2026-05-15`, `Public-Domain`)** employment and wage distributions (`median annual/hourly`, `p10`, `p90`), anchored to peer-reviewed cognitive exposure benchmarks (**`Eloundou et al., Science 2024` `MIT`** and **`Felten, Raj & Seamans, SMJ 2021`**), across **`64` detailed U.S. SOC-2018 occupations (`62.76M` workers = `40.36%` of total `155.50M` U.S. OEWS employment)** spanning all **`9` `RepetitiveSectorGroupSchema` groups** (`8` repetitive physical sectors + `white_collar_reference`). Keep `DATASET_MANIFEST.length === 55` intact (`occupation_exposure` stays `upsert` with pre-`P5.07` nullable S-curves and replay preservation), add validator **Pass `4ak`**, append SQLite View **`#53 v_occupation_exposure_panel`** (`53` SQL views / `54` JSON exports), author SQLite-anchored dossier `content/robotics/onet-oews-eight-sector-exposure.md`, and append Paper VIII Finding **#72**.

**`ROADMAP.md` Completion Gate**: Map O*NET manual/finger dexterity, unstructured-environment navigation, and routine-motion descriptors onto BLS OEWS employment and median wages across **8 repetitive-workspace sectors** (Automotive/Discrete Assembly, Warehousing/Fulfillment & Logistics, Food Prep & QSR, Agriculture/Harvesting, Commercial Cleaning/Janitorial, Construction/Trades, Retail Stocking/Checkout, Eldercare/Hospital Support) plus white-collar reference occupations.

---

## Locked Decisions From `grill.md`
- **`P5.05-Q1` (Additive Schema Extensions, Pre-`P5.07` Nullable S-Curves & Replay Preservation)**: Keep `DATASET_MANIFEST.length === 55` intact (`occupation_exposure` stays `upsert`). Extend `OccupationAutomationExposureSchema` additively in `packages/schema/src/robotics.ts`: relax `replacement_rate_2030_{low,mid,high}_pct` to `.nullable().default(null)` with hardened `.superRefine()` (all-null OR all-non-null with `low <= mid <= high` and `2030_mid <= 2035_mid <= 2040_mid`); add `15` nullable/defaulted empirical & provenance fields (`onet_soc_codes`, `onet_version`, `oews_period`, `median_hourly_wage_usd`, `annual_wage_p10_usd`, `annual_wage_p90_usd`, `onet_dexterity_im_1_5`, `onet_unstructured_env_cx_1_5`, `onet_physical_proximity_cx_1_5`, `onet_routine_motion_cx_1_5`, `onet_physical_handling_im_1_5`, `onet_indoors_controlled_cx_1_5`, `eloundou_gpt4_beta_0_1`, `felten_aioe_score`, `secondary_source_ids`) + `OccupationAutomationExposureInput` export; wire `secondary_source_ids` array FK and expanded `searchFields.body` in `packages/schema/src/manifest.ts`; and preserve any existing non-null `P5.07` modeled fields (`robot_fte_breakeven_capex_usd`, `replacement_rate_2030_{low,mid,high}_pct`, `replacement_rate_2035_mid_pct`, `replacement_rate_2040_mid_pct`) from canonical `occupation_exposure` during `onet-oews.ts` replay.
- **`P5.05-Q2` (64-SOC Employment-Weighted Roster & Hybrid Crosswalk)**: Curate **`64` detailed U.S. SOC-2018 occupations (`62.76M` / `40.36%` of `155.50M` U.S. OEWS employment, `0` missing/sentinel values)** across all `9` `RepetitiveSectorGroupSchema` groups; apply explicit hybrid crosswalks (`51-2090 -> ['51-2092.00']`, `51-2028 -> ['51-2022.00', '51-2023.00']`, `31-1120 -> ['31-1121.00', '31-1122.00']`); assign `53-7065` once to `warehousing_logistics` (preventing double-counting with retail); require `100%` triple-match across OEWS May 2025 + O*NET 31.1 + Eloundou (*Science* 2024); and log excluded unrated O*NET `"All Other"` residuals (`51-2099.00`, `45-2099.00`, `37-2019.00`) in PRISMA.
- **`P5.05-Q3` (Physical/Moravec Formulas & Cognitive Triangulation)**: Set `cognitive_automation_exposure_0_1 = human_rating_beta` (`Eloundou et al., Science 2024`, averaged across mapped O*NET children), store `eloundou_gpt4_beta_0_1 = dv_rating_beta`, and store `felten_aioe_score` (`Felten et al., SMJ 2021`) where SOC-2010/2018 codes overlap. Compute `physical_repetitive_exposure_0_1 = round4(n(onet_physical_handling_im) * (0.65 * n(onet_routine_motion_cx) + 0.35 * n(hand_control_cx)))` gated by `4.A.3.a.1`/`4.A.3.a.2` (excluding `4.A.3.a.3` to eliminate the keyboard-typing artifact), where `n(x) = clamp((x - 1) / 4, 0, 1)`. Compute `moravec_dexterity_barrier_1_5` from `moravec_raw = 0.45 * n(onet_dexterity_im) + 0.35 * n(onet_unstructured_env_cx) + 0.20 * max(n(onet_physical_proximity_cx), 1 - n(onet_indoors_controlled_cx))` using fixed cutoffs (`< 0.22 -> 1`, `< 0.36 -> 2`, `< 0.50 -> 3`, `< 0.64 -> 4`, `>= 0.64 -> 5`).
- **`P5.05-Q4` (Adapter #47, Quirk Routing & Phase 3/4 Isolation)**: Build zero-auth Adapter #47 (`packages/pipeline/src/adapters/onet-oews.ts`, `id: 'onet-oews'`, `providerId: 'onet-database'`, `ring: '2B'`, `paperId: 'paper_6'`) caching `4` SHA-256-verified `metadata_only` artifacts under `.cache/raw/onet-oews/<YYYY-MM-DD>/` (`db_31_1_csv.zip`, `oesm25nat.zip`, `occ_level.csv`, `AIOE_DataAppendix.xlsx`) with fresh `src-onet-*`/`src-oews-*`/`src-eloundou-*`/`src-felten-*` IDs guaranteeing zero Phase 3/4 drift (`p4.size === 652`, `0 / 7,856`, `0 / 1,312`, `dup_urls === 4`).
- **`P5.05-Q5` (Pass `4ak`, View `#53`, Dossier & Finding #72)**: Add validator **Pass `4ak`** (`6` invariants + negative tests in `packages/cli/test/pipeline.test.ts`), append SQLite View **`#53 v_occupation_exposure_panel`** (`53` SQL views / `54` JSON exports, updating `pipeline.test.ts:140` `53 -> 54`, zero cross-sector pooled grand mean), author `content/robotics/onet-oews-eight-sector-exposure.md` (with steelmanned counter-evidence), and append Paper VIII Finding **#72** (`find-onet-oews-eight-sector-physical-vs-cognitive-exposure-duality-2026`, `E1_DISCLOSED_EXACT`, citing ONLY `src-onet-*`/`src-oews-*`/`src-eloundou-*`/`src-felten-*`).

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **SPDX Snapshot Allowlist**: Use `storage_mode: 'metadata_only'` with real lowercase 64-hex SHA-256 hashes from `.cache/raw/onet-oews/<YYYY-MM-DD>/` for all `4` new sources (`src-onet-31-1-db` `CC-BY-4.0`, `src-oews-may-2025-nat` `Public-Domain`, `src-eloundou-gpts-2024` `MIT`, `src-felten-aioe-2021` `Report-Attribution`). Dedicated non-bare-root canonical URLs; `published_at <= captured_at`.
  - **Pass `4ag` Hygiene**: Zero `U+FFFD`/control chars, zero shell-`$` corruption, zero bare-root URLs, zero duplicate `canonical_url` against `sources.jsonl` (`dup_urls = 4` unchanged; grep confirmed `0` existing matches for `onetcenter`, `bls.gov/oes`, `gpts-are-gpts`, `aioe`, `adj0998`, `smj.3286`).
  - **Write Policies (`packages/pipeline/src/staging.ts`)**: `occupation_exposure` is **`upsert`** (preserve downstream `P5.07` modeled fields on replay!); `sources` and `providers` are **`upsert`** (`preserveCanonicalSourceEnrichments()`); `prisma_logs` and `synthesis_findings` are **`append_only`**.
  - **Phase 3/4 Lock Isolation**: `occupation_exposure` is strictly Ring 2B (unscanned by `phase4-cards.ts` and `ring1b-cards.ts`). Do NOT touch any Phase 3/4 adapters, tables, or `sources.jsonl` records.
- **Verified Upstream Quirks (All Live-Probed `2026-12-27`)**:
  1. **`O*NET 31.1` (December 2026)**: `https://www.onetcenter.org/dl_files/database/db_31_1_csv.zip` (`16,239,249` bytes) downloads in `~27–33s` → **MUST pass `timeoutMs: 120_000`** (default `30s` times out!). Inside the ZIP, `abilities_to_work_activities.csv` ends with `work_activities.csv` → **use exact basename matching** (`k.split('/').pop() === filename`), NOT `.endsWith()`. `work_context.csv` has `305,391` rows (`CX`, `CXP`, `CT`, `CTP`) and `abilities.csv` has `94,642` rows (`IM`, `LV`) → pre-filter raw lines by target `Scale ID` & `Element ID` before calling `parseCsvObjects()` so parsing completes in `< 400 ms`. Unrated `"All Other"` residuals (`51-2099.00`, `45-2099.00`, `37-2019.00`) have `0` ability/context ratings.
  2. **`BLS OEWS May 2025` (`USDL-26-0725`, released `2026-05-15`)**: `https://www.bls.gov/oes/special-requests/oesm25nat.zip` (`279,525` bytes) returns `HTTP 403` on `HEAD` and default UA, yet returns **`HTTP 200` on `GET`** with `DEFAULT_BLS_WEB_USER_AGENT = 'ai-research/0.1 (nikdelvin.dev@gmail.com)'` (matching `fred-bls.ts`, zero WAF bypass). Note `national_M2025_dl.xlsx` has `1,401` rows (`830` `O_GROUP === 'detailed'`, `00-0000` `TOT_EMP = 155,495,730`, `A_MEDIAN = $50,980`, `H_MEDIAN = $24.51`). Guard `#` (`>= $239,200`) and `*` (suppressed) sentinels cleanly. Hybrid codes `51-2090`, `51-2028`, `31-1120` require explicit O*NET-SOC 2019 crosswalks; SOC 2010 `43-5081` retired into `53-7065`. **Survey limit**: BLS OEWS excludes NAICS 111/112 farm establishments (reporting `265.5k` crop farmworkers in `45-2092` vs. `1M+` USDA/CPS total), H-2A seasonal workers, and self-employed workers.
  3. **`Eloundou et al. (Science 2024, DOI 10.1126/science.adj0998, MIT)`**: `https://raw.githubusercontent.com/openai/GPTs-are-GPTs/main/data/occ_level.csv` (`126,022` bytes, `923` O*NET-SOC 2019 rows) matches **`100%`** (`64/64`) of our curated roster via mapped O*NET-SOC codes.
  4. **`Felten, Raj & Seamans (SMJ 2021, DOI 10.1002/smj.3286, Report-Attribution)`**: `https://raw.githubusercontent.com/AIOE-Data/AIOE/main/AIOE_DataAppendix.xlsx` (`161,548` bytes, sheet `'Appendix A'`, `774` SOC-2010 rows; GitHub repo has no SPDX license file so use `'Report-Attribution'`). SOC-2018-renumbered codes (`15-1252`, `53-7065`, `35-3023`, `31-1120`, `51-2090`, `51-2028`, `31-1131`) are omitted → store `felten_aioe_score: null` cleanly (never cross-guess obsolete codes without documenting) and report Spearman $\rho$ over matched subset.

---

## Proposed Changes

### Component 1 — Schemas, Registries & Pipeline (`packages/schema`, `packages/pipeline`)

#### [MODIFY] `packages/schema/src/robotics.ts`
- Keep `DATASET_MANIFEST.length === 55` intact. Update `OccupationAutomationExposureSchema`:
  - Change `replacement_rate_2030_{low,mid,high}_pct` from non-nullable to `.nullable().default(null)`.
  - Add `15` nullable/defaulted fields:
    - `onet_soc_codes: z.array(z.string().min(7)).default([])`
    - `onet_version: z.string().min(1).nullable().default(null)`
    - `oews_period: z.string().min(4).nullable().default(null)`
    - `median_hourly_wage_usd: z.number().positive().nullable().default(null)`
    - `annual_wage_p10_usd: z.number().positive().nullable().default(null)`
    - `annual_wage_p90_usd: z.number().positive().nullable().default(null)`
    - `onet_dexterity_im_1_5: z.number().min(1).max(5).nullable().default(null)`
    - `onet_unstructured_env_cx_1_5: z.number().min(1).max(5).nullable().default(null)`
    - `onet_physical_proximity_cx_1_5: z.number().min(1).max(5).nullable().default(null)`
    - `onet_routine_motion_cx_1_5: z.number().min(1).max(5).nullable().default(null)`
    - `onet_physical_handling_im_1_5: z.number().min(1).max(5).nullable().default(null)`
    - `onet_indoors_controlled_cx_1_5: z.number().min(1).max(5).nullable().default(null)`
    - `eloundou_gpt4_beta_0_1: z.number().min(0).max(1).nullable().default(null)`
    - `felten_aioe_score: z.number().finite().nullable().default(null)`
    - `secondary_source_ids: z.array(SlugIdSchema).default([])`
  - Harden `.superRefine()`:
    - Count non-null entries among `[low, mid, high]`: must be `0` OR `3` (reject partial nulls).
    - When `3`, enforce `low <= mid <= high`.
    - When `2030_mid === null` and (`2035_mid !== null` or `2040_mid !== null`), reject.
    - When `2030_mid !== null && 2035_mid !== null`, enforce `2030_mid <= 2035_mid`.
    - When `2035_mid !== null && 2040_mid !== null`, enforce `2035_mid <= 2040_mid`.
    - When `2030_mid !== null && 2040_mid !== null`, enforce `2030_mid <= 2040_mid`.
  - Export `export type OccupationAutomationExposureInput = z.input<typeof OccupationAutomationExposureSchema>`.

#### [MODIFY] `packages/schema/src/manifest.ts`
- On `occupation_exposure`: add `{ field: 'secondary_source_ids', targetTable: 'sources', isArray: true }` to `fks`, and expand `searchFields.body` to `['soc_or_isco_code', 'sector_group', 'onet_soc_codes', 'onet_version', 'oews_period', 'notes']`.

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Keep existing `validOcc` / `invertedOcc` assertions passing; add tests for: (a) pre-`P5.07` all-null `replacement_rate_2030_*` accepted; (b) partial-null `replacement_rate_2030_*` rejected; (c) inverted `2035_mid < 2030_mid` / `2040_mid < 2035_mid` rejected; (d) `DATASET_MANIFEST.length === 55`.

#### [NEW] `packages/pipeline/src/adapters/onet-oews.ts`
- Export constants & pure deterministic helpers for unit testing:
  - `ONET_VERSION = '31.1'`, `OEWS_PERIOD = '2025-05'`, `ONET_ZIP_URL`, `OEWS_ZIP_URL`, `ELOUNDOU_CSV_URL`, `FELTEN_XLSX_URL`, `SRC_ONET_31_1 = 'src-onet-31-1-db'`, `SRC_OEWS_MAY_2025 = 'src-oews-may-2025-nat'`, `SRC_ELOUNDOU_2024 = 'src-eloundou-gpts-2024'`, `SRC_FELTEN_2021 = 'src-felten-aioe-2021'`.
  - `extractExactZipCsv(zipEntries, exactBasename)` → locates `k.split('/').pop() === exactBasename` (throws if missing; immune to `abilities_to_work_activities.csv` suffix collision!).
  - `parseFilteredOnetRatings(csvText, targetElements, targetScaleId)` → line pre-filter + `parseCsvObjects()` returning `Map<onetCode, Map<elementId, number>>`.
  - `parseOewsNationalXlsx(xlsxBytes)` → uses `extractZipEntries` + `parseXlsxWorkbook` (`national_M2025_dl.xlsx`), returning `{ totalAllOccEmp, rows: Map<soc6, OewsRow> }` filtered to `O_GROUP === 'detailed'`, guarding `#`/`*` non-numeric sentinels.
  - `parseEloundouCsv(csvText)` → returns `Map<onetCode, { humanBeta, dvBeta, humanAlpha }>`.
  - `parseFeltenAioeXlsx(xlsxBytes)` → reads sheet `'Appendix A'`, returning `Map<soc6, number>`.
  - `computePhysicalRepetitiveExposure({ physicalHandlingIm, routineMotionCx, handControlCx })` → `round4(n(physicalHandlingIm) * (0.65 * n(routineMotionCx) + 0.35 * n(handControlCx)))` where `n(x) = Math.max(0, Math.min(1, (x - 1) / 4))`.
  - `computeMoravecBarrier({ dexterityIm, unstructuredEnvCx, physicalProximityCx, indoorsControlledCx })` → `{ raw: number; score: 1 | 2 | 3 | 4 | 5 }` via `0.45 * n(dex) + 0.35 * n(unstr) + 0.20 * max(n(prox), 1 - n(indoors))` with cutoffs `<0.22 -> 1`, `<0.36 -> 2`, `<0.50 -> 3`, `<0.64 -> 4`, `>=0.64 -> 5`.
  - `buildOccupationId(countryIso2, socCode)` → `SlugIdSchema` (`us-53-7062`, etc.).
  - `CURATED_64_SOC_ROSTER`: exact deterministic roster of **`64` SOC-2018 occupations** (`62.76M` / `40.36%` of `155.50M` U.S. OEWS employment):
    - `automotive_assembly` (**8**, `3.35M`): `51-2090` (`['51-2092.00']`), `51-2028` (`['51-2022.00', '51-2023.00']`), `51-2041`, `51-4041`, `51-4121`, `51-9161`, `51-9061`, `51-4031`.
    - `warehousing_logistics` (**7**, `10.98M`): `53-7062`, `53-7065`, `53-7051`, `53-7064`, `43-5071`, `53-3032`, `53-3033`.
    - `food_prep_qsr` (**7**, `9.62M`): `35-3023`, `35-2011`, `35-2014`, `35-2021`, `35-9021`, `35-3031`, `51-3023`.
    - `agriculture_harvesting` (**6**, `1.33M`): `45-2092`, `45-2091`, `45-2093`, `45-2041`, `45-1011`, `37-3011`.
    - `commercial_cleaning` (**6**, `3.93M`): `37-2011`, `37-2012`, `53-7061`, `37-1011`, `51-6011`, `37-2021`.
    - `construction_trades` (**8**, `3.81M`): `47-2061`, `47-2031`, `47-2111`, `47-2152`, `47-2141`, `47-2021`, `47-2181`, `49-9021`.
    - `retail_stocking` (**5**, `8.78M`): `41-2011`, `41-2031`, `41-2021`, `41-2022`, `41-1011`.
    - `eldercare_support` (**5**, `10.00M`): `31-1120` (`['31-1121.00', '31-1122.00']`), `31-1131`, `31-9092`, `29-1141`, `31-1132`.
    - `white_collar_reference` (**12**, `10.96M`): `15-1252`, `43-4051`, `43-3031`, `13-2011`, `23-1011`, `23-2011`, `43-9021`, `13-2051`, `27-3042`, `27-1024`, `15-2051`, `43-6014`.
  - Target O*NET 31.1 Element IDs:
    - `abilities.csv` (`IM`): `1.A.2.a.1` (Arm-Hand Steadiness), `1.A.2.a.2` (Manual Dexterity), `1.A.2.a.3` (Finger Dexterity), `1.A.2.b.2` (Multilimb Coordination) → mean = `onet_dexterity_im_1_5`.
    - `work_context.csv` (`CX`):
      - `4.C.2.a.1.c` (Outdoors All Weather), `4.C.2.b.1.e` (Cramped/Awkward), `4.C.2.d.1.c` (Climbing), `4.C.2.d.1.e` (Kneeling/Crouching), `4.C.2.d.1.f` (Balance) → mean = `onet_unstructured_env_cx_1_5`.
      - `4.C.2.a.3` (Physical Proximity) → `onet_physical_proximity_cx_1_5`.
      - `4.C.2.d.1.i` (Repetitive Motions), `4.C.3.b.7` (Repeating Same Tasks), `4.C.3.d.3` (Pace by Equipment) → mean = `onet_routine_motion_cx_1_5`.
      - `4.C.2.d.1.g` (Using Hands to Handle/Control/Feel) → `handControlCx` input.
      - `4.C.2.a.1.a` (Indoors Environmentally Controlled) → `onet_indoors_controlled_cx_1_5`.
    - **Check exact `work_activities.csv` filename inside `db_31_1_csv.zip`**: during live probe `task-85`, `work_activities.csv` (`11,829,015` bytes) matched `abilities_to_work_activities.csv` (`383` lines) due to `.endsWith()`. Using `extractExactZipCsv(entries, 'work_activities.csv')` MUST load the full `11.8 MB` file (`4.A.3.a.1` *Performing General Physical Activities* + `4.A.3.a.2` *Handling and Moving Objects*, `Scale ID = 'IM'`) → mean = `onet_physical_handling_im_1_5`. Assert `onet_physical_handling_im_1_5` is populated for all `64/64` occupations!
  - **Primary vs. Secondary Sources**: `source_id: 'src-onet-31-1-db'`, `secondary_source_ids: ['src-oews-may-2025-nat', 'src-eloundou-gpts-2024', ...(felten !== null ? ['src-felten-aioe-2021'] : [])]`.
  - **Preserve `P5.07` Modeled Fields on Replay**: Load existing canonical `occupation_exposure` rows via `loadCanonicalTable(ctx.rootDir, 'occupation_exposure')`; if an existing row has non-null `robot_fte_breakeven_capex_usd` or `replacement_rate_*`, preserve those values verbatim.
  - **PRISMA Accounting**: Record `830` identified OEWS detailed SOCs (`+ 3` O*NET `"All Other"` unrated residuals explicitly noted), deduplicated cleanly (`n_identified - n_deduplicated === n_screened`, `n_screened - sum(excluded) === 64` included, `0` warnings).

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Register & export `onetOewsAdapter` as Adapter **#47** in `ADAPTER_REGISTRY` (update comment `P2.02 - P5.05`).
- Add polite limits: `'onet-oews': { minIntervalMs: 400, maxConcurrent: 1 }`, `'onet-database': { minIntervalMs: 400, maxConcurrent: 1 }`, `'bls-oews': { minIntervalMs: 500, maxConcurrent: 1 }`.

#### [NEW] `packages/pipeline/test/onet-oews.test.ts`
- Deterministic tests covering:
  1. `extractExactZipCsv` selects `work_activities.csv` and rejects/ignores `abilities_to_work_activities.csv` collision.
  2. `parseFilteredOnetRatings` filters `Scale ID` & `Element ID` accurately with quoted comma-bearing titles.
  3. `parseOewsNationalXlsx` skips non-detailed rows and handles `#`/`*` wage sentinels safely.
  4. Hybrid crosswalk (`51-2028`, `31-1120`) averages child O*NET ratings accurately; `CURATED_64_SOC_ROSTER` has `64` unique SOCs across all `9` sectors.
  5. Keyboard-typing artifact guard: desk job with high `RepCX`/`HandCX` and low `4.A.3.a.1/2` scores `< 0.25` physical exposure while warehouse/assembly jobs score markedly higher.
  6. `P5.07` modeled-field preservation across `upsert` replay keeps `robot_fte_breakeven_capex_usd` & `replacement_rate_*` untouched.
  7. Zero `canonical_url` collisions against existing `data/observations/sources.jsonl` and `0`-diff offline replay via `runAdapter`.

---

### Component 2 — Validation, SQLite Views & CLI (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Append **Pass `4ak`** (`occupation_exposure` cross-row & domain integrity, skipped when table is empty):
  1. **Unique `(country_iso2, soc_or_isco_code)`** across `occupation_exposure`.
  2. **All `9` `RepetitiveSectorGroupSchema` groups populated** (`>= 1` row each when `parsed.occupation_exposure.length > 0`).
  3. **US `SOC-2018` grammar** (`^\d{2}-\d{4}$`), **wage quartile monotonicity** (`p10 <= median <= p90` when non-null), and **hourly-vs-annual `2080h` parity** (`|aMed - hMed * 2080| / aMed <= 0.05` when both non-null).
  4. **Provenance completeness on US rows**: `onet_soc_codes.length >= 1`, non-null `onet_version`, non-null `oews_period`, all 6 raw `onet_*` sub-scores non-null, deduplicated `secondary_source_ids` not repeating `source_id`.
  5. **Paired `P5.07` replacement-rate monotonicity** (`all-null` OR `all-non-null` with `low <= mid <= high` and `2030_mid <= 2035_mid <= 2040_mid`).
  6. **Keyboard-typing artifact lock**: every `white_collar_reference` row MUST satisfy `physical_repetitive_exposure_0_1 <= 0.25`.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Append SQLite View **`#53 v_occupation_exposure_panel`** (`53` SQL views / `54` JSON exports including `summary.json`):
  - Joins `occupation_exposure` with primary `sources` (`ps`).
  - Window-computes (strictly **per `sector_group`**, ZERO cross-sector pooled grand mean!):
    - `sector_total_emp_k` (`SUM(employment_thousands) OVER (PARTITION BY sector_group)`)
    - `sector_emp_share_pct` (`ROUND(employment_thousands * 100.0 / NULLIF(SUM(...) OVER (PARTITION BY sector_group), 0), 2)`)
    - `sector_wtd_median_wage_usd`
    - `sector_wtd_cog_exposure`
    - `sector_wtd_phys_exposure`
    - `sector_wtd_moravec_barrier`
  - Exposes all raw `onet_*` sub-scores, `eloundou_gpt4_beta_0_1`, `felten_aioe_score`, `median_hourly_wage_usd`, `annual_wage_p10_usd`, `annual_wage_p90_usd`, `robot_fte_breakeven_capex_usd`, `replacement_rate_*`, `onet_soc_codes`, `onet_version`, `oews_period`, `source_id`, `secondary_source_ids`.
  - Ordered by `sector_group ASC, employment_thousands DESC, occ_id ASC`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(53)` → **`54`** (line 140) and assert `v_occupation_exposure_panel.json` exists with `64` rows covering all `9` sectors.
- Add negative unit tests for **Pass `4ak`**: (a) duplicate `(country_iso2, soc_or_isco_code)`, (b) missing sector group, (c) inverted `annual_wage_p10_usd > median_annual_wage_usd`, (d) missing raw `onet_dexterity_im_1_5`, (e) `secondary_source_ids` repeating `source_id`, and (f) `white_collar_reference` row with `physical_repetitive_exposure_0_1: 0.45`.

---

### Component 3 — Canonical Data, Dossiers & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/providers.yaml`
- Update `onet-database` `caveats` with live-verified `2026-12-27` `O*NET 31.1` (Dec 2026, `db_31_1_csv.zip` `timeoutMs: 120_000`, exact basename `work_activities.csv` guard, unrated `"All Other"` residuals), hybrid OEWS crosswalks (`51-2090`, `51-2028`, `31-1120`), and BLS OEWS May 2025 `GET` email-UA + NAICS 111/112 exclusion quirks. Preserve all YAML comments.

#### [MODIFY] `data/robotics/occupation-exposure.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Populate via `bun run sync onet-oews && bun run merge <run-id> --apply` (expect `+64` `occupation_exposure`, `+4` `sources`, `+1` `prisma_logs`, `0` Phase 3/4 edits).

#### [NEW] `content/robotics/onet-oews-eight-sector-exposure.md`
- SQLite-anchored 6-section Ring 2B dossier:
  1. **Executive Summary & Non-Pooling Rules** (`64` SOCs, `62.76M` / `40.36%` U.S. OEWS, zero cross-sector pooled grand mean, pre-`P5.07` nullable S-curves).
  2. **9-Sector Employment-Weighted Summary Table** (exact SQLite values from `v_occupation_exposure_panel`: employment, share, weighted median wage, cognitive exposure, physical exposure, Moravec barrier).
  3. **Flagship Occupation Profiles** (top occupations across all `8` repetitive sectors + `white_collar_reference`, showing O*NET raw sub-scores, wage `p10–p90` spread, Eloundou human vs. GPT-4, and Felten AIOE).
  4. **Moravec Barrier vs. Wage Anatomy (`P5.07` Feeder Matrix)** (identifying high-wage/high-physical/moderate-Moravec beachheads vs. low-wage/high-Moravec barriers).
  5. **Steelmanned Counter-Evidence & Measurement Limits**: task bundling inside SOCs (automating tasks ≠ eliminating jobs), BLS OEWS exclusion of NAICS 111/112 farms/H-2A/self-employed, O*NET survey lag vs. 2025–2026 VLA/LLM gains, Eloundou human-vs-LLM rater gap, and theoretical exposure ≠ actual displacement (`P5.06` causal econometrics required).
  6. **Bidirectional Falsification Signals (`2027–2030`)**.

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append Paper VIII Finding **#72** (`find-onet-oews-eight-sector-physical-vs-cognitive-exposure-duality-2026`, `finding_kind: 'empirical_law'`, `step_id: 'P5.05'`, `rings: ['2B']`, `paper_ids: ['paper_6', 'paper_8']`, `evidence_tier: 'E1_DISCLOSED_EXACT'`, citing ONLY `src-onet-31-1-db`, `src-oews-may-2025-nat`, `src-eloundou-gpts-2024`, `src-felten-aioe-2021`).
- Update `ATTRIBUTION.md` with `O*NET 31.1` (`CC-BY-4.0`), `BLS OEWS May 2025` (`Public-Domain`), `Eloundou et al. Science 2024` (`MIT`), and `Felten, Raj & Seamans SMJ 2021` (`Report-Attribution`).
- Update `AGENTS.md` §6 with verified `P5.05` upstream quirks.
- Mark **`P5.05`** as `[x]` in `ROADMAP.md` with `2026-12-27` date and verified SQLite metrics.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT sector_group, COUNT(*) AS n, ROUND(SUM(employment_thousands),1) AS emp_k, ROUND(SUM(employment_thousands * median_annual_wage_usd)/SUM(employment_thousands),0) AS wtd_wage, ROUND(SUM(employment_thousands * cognitive_automation_exposure_0_1)/SUM(employment_thousands),3) AS wtd_cog, ROUND(SUM(employment_thousands * physical_repetitive_exposure_0_1)/SUM(employment_thousands),3) AS wtd_phys, ROUND(SUM(employment_thousands * moravec_dexterity_barrier_1_5)/SUM(employment_thousands),2) AS wtd_moravec FROM occupation_exposure GROUP BY sector_group ORDER BY emp_k DESC;"`
   - `bun run query "SELECT COUNT(*) AS n, ROUND(SUM(employment_thousands),1) AS total_emp_k FROM occupation_exposure;"` *(must be `64`, `~62,760`)*
   - `bun run query "SELECT COUNT(*) AS typing_artifacts FROM occupation_exposure WHERE sector_group='white_collar_reference' AND physical_repetitive_exposure_0_1 > 0.25;"` *(must equal `0`)*
   - `bun run query "SELECT COUNT(*) AS missing_onet FROM occupation_exposure WHERE onet_dexterity_im_1_5 IS NULL OR onet_unstructured_env_cx_1_5 IS NULL OR onet_physical_proximity_cx_1_5 IS NULL OR onet_routine_motion_cx_1_5 IS NULL OR onet_physical_handling_im_1_5 IS NULL OR onet_indoors_controlled_cx_1_5 IS NULL;"` *(must equal `0`)*
   - `bun run query "SELECT COUNT(*) AS dup_urls FROM (SELECT canonical_url, COUNT(*) c FROM sources GROUP BY canonical_url HAVING c > 1);"` *(must stay `4` unchanged)*
   - `bun run search "assemblers"` / `bun run search "janitors"` / `bun run search "53-7062"` (verify FTS5 indexing).
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Compute Spearman $\rho$ between `cognitive_automation_exposure_0_1` (Eloundou human) and `felten_aioe_score` across matched SOC-2010/2018 subset, plus human-vs-GPT-4 (`dv_rating_beta`) gap.
   - Cross-check `BLS OEWS May 2025` median hourly wages (`53-7062`, `53-7065`, `51-2090`) against `P5.04` `CES4349300003` (`$27.02/hr` warehousing non-supervisory/total) and `CES3000000003` (`$37.33/hr` mfg mean) — documenting mean-vs-median, supervisory inclusion, and sector-vs-occupation composition effects honestly.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**:
   - `bun test packages/pipeline/test/onet-oews.test.ts packages/schema/test/schema.test.ts packages/cli/test/pipeline.test.ts packages/pipeline/test/phase4-cards.test.ts packages/cli/test/phase4-inventory.test.ts packages/cli/test/ring1b-inventory.test.ts`
   - `bun run sync onet-oews --offline --dry-run` → `0` added / `0` updated / `0` conflicts.
   - `bun run sync labor-unemployment --offline --dry-run`, `bun run sync robotics-deployments --offline --dry-run`, `bun run sync embodied-vla --offline --dry-run`, `bun run sync robotics-spof-claims --offline --dry-run`, `bun run sync phase4-cards --offline --dry-run`, `bun run sync ring1b-cards --offline --dry-run` → `0` diffs.
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P5.05): ingest O*NET 31.1 and BLS OEWS May 2025 8-sector exposure panel" --branch auto/phases-4-8 --mode implement --unit phase_5_step_05 --step P5.05 --json`.
4. **Phase 5 Threaded Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 5 --step P5.05 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver as a reply on Phase 5 thread `1a2b7f9a35d9415e`.
