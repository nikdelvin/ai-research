# Implementation Plan — `P7.05` (Ingest Penn World Table TFP, FDA Novel Approvals, USPTO Patents & USGS Critical Minerals)

## Goal Description
Build and execute zero-auth Adapter **#55** (`packages/pipeline/src/adapters/metascience-minerals.ts`) to populate `data/history/metascience-tfp.jsonl` across **`25` entities** (`23` sovereign economies plus `EU` and `GLOBAL`) over **`1950–2026`** (`~1,700–1,820` new dense rows appended alongside the `10` untouched `epoch-acad-share-global-2017..2026` rows), combining **Penn World Table `PWT 11.0`** (`doi:10.34894/FABVLR`, `CC-BY-4.0`, `1950–2023`, `rtfpna` `2021=1.0` & `ctfp` `USA=1.0`), **U.S. BLS Total Factor Productivity** (`Public-Domain`, released `Nov 20, 2026`, `XG` `2017=100`, `1948–2025`), **FDA CDER Novel Drug & Biologic Approvals** (`1985–2025` XLSX `1,387` rows disaggregated NDA/BLA + live `2026` HTML `61` approvals through `12/18/2026`), **World Bank WDI + OECD MSTI `v1.3` (`TWN`) + FRED/USPTO `PATENTUSALLTOTAL`**, and **Park, Leahey & Funk *Nature* 2023 (`arXiv:2106.11184`) Table 3 `CD5`** paired explicitly with `2023–2026` peer-reviewed measurement-bias critiques (`Macher et al. 2024`, `Holst et al. 2024/2026`, `Petersen et al. 2024`, `Macher et al. 2026`). Simultaneously refresh critical-mineral concentration and conservative lower-bound named-country HHI metrics on the **`5` mineral-grounded SPOF nodes** in `data/geopolitics/supply-chokepoints.yaml` from **USGS Mineral Commodity Summaries 2026 Data Release** (`doi:10.5066/P1WKQ63T`, Windows-1252 decoded) while keeping `# Layer 0..6` YAML comments and all Phase 4–6/`P7.04` fields byte-untouched. Lock invariants in Validator **Pass `4bb`**, expose coalesced SQLite View **`#65 v_metascience_tfp_and_minerals`** (`65` SQL views / `66` JSON exports), author SQLite-anchored dossier `content/macro/metascience-tfp-and-critical-minerals-1950-2026.md`, and append Paper X Finding **#87**.

**`ROADMAP.md` Completion Gate**: Build longitudinal metascience R&D productivity ground truth (TFP, FDA NMEs, CD-index disruptiveness, academic frontier share) and refresh critical-mineral concentration metrics (incl. NdFeB rare earths).

---

