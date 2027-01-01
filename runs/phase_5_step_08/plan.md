# Implementation Plan — `P5.08` (Synthesize Dual-Front Automation Shock: White-Collar Cognitive Agents + Blue-Collar Physical Robotics → Unemployment & Fiscal Equilibrium)

## Goal Description
Couple **white-collar cognitive automation displacement (`P4.23`)** with **blue-collar physical repetitive-workspace replacement (`P5.07`)**, **6-economy comparative labor baselines (`P5.04`)**, and **causal robot-employment econometrics (`P5.06`)** to evaluate:
1. Economy-wide **`U-3` and native broad-slack trajectories (`2030` / `2035` / `2040`)** across `US`, `CN`, `EU`, `DE`, `JP`, and `KR` (both unconstrained and Layer-6 SPOF supply-capped at `1.5×` global IFR capacity).
2. **Reallocation dead-ends ("Pincer Compression")** when entry-level white-collar roles and routine manual jobs compress simultaneously, forcing displaced workers toward licensed/high-Moravec Baumol sinks (`eldercare_support`, `construction_trades`, skilled care).
3. **Working-age demographic shortage offsets (`2025–2040`)** contrasting `USA` (`+1.98%`, zero demographic cushion) against `EUU` (`-10.38%`), `DEU` (`-11.09%`), `CHN` (`-13.23%`), `JPN` (`-16.49%`), and `KOR` (`-20.95%`), plus China's youth-cohort mismatch (`15–24` ILO `15.73%`).
4. **OECD labor-tax fiscal cliffs & partial CIT recapture** pairing OECD `DSD_REV_COMP_OECD@DF_RSOECD` `2022` `S13` tax-composition shares (`USA`/`DEU`/`JPN`/`KOR`) and U.S. Treasury MTS Table 4 (`84.14%–86.19%` federal) with `2025–2040` aging contributor shrinkage and `P4.21`'s `$1,014.01B–$1,861.98B/yr` AI CapEx revenue hurdle.

**`ROADMAP.md` Completion Gate**:
- `content/robotics/dual-front-unemployment-synthesis.md` (9-section SQLite- & `analyze:dual-front`-anchored monograph with Academic Non-Investment-Advice Notice, zero Brier probabilities deferred to `P5.09`, symmetric steelmanned counter-evidence, and bidirectional `2027–2030` falsification triggers).
- `data/registries/blockers.yaml` (`blk/macro-demand-fiscal-shock` enriched with dual-front cognitive + physical + demographic + OECD fiscal indicators & triggers, calibrated at **`3/5`**, preserving all `22` Phase 4 `source_ids` byte-for-byte untouched for Domain-K lock).
- `packages/cli/src/dual-front-equilibrium.ts` (`bun run analyze:dual-front [--json]` + tests), SQLite View **`#56 v_dual_front_exposure_summary`** (`56` SQL views / `57` JSON exports), Validator **Pass `4an`** (+ negative tests), `4–5` SHA-verified `src-p508-*` primary sources (`dup_urls = 4`, `prisma_logs: 119 -> 120`), Paper VIII **Finding `#75`** (Ring 2B sources only), and `bun run ci` exits `0` with `phase4-inventory` locked at `0 / 7,856` and `ring1b-inventory` locked at `0 / 1,312`.

---

