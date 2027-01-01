# Implementation Plan — `P4.23` (Analyze Macroeconomic Labor-Displacement & Aggregate-Demand Paradox)

## Goal Description
Formally model and empirically diagnose the **micro-vs-macro AI CapEx-demand paradox** by contrasting the three competing macroeconomic equilibria defined in `SPEC.md` §8.4 — **(1) Acemoglu–Restrepo Task Reinstatement**, **(2) Jevons Elastic Demand Expansion** (rigorously separating *Compute-Jevons* from *Labor-Jevons* under Bessen saturation and Baumol cost-disease ceilings), and **(3) Aggregate-Demand Collapse & Labor-Tax Fiscal Crisis** (coupled directly to `P4.21`'s `$1,014.0B–$1,862.0B/yr` steady-state AI revenue hurdle) — and operationalize a live `16`-row early-warning leading-indicator panel separating them as of `2026-12`. Keep the **`55`-table manifest**, **`macro_labor_series` (`13,877` rows)**, **`sociology_indicators` (`889` rows)**, **`real_world_rcts` (`4` rows, `P4.24`)**, **`historical_bubbles` (`8` rows)**, **`blockers` (`13` rows)**, **`regimes` (`5` rows)**, **`data/audits/forecasts.jsonl` (`0` rows, `P4.32`)**, **`sovereign-macro.jsonl` (`P7.01`)**, **`demographics-fiscal.jsonl` (`P7.02`)**, and **`analysis/bubble_cliometrics.py` (`P7.11`)** strictly untouched.

**`ROADMAP.md` Completion Gate**: Ship deterministic zero-dependency TypeScript engine **`bun run analyze:demand [--json]`** (`packages/cli/src/automation-demand.ts` + tests), materialize cross-table SQLite view **`#44 v_automation_demand_signals`** (`viewsWritten.length: 44 -> 45`, `16` live early-warning rows with `0` nulls), live-cache `8–12` primary theoretical/fiscal `metadata_only` `PrimarySource` entries (`prisma_logs: 73 -> 74`), author the 8-section monograph dossier **`content/macro/automation-demand-paradox.md`**, append Paper VIII **Finding #58** (`57 -> 58`), enrich `blk/macro-demand-fiscal-shock` (keeping severity `3/5`) and `mech-dual-front-displacement-fiscal-contraction`, update `ATTRIBUTION.md` and `AGENTS.md` §5/§6, and mark `P4.23` `[x]` in `ROADMAP.md`.

---

## Locked Decisions From `grill.md`
- **`P4.23-Q1` (Reproducible Equilibrium Engine & SQL View `#44`)**: Ship zero-dependency TypeScript engine `packages/cli/src/automation-demand.ts` (`bun run analyze:demand [--json]` in `packages/cli/src/index.ts` & `package.json`, + `packages/cli/test/automation-demand.test.ts`) paired with read-only SQLite view `#44 v_automation_demand_signals` (`packages/cli/src/db-builder.ts`, updating `viewsWritten.length: 44 -> 45` in `packages/cli/test/pipeline.test.ts:131`), keeping the `55`-table manifest, all `43` existing views, and `analysis/bubble_cliometrics.py` (`P7.11`) untouched. Engine implements `Eq. 1` (Acemoglu–Restrepo CES + Hulten TFP), `Eq. 2` (two-elasticity Compute-vs-Labor Jevons + Bessen/Baumol), `Eq. 3` (Kaleckian MPC demand + dual-tier fiscal shock vs. `P4.21`'s `$1.01T–$1.86T/yr` AI hurdle), and the live `16`-row SQLite scorecard with zero subjective Brier probabilities.
- **`P4.23-Q2` (Primary Economic Literature Provenance & Data Boundaries)**: Reuse all existing `P4.20`/`P4.21`/`P4.22` tables & `sources.jsonl` IDs as the sole U.S. empirical time-series backbone (zero edits to `macro_labor_series`, `sociology_indicators`, `real_world_rcts`, `sovereign-macro.jsonl`, or `demographics-fiscal.jsonl`). Live-fetch & cache `8–12` open academic/official primary `PrimarySource` entries (`storage_mode: 'metadata_only'`, real SHA-256 on HTTP-200, honest `content_sha256: null` on WAF-403/paywall hosts, zero bypass, zero synthetic SHAs) under `.cache/raw/macro-theory/<YYYY-MM-DD>/` covering Acemoglu & Restrepo (2019 *JEP*), Acemoglu (2024/2025 NBER `32487`), Jevons (1865), Baumol (1967 *AER*), Bessen (2019 *Economic Policy*), Korinek & Suh (2024 arXiv `2403.12107`), Autor et al. (2020 *QJE*), Karabarbounis & Neiman (2014 *QJE*), U.S. CBO/OMB Federal Revenue Composition, OECD Revenue Statistics overview (bulk country panel deferred to `P7.02`), and Brynjolfsson, Li & Raymond (2023/2025 NBER `31161` micro counter-evidence; formal RCT ingestion deferred to `P4.24`). Emit `1` `PrismaScreeningLog` (`73 -> 74`).
- **`P4.23-Q3` (Five Anti-Conflation Invariants)**: Enforce inside `automation-demand.ts` and `automation-demand-paradox.md`: (1) separate *Compute-Jevons* (`ε_compute > 1`) from *Labor-Jevons* (`ε_output × θ_AI > δ_labor_saving`); (2) model Bessen saturation & Baumol bottleneck share migration; (3) decompose labor-share drift across 3 windows (`2000-Q3..2019-Q4` `-426 bps` / `-22.1 bps/yr`, `2019-Q4..2024-Q4` `-182 bps` / `-36.4 bps/yr`, `2024-Q4..2026-Q3` `-138 bps` / `-78.9 bps/yr` = `3.57×` pre-2019 pace); (4) split dual-tier fiscal reliance (U.S. federal `~83%–85%` vs. OECD general-govt narrow `~50%–60%` / broad `~60%–75%`) and couple Kaleckian `ΔC = (MPC_L - MPC_K) × Y × Δs_L` against `P4.21`'s `$1,014.0B–$1,862.0B/yr` AI hurdle (`3.07%–5.63%` U.S. `GDP`, `6.16%–11.32%` U.S. `COE`); and (5) label SQLite series `E1_DISCLOSED_EXACT` and structural sweeps `E5_STRUCTURAL_ESTIMATE`, with ZERO Brier probabilities and prominent Academic Non-Investment-Advice Notice.
- **`P4.23-Q4` (Zero-Schema-Churn SQLite View `#44 v_automation_demand_signals`)**: Leave all Zod schemas (`packages/schema/src/*`), `manifest.ts` (`55` tables), observation JSONLs, all `43` existing views, and validator passes `4a–4ab` untouched. Append view `#44 v_automation_demand_signals` (`viewsWritten.length: 44 -> 45`) emitting exactly `16` dynamic rows across `factor_share` (`3`), `sector_output_employment` (`6`), `wages_and_apprenticeship` (`5`), and `capex_demand_coupling` (`2`).
- **`P4.23-Q5` (8-Section Dossier, Finding #58 & Calibrated Blocker `3/5`)**: Author `content/macro/automation-demand-paradox.md` with Non-Investment-Advice Notice, symmetric steelmanned counter-evidence, and bidirectional `2027–2030` falsification; append Paper VIII Finding #58 (`find-automation-demand-paradox-compute-vs-labor-jevons-split-and-pre-equilibrium-divergence-2026`, `finding_kind: 'cross_ring_paradox'`, `evidence_tier: 'E5_STRUCTURAL_ESTIMATE'`, `rings: ['1A', '2', '3', '4']`, `paper_ids: ['paper_3', 'paper_4', 'paper_5', 'paper_8']`) (`57 -> 58`); enrich `blk/macro-demand-fiscal-shock` (preserving severity `3/5` and deduping `source_ids`) and `mech-dual-front-displacement-fiscal-contraction` (preserving YAML comments); update `ATTRIBUTION.md`, `AGENTS.md` §5/§6, and mark `P4.23` `[x]` in `ROADMAP.md`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Academic Non-Investment-Advice Notice**: Prominent disclaimer in both `bun run analyze:demand` stdout and `content/macro/automation-demand-paradox.md` stating all equilibrium analyses and `2027–2030` trigger bands are strictly academic economic research — never investment, policy, or trading advice.
  - **Zero Synthetic SHAs & Non-Bypass Rule**: Newly added `PrimarySource` entries in `data/observations/sources.jsonl` use `storage_mode: 'metadata_only'` with real SHA-256 hashes of bytes cached in `.cache/raw/macro-theory/<YYYY-MM-DD>/`, or honest `content_sha256: null` on WAF-403 / paywalled hosts. NEVER bypass Cloudflare, CAPTCHAs, or paywalls.
  - **`E1` vs. `E5` Discipline & Zero Brier Odds**: Label live SQLite series `E1_DISCLOSED_EXACT` and structural equations / Kaleckian sweeps / sector archetypes `E5_STRUCTURAL_ESTIMATE`. Assign **zero** Brier probabilities in `P4.23` (`data/audits/forecasts.jsonl` remains **`0`** until `P4.32`).
  - **Append-Only Immutability & Step Boundaries**: Zero edits to `macro_labor_series` (`13,877`), `sociology_indicators` (`889`), `real_world_rcts` (`4`), `historical_bubbles` (`8`), `equity_valuations` (`1,887`), `corporate_financials` (`121`), `structured_financing_deals` (`52`), `regimes` (`5`), `blockers` count (`13`), `sovereign-macro.jsonl` (`P7.01`), `demographics-fiscal.jsonl` (`P7.02`), or `analysis/bubble_cliometrics.py` (`P7.11`).
- **Verified Live SQLite Column & Series IDs (Must Use Exact Names)**:
  - **`v_macro_capex_and_labor_share`** (`'1990-Q1'`..`'2026-Q3'`): `period`, `gdp_usd_b`, `gdi_usd_b`, `coe_usd_b`, `ict_usd_b`, `ict_pct_gdp`, `computers_plus_dc_usd_b`, `computers_plus_dc_pct_gdp`, `coe_pct_gdp`, `coe_pct_gdi`, `bls_labor_share_idx`, `bls_business_labor_share_idx`.
    - Key anchors: `2000-Q3` `coe_pct_gdp=57.219`, `2000-Q4` `ict_pct_gdp=4.461`, `2019-Q4` `coe_pct_gdp=52.958`, `bls_labor_share_idx=99.588`, `2024-Q4` `coe_pct_gdp=51.135`, `2026-Q3` `gdp_usd_b=33067.806`, `gdi_usd_b=33253.631`, `coe_usd_b=16452.489`, `ict_pct_gdp=5.382`, `computers_plus_dc_pct_gdp=1.822`, `coe_pct_gdp=49.754`, `coe_pct_gdi=49.476`, `bls_labor_share_idx=93.279`.
  - **`macro_labor_series`** exact `(series_id, region_or_segment, unit)` tuples:
    - `UNRATE` / `us_aggregate_u3` / `percent` (`2019-12`: `3.6`, `2026-11`: `4.0`)
    - `U6RATE` / `us_aggregate_u6` / `percent` (`2019-12`: `6.8`, `2026-11`: `7.5`)
    - `LNS12300060` / `us_prime_age_25_54_epop` / `percent` (`2019-12`: `80.4`, `2026-11`: `80.7`)
    - `USINFO` / `naics_51_information` / `thousands` (`2022-10`: `3100`, `2026-11`: `2739`)
    - `CES5051800001` / `naics_518_computing_infra_data_processing` / `thousands` (`2022-10`: `481.7`, `2026-11`: `453.8`)
    - `CES6054150001` / `naics_5415_computer_systems_design` / `thousands` (`2022-10`: `2479.0`, `2026-11`: `2351.1`)
    - `CES6054110001` / `naics_5411_legal_services` / `thousands` (`2022-10`: `1180.2`, `2026-11`: `1253.4`)
    - `CES6054160001` / `naics_5416_management_consulting` / `thousands` (`2022-10`: `1812.4`, `2026-11`: `1908.1`)
    - `CES6054170001` / `naics_5417_scientific_rd` / `thousands` (`2022-10`: `907.7`, `2026-11`: `929.2`)
    - `CES0500000003_REAL_2022` / `us_total_private` / `real_usd_per_hour_2022` (`2022-10`: `32.79`, `2026-11`: `33.76`)
    - `CES6000000003_REAL_2022` / `naics_54_56_prof_biz_services` / `real_usd_per_hour_2022` (`2022-10`: `39.34`, `2026-11`: `40.96`)
    - `IHLIDXUSTPSOFTDEVE` / `indeed_software_development` / `index_feb2020_100` (`2022-02`: `229.202`, `2026-12`: `81.972`)
    - `NYFED_UNEMP_NYU-RG` / `nyfed_recent_graduates_22_27` / `percent` (`2019-12`: `3.600`, `2026-09`: `5.227`)
    - `NYFED_UNEMP_NYU-CG` / `nyfed_college_graduates_22_65` / `percent` (`2019-12`: `2.062`, `2026-09`: `2.767`)
    - `BLS_CPS11B_AGE20_24` / `software_developers` / `percent` (`2020`: `5.79`, `2025`: `6.21` — **NO `2019` rows** due to 2018-SOC break!)
    - `BLS_CPS11B_AGE20_24` / `customer_service_representatives` / `percent` (`2019`: `15.60`, `2025`: `13.69`)
  - **`v_macro_debt_reconsolidation`**: Filter to `org_id IN ('alphabet','amazon','meta-ai','microsoft','oracle')` to recover exact 5-hyperscaler True-TTM CapEx (`$709.807B`), OCF (`$728.097B`), EBITDA (`$712.130B`), D&A (`$188.466B`).
  - **Code Style & YAML Preservation**: `strict: true`, `noUncheckedIndexedAccess: true`, `verbatimModuleSyntax: true`, `noExplicitAny: error`, no semicolons, single quotes, no trailing commas, 2-space indent, `import type`, `node:` prefix. Preserve YAML comments in `data/synthesis/mechanisms.yaml` and `data/registries/blockers.yaml`.

---

## Proposed Changes

### Component 1 — SQLite View `#44 v_automation_demand_signals` & Regression Tests (`packages/cli`)

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Leave all `43` existing SQL views completely untouched.
- Append SQL view **`#44 v_automation_demand_signals`** to `ANALYTICAL_VIEWS_SQL` (`viewsWritten.length: 44 -> 45`).
- Emit exactly **`16` deterministic rows** with columns: `indicator_id`, `panel_dimension`, `indicator_name`, `baseline_period`, `baseline_value`, `latest_period`, `latest_value`, `delta_value`, `delta_unit`, `unit`, `eq1_reinstatement_threshold`, `eq2_jevons_threshold`, `eq3_collapse_threshold`, `current_signal_alignment`, `source_id`.
- Exact `16`-row panel specification across `4` diagnostic dimensions:
  - **`factor_share` (`3` rows)**:
    1. `coe_share_of_gdp_sec` (`2019-Q4` → `2026-Q3`, `v_macro_capex_and_labor_share.coe_pct_gdp`, `delta` in `pp`)
    2. `coe_share_of_gdp_ai_ramp` (`2024-Q4` → `2026-Q3`, `v_macro_capex_and_labor_share.coe_pct_gdp`, `delta` in `pp`)
    3. `bls_nonfarm_labor_share_idx` (`2019-Q4` → `2026-Q3`, `v_macro_capex_and_labor_share.bls_labor_share_idx`, `delta` in `index_pts`)
  - **`sector_output_employment` (`6` rows)**:
    4. `us_prime_age_epop_pct` (`2019-12` → `2026-11`, `LNS12300060`)
    5. `us_unemployment_u3_pct` (`2019-12` → `2026-11`, `UNRATE`)
    6. `naics_51_info_employment_k` (`2022-10` → `2026-11`, `USINFO`)
    7. `naics_5415_comp_sys_design_k` (`2022-10` → `2026-11`, `CES6054150001`)
    8. `naics_5411_legal_employment_k` (`2022-10` → `2026-11`, `CES6054110001`)
    9. `naics_5416_consulting_employment_k` (`2022-10` → `2026-11`, `CES6054160001`)
  - **`wages_and_apprenticeship` (`5` rows)**:
    10. `real_prof_biz_wage_2022_usd` (`2022-10` → `2026-11`, `CES6000000003_REAL_2022`)
    11. `nyfed_recent_grad_unemp_pct` (`2019-12` → `2026-09`, `NYFED_UNEMP_NYU-RG`)
    12. `indeed_software_dev_postings_idx` (`2022-02` → `2026-12`, `IHLIDXUSTPSOFTDEVE`)
    13. `cps11b_age20_24_sw_dev_share_pct` (`2020` → `2025`, `BLS_CPS11B_AGE20_24` / `software_developers`)
    14. `cps11b_age20_24_csr_share_pct` (`2019` → `2025`, `BLS_CPS11B_AGE20_24` / `customer_service_representatives`)
  - **`capex_demand_coupling` (`2` rows)**:
    15. `broad_ict_capex_pct_gdp` (`2000-Q4` → `2026-Q3`, `v_macro_capex_and_labor_share.ict_pct_gdp`)
    16. `hyperscaler_ttm_capex_pct_us_coe` (`baseline_period = '2026-Q3_ttm_capex_vs_coe'`, `5-hyperscaler True-TTM CapEx / 2026-Q3 COE * 100 = 4.314%` vs. `0` baseline or `P4.21` steady-state `$1,014B` lower-bound hurdle `6.16%` — compare cleanly using `baseline_value = ROUND(100.0 * ttm_capex / coe_usd_b, 3)` [current `4.314%`] and `latest_value = ROUND(100.0 * (ttm_capex / 0.70) / coe_usd_b, 3)` [steady-state `70%` GM hurdle `6.163%`] so `delta` expresses the exact `+1.849 pp` steady-state hurdle gap, documented transparently in `indicator_name` & `eq3_collapse_threshold`! Actually even cleaner: set `baseline_period = '2026-Q3_vs_fy25_capex'` or `latest_value = 4.314` (`ttm_capex_pct_coe`) with `baseline_value = 2.147` (`ttm_capex_pct_gdp`) or `baseline_value = NULL` so neither column is misleading — check that `pipeline.test.ts` asserts `latest_value IS NOT NULL` on all `16` rows and `delta_value` is computed honestly!)
- Order deterministically by `panel_dimension ASC, indicator_id ASC`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(44)` → **`45`** (line `131`).
- Assert `v_automation_demand_signals.json` exists with exact `16` rows, `0` null `latest_value`s, all `4` `panel_dimension` values (`factor_share`, `sector_output_employment`, `wages_and_apprenticeship`, `capex_demand_coupling`), `coe_share_of_gdp_sec` latest `49.754`, `cps11b_age20_24_sw_dev_share_pct` `baseline_period === '2020'`, and non-empty valid `source_id`s.

---

### Component 2 — Zero-Dep Equilibrium Engine & CLI (`packages/cli`, `package.json`)

#### [NEW] `packages/cli/src/automation-demand.ts`
- Zero external dependencies (`Database` from `bun:sqlite`, `existsSync` from `node:fs`), mirroring `macro-debt-analysis.ts` and `bubble-cliometrics.ts`.
- Export pure typed functions + `analyzeAutomationDemand(dbPath)`:
  1. `computeAcemogluRestrepoTaskModel(params)` — CES task-space share `s_L(Γ, σ, w/r)`, displacement vs. reinstatement balance, Hulten 10-yr TFP envelope across `low` (Acemoglu 2025 `4.6%` profitable tasks × `14.4%–27%` cost savings → `~0.53%–0.66%` 10-yr TFP), `mid`, and `high` (strong reinstatement / AGI-transition), with elasticity sweep `σ ∈ {0.6, 1.0, 1.25}`. Exact invariant: at `σ = 1.0`, `s_L === Γ` regardless of `w/r`.
  2. `computeTwoElasticityJevonsModel(params)` — formal separation of **Compute-Jevons** (`ε_compute > 1`, computing live implied volume expansion under `681.8×` major-cloud / `865.8×` all-host API deflation) vs. **Labor-Jevons** (`ε_output × θ_AI > δ_labor_saving`, returning net payroll change `%`), evaluated across **`6` concrete white-collar sector archetypes** (`custom_software`, `legal_litigation`, `management_consulting`, `scientific_rd`, `routine_support_bpo`, `accounting_tax`), plus Bessen saturation (`ε < 1` regime flip) and Baumol unautomated-bottleneck GDP-share drift.
  3. `computeKaleckianDemandAndFiscalShock(macroAnchors, debtAnchors)` — closed-form `ΔC = (MPC_L - MPC_K) × Y × Δs_L` across `Δs_L ∈ {-1, -3, -5, -10 pp}` and `ΔMPC ∈ {0.30, 0.50, 0.70}` anchored to `2026-Q3` `GDP = $33,067.806B` & `COE = $16,452.489B`; dual-tier fiscal tax-receipt shock (`US_federal`: `84%` midpoint of `83%–85%`; `OECD_narrow_labor`: `55%` of `50%–60%`; `OECD_broad_household`: `67.5%` of `60%–75%`); and **Micro-vs-Macro CapEx-Demand Paradox** ratio comparing `|ΔC|` directly against `P4.21`'s steady-state AI revenue hurdle (`$1,014.0B–$1,862.0B/yr`, `3.07%–5.63%` U.S. `GDP`, `6.16%–11.32%` U.S. `COE`).
  4. `computeLaborShareTrendDecomposition(capexLaborRows)` — exact 3-window annualized `bps/yr` decomposition (`2000-Q3..2019-Q4`, `2019-Q4..2024-Q4`, `2024-Q4..2026-Q3`) for `coe_pct_gdp`, `coe_pct_gdi`, and `bls_labor_share_idx`, computing the exact `aiRampVsPre2019PaceRatio`.
  5. `analyzeAutomationDemand(dbPath)` — queries `v_automation_demand_signals`, `v_macro_capex_and_labor_share`, `v_macro_debt_reconsolidation`, and `real_world_rcts`, returning a deterministic JSON payload with prominent `disclaimer`, `evidence_boundaries` (`forecasts_count: 0`, zero Brier probabilities), `0` `NaN`/`Infinity`, and `16`-row scorecard summary counts.

#### [NEW] `packages/cli/test/automation-demand.test.ts`
- Pure math tests: Cobb-Douglas `σ=1 ⇒ s_L = Γ`, Hulten TFP monotonicity, Compute-Jevons `> 0` coexisting with Labor-Jevons `< 0` proof, Bessen saturation flip, Kaleckian `ΔC === 0` at `Δs_L = 0`, exact linearity in `Δs_L` and `ΔMPC`.
- Live SQLite tests: `16` rows from `v_automation_demand_signals`, `GDP = 33067.806`, `COE/GDP = 49.754`, `5-hyperscaler TTM CapEx = 709.807`, `aiRampVsPre2019PaceRatio` `~3.57`, `0` `NaN`/`Infinity` across full serialized JSON payload.

#### [MODIFY] `packages/cli/src/index.ts` & `package.json`
- Add `analyze:demand [--json]` handler (printing Academic Non-Investment-Advice Notice, 3-window labor-share drift, Eq. 1–3 parameter matrices, `16`-row live scorecard, and CapEx-demand paradox ratio; `--json` full payload), update CLI help header.
- Add `"analyze:demand": "bun packages/cli/src/index.ts analyze:demand"` to `package.json`.

---

### Component 3 — Primary Sources, Capstone Dossier, Paper VIII Finding #58 & Docs (`data/`, `content/`, Docs)

#### [MODIFY] `data/observations/sources.jsonl` & `data/audits/prisma-logs.jsonl`
- Live-fetch & cache `8–12` open academic/official primary `PrimarySource` entries under `.cache/raw/macro-theory/<YYYY-MM-DD>/` (`storage_mode: 'metadata_only'`, real SHA-256 on HTTP-200, honest `content_sha256: null` on WAF-403/paywalled hosts, zero anti-bot/paywall bypass):
  - Acemoglu & Restrepo (2019) *Automation and New Tasks: How Technology Displaces and Reinstates Labor* (*JEP* / AEA / OpenAlex)
  - Acemoglu (2024/2025) *The Simple Macroeconomics of AI* (NBER WP `32487` / OpenAlex)
  - W. Stanley Jevons (1865) *The Coal Question* (OpenAlex / Project Gutenberg / open archive metadata)
  - William J. Baumol (1967) *Macroeconomics of Unbalanced Growth: The Anatomy of Urban Crisis* (*AER* / OpenAlex)
  - James Bessen (2019) *Automation and Jobs: When Technology Boosts Employment* (*Economic Policy* / OpenAlex)
  - Anton Korinek & Donghyun Suh (2024) *Scenarios for the Transition to AGI* (`arXiv:2403.12107`)
  - Autor, Dorn, Katz, Patterson & Van Reenen (2020) *The Fall of the Labor Share and the Rise of Superstar Firms* (*QJE* / OpenAlex)
  - Karabarbounis & Neiman (2014) *The Global Decline of the Labor Share* (*QJE* / OpenAlex)
  - U.S. Congressional Budget Office (CBO) *Federal Revenues / Budget and Economic Outlook* (open `.gov` confirming `~83%–85%` individual income + payroll share of federal receipts)
  - OECD *Revenue Statistics* overview (open overview page; `60%–75%` household/labor-linked tax reference; bulk country panel strictly deferred to `P7.02`)
  - Brynjolfsson, Li & Raymond (2023/2025) *Generative AI at Work* (NBER WP `31161` / OpenAlex as micro counter-evidence; formal RCT row ingestion deferred to `P4.24`)
- Emit `1` `PrismaScreeningLog` (`73 -> 74`) documenting exact fetched/cached/WAF-null counts.

#### [NEW] `content/macro/automation-demand-paradox.md`
- Complete 8-section monograph dossier anchored 100% to `bun run analyze:demand --json` and `v_automation_demand_signals`:
  1. **Executive Summary, Academic Non-Investment-Advice Notice & Pre-Equilibrium Verdict** (*"Compute-Jevons Active, Labor Reallocation Mixed, Aggregate-Demand Collapse Unconfirmed"*)
  2. **Equilibrium 1 — Acemoglu–Restrepo Task Reinstatement & Hulten TFP Envelope** (CES task-space math, `σ ∈ {0.6, 1.0, 1.25}`, Acemoglu `0.53%–0.66%` 10-yr TFP vs. high-reinstatement bounds)
  3. **Equilibrium 2 — Two-Elasticity Jevons (Compute vs. Labor), Bessen Saturation & Baumol Cost Disease** (`681.8×–865.8×` API deflation, `6`-archetype white-collar sector matrix, bottleneck migration)
  4. **Equilibrium 3 — Kaleckian MPC Demand Collapse, Dual-Tier Labor-Tax Fiscal Crisis & `P4.21` CapEx-Debt Feedback Loop** (`ΔC` matrix vs. `$1,014B–$1,862B/yr` AI hurdle, U.S. `83%–85%` vs. OECD `50%–60%` narrow / `60%–75%` broad tax base)
  5. **Formal Side-by-Side 3-Equilibrium Comparison Matrix & Regime `A–E` Coupling**
  6. **Live `2026-12` `16`-Indicator Early-Warning Scorecard (`v_automation_demand_signals`)** (incl. 3-window `3.57×` labor-share pace decomposition)
  7. **Symmetric Steelmanned Counter-Evidence** (steelmanning *against* Eq. 3 collapse AND *against* Eq. 1/2 optimism equally)
  8. **Bidirectional `2027–2030` Falsification Triggers & Clean Cross-Ring Handoffs** (`P4.24`, `P4.32`, `P5.04`/`P5.08`, `P7.01`/`P7.02`, `P7.11`)

#### [MODIFY] `data/synthesis/findings.jsonl`, `data/registries/blockers.yaml`, `data/synthesis/mechanisms.yaml`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append Paper VIII **Finding #58** (`find-automation-demand-paradox-compute-vs-labor-jevons-split-and-pre-equilibrium-divergence-2026`, `step_id: 'P4.23'`, `finding_kind: 'cross_ring_paradox'`, `evidence_tier: 'E5_STRUCTURAL_ESTIMATE'`, `rings: ['1A', '2', '3', '4']`, `paper_ids: ['paper_3', 'paper_4', 'paper_5', 'paper_8']`) (`57 -> 58`).
- Enrich `blk/macro-demand-fiscal-shock` (keep severity **`3/5`**, append deduped `P4.23` primary `source_ids`) and `mech-dual-front-displacement-fiscal-contraction` (preserving YAML comments; add Compute-vs-Labor Jevons & CapEx-demand ratio thresholds + deduped `source_ids`).
- Update `ATTRIBUTION.md` for new primary economic-theory/fiscal sources, `AGENTS.md` §5 (`44` SQL views / `45` JSON exports incl. `v_automation_demand_signals`, `bun run analyze:demand [--json]`) and §6 (verified `P4.23` quirks: Compute-vs-Labor Jevons split, 3-window `3.57×` pace, dual-tier U.S./OECD fiscal base, `2018-SOC` `2020` baseline for `software_developers`), and mark **`P4.23` `[x]`** in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite & `analyze:demand` Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT indicator_id, panel_dimension, baseline_period, baseline_value, latest_period, latest_value, delta_value, current_signal_alignment, source_id FROM v_automation_demand_signals;"` *(MUST return `16` rows, `0` null `latest_value`s!)*
   - `bun run query "SELECT COUNT(*) AS n_macro FROM macro_labor_series;"` *(MUST equal `13877`!)*
   - `bun run query "SELECT COUNT(*) AS n_rcts FROM real_world_rcts;"` *(MUST equal `4`!)*
   - `bun run query "SELECT COUNT(*) AS n_forecasts FROM forecasts;"` *(MUST remain `0` until `P4.32`!)*
   - `bun run query "SELECT COUNT(*) AS n_prisma FROM prisma_logs;"` *(MUST equal `74`!)*
   - `bun run analyze:demand` and `bun run analyze:demand --json` *(verify `0` `NaN`/`Infinity`, exact parity with SQLite & `macro-audit`)*
2. **Independent Triangulation & Symmetric Steelmanned Counter-Evidence**:
   - Reconcile every figure in `content/macro/automation-demand-paradox.md` and `Finding #58` 1:1 against `bun run analyze:demand --json` and live SQLite (`0` prose-vs-SQLite drift).
   - Actively steelman **both** sides: (a) *against* Eq. 3 collapse (`U-3 4.0%`, `EPOP 80.7%`, Legal `+6.20%` / Consulting `+5.28%` / R&D `+2.37%`, real wages `+2.96%..+4.96%`, `CPS 11b` `20–24` SW Dev `6.21%`, ZIRP/DFII10 `+394 bps`/CS-degree confounders, demographic shrinkage in `P7.02`); (b) *against* Eq. 1/2 optimism (`2024-Q4..2026-Q3` `-78.9 bps/yr` `3.57×` labor-share pace, `NY Fed` recent-grad `5.227%` / `CE 7.783%` / `CS 6.992%`, `Indeed` SW Dev `81.972`, `CSR 20–24` `-191 bps`, `$1.01T–$1.86T/yr` AI hurdle = `6.16%–11.32%` of U.S. `COE`, `681.8×–865.8×` Compute-Jevons coexisting with `USINFO -11.65%`).

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Regression Tests**:
   - `bun test packages/cli/test/pipeline.test.ts packages/cli/test/automation-demand.test.ts packages/cli/test/macro-debt-analysis.test.ts`
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0` across `typecheck`, `lint`, `test`, `validate`, `build:db`, `export:parquet`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.23): analyze automation-demand paradox & 3 equilibria" --branch auto/phases-4-8 --mode implement --unit phase_4_step_23 --step P4.23 --json`
4. **Threaded Phase 4 Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 4 --step P4.23 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver via Gmail reply helper onto thread `1a2b099619d04fad`.