## Locked Decisions From `grill.md`
- **`P7.05-Q1` (Additive Schema Extensions on `MetascienceTfpSeriesSchema` & `SupplyChainChokepointSchema`)**: Keep `DATASET_MANIFEST.length === 59` and all existing fields intact. Add `13` nullable/defaulted fields to `MetascienceTfpSeriesSchema` (`tfp_level_vs_us`, `tfp_basis`, `bls_us_nonfarm_tfp_index_2017_100`, `fda_cder_nda_approvals`, `fda_cder_bla_approvals`, `resident_patent_applications`, `nonresident_patent_applications`, `uspto_utility_patents_granted`, `paper_cd_disruptiveness_index`, `cd_index_basis`, `rd_source_tag`, `series_scope_notes`, `secondary_source_ids`), export `MetascienceTfpSeriesInput`, and update `packages/pipeline/src/adapters/epoch-models.ts` lines `3` & `1121` to `MetascienceTfpSeriesInput` (preserving lines `1–10` of `metascience-tfp.jsonl` and `0`-diff `epoch-models` replay). Add `10` nullable/defaulted `usgs_mineral_*` fields to `SupplyChainChokepointSchema` (`usgs_mineral_audit_edition`, `usgs_mine_top_country_iso2`, `usgs_mine_top_share_pct`, `usgs_mine_hhi_0_to_10000`, `usgs_refining_top_country_iso2`, `usgs_refining_top_share_pct`, `usgs_refining_hhi_0_to_10000`, `usgs_us_net_import_reliance_label`, `usgs_mineral_audit_summary`, `usgs_mineral_source_ids`) while keeping `primary_source_ids`, `top_country_concentration_pct`, `annual_capacity_ceiling`, `lead_time_*`, `halt_months_*`, `last_audited_at`, and `china_parallel_*` completely untouched. Register `secondary_source_ids` and `usgs_mineral_source_ids` array FKs in `manifest.ts` (+ `usgs_mineral_audit_summary` in `supply_chokepoints` FTS5 body).
- **`P7.05-Q2` (25-Entity Metascience Spine, Zero-Splice Basis Segregation & Zero-Auth Adapter #55)**: Build zero-auth Adapter **#55** (`id: 'metascience-minerals'`, `providerId: 'penn-world-table'`, `ring: '3'`, `paperId: 'paper_4'`, `requiredEnvVars: []`) across `23` sovereign economies (`US, CN, DE, JP, KR, GB, FR, IN, IL, TW, NL, CH, SE, CA, AU, SG, IT, ES, PL, BR, ID, MX, RU`) + `EU` + `GLOBAL` over `1950–2026` (`record_id: 'meta-<iso2_lower>-<year>'`, omitting all-null rows -> `~1,700–1,820` new rows alongside `10` untouched `epoch-acad-share-global-2017..2026` rows, coalesced cleanly in View `#65`). Enforce zero-splice separation: PWT 11.0 `rtfpna` (`2021=1.0`, `<= 2023`) vs. BLS `XG` (`2017=100`, `<= 2025` on `US`); FDA `1985–2025` NDA/BLA + `2026 = 61` (NDA/BLA honest `null`); WB WDI + OECD MSTI `v1.3` `TWN` backfill + FRED `PATENTUSALLTOTAL` (`1992–2020`); Park `arXiv:2106.11184` Table 3 Col `(5)` USPTO (`1980–2010`, `US`) & Col `(1)` WoS (`1950–2010`, `GLOBAL`) explicitly tagged uncorrected in `cd_index_basis`.
- **`P7.05-Q3` (USGS MCS 2026 HHI Refresh, Windows-1252 Decoding & YAML Comment Preservation)**: Decode `MCS2026_Commodities_Data.csv` strictly via `new TextDecoder('windows-1252')` (`0` `U+FFFD`), guard Gallium's rounded-world-total quirk with `denom = Math.max(worldTotal, namedCountrySum)` (China `99.01%` / HHI `9,803`, never `> 100%`), compute conservative lower-bound named-country `HHI = SUM_{c != 'Other countries'} s_c^2` on `[0, 10000]`, refresh strictly the `5` mineral-grounded SPOF nodes (`ndfeb-rare-earth-magnets`, `gallium-germanium`, `copper-supply`, `spruce-pine-quartz`, `japan-wafers-photoresists`) while explicitly separating REO mining (`69.2%` / HHI `5,050`) from magnet refining (`~90%`), and preserve all `6` `# Layer 0..6` YAML comments in `supply-chokepoints.yaml`.
- **`P7.05-Q4` (Phase 2–6 Isolation, `src-p705-*` Provenance, Balanced Dossier & Paper X Finding #87)**: Emit `16–18` fresh non-colliding `src-p705-*` `metadata_only` `PrimarySource` rows backed by real cached SHA-256 hashes (`dup_urls = 4` exact, `0` synthetic SHAs, `0` WAF bypasses), `1` `PrismaScreeningLog` (`paper_id: 'paper_4'`, `145 -> 146`), SQLite-anchored dossier `content/macro/metascience-tfp-and-critical-minerals-1950-2026.md` with **4 Steelmanned Counter-Evidence Pillars** (CD-index measurement bias; GPT J-Curve & BLS `2019–2025 +1.1%/yr` rebound; FDA `2026` peak `61` approvals & modality complexity; critical-mineral diversification/scrap/substitution headroom), and Paper X Finding **#87** (`find-metascience-rd-productivity-paradox-cd-measurement-bias-and-mineral-refining-hhi-1950-2026`, `cross_ring_paradox`, `E4_EMPIRICAL_FORENSIC`, citing strictly `src-p705-*`).
- **`P7.05-Q5` (Validator Pass `4bb`, Coalesced View `#65` & Multi-Adapter `0`-Diff Replay Gate)**: Add Validator **Pass `4bb`** (+ `6` negative unit tests in `packages/cli/test/pipeline.test.ts`), append coalesced SQLite View **`#65 v_metascience_tfp_and_minerals`** (`64 -> 65` SQL views / `65 -> 66` JSON exports, updating `packages/cli/test/pipeline.test.ts:142` `65 -> 66`, unique `(country_iso2, year)`, zero synthetic cross-country grand-mean row), and add deterministic unit + `0`-diff offline-replay tests in `packages/pipeline/test/metascience-minerals.test.ts` plus regression replays on `epoch-models`, `phase4-cards`, and `phase5-cards`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **SPDX Snapshot Allowlist**: Use `storage_mode: 'metadata_only'` with real lowercase 64-hex SHA-256 hashes from `.cache/raw/metascience-minerals/<YYYY-MM-DD>/` for every `src-p705-*` source (zero synthetic JSON-metadata SHA-256 hashes; never commit raw `.xlsx`/`.csv`/`.pdf` payloads to Git).
  - **Write Policies (`packages/pipeline/src/staging.ts`)**: `metascience_tfp`, `prisma_logs`, and `synthesis_findings` are strictly **`append_only`** (lines `1–10` `epoch-acad-share-global-2017..2026` stay byte-for-byte immutable); `supply_chokepoints`, `sources`, and `providers` are **`upsert`**.
  - **Phase 2–6 Boundary Isolation**: `phase4-cards.ts` and `phase5-cards.ts` `extractRowSourceIds()` read strictly `source_id`, `independent_source_id`, `source_ids`, `primary_source_ids`, and `secondary_source_ids` — keeping `usgs_mineral_source_ids` completely invisible to certified Phase 4–6 inventories (`sources: 652` untouched, `0`-diff replays), while all `metascience_tfp` additions use fresh `src-p705-*` IDs (`dup_urls = 4` exact preserved).
  - **Anti-Bash-`$` & Non-Investment-Advice Rules**: Academic metascience and mineral-concentration research anchored in official statistics and peer-reviewed preprints; zero stripped `$` magnitude tokens.
- **10 Verified Upstream Quirks (`2026-12-29` Live Read-Only Probes)**:
  1. **PWT 11.0 Dataverse Redirect & `HEAD 403`**: `https://dataverse.nl/api/access/datafile/554105` (`pwt110.xlsx`, `5,839,841` B, `CC-BY-4.0`, `doi:10.34894/FABVLR`, published `2025-10-07`) redirects to object storage; use `GET` with `redirect: 'follow'` (never `HEAD`). Sheet `Data` holds `13,690` rows (`185` economies, `1950–2023`, `rtfpna` `2021=1.0`, `ctfp` `USA=1.0`), verified exact against FRED `RTFPNAUSA632NRUG`.
  2. **BLS TFP `MachineReadable` Tab**: `total-factor-productivity-major-sectors-historical.xlsx` (`343,625` B, released `Nov 20, 2026`, `Public-Domain`) puts `XG` Private nonfarm business TFP (`2017=100`, `1948–2025`, `78` obs) cleanly in sheet `MachineReadable` (`9,517` rows) alongside `Periods` business-cycle CAGRs (`2007–2019: 0.6%` vs. `2019–2025: 1.1%`).
  3. **FDA `177921` Header Typo & Mixed Dates**: `https://www.fda.gov/media/177921/download?attachment` (`294,422` B, sheet `2025 Compilation`, `1,387` rows, `1985–2025`) has double-space `"Proprietary  Name"`, mixes Excel 1900-epoch serial integers (`31146`) with `MM/DD/YYYY` strings (`12/30/2025`), and matches `novel-drug-approvals-2025` HTML `46` rows 1:1 (`34` NDA + `12` BLA). `novel-drug-approvals-2026` HTML shows `61` rows through `12/18/2026` without NDA/BLA split in the summary table (store NDA/BLA honest `null` for `2026`).
  4. **Park *Nature* 2023 Table 3 vs. Springer `503` & Critiques**: Springer ESM URLs return HTTP `503` (never bypassed), whereas `https://arxiv.org/html/2106.11184` (`739,578` B, HTTP `200`) exposes full Table 3 (`N=22,456,096` WoS `Constant=0.28 + Year=1946..2010`, `N=2,926,923` USPTO `Constant=0.38 + Year=1981..2010`). Always pair with HTTP-`200` critiques: `arXiv:2306.10774` (Macher et al.: `88%` pre-1976 truncation), `arXiv:2402.14583` & `arXiv:2612.11597` (Holst et al.: `78%` zero-ref `CD5=1` patents; reference-count bias across `29M` papers), `arXiv:2406.15311` (Petersen et al.: citation inflation), and `arXiv:2603.17881` (Macher et al. 2026: cross-country bias).
  5. **World Bank WDI `TWN` Omission -> OECD MSTI `v1.3`**: World Bank WDI (`GB.XPD.RSDV.GD.ZS`, `SP.POP.SCIE.RD.P6`, `IP.PAT.RESD`, `IP.PAT.NRES`) omits `TWN` (and `EUU` patents, `ISR` researchers); backfill `TWN` via zero-auth OECD SDMX `OECD.STI.STP,DSD_MSTI@DF_MSTI,1.3/TWN.A.G_XGDP+T_RS...` (6-dim key, `HTTP 200`). Inspect exact `UNIT_MEASURE` / `MEASURE` codes verbatim in Tick 2 before assigning `rd_spend_pct_gdp` / `researchers_per_million`!
  6. **USGS `MCS2026_Commodities_Data.csv` Windows-1252 Encoding**: Served in `windows-1252` (`3,189,010` B, `8,886` rows); UTF-8 decoding injects `U+FFFD` on em/en-dashes (`Salient Statistics—United States`). MUST decode with `new TextDecoder('windows-1252')` and assert `0` `U+FFFD`. Includes new `RARE EARTHS (Heavy)` chapter alongside `RARE EARTHS`, `COPPER` (mine + refinery), `GALLIUM`, `GERMANIUM`, `HELIUM AND RARE GASES`, `QUARTZ (High-purity and Industrial Cultured CRYSTAL)`, `SILICON`, `INDIUM`, `GRAPHITE (NATURAL)`, `ANTIMONY`, and `TUNGSTEN`.
  7. **USGS Gallium Rounded World Total & `T7` Header Typos**: In `MCS2026`, `GALLIUM` `2025` named producers sum to `909,000` kg (`CN 900,000 + RU 6,000 + JP 3,000`) while rounded `World total` is `900,000` kg — divide by `Math.max(worldTotal, namedCountrySum)` (`99.01%` / HHI `9,803`) so shares never exceed `100%`. Note `MCS2026_T7_Critical_Minerals_Salient.csv` contains upstream typos `Leading_source_precent_world` and `Rare earths (compounds and metals)9`.
  8. **Legacy USPTO `taf` `404` & WIPO `403` (NEVER Bypass)**: `uspto.gov/web/offices/ac/ido/oeip/taf/{us_stat,h_counts,cbcby}.htm` and `wipo.int/en/web/ip-facts-and-figures` return `404`, and `wipo.int/.../2025` returns `403`. Use zero-auth FRED `PATENTUSALLTOTAL` (`1992–2020`, `58,694 -> 183,147`) + World Bank WDI `IP.PAT.RESD`/`IP.PAT.NRES` (`1980–2024`, WIPO-sourced).
  9. **`staging.ts:824` YAML Comment Stripping on `updatedCount > 0`**: `writeTableRows()` re-serializes the full YAML file when `updatedCount > 0`, stripping `# Layer 0..6` comments in `data/geopolitics/supply-chokepoints.yaml`. In Tick 2, apply the `5`-node additive `usgs_mineral_*` updates cleanly while preserving all `6` `# Layer` comments verbatim (e.g., surgical block patch on the `5` nodes after inspecting the staged `tables/supply_chokepoints.jsonl` diff, or a dedicated comment-preserving YAML merger — verifying `grep -c '^# Layer' data/geopolitics/supply-chokepoints.yaml === 6` and `0`-diff `metascience-minerals --offline --dry-run`!).
  10. **`epoch-models.ts` `MetascienceTfpSeriesInput` Compatibility**: Adding defaulted fields to `MetascienceTfpSeriesSchema` changes the inferred `z.infer` output type while keeping `z.input` backward-compatible — update `epoch-models.ts` lines `3` and `1121` to `MetascienceTfpSeriesInput` so `bun run typecheck` passes with zero edits to lines `1–10` of `metascience-tfp.jsonl`.

---

## Proposed Changes

### Component 1 — Schemas, Registries & Pipeline (`packages/schema`, `packages/pipeline`)

#### [MODIFY] `packages/schema/src/history.ts`
- Keep all `10` existing `MetascienceTfpSeriesSchema` fields intact and add `13` backward-compatible nullable/defaulted fields:
  - `tfp_level_vs_us: z.number().positive().nullable().default(null)` (PWT 11.0 `ctfp`, `USA = 1.0`)
  - `tfp_basis: z.enum(['pwt_11_0_rtfpna_2021_1']).nullable().default(null)`
  - `bls_us_nonfarm_tfp_index_2017_100: z.number().positive().nullable().default(null)`
  - `fda_cder_nda_approvals: z.number().int().nonnegative().nullable().default(null)`
  - `fda_cder_bla_approvals: z.number().int().nonnegative().nullable().default(null)`
  - `resident_patent_applications: z.number().int().nonnegative().nullable().default(null)`
  - `nonresident_patent_applications: z.number().int().nonnegative().nullable().default(null)`
  - `uspto_utility_patents_granted: z.number().int().nonnegative().nullable().default(null)`
  - `paper_cd_disruptiveness_index: z.number().nullable().default(null)`
  - `cd_index_basis: z.enum(['park_2023_raw_table3_wos_col1', 'park_2023_raw_table3_uspto_col5_uncorrected', 'park_2023_raw_table3_combined_uncorrected']).nullable().default(null)`
  - `rd_source_tag: z.enum(['wb_wdi_uis', 'oecd_msti_v1_3', 'wb_wdi_uis_and_oecd_msti']).nullable().default(null)`
  - `series_scope_notes: z.string().min(1).nullable().default(null)`
  - `secondary_source_ids: z.array(SlugIdSchema).default([])`
- Export `MetascienceTfpSeriesInput = z.input<typeof MetascienceTfpSeriesSchema>`.
- Keep all existing `SupplyChainChokepointSchema` fields (incl. `P7.04` `china_parallel_*`) intact and add `10` backward-compatible nullable/defaulted USGS fields:
  - `usgs_mineral_audit_edition: z.string().min(1).nullable().default(null)` (e.g., `'MCS2026'`)
  - `usgs_mine_top_country_iso2: CountryIso2Schema.nullable().default(null)`
  - `usgs_mine_top_share_pct: z.number().min(0).max(100).nullable().default(null)`
  - `usgs_mine_hhi_0_to_10000: z.number().min(0).max(10000).nullable().default(null)`
  - `usgs_refining_top_country_iso2: CountryIso2Schema.nullable().default(null)`
  - `usgs_refining_top_share_pct: z.number().min(0).max(100).nullable().default(null)`
  - `usgs_refining_hhi_0_to_10000: z.number().min(0).max(10000).nullable().default(null)`
  - `usgs_us_net_import_reliance_label: z.string().min(1).nullable().default(null)`
  - `usgs_mineral_audit_summary: z.string().min(1).nullable().default(null)`
  - `usgs_mineral_source_ids: z.array(SlugIdSchema).default([])`

#### [MODIFY] `packages/schema/src/manifest.ts`
- Keep `DATASET_MANIFEST.length === 59` unchanged.
- In `metascience_tfp`: add `{ field: 'secondary_source_ids', targetTable: 'sources', isArray: true }` to `fks`.
- In `supply_chokepoints`: add `{ field: 'usgs_mineral_source_ids', targetTable: 'sources', isArray: true }` to `fks` and add `'usgs_mineral_audit_summary'` to `searchFields.body`.

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add positive and negative unit tests for extended `MetascienceTfpSeriesSchema` (legacy Epoch input via `MetascienceTfpSeriesInput`, invalid `cd_index_basis`, negative patent/FDA counts) and `SupplyChainChokepointSchema` (`usgs_mine_top_share_pct > 100`, `usgs_mine_hhi_0_to_10000 > 10000`, defaulted `null`/`[]`), confirming `DATASET_MANIFEST.length === 59`.

#### [MODIFY] `packages/pipeline/src/adapters/epoch-models.ts`
- Switch `MetascienceTfpSeries` import/type annotation (lines `3` and `1121`) strictly to `MetascienceTfpSeriesInput`. Zero behavioral changes.

#### [NEW] `packages/pipeline/src/adapters/metascience-minerals.ts`
- Export deterministic pure helpers for unit testing:
  - `REQUIRED_METASCIENCE_CODES_25` (`23` sovereign ISO-2 + `'EU'` + `'GLOBAL'`) and `USGS_AUDITED_SPOF_IDS_5` (`ndfeb-rare-earth-magnets`, `gallium-germanium`, `copper-supply`, `spruce-pine-quartz`, `japan-wafers-photoresists`)
  - `parsePwt110TfpSheet(rows)` (maps `countrycode` ISO-3 -> ISO-2, extracts `1950–2023` `rtfpna` & `ctfp`)
  - `parseBlsTfpMachineReadable(grid)` (extracts `XG` Private nonfarm business `Total factor productivity` `Index (2017=100)` `1948–2025`)
  - `parseFdaNmeXlsx(rows)` (handles double-space `"Proprietary  Name"`, counts `total`/`NDA`/`BLA` per `Approval Year` `1985–2025`)
  - `parseFdaNovelHtmlCount(html, year)` (extracts `table0 tbody tr` row count — verifying `2025 === 46` and parsing live `2026` total `61`)
  - `parseParkTable3CdSeries(html)` (extracts `Constant + beta_year` from LaTeXML Table 3 Col `(1)` WoS `1950–2010` and Col `(5)` USPTO `1980–2010`, clamping negative rounding cleanly only where Table 3 prints `-0.27` vs. `0.28`)
  - `parseWorldBankIndicator(jsonText)` (extracts `GB.XPD.RSDV.GD.ZS`, `SP.POP.SCIE.RD.P6`, `IP.PAT.RESD`, `IP.PAT.NRES`, mapping `EUU -> EU`, `WLD -> GLOBAL`)
  - `parseOecdMstiTwn(csvText)` (extracts `TWN` R&D `% GDP` and researchers per million / FTE metric verified verbatim from Tick 2 cached CSV — skipping any unit mismatch rather than guessing!)
  - `parseFredCsvSeries(csvText)` (reuses `PATENTUSALLTOTAL` `1992–2020`, cross-checks `RTFPNAUSA632NRUG` & `OPHNFB`)
  - `parseUsgsCommoditiesWindows1252(bytes)` (decodes via `new TextDecoder('windows-1252')`, asserts `0` `U+FFFD`, strips commas/footnotes/non-numeric sentinels `'—'`, `'NA'`, `'W'`, `'s'`)
  - `computeMineralConcentrationStats(rows, commodity, detailMatch, year)` (returns top country ISO-2, `topSharePct` using `denom = Math.max(worldTotal, namedCountrySum)`, lower-bound named-country `hhi0to10000 = SUM_{c != 'Other countries'} (100 * q_c / denom)^2`, `otherResidualPct`, and `namedSumOverWorldFlag`)
  - `composeMetascienceAndMinerals(inputs)` -> emits deterministic `record_id: 'meta-<iso2_lower>-<year>'` rows (`~1,700–1,820` dense rows, omitting all-null entity-years) + updates **only** the `10` additive `usgs_mineral_*` fields on the `5` existing `supply_chokepoints` rows loaded from `data/geopolitics/supply-chokepoints.yaml` (leaving the other `14` nodes and every existing field byte-untouched!).
- Implement `metascienceMineralsAdapter: SyncAdapter` (`id: 'metascience-minerals'`, `providerId: 'penn-world-table'`, `ring: '3'`, `paperId: 'paper_4'`, `requiredEnvVars: []`):
  - Cache `16–18` live `HTTP 200` artifacts under `.cache/raw/metascience-minerals/<YYYY-MM-DD>/` (`timeoutMs: 90_000`, `redirect: 'follow'`, zero WAF bypasses):
    1. PWT 11.0 `pwt110.xlsx` (`dataverse.nl/api/access/datafile/554105`)
    2. PWT 11.0 `doi:10.34894/FABVLR` landing / metadata (`dataverse.nl/api/datasets/:persistentId/?persistentId=doi:10.34894/FABVLR`)
    3. BLS `total-factor-productivity-major-sectors-historical.xlsx`
    4. FRED `RTFPNAUSA632NRUG` CSV (triangulation)
    5. FRED `OPHNFB` CSV (labor productivity cross-check)
    6. FRED `PATENTUSALLTOTAL` CSV (`1992–2020`)
    7. World Bank `GB.XPD.RSDV.GD.ZS` JSON (`1980:2025`)
    8. World Bank `SP.POP.SCIE.RD.P6` JSON (`1980:2025`)
    9. World Bank `IP.PAT.RESD` JSON (`1980:2025`)
    10. World Bank `IP.PAT.NRES` JSON (`1980:2025`)
    11. OECD MSTI `DSD_MSTI@DF_MSTI,1.3` `TWN` CSV
    12. FDA `1985–2025` Compilation XLSX (`fda.gov/media/177921/download?attachment`)
    13. FDA `novel-drug-approvals-2025` HTML (cross-check) & `novel-drug-approvals-2026` HTML (`61` approvals)
    14. `arXiv:2106.11184` HTML (Park, Leahey & Funk *Nature* 2023 Table 3)
    15. `arXiv:2306.10774` HTML (Macher, Rutzer & Weder *Research Policy* 2024) + `arXiv:2402.14583` HTML & `arXiv:2612.11597` HTML (Holst et al. 2024/2026) + `arXiv:2406.15311` HTML (Petersen et al. 2024) + `arXiv:2603.17881` HTML (Macher et al. 2026)
    16. OpenAlex `W2750722266` (Bloom et al. *AER* 2020) & `W2028279608` (Scannell et al. 2012 Eroom's Law) — note check `0` collisions & real HTTP-`200` SHA-256!
    17. USGS `MCS2026_Commodities_Data.csv`, `MCS2026_T7_Critical_Minerals_Salient.csv`, `MCS2026_Fig2_Net_Import_Reliance.csv`, `MCS2026_T4_Country_Export_Control.csv` (`doi:10.5066/P1WKQ63T`, ScienceBase `696a75d5d4be0228872d3bf8`).
  - Record `1` `PrismaScreeningLog` (`paper_id: 'paper_4'`, documenting entities/years scanned, `TWN` backfill, Springer `503`/WIPO `403`/USPTO `404` exclusions, Windows-1252 decoding, Gallium denominator correction, and CD-index bias papers).

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Register and export `metascienceMineralsAdapter` as Adapter **#55** in `ADAPTER_REGISTRY`.
- Add polite provider rate limits (`'metascience-minerals'`, `'penn-world-table'`, `'dataverse-nl'`, `'fda-gov'`, `'usgs-sciencebase'`, `'bls-gov'`, `'oecd-msti'`).

#### [NEW] `packages/pipeline/test/metascience-minerals.test.ts`
- Deterministic unit tests covering:
  1. Windows-1252 decoding (`0` `U+FFFD` on `0x97` em-dash bytes).
  2. `computeMineralConcentrationStats()` Gallium guard (`900,000 + 6,000 + 3,000` vs. rounded `900,000` -> `99.01%`, HHI `9,803`, never `> 100%`) and `Other countries` lower-bound residual.
  3. `parseParkTable3CdSeries()` `Constant + beta_year` extraction and uncorrected `cd_index_basis` tagging.
  4. `parseFdaNmeXlsx()` double-space `"Proprietary  Name"`, mixed serial/string dates, `2025 === 46` (`34` NDA + `12` BLA), and `parseFdaNovelHtmlCount()`.
  5. Zero-splice isolation (`tfp_index` strictly `<= 2023`, `bls_us_nonfarm_tfp_index_2017_100` strictly `US`).
  6. Zero `canonical_url` collisions across all `src-p705-*` URLs vs. canonical `data/observations/sources.jsonl`.
  7. `0`-diff offline replay of `metascience-minerals` against mocked cached responses.

---

### Component 2 — Validation, SQLite Views & CLI (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Add **Pass `4bb`** enforcing `P7.05` invariants:
  1. `metascience_tfp`: unique `record_id`, unique `(country_iso2, year)` within each prefix (`meta-*` vs. `epoch-acad-share-*`), `>= 1,600` rows, all `25` required entities present, `1950 <= year <= 2026`, zero all-null metric rows, and all `10` legacy `epoch-acad-share-global-2017..2026` rows intact.
  2. Zero-splice & domain guards: `tfp_index` strictly `<= 2023` with `tfp_basis === 'pwt_11_0_rtfpna_2021_1'` and `US 2021` within `[0.999, 1.001]`; `bls_us_nonfarm_tfp_index_2017_100` strictly on `US` with `2017` within `[99.9, 100.1]`; FDA `1985–2025` `nda + bla === total`, `US 2025 === 46`, `US 2026 >= 50` with null NDA/BLA; non-null `cd_index_basis` whenever `patent_cd_disruptiveness_index` or `paper_cd_disruptiveness_index` is non-null.
  3. USGS `supply_chokepoints` guard on the `5` audited mineral nodes (`ndfeb-rare-earth-magnets`, `gallium-germanium`, `copper-supply`, `spruce-pine-quartz`, `japan-wafers-photoresists`): `usgs_mineral_audit_edition === 'MCS2026'`, non-null share in `[0, 100]` & HHI in `[0, 10000]`, `>= 1` `usgs_mineral_source_ids` all prefixed `src-p705-`, zero `U+FFFD` in `usgs_mineral_audit_summary`.
  4. `src-p705-*` provenance hygiene: `>= 15` rows, `0` duplicate URLs globally, `0` bare-root URLs (`pathname === '/'`), `metadata_only` (or permissive snapshot), valid lowercase 64-hex `content_sha256`, and `0` synthetic JSON-metadata SHA-256 hashes.
  5. Dossier lock (`content/macro/metascience-tfp-and-critical-minerals-1950-2026.md`: exists, `>= 2,000` B, zero `U+FFFD`/control chars/bash-`$` corruption) + Finding `#87` (`step_id === 'P7.05'`) `src-p705-*` isolation & non-empty `counter_evidence_and_limits`/`falsification_trigger`.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Append **SQLite View `#65 v_metascience_tfp_and_minerals`** (`64 -> 65` SQL views / `65 -> 66` JSON exports including `summary.json`):
  - Coalesces `metascience_tfp` by `GROUP BY country_iso2, year` using `MAX(...)` across `meta-*` and `epoch-acad-share-*` so `('GLOBAL', 2017..2024)` joins PWT/WB/FDA/CD-index/academic-share cleanly into **unique `(country_iso2, year)` rows** with zero `append_only` mutation!
  - Computes `era_metascience_tag` (`'1950_1973_golden_age'`, `'1974_1995_solow_computer_lag'`, `'1996_2007_ict_boom'`, `'2008_2019_great_slowdown'`, `'2020_2026_ai_transition'`), joins `sources` primary URL/SHA, and attaches `us_total_fda_1985_2026` check / `usgs_audited_spof_count` (`5`) without adding any synthetic cross-country grand-mean row.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(65)` -> **`66`** (line `142`), assert `v_metascience_tfp_and_minerals.json` exists with `>= 1,600` unique `(country_iso2, year)` rows, `25` distinct entities, `US 2025` FDA `46`, `US 2026 >= 50`, and `GLOBAL 2017..2026` academic share preserved.
- Add **`6` negative unit tests** for **Pass `4bb`**: (a) missing required entity or PWT `year = 2024` splice, (b) `FDA 2025` `nda + bla !== total`, (c) non-null `patent_cd_disruptiveness_index` with `cd_index_basis: null`, (d) `usgs_mine_top_share_pct = 101.2` (`> 100%` Gallium rounding bug), (e) `usgs_mineral_source_ids` citing non-`src-p705-*` ID, and (f) `P7.05` finding citing non-`src-p705-*` source or missing `falsification_trigger`.

---

### Component 3 — Canonical Data, Dossier & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/providers.yaml`
- Update `caveats` for `penn-world-table` (`PWT 11.0`, Dataverse `554105`, `2021=1.0`, `1950–2023`, paired with BLS `XG` `2017=100` `1948–2025`) and `usgs-minerals` (`MCS 2026 Data Release doi:10.5066/P1WKQ63T`, `windows-1252` decoding, `T7` typos, Gallium rounding, `Rare Earths (Heavy)`), preserving all YAML comments.

#### [MODIFY] `data/history/metascience-tfp.jsonl`, `data/geopolitics/supply-chokepoints.yaml`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Populate via `bun run sync metascience-minerals && bun run merge <run-id> --apply` (preserving all `6` `# Layer 0..6` YAML comments in `supply-chokepoints.yaml` by restoring/merging the 5-node additive `usgs_mineral_*` blocks cleanly if `staging.ts` re-serializes YAML!).
- Expected counts: `metascience_tfp: 10 -> ~1,710–1,830`, `sources: 2,339 -> ~2,355–2,357` (`dup_urls = 4` exact), `prisma_logs: 145 -> 146`, `supply_chokepoints: 19` (`5` nodes refreshed with `usgs_mineral_*`).

#### [NEW] `content/macro/metascience-tfp-and-critical-minerals-1950-2026.md`
- Concise, SQLite-anchored monograph covering:
  1. Long-durée TFP regimes (`PWT 11.0` `1950–2023` across `US, CN, DE, JP, KR, GB, FR, IN, TW, EU` + `BLS XG` `1948–2025` CAGRs: `1.9% -> 0.4% -> 0.9% -> 1.3% -> 0.6% -> 1.1%`).
  2. R&D inputs vs. outputs (`WB WDI`/`OECD MSTI` `R&D % GDP`, researchers/million, `IP.PAT.RESD`/`NRES`, FRED `PATENTUSALLTOTAL`, `FDA CDER` `1985–2026` NDA/BLA + `2026=61` peak, and Epoch academic frontier share collapse `34.55% -> 0%`).
  3. Raw `Park et al. 2023` Table 3 `CD5` trajectories vs. `2023–2026` measurement-bias replication audits (`Macher`, `Holst`, `Petersen`).
  4. USGS `MCS 2026` 5-node critical-mineral concentration & lower-bound HHI table (separating mine vs. refining, incl. Gallium `99.01%`/HHI `9,803`, Copper `23.0%` mine vs. `48.3%` CN refining, REO `69.2%` mine vs. `~90%` NdFeB magnet refining, Helium `US 81M m³` net exporter).
  5. **4 Steelmanned Counter-Evidence Pillars** (CD-index measurement bias; GPT J-Curve & `2019–2025` BLS rebound; FDA `2026` all-time peak `61` approvals & modality mix; mineral diversification/scrap/substitution headroom) + bidirectional `2027–2035` falsification criteria.

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append Paper X Finding **#87** (`find-metascience-rd-productivity-paradox-cd-measurement-bias-and-mineral-refining-hhi-1950-2026`, `step_id: 'P7.05'`, `finding_kind: 'cross_ring_paradox'`, `rings: ['3', '1A', '2', '4']`, `paper_ids: ['paper_4', 'paper_1', 'paper_3', 'paper_5']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, citing strictly `src-p705-*`).
- Update `ATTRIBUTION.md` with PWT 11.0, BLS TFP, FRED `RTFPNAUSA632NRUG`/`OPHNFB`/`PATENTUSALLTOTAL`, WB WDI R&D/researchers/patents, OECD MSTI `v1.3`, FDA CDER Compilation/2025/2026, `arXiv:2106.11184`/`2306.10774`/`2402.14583`/`2406.15311`/`2603.17881`/`2612.11597`, OpenAlex `W2750722266`/`W2028279608`, and USGS `MCS 2026 Data Release`.
- Append `P7.05` upstream quirks to `AGENTS.md` §6.
- Mark **`P7.05`** `[x]` with date and empirical summary in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT country_iso2, COUNT(*) AS n, MIN(year) AS min_y, MAX(year) AS max_y, SUM(CASE WHEN tfp_index IS NOT NULL THEN 1 ELSE 0 END) AS n_pwt, SUM(CASE WHEN rd_spend_pct_gdp IS NOT NULL THEN 1 ELSE 0 END) AS n_rd, SUM(CASE WHEN resident_patent_applications IS NOT NULL THEN 1 ELSE 0 END) AS n_pat, SUM(CASE WHEN novel_fda_nme_approvals IS NOT NULL THEN 1 ELSE 0 END) AS n_fda, SUM(CASE WHEN academic_share_of_frontier_ai_pct IS NOT NULL THEN 1 ELSE 0 END) AS n_acad FROM v_metascience_tfp_and_minerals GROUP BY country_iso2 ORDER BY country_iso2"`
   - `bun run query "SELECT year, bls_us_nonfarm_tfp_index_2017_100, tfp_index, novel_fda_nme_approvals, fda_cder_nda_approvals, fda_cder_bla_approvals, uspto_utility_patents_granted, patent_cd_disruptiveness_index, cd_index_basis FROM v_metascience_tfp_and_minerals WHERE country_iso2 = 'US' AND year IN (1950, 1973, 1990, 2000, 2007, 2010, 2017, 2018, 2019, 2020, 2021, 2023, 2024, 2025, 2026) ORDER BY year"`
   - `bun run query "SELECT year, academic_share_of_frontier_ai_pct, industry_academic_collab_share_pct, paper_cd_disruptiveness_index, rd_spend_pct_gdp, resident_patent_applications FROM v_metascience_tfp_and_minerals WHERE country_iso2 = 'GLOBAL' AND year >= 2010 ORDER BY year"`
   - `bun run query "SELECT id, usgs_mineral_audit_edition, usgs_mine_top_country_iso2, usgs_mine_top_share_pct, usgs_mine_hhi_0_to_10000, usgs_refining_top_country_iso2, usgs_refining_top_share_pct, usgs_refining_hhi_0_to_10000, usgs_us_net_import_reliance_label FROM supply_chokepoints WHERE usgs_mineral_audit_edition IS NOT NULL ORDER BY id"`
   - `bun run query "SELECT COUNT(*) AS n_sources, COUNT(*) - COUNT(DISTINCT canonical_url) AS dup_urls FROM sources"`
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Verify PWT 11.0 `USA` `rtfpna` vs. FRED `RTFPNAUSA632NRUG` (`0.000000` diff), FDA XLSX `2025` vs. HTML `2025` (`46 === 46`), and USGS CSV `2025` shares vs. `P4.08` PDF figures.
   - Stress-test declining-science and Solow-Paradox claims against all 4 counter-evidence pillars (Macher/Holst/Petersen CD-index audits, BLS `2019–2025 +1.1%/yr` rebound, FDA `2026` `61`-approval peak, and mineral recycling/substitution headroom).

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Cross-Phase Regression Tests**:
   - `bun test packages/schema/test/schema.test.ts packages/pipeline/test/metascience-minerals.test.ts packages/cli/test/pipeline.test.ts packages/cli/test/phase4-inventory.test.ts packages/cli/test/phase5-inventory.test.ts packages/cli/test/phase6-inventory.test.ts`
   - `bun run sync metascience-minerals --offline --dry-run` (`0` diffs / `0` conflicts)
   - `bun run sync epoch-models --offline --dry-run && bun run sync phase4-cards --offline --dry-run && bun run sync phase5-cards --offline --dry-run` (`0` diffs / `0` file drift)
   - `grep -c '^# Layer' data/geopolitics/supply-chokepoints.yaml` (must output `6`)
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P7.05): ingest PWT 11.0 TFP, BLS TFP, FDA NMEs, USPTO/CD-index & USGS MCS 2026 minerals" --branch auto/phases-4-8 --mode implement --unit phase_7_step_05 --step P7.05 --json`.