## Locked Decisions From `grill.md`
- **`P5.08-Q1` (Reproducible Dual-Front Equilibrium Engine & SQLite View `#56`)**: Ship zero-dependency deterministic TypeScript engine `packages/cli/src/dual-front-equilibrium.ts` (`bun run analyze:dual-front [--json]` in `packages/cli/src/index.ts` & `package.json`, + `packages/cli/test/dual-front-equilibrium.test.ts`) paired with read-only SQLite View `#56 v_dual_front_exposure_summary` (`packages/cli/src/db-builder.ts`, updating `packages/cli/test/pipeline.test.ts` `56 -> 57`), keeping `DATASET_MANIFEST.length === 55`, zero Zod schema churn, `occupation_exposure` (`64`), `macro_labor_series`, `demographics-fiscal.jsonl` (`0`, `P7.02`), `forecasts.jsonl` (`56`, `P5.09`), `ADAPTER_REGISTRY` (`49`), and `analysis/robotics_labor.py` (`P7.13`) untouched. View `#56` emits `9` strictly non-pooled per-sector rows (zero cross-sector pooled grand mean).
- **`P5.08-Q2` (Live Zero-Auth Demographic & OECD `DF_RSOECD` Provenance)**: Keep `data/history/demographics-fiscal.jsonl` strictly at `0` rows (`P7.02` boundary) and `ADAPTER_REGISTRY` at `49`. Live-fetch & SHA-256-cache under `.cache/raw/dual-front/<YYYY-MM-DD>/` **`4–5` `HTTP 200` `metadata_only` `src-p508-*` primary sources** (`dup_urls = 4`, zero WAF bypass): World Bank `source=40` `SP.POP.1564.TO` `2025–2040` (`src-p508-wb-pop-1564-proj-2025-2040`, `CC-BY-4.0`), World Bank WDI `SP.POP.DPND.OL` `2015–2025` (`src-p508-wb-old-age-dep-2015-2025`, `CC-BY-4.0`), OECD SDMX `DSD_REV_COMP_OECD@DF_RSOECD` `2022` `S13` (`src-p508-oecd-rev-comp-s13-2022`, `All-Rights-Reserved-Metadata-Only`), and `1–2` OpenAlex CC0 reallocation/aging papers (`Autor & Dorn 2013 AER` `src-p508-autor-dorn-2013-aer`; `Acemoglu & Restrepo 2022 REStud` `src-p508-acemoglu-restrepo-2022-restud`). Emit `1` `PrismaScreeningLog` (`119 -> 120`, `paper_id: 'paper_6'`).
- **`P5.08-Q3` (Coupled Dual-Front Stock-Flow, Pincer & 6-Economy Math)**: Closed-form `E5_STRUCTURAL_ESTIMATE` model (zero subjective Brier odds — deferred to `P5.09`; `pooledCrossCountryMean: null`, `pooledCrossSectorMean: null`) enforcing `5` invariants: (1) inclusion-exclusion `g_dual = g_cog + g_phys - g_cog * g_phys` across cognitive (`2/5/8%`, `5/14/22%`, `10/25/38%` over `2030/2035/2040`) and `P5.07` physical S-curves (both unconstrained and Layer-6 SPOF supply-capped at `1.5×` global IFR capacity); (2) pincer reallocation drop `rho_base 0.70–0.85 -> rho_dual 0.35–0.55` when entry-level cognitive and routine manual sinks compress simultaneously; (3) non-pooled `US/CN/EU/DE/JP/KR` trajectories anchored to live `P5.04` `2026` baselines keeping native slack metrics isolated (`U-6`, `SLACK`, `LU2`, `CN 15–24`); (4) World Bank `source=40` demographic offset (`USA +1.98%` vs. `EUU -10.38%`, `DEU -11.09%`, `CHN -13.23%`, `JPN -16.49%`, `KOR -20.95%` by `2040`) + `P5.06` institutional pass-through; and (5) `U-3` vs. hidden slack/LFPR split (`phi_u3 ∈ [0.50, 0.65]`) across `3` scenarios (`S1_Reinstatement_Demographic_Absorption`, `S2_Central_Jagged_Pincer`, `S3_Severe_Dual_Front_Shock`).
- **`P5.08-Q4` (Wage-Bill Compression & OECD Labor-vs-CIT Fiscal Cliff)**: Extend `P4.23`'s Kaleckian MPC & dual-tier fiscal framework across `USA`/`DEU`/`JPN`/`KOR` (`DF_RSOECD` `2022` `S13` + Treasury MTS `84.14%–86.19%`): dual-front `d_sL ∈ {-2.0, -4.5, -8.5 pp}` anchored to `occupation_exposure`'s `$3,175.69B` physical loaded wage bill (`19.30%` of U.S. `COE`; `$103.84B`/`$451.52B`/`$750.42B` gross mid displaced physical wages in `2030`/`2035`/`2040`), net fiscal shock with partial CIT recapture `dR/R = tau_labor,c * (d_sL / sL0) + tau_CIT,c * (-d_sL / (1 - sL0))`, aging contributor-base squeeze (`-11.09%` DE / `-16.49%` JP / `-20.95%` KR), Kaleckian `dC_dual` vs. `P4.21`'s `$1,014.01B–$1,861.98B/yr` AI hurdle, and `4` neutral fiscal-redesign channels.
- **`P5.08-Q5` (`blk/macro-demand-fiscal-shock` `3/5` & Phase 4 Lock, Pass `4an`, 9-Section Dossier & Finding `#75`)**: Preserve `blk/macro-demand-fiscal-shock` at `current_severity_1_5: 3` and keep its `22` Phase 4 `source_ids` byte-for-byte untouched (prose/indicators/triggers enriched so `phase4-inventory` Domain K stays `0 / 7,856` and `phase4-cards`/`ring1b-cards` stay `0`-diff); enrich `mech-dual-front-displacement-fiscal-contraction` prose only; add Validator Pass `4an` (+ negative tests); author 9-section `content/robotics/dual-front-unemployment-synthesis.md`; append Paper VIII Finding `#75` (`find-dual-front-automation-pincer-demographic-divergence-and-oecd-labor-tax-cliff-2026`, `E5_STRUCTURAL_ESTIMATE`, strictly Ring 2B `source_ids` only — ZERO Phase 3/4 IDs); update `ATTRIBUTION.md`, `AGENTS.md` §5/§6, and mark `P5.08` `[x]` in `ROADMAP.md`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Academic Non-Investment-Advice Notice**: Prominent disclaimer in both `bun run analyze:dual-front` stdout and `content/robotics/dual-front-unemployment-synthesis.md` stating all unemployment/fiscal equilibrium simulations are strictly academic economic research, not investment, policy, or trading advice.
  - **Strict `E1` vs. `E5_STRUCTURAL_ESTIMATE` & Zero Brier Odds**: Live SQLite series carry `E1_DISCLOSED_EXACT` (except ILO modelled rows, `E5`); every dual-front scenario, pincer parameter, and fiscal projection carries `E5_STRUCTURAL_ESTIMATE`. Assign **zero** subjective Brier probabilities in `P5.08` (`forecasts.jsonl` remains **`56`** until `P5.09`).
  - **Strict Anti-Pooling & Non-Conflation**: Never compute or print a cross-sector pooled grand mean or cross-country pooled unemployment/slack mean (`pooledCrossCountryMean: null`, `pooledCrossSectorMean: null`). Never equate U.S. `U-6`, EU/DE `SLACK`, and ILO `LU2`; never splice China `25+` onto `25–54` EPOP.
  - **Zero Synthetic SHAs & Non-Bypass Rule**: Every new `src-p508-*` source must be `HTTP 200`, `storage_mode: 'metadata_only'`, real SHA-256 of bytes cached under `.cache/raw/dual-front/<YYYY-MM-DD>/`, dedicated non-duplicate `canonical_url` (`dup_urls = 4` unchanged). Never bypass Cloudflare, CAPTCHAs, or paywalls.
  - **Critical Phase 3/4 Lock Isolation**: `packages/cli/src/phase4-inventory.ts:967` enforces `srcIds.every((id) => allLocalOkSourceIds.has(id))` across all `13` blockers, `phase4-cards.ts:383` indexes `blockers` and `cross_ring_mechanisms` into Phase 4 digests, and `ring1b-cards.ts:425-434` scans `synthesis_findings` and `cross_ring_mechanisms`. Therefore: keep `blk/macro-demand-fiscal-shock`'s `22` existing `source_ids` byte-for-byte untouched, enrich `mech-dual-front-displacement-fiscal-contraction` prose only, and use strictly Ring 2B `source_ids` on Finding `#75` (`ZERO` Phase 3 or Phase 4 `source_ids`).
  - **Strict Step Boundary**: Zero edits to `data/history/demographics-fiscal.jsonl` (`0`, owned by `P7.02`), `data/audits/forecasts.jsonl` (`56`, owned by `P5.09`), `data/robotics/occupation-exposure.jsonl` (`64`), `data/macro/macro-labor-series.jsonl`, or `analysis/robotics_labor.py` (`P7.13`).
- **Verified Live API & Schema Quirks (`2026-12-27`)**:
  1. **World Bank `source=40` (`SP.POP.1564.TO?source=40&date=2025:2040&format=json&per_page=200`)**: Live `HTTP 200` `CC-BY-4.0`, `total: 96`, `lastupdated: 2026-07-01` (exact `2025–2040` working-age `15–64` projections for `USA;CHN;EUU;DEU;JPN;KOR`). WDI `SP.POP.DPND.OL?date=2015:2025&format=json&per_page=100` serves `total: 66`, `lastupdated: 2026-12-16`.
  2. **OECD SDMX `DSD_REV_COMP_OECD@DF_RSOECD` `1.0`**: Requires a **7-dimension key** (`REF_AREA.MEASURE.SECTOR.STANDARD_REVENUE.CTRY_SPECIFIC_REVENUE.UNIT_MEASURE.FREQ`), e.g. `USA+DEU+JPN+KOR.TAX_REV.S13._T+T_1100+T_1200+T_2000+T_3000+T_5111._T.PT_B1GQ+PT_OTR_SECTOR.A?startPeriod=2022&endPeriod=2022&format=csvfile`. `2023–2025` returns `NoRecordsFound` on v1.0, and `OAVG`/`OECD_AVG` is omitted in that key filter. Verify `JPN` `T_2000` / `_T` rows explicitly when caching in Tick 2 (fall back honestly if `JPN` omits a sub-code; zero imputed values).
  3. **SQLite Column Name**: `occupation_exposure` employment column is **`employment_thousands`** (not `us_employment_k` or `us_employment_thousands`).
  4. **Code Style & YAML Preservation**: `strict: true`, `noUncheckedIndexedAccess: true`, `verbatimModuleSyntax: true`, `noExplicitAny: error`, no semicolons, single quotes, no trailing commas, `import type`, `node:` prefix. Preserve all YAML comments in `data/registries/blockers.yaml` and `data/synthesis/mechanisms.yaml`.

---

## Proposed Changes

### Component 1 — SQLite View `#56`, Validator Pass `4an`, Equilibrium Engine & Tests (`packages/cli`, `package.json`)

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Leave all `55` existing SQL views byte-for-byte untouched.
- Append SQLite View **`#56 v_dual_front_exposure_summary`** (`56` SQL views / `57` JSON exports), grouped strictly by `sector_group` (`9` rows, **zero cross-sector pooled grand mean**):
  - `sector_group`, `soc_count`, `sector_emp_k`
  - `loaded_wage_bill_usd_b` (`ROUND(SUM(employment_thousands * fully_loaded_annual_wage_usd) / 1e6, 2)`)
  - `pct_of_us_coe_2026q3` (divided by latest `COE` from `v_macro_capex_and_labor_share` `WHERE period = (SELECT MAX(period) FROM v_macro_capex_and_labor_share WHERE coe_usd_b IS NOT NULL)`)
  - `wtd_cognitive_exposure`, `wtd_eloundou_beta`, `wtd_physical_exposure`, `wtd_moravec_barrier`
  - `dual_exposed_soc_count` (`cognitive_automation_exposure_0_1 >= 0.30 AND physical_repetitive_exposure_0_1 >= 0.25`)
  - `dual_exposed_emp_k`
  - `gross_phys_displaced_wb_2030_mid_usd_b`, `gross_phys_displaced_wb_2035_mid_usd_b`, `gross_phys_displaced_wb_2040_mid_usd_b`
  - `tco_model_evidence_tier`
  - Ordered by `gross_phys_displaced_wb_2035_mid_usd_b DESC, sector_group ASC`.

#### [MODIFY] `packages/cli/src/validator.ts`
- Append **Pass `4an`** right after Pass `4am` (safely gated on `hasP507TcoModeledRows` and `blk/macro-demand-fiscal-shock` tracking-indicator count `>= 6`, keeping minimal unit-test fixtures green), enforcing `3` invariants:
  1. **Dual-Front Blocker Rigor (`blk/macro-demand-fiscal-shock`)**: `tracking_indicators.length >= 6`, deduplicated non-empty `source_ids`, non-empty `bull_falsification_trigger` and `bear_confirmation_trigger` (rejecting empty or duplicate-citation edits).
  2. **Zero `src-p508-*` URL Collisions & SHA Hygiene**: no `src-p508-*` source shares a `canonical_url` with any other source row, and every `src-p508-*` row carries a valid lowercase 64-hex `content_sha256` (since all selected sources are live `HTTP 200`).
  3. **Dual-Front Exposure Completeness**: every `occupation_exposure` row (`64/64`) has non-null `cognitive_automation_exposure_0_1`, `physical_repetitive_exposure_0_1`, and `fully_loaded_annual_wage_usd`.

#### [NEW] `packages/cli/src/dual-front-equilibrium.ts`
- Zero external dependencies (`Database` from `bun:sqlite`, `existsSync` / `readFileSync` from `node:fs`), reusing live SQLite views and pure closed-form functions:
  - `ACADEMIC_DISCLAIMER_DUAL_FRONT`
  - `WORLD_BANK_DEMOGRAPHIC_ANCHORS_2025_2040` (exact verified `SP.POP.1564.TO` `source=40` `2025/2030/2035/2040` values + `SP.POP.DPND.OL` `2015/2025`, cross-checked against cached JSON files in `.cache/raw/dual-front/` if present)
  - `OECD_S13_TAX_PROFILES_2022` (exact verified `DSD_REV_COMP_OECD@DF_RSOECD` `2022` `S13` shares for `USA`, `DEU`, `JPN`, `KOR` + U.S. Treasury MTS Table 4 federal memo `84.14%–86.19%`)
  - `computeInclusionExclusionDisplacement(gCog, gPhys)`: returns `gCog + gPhys - gCog * gPhys`, strictly bounded in `[0, 1]` and `<= gCog + gPhys`.
  - `computePincerReallocationRate(rhoBase, lambdaPincer, gCogEntry, gPhysSink, sinkThreshold)`: smoothly reduces effective reabsorption rate `rho_dual` when entry-level cognitive AND routine manual sinks compress simultaneously, floored cleanly in `[0.20, rhoBase]`.
  - `computeSixEconomyDualFrontTrajectories(baselines, demographicDeltas, params)`: non-pooled `US`, `CN`, `EU`, `DE`, `JP`, `KR` trajectories for `2030`, `2035`, `2040` across `S1_Reinstatement_Demographic_Absorption`, `S2_Central_Jagged_Pincer`, and `S3_Severe_Dual_Front_Shock`, reporting **both** unconstrained and Layer-6 SPOF supply-capped (`1.5×` IFR 2025 flow ceiling) paths, splitting net shock into `deltaU3Pp` vs. native hidden slack / LFPR (`U-6` for `US`, `SLACK` for `EU`/`DE`, `LU2` for `JP`/`KR`/`CN`, separate `CN 15–24` cohort stress).
  - `computeOecdFiscalCliffMatrix(taxProfiles, laborShareShocks, demographicDeltas, gdpUsdB, hurdleLowUsdB, hurdleHighUsdB)`: computes country-specific narrow labor-tax loss, partial CIT recapture (`dR/R = tau_labor * (d_sL / sL0) + tau_CIT * (-d_sL / (1 - sL0))`), net revenue shock `%`, aging contributor-base contraction (`2025→2035/2040`), combined Double-Squeeze revenue stress, and Kaleckian `dC_dual` ratio vs. `P4.21`'s `$1,014.01B–$1,861.98B/yr` AI hurdle.
  - `evaluateDualFrontHypotheses(...)`: `3` symmetric falsifiable hypotheses (`H1` Reallocation Pincer Compression vs. Single-Front Absorption; `H2` Demographic Divergence & Cohort Mismatch — `US` Uncushioned vs. Aging `CN`/`EU`/`DE`/`JP`/`KR`; `H3` OECD Labor-vs-CIT Fiscal Cliff & Aging Full-Employment Solvency Trap).
  - `analyzeDualFrontEquilibrium(dbPath)`: reads live `v_dual_front_exposure_summary`, `v_robotics_tco_replacement_curves`, `v_automation_demand_signals`, `v_comparative_labor_and_robot_density`, `v_macro_capex_and_labor_share`, and `v_robotics_causal_econometrics`; guarantees `pooledCrossCountryMean: null`, `pooledCrossSectorMean: null`, `subjectiveBrierProbabilitiesAssigned: false`, and `0` `NaN`/`Infinity`.

#### [NEW] `packages/cli/test/dual-front-equilibrium.test.ts`
- Pure math tests: inclusion-exclusion bounds & double-count prevention; pincer monotonicity (`rho_dual <= rho_base`); SPOF supply-cap never increases physical displacement; CIT recapture `<` labor-tax loss whenever `tau_CIT < tau_labor` (verified for `USA`, `DEU`, `JPN`, `KOR`).
- Live SQLite tests: `9` sectors in `v_dual_front_exposure_summary`, `6` economies, `4` OECD fiscal profiles, `pooledCrossCountryMean === null`, `pooledCrossSectorMean === null`, `0` `NaN`/`Infinity` across serialized JSON.

#### [MODIFY] `packages/cli/src/index.ts`, `package.json`, `packages/cli/test/pipeline.test.ts`
- Wire `analyze:dual-front [--json]` in `packages/cli/src/index.ts` and `"analyze:dual-front": "bun packages/cli/src/index.ts analyze:dual-front"` in `package.json`.
- Update `pipeline.test.ts` `expect(dbResult.viewsWritten.length).toBe(56)` → **`57`**, verify `v_dual_front_exposure_summary.json` exists with `9` rows, and add **Pass `4an` negative tests** (missing cognitive/physical/wage field, `< 6` tracking indicators on `blk/macro-demand-fiscal-shock`, duplicate `src-p508-*` URL).

---

### Component 2 — Primary Sources, Blocker Calibration & Synthesis (`data/`)

#### [MODIFY] `data/observations/sources.jsonl` & `data/audits/prisma-logs.jsonl`
- Live-fetch and cache verbatim HTTP `200` responses under `.cache/raw/dual-front/2026-12-27/`, compute exact 64-hex SHA-256 hashes, and append `4–5` `metadata_only` `PrimarySource` records (`dup_urls = 4` unchanged; zero WAF bypass):
  1. `src-p508-wb-pop-1564-proj-2025-2040` (`CC-BY-4.0`): `https://api.worldbank.org/v2/country/USA;CHN;EUU;DEU;JPN;KOR/indicator/SP.POP.1564.TO?source=40&date=2025:2040&format=json&per_page=200`
  2. `src-p508-wb-old-age-dep-2015-2025` (`CC-BY-4.0`): `https://api.worldbank.org/v2/country/USA;CHN;EUU;DEU;JPN;KOR/indicator/SP.POP.DPND.OL?date=2015:2025&format=json&per_page=100`
  3. `src-p508-oecd-rev-comp-s13-2022` (`All-Rights-Reserved-Metadata-Only`): `https://sdmx.oecd.org/public/rest/data/OECD.CTP.TPS,DSD_REV_COMP_OECD@DF_RSOECD,1.0/USA+DEU+JPN+KOR.TAX_REV.S13._T+T_1100+T_1200+T_2000+T_3000+T_5111._T.PT_B1GQ+PT_OTR_SECTOR.A?startPeriod=2022&endPeriod=2022&format=csvfile`
  4. `src-p508-autor-dorn-2013-aer` (`CC0-1.0` OpenAlex work JSON metadata): Autor & Dorn (2013) *The Growth of Low-Skill Service Jobs and the Polarization of the US Labor Market* (*AER*)
  5. `src-p508-acemoglu-restrepo-2022-restud` (`CC0-1.0` OpenAlex work JSON metadata): Acemoglu & Restrepo (2022) *Demographics and Automation* (*REStud*)
- Append `1` `PrismaScreeningLog` (`119 -> 120`, `paper_id: 'paper_6'`).

#### [MODIFY] `data/registries/blockers.yaml`
- Enrich **`blk/macro-demand-fiscal-shock`** (preserving YAML comments, keeping `current_severity_1_5: 3` AND keeping all **`22` existing Phase 4 `source_ids` byte-for-byte untouched** so `phase4-inventory` Domain K stays locked at `0 / 7,856`):
  - Extend `mechanism` with dual-front cognitive + physical exposure (`51.80M` physical SOCs / `$3,175.69B` = `19.30%` U.S. `COE`, `P5.07` `2035` mid `$451.52B` / `1,828.3k` builds/yr, pincer reallocation squeeze, `2025–2040` working-age divergence, and `DF_RSOECD` partial CIT recapture).
  - Append dual-front `tracking_indicators` (6-economy native slack panel, dual-exposed SOC headcounts, World Bank `15–64` contraction vs. `CN` youth `15.73%`, OECD labor-vs-CIT wedge & old-age dependency).
  - Update `bull_falsification_trigger` and `bear_confirmation_trigger` to test both cognitive and physical/fiscal thresholds symmetrically.

#### [MODIFY] `data/synthesis/mechanisms.yaml` & `data/synthesis/findings.jsonl`
- Enrich `mech-dual-front-displacement-fiscal-contraction` prose only (`quantified_elasticity_or_threshold`, `counter_mechanism_notes`; zero new `source_ids`, preserve YAML comments).
- Append Paper VIII **Finding `#75`** (`find-dual-front-automation-pincer-demographic-divergence-and-oecd-labor-tax-cliff-2026`, `recorded_at: '2026-12-27'`, `step_id: 'P5.08'`, `finding_kind: 'cross_ring_paradox'`, `evidence_tier: 'E5_STRUCTURAL_ESTIMATE'`, `rings: ['1A', '2', '2B', '3']`, `paper_ids: ['paper_3', 'paper_4', 'paper_6', 'paper_8']`, citing strictly Ring 2B `src-p508-*`, `src-p507-*`, `src-p506-*`, `src-onet-*`, `src-oews-*`, `src-labor-*`, `src-rob-*` — **ZERO Phase 3 or Phase 4 `source_ids`**).

---

### Component 3 — 9-Section Capstone Dossier & Docs (`content/`, Root Docs)

#### [NEW] `content/robotics/dual-front-unemployment-synthesis.md`
1. **Executive Verdict, Non-Pooling & Non-Investment-Advice Scope** (`E1` vs. `E5`, zero Brier odds deferred to `P5.09`, zero cross-sector/cross-country grand means).
2. **Dual-Front Occupation & Wage-Bill Overlap** (exact `v_dual_front_exposure_summary` 9-sector table, `$3,175.69B` / `19.30%` `COE`, inclusion-exclusion math preventing double-counting on `43-4051` CSR and dual-exposed SOCs).
3. **The Reallocation Dead-End ("Pincer Compression") & Licensed Baumol Sinks** (`rho_base -> rho_dual`, `eldercare_support` / `construction_trades` / skilled-care bottlenecks).
4. **Six-Economy `2030–2040` U-3 & Native Broad-Slack Trajectories** (`US`, `CN`, `EU`, `DE`, `JP`, `KR`; `S1`/`S2`/`S3`; unconstrained vs. Layer-6 SPOF supply-capped at `1.5×` IFR `2025` flow).
5. **Working-Age Demographic Divergence & Cohort Mismatch** (World Bank `source=40` `2025–2040` `USA +1.98%` vs. `CHN -13.23%`, `EUU -10.38%`, `DEU -11.09%`, `JPN -16.49%`, `KOR -20.95%`; `SP.POP.DPND.OL`; `CN` youth `15.73%`).
6. **OECD Labor-Tax Fiscal Cliffs, Partial CIT Recapture & Aging Full-Employment Solvency Trap** (exact `DF_RSOECD` `2022` `S13` table for `USA`/`DEU`/`JPN`/`KOR` + Treasury MTS Table 4; `4` neutral fiscal-redesign channels).
7. **Coupling Back to `P4.21` CapEx-Demand Paradox & `blk/macro-demand-fiscal-shock` (`3/5`)** (dual-front Kaleckian `dC_dual` vs. `$1,014.01B–$1,861.98B/yr` AI hurdle).
8. **Symmetric Steelmanned Counter-Evidence** (against Dual-Front Collapse *and* against Smooth Reinstatement/Demographic Absorption).
9. **Bidirectional `2027–2030` Falsification Triggers & `P5.09` / `P7.02` / `P7.13` Handoff**.

#### [MODIFY] `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Register World Bank `source=40` (`SP.POP.1564.TO`), WDI `SP.POP.DPND.OL`, OECD `DF_RSOECD` `2022` `S13`, and OpenAlex CC0 references in `ATTRIBUTION.md`.
- Update `AGENTS.md` §5 (`analyze:dual-front`, View `#56 v_dual_front_exposure_summary`, `57` JSON exports, Pass `4an`) & §6 (OECD `DF_RSOECD` 7-dim key / `2022` latest on v1.0, `blockers.yaml` Domain-K isolation, `employment_thousands` column name).
- Mark **`P5.08`** `[x]` with date & empirical summary in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT * FROM v_dual_front_exposure_summary"` *(expect `9` rows, `0` nulls)*
   - `bun run query "SELECT source_id, license_spdx, content_sha256 IS NOT NULL AS sha_ok FROM sources WHERE source_id LIKE 'src-p508-%'"` *(expect `4–5` rows, all `sha_ok = 1`)*
   - `bun run query "SELECT COUNT(*) AS dup_urls FROM (SELECT canonical_url FROM sources GROUP BY canonical_url HAVING COUNT(*) > 1)"` *(expect `4`)*
   - `bun run query "SELECT id, current_severity_1_5, json_array_length(tracking_indicators) AS n_ind, json_array_length(source_ids) AS n_src FROM blockers WHERE id='blk/macro-demand-fiscal-shock'"` *(expect severity `3`, `n_src = 22`, `n_ind >= 6`)*
   - `bun run query "SELECT 'demographics_fiscal' AS t, COUNT(*) AS n FROM demographics_fiscal UNION ALL SELECT 'forecasts', COUNT(*) FROM forecasts UNION ALL SELECT 'prisma_logs', COUNT(*) FROM prisma_logs UNION ALL SELECT 'synthesis_findings', COUNT(*) FROM synthesis_findings"` *(expect `0`, `56`, `120`, `75`)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check OECD `DF_RSOECD` `2022` `S13` `USA` (`67.215%` narrow labor across general government) against U.S. Treasury MTS Table 4 (`84.14%–86.19%` federal-only) — reconciling federal vs. state/local property/sales tax denominators transparently.
   - Steelman **against Dual-Front Collapse**: `2026` resilient `U-3`/`EPOP`, `JP`/`KR`/`DE` aging shortage pull, `P5.03` NdFeB/actuator ceilings capping rapid physical replacement (`1.5×` IFR cap), `P5.06` German works-council & Japanese incumbent retention, `Autor & Dorn` new human-complementary service task creation, and `0/24` VLAs disclosing continuous production autonomy.
   - Steelman **against Smooth Absorption**: Simultaneous compression of entry-level cognitive (`NY Fed 5.227%`, `Indeed 81.972`, `CSR 20–24 -191 bps`) and routine manual rungs (`CN 15–24 15.73%`), `3.57×` U.S. `COE/GDP` drift pace (`-78.9 bps/yr`), `USA +1.98%` uncushioned working-age supply, Chinese actuator BOM deflation, and partial CIT recapture failing to cover lost labor taxes in `DEU`/`USA`/`JPN` under rapid aging.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Regression Tests**:
   - `bun test packages/cli/test/dual-front-equilibrium.test.ts packages/cli/test/pipeline.test.ts packages/cli/test/phase4-inventory.test.ts packages/cli/test/ring1b-inventory.test.ts packages/cli/test/robotics-tco-scurves.test.ts`
2. **Analytical, Inventory & Offline-Replay Parity**:
   - `bun run analyze:dual-front --json`
   - `bun run inventory:phase4` (`0 / 7,856`) & `bun run inventory:ring1b` (`0 / 1,312`)
   - `bun run sync phase4-cards --offline --dry-run`, `bun run sync ring1b-cards --offline --dry-run`, `bun run sync robotics-tco --offline --dry-run`, `bun run sync onet-oews --offline --dry-run`, `bun run sync robotics-econometrics --offline --dry-run`, `bun run sync labor-unemployment --offline --dry-run` → `0` diffs & `0` stagedFile drift.
3. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(must exit `0`)*.
4. **Commit Gate**:
   - `bun run runner:commit --message "auto(P5.08): synthesize dual-front unemployment, demographics & OECD fiscal cliffs" --branch auto/phases-4-8 --mode implement --unit phase_5_step_08 --step P5.08 --json`.
5. **Phase 5 Threaded Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 5 --step P5.08 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver as a reply on Phase 5 thread `1a2b7f9a35d9415e`.
