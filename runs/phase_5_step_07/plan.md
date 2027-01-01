# Implementation Plan — `P5.07` (Model Robot-FTE Unit-Economics Breakeven & Human-in-Repetitive-Workspace Replacement S-Curves (`2026–2040+`))

## Goal Description
Model full robot-FTE total cost of ownership (TCO) — combining OEM BOM/ASP, integration, Capital Recovery Factor (CRF) depreciation over 3–5 yr hardware lifetimes, actuator/hand wear maintenance, software stack licensing, electricity, battery/uptime loss, effective speed deficit, and `1:N` human teleoperation supervision — against empirically burdened fully loaded human wages across **US/EU (`$35k–$75k/yr`, with German manufacturing extending above `$90k/yr` on total employer cost)**, **Japan/Korea (`$25k–$45k/yr` base bands + PPP/FX sensitivities)**, and **China/EM (`$8k–$18k/yr`, tested under both Western and domestic Chinese hardware ASPs)**. Derive transparent, monotonic `low`/`mid`/`high` gross task-FTE physical replacement S-curves for **`2030`**, **`2035`**, and **`2040`** across all **`8` repetitive sectors** (`+ white_collar_reference` physical-only control), strictly cross-checked against `P5.01`/`P5.03` supply-chain ceilings and `P5.06` institutional-regime haircuts.

**`ROADMAP.md` Completion Gate**:
- `data/robotics/occupation-exposure.jsonl` (`64` US SOC-2018 rows updated with all `17` `P5.07` TCO/breakeven/`2030–2040` `{low,mid,high}` columns, preserving `P5.05`'s `notes` and `secondary_source_ids` untouched; dual-adapter `0`-diff offline replays on both `robotics-tco` and `onet-oews`).
- `data/observations/sources.jsonl` (`1,982 → 1,983`, `+1` SHA-256-verified Public-Domain `src-p507-bls-ecec-2026-q3`, `dup_urls = 4` unchanged).
- `content/robotics/repetitive-workspace-replacement-curves.md` (8-section SQLite-anchored monograph covering 4-region breakeven, 8-sector S-curves, TCO sensitivity, Layer-6 SPOF fleet-supply check, steelmanned counter-evidence, and bidirectional `2027–2030` falsification triggers).
- `bun run runner:clean-staging --json && bun run format && bun run ci` exits `0` with `phase4-inventory` locked at `0 / 7,856` and `ring1b-inventory` locked at `0 / 1,312`.

---

## Locked Decisions From `grill.md`
- **`P5.07-Q1` (Additive `OccupationAutomationExposureSchema` Extensions & Dual-Adapter `0`-Diff Replay)**: Keep `DATASET_MANIFEST.length === 55` and the `64` US SOC-2018 rows in `data/robotics/occupation-exposure.jsonl` (zero synthetic non-US duplicate rows; 4-region breakevens live in `analyze:robotics-tco` + dossier). Extend `OccupationAutomationExposureSchema` additively with `11` nullable/defaulted fields: `replacement_rate_2035_low_pct`, `replacement_rate_2035_high_pct`, `replacement_rate_2040_low_pct`, `replacement_rate_2040_high_pct`, `employer_benefit_multiplier` (`1.0–2.5`), `fully_loaded_annual_wage_usd`, `robot_fte_annual_tco_mid_usd`, `tco_wage_ratio_2030_mid`, `tco_model_evidence_tier` (`EvidenceTierSchema`, `'E5_STRUCTURAL_ESTIMATE'`), `tco_model_source_ids` (default `[]`, array FK → `sources` in `manifest.ts`), and `tco_model_notes` (leaving `P5.05`'s `notes` and `secondary_source_ids` byte-for-byte untouched). Harden `.superRefine()` backward-compatibly so legacy `schema.test.ts` fixtures pass unchanged while pairing `2035_{low,high}` and `2040_{low,high}` and enforcing `low <= mid <= high` at every horizon plus `2030 <= 2035 <= 2040` across all 3 tracks. Update `onet-oews.ts` to preserve all `17` `P5.07` columns verbatim on `upsert` replay.
- **`P5.07-Q2` (Closed-Form CRF Robot-FTE TCO Equation, Multi-Shift Utilization & `1:N` Teleop Accounting)**: Compute `CRF(r, L) = r(1+r)^L / ((1+r)^L - 1)`, `TCO_unit = (ASP + Integration) * CRF(r, L) + m_maint * ASP + C_sw + E_mwh * P_elec + W_sup / N_teleop`, `FTE_eff = min(shifts_sector, max_robot_shifts) * u_uptime * eta_speed`, `TCO_FTE = TCO_unit / FTE_eff`, and exact closed-form `CapEx* = (W_loaded * FTE_eff - (C_sw + E_mwh * P_elec + W_sup / N_teleop)) / (CRF(r, L) + m_maint * theta_asp)` (`theta_asp = ASP / (ASP + Integration) = 0.80`) across 3 humanoid hardware regimes (`low_tco_optimistic`: `$25k+$5k / 5yr / 8% / 12% maint / $2.4k sw / 85% uptime / 0.95 speed / 1:20 teleop`; `mid_central_2030`: `$40k+$10k / 4yr / 10% / 18% maint / $4.8k sw / 75% uptime / 0.80 speed / 1:8 teleop / 5.0 MWh/yr @ $50/MWh`; `high_tco_conservative`: `$65k+$15k / 3yr / 12% / 25% maint / $7.2k sw / 60% uptime / 0.65 speed / 1:3 teleop`) plus 2 non-humanoid baselines (`amazon-proteus-amr`, `fanuc-industrial-6axis-ref`) and sector shift factors (`2.0` `automotive_assembly`/`warehousing_logistics`, `1.5` `food_prep_qsr`/`eldercare_support`, `1.3` `retail_stocking`, `1.2` `commercial_cleaning`, `1.0` `construction_trades`/`agriculture_harvesting`/`white_collar_reference`).
- **`P5.07-Q3` (Empirical BLS ECEC Q3 2026 Employer Burden & 4-Region Wage Calibration)**: Build zero-auth Adapter **#49 `robotics-tco`** (`packages/pipeline/src/adapters/robotics-tco.ts`) fetching and SHA-256-caching Public-Domain **BLS ECEC September 2026 Table 4 (`USDL-26-1860`, released `2026-12-16`, `https://www.bls.gov/news.release/ecec.t04.htm`, `src-p507-bls-ecec-2026-q3`, `DEFAULT_BLS_WEB_USER_AGENT`)** to extract exact `Total Comp / Wages` multipliers (`1.5290×` mfg production, `1.4555×` transp/mat moving, `1.4417×` construction, `1.3725×` healthcare service & `1.5124×` RN `29-1141`, `1.3021×` private service & agriculture proxy w/ Footnote 2 caveat, `1.2668×` retail sales, `1.2395×` accommodation/food services, `1.4585×`/`1.4570×` white-collar prof/office). Pair with live `P5.04` SQLite series for `EU-27`/`DE` (Eurostat `lc_lci_lev` un-multiplied × `1,750 hr/yr`), `JP`/`KR` (ILOSTAT nominal USD × `12` × `1.18×`/`1.20×` statutory load + weak-yen sensitivity), and `CN`/EM (ILOSTAT 2022 `ISIC C/H` `$833/$817/mo` × `12` × `1.10×–1.30×`, tested under both Western and `$18k–$28k` Chinese domestic ASP).
- **`P5.07-Q4` (4-Factor Multiplicative Logistic Replacement S-Curves, Layer-6 SPOF Supply Check & `P5.06` Haircuts)**: Compute gross task-FTE physical replacement (`E5_STRUCTURAL_ESTIMATE`, distinct from net aggregate unemployment deferred to `P5.08`) via `R_{i,s}(t) = C_i^task(s) * Phi_econ(W_loaded / TCO_{i,s}(t)) * Psi_Moravec(m_i, s, t) * S_diff(t; t_0, k_s) * alpha_inst`: (1) task-bundling ceiling `C_i^task` anchored to `physical_repetitive_exposure_0_1`, `onet_indoors_controlled_cx_1_5`, and licensure caps (`white_collar_reference` strictly `<= 2.0%` 2030 mid / `<= 5.0%` 2040 high); (2) logistic economic payback gate `Phi_econ` with `-8%/-12%/-16%/yr` TCO learning curves bounded by BOM floors (`$15k–$25k`); (3) Moravec 2.0 gate `Psi_Moravec` anchored to `P5.02` (`0/24` VLAs disclose continuous intervention `%`) and `P5.03` (`22-DoF` hand durability wall); (4) capital-stock turnover & Layer-6 SPOF ramp gate `S_diff(t)` cross-checked against implied US cumulative fleet demand vs. `P5.01` `603k/yr` IFR industrial and `P5.03` NdFeB/actuator/hand ceilings; and (5) `P5.06` regional institutional multipliers (`US 1.00×` baseline in canonical table; analyzer adds `EU/DE 0.65×`, `JP/KR 1.10×`, `CN 0.85×`). Zero cross-sector pooled grand mean.
- **`P5.07-Q5` (Validator Pass `4am`, View `#55`, `analyze:robotics-tco`, 8-Section Dossier & Finding #74)**: Add Pass `4am` (`5` invariants + negative tests), extend `#53 v_occupation_exposure_panel` additively and append `#55 v_robotics_tco_replacement_curves` (`55` SQL views / `56` JSON exports; update `pipeline.test.ts:140` `55 → 56`), build `packages/cli/src/robotics-tco-scurves.ts` (`bun run analyze:robotics-tco [--json]`), author 8-section `content/robotics/repetitive-workspace-replacement-curves.md`, append Paper VIII Finding **#74** (`find-robot-fte-tco-teleop-breakeven-regional-divergence-and-eight-sector-scurves-2026`, `E5_STRUCTURAL_ESTIMATE`, Ring 2B sources only — ZERO Phase 3/4 `source_ids`), enrich `mech-dual-front-displacement-fiscal-contraction` prose only, update `ATTRIBUTION.md`, `AGENTS.md`, and mark `P5.07` `[x]` in `ROADMAP.md`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **SPDX Snapshot Allowlist & SHA-256 Hygiene**: `src-p507-bls-ecec-2026-q3` uses `storage_mode: 'metadata_only'`, `license_spdx: 'Public-Domain'`, dedicated URL `https://www.bls.gov/news.release/ecec.t04.htm`, real lowercase 64-hex SHA-256 from `.cache/raw/robotics-tco/<YYYY-MM-DD>/`, and `published_at: '2026-12-16'` (`<= captured_at`). Zero duplicate `canonical_url` (`dup_urls = 4` unchanged).
  - **Strict `E5` Epistemic Labeling**: Every modeled TCO, breakeven CapEx, and `2030–2040` replacement S-curve cell carries `tco_model_evidence_tier: 'E5_STRUCTURAL_ESTIMATE'`, cleanly separated from `P5.05`'s `E1` empirical O*NET/OEWS baseline (`notes` and `secondary_source_ids` untouched).
  - **Strict Non-Pooling Rule**: Zero cross-sector pooled grand mean and zero cross-region pooled average in SQL views, CLI output, or dossier.
  - **Strict Phase 3/4 Lock Isolation**: ZERO Phase 3 or Phase 4 `source_ids` inside `tco_model_source_ids`, Finding `#74`, or `mechanisms.yaml` prose edits — guaranteeing `phase4-cards --offline --dry-run` and `ring1b-cards --offline --dry-run` stay `0`-diff / `0`-stagedFiles, `phase4-inventory` stays locked at `0 / 7,856`, and `ring1b-inventory` stays locked at `0 / 1,312`.
  - **Bidirectional Falsification & Non-Investment-Advice**: Test both rapid-substitution and slow-substitution theses symmetrically; label all OEM/robot-cost modeling strictly academic industrial-economics research (not investment advice).
- **Verified Upstream & Architecture Quirks**:
  1. **BLS ECEC `USDL-26-1860` (`https://www.bls.gov/news.release/ecec.t04.htm`)**: Live-probed `HTTP 200` on `2026-12-27` with `DEFAULT_BLS_WEB_USER_AGENT = 'ai-research/0.1 (nikdelvin.dev@gmail.com)'` (no WAF bypass). **Footnote 2** explicitly states agriculture, forestry, farming, and hunting are excluded — map `agriculture_harvesting` to `Private industry workers` / `Service occupations` (`1.3021×`) with an explicit Footnote 2 caveat plus `1.15×–1.45×` sensitivity in `analyze:robotics-tco`.
  2. **Eurostat `lc_lci_lev` Already Includes Employer Taxes/Benefits**: Never multiply Eurostat `DE`/`EU-27` hourly labor cost (`€49.50/$55.97`, `€35.80/$40.48`, `€35.00/$39.57`, `€30.60/$34.60`) by an employer benefit multiplier — doing so would double-count payroll taxes.
  3. **Package Dependency Direction**: `packages/cli` depends on `@ai-research/pipeline` (not vice versa). Place all shared pure closed-form CRF TCO, ECEC Table 4 parser, and 4-factor S-curve helper functions inside `packages/pipeline/src/adapters/robotics-tco.ts` and import them inside `packages/cli/src/robotics-tco-scurves.ts` (zero duplication).
  4. **Write Policy & Dual-Adapter `upsert` Preservation**: `occupation_exposure` is `upsert`; `onet-oews.ts` must preserve all `17` `P5.07` columns verbatim (`robot_fte_breakeven_capex_usd`, `replacement_rate_2030_{low,mid,high}_pct`, `replacement_rate_2035_{low,mid,high}_pct`, `replacement_rate_2040_{low,mid,high}_pct`, `employer_benefit_multiplier`, `fully_loaded_annual_wage_usd`, `robot_fte_annual_tco_mid_usd`, `tco_wage_ratio_2030_mid`, `tco_model_evidence_tier`, `tco_model_source_ids`, `tco_model_notes`) so `onet-oews --offline --dry-run` reports `0` updates after `robotics-tco` merges.
  5. **YAML Preservation**: Preserve all comments in `data/registries/providers.yaml` and `data/synthesis/mechanisms.yaml`.

---

## Proposed Changes

### Component 1 — Schemas, Registries & Pipeline (`packages/schema`, `packages/pipeline`)

#### [MODIFY] `packages/schema/src/robotics.ts`
- Keep `DATASET_MANIFEST.length === 55`. Add `11` nullable/defaulted fields to `OccupationAutomationExposureSchema`:
  - `replacement_rate_2035_low_pct: z.number().min(0).max(100).nullable().default(null)`
  - `replacement_rate_2035_high_pct: z.number().min(0).max(100).nullable().default(null)`
  - `replacement_rate_2040_low_pct: z.number().min(0).max(100).nullable().default(null)`
  - `replacement_rate_2040_high_pct: z.number().min(0).max(100).nullable().default(null)`
  - `employer_benefit_multiplier: z.number().min(1).max(2.5).nullable().default(null)`
  - `fully_loaded_annual_wage_usd: z.number().positive().nullable().default(null)`
  - `robot_fte_annual_tco_mid_usd: z.number().positive().nullable().default(null)`
  - `tco_wage_ratio_2030_mid: z.number().positive().nullable().default(null)`
  - `tco_model_evidence_tier: EvidenceTierSchema.nullable().default(null)`
  - `tco_model_source_ids: z.array(SlugIdSchema).default([])`
  - `tco_model_notes: z.string().min(1).nullable().default(null)`
- Harden `.superRefine()` **backward-compatibly** (existing `schema.test.ts` cases passing `2030` `{low,mid,high}` with `null` `2035`/`2040` MUST still pass):
  - Pair `replacement_rate_2035_{low,high}_pct` (both `null` OR both non-null requiring non-null `2035_mid` and `low <= mid <= high`).
  - Pair `replacement_rate_2040_{low,high}_pct` (both `null` OR both non-null requiring non-null `2040_mid` and `low <= mid <= high`).
  - Enforce temporal monotonicity across all 3 tracks when paired: `2030_low <= 2035_low <= 2040_low`, `2030_mid <= 2035_mid <= 2040_mid`, `2030_high <= 2035_high <= 2040_high`.

#### [MODIFY] `packages/schema/src/manifest.ts`
- On `occupation_exposure` (`line 683`): add `{ field: 'tco_model_source_ids', targetTable: 'sources', isArray: true }` to `fks`, and append `'tco_model_notes'` to `searchFields.body`.

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Keep all existing `OccupationAutomationExposureSchema` assertions green; add tests for: (a) complete `P5.07` `9`-cell row accepted, (b) partial `2035_low` without `2035_high` rejected, (c) `2035_high < 2035_mid` rejected, (d) `2040_low < 2035_low` rejected, (e) `employer_benefit_multiplier < 1.0` or `> 2.5` rejected.

#### [MODIFY] `packages/pipeline/src/adapters/onet-oews.ts`
- Extend the `upsert` preservation block (`lines 780–787` and `816–821`) to preserve all `11` new `P5.07` fields verbatim (`nullableNumber` / `nullableString` / `stringArray`), leaving `notes` and `secondary_source_ids` untouched.

#### [MODIFY] `packages/pipeline/test/onet-oews.test.ts`
- Extend the replay-preservation unit test to assert all `17` `P5.07` columns survive `buildOccupationExposureRows()` unchanged, plus verify `onet-oews --offline --dry-run` produces `0` updates after `robotics-tco` merges.

#### [NEW] `packages/pipeline/src/adapters/robotics-tco.ts`
- Export zero-auth **Adapter #49** (`ADAPTER_ID_ROBOTICS_TCO = 'robotics-tco'`, `providerId: 'bls-ecec'`, `ring: '2B'`, `paperId: 'paper_6'`) and pure deterministic math/parsing functions reused by `packages/cli/src/robotics-tco-scurves.ts`:
  - `BLS_ECEC_T04_URL = 'https://www.bls.gov/news.release/ecec.t04.htm'`, `SRC_BLS_ECEC_2026_Q3 = 'src-p507-bls-ecec-2026-q3'`.
  - `parseBlsEcecTable4(htmlText)`: deterministic HTML `<tr>`/`<td>` parser extracting exact `{ totalComp, wages, benefits, benefitSharePct, burdenMultiplier }` keyed by section + occupation label (e.g., `Manufacturing industry::Production occupations`, `Transportation and material moving occupations`, `Construction industry`, `Health care and social assistance industry::Service occupations`, `Health care and social assistance industry::Registered nurse occupations`, `Service occupations`, `Retail trade industry::Sales and related occupations`, `Accommodation and food services industry`, `Management, professional, and related occupations`, `Office and administrative support occupations`). Throw loudly if any required ECEC row fails to parse.
  - `mapOccupationEcecMultiplier(occ, ececRows)`: deterministic SOC/sector mapping returning `{ multiplier, ececLabel, caveat }` (`1.5290×` mfg production, `1.4555×` transp/mat moving, `1.4417×` construction, `1.5124×` RN `29-1141` / `1.3725×` other eldercare, `1.3021×` cleaning & agriculture w/ Footnote 2 note, `1.2668×` retail, `1.2395×` food prep, `1.4585×`/`1.4570×` white-collar prof/office).
  - `HUMANOID_TCO_REGIMES`: typed `as const` presets for `low_tco_optimistic`, `mid_central_2030`, `high_tco_conservative` + `SPECIALIZED_BASELINES` (`amazon-proteus-amr`, `fanuc-industrial-6axis-ref`) + `SECTOR_SHIFT_DEFAULTS`.
  - `computeCrf(rate, lifeYears)`, `computeRobotFteTco(params)`, `computeBreakevenCapexUsd(params)`: exact closed-form equations per `P5.07-Q2`.
  - `computeReplacementSCurves(params)`: 4-factor multiplicative logistic model (`C_task * Phi_econ * Psi_Moravec * S_diff * alpha_inst`) returning `{ r2030: { low, mid, high }, r2035: { low, mid, high }, r2040: { low, mid, high }, factors }`, applying BOM floors (`$15k`/`$20k`/`$25k`), TCO learning rates (`-16%`/`-12%`/`-8%/yr`), `white_collar_reference` quarantine (`<= 2.0%` 2030 mid, `<= 5.0%` 2040 high), and strict monotonicity clamp.
  - `TCO_MODEL_RING2B_SOURCES`: strictly Ring 2B IDs ONLY (`src-p507-bls-ecec-2026-q3`, `src-onet-31-1-db`, `src-oews-may-2025-nat`, `src-p503-tesla-10k-fy2025`, `src-p503-novanta-10k-fy2025`, `src-p506-acemoglu-restrepo-2020-jpe`, `src-p506-dauth-2021-jeea`) — **ZERO Phase 3 or Phase 4 `source_ids`**.
  - Fetch `BLS_ECEC_T04_URL` using `ctx.http.fetch` with `headers: { 'User-Agent': DEFAULT_BLS_WEB_USER_AGENT }`; load canonical `occupation_exposure` via `loadCanonicalTable(ctx.rootDir, 'occupation_exposure')` (64 rows); merge `17` `P5.07` fields cleanly while leaving EVERY `P5.05` empirical field (`notes`, `secondary_source_ids`, O*NET/OEWS/Eloundou/Felten) untouched; emit `1` `PrimarySource` (`src-p507-bls-ecec-2026-q3`) and `1` `PrismaScreeningLog` (`64` identified / `64` screened / `64` included, `paper_id: 'paper_6'`).

#### [MODIFY] `packages/pipeline/src/index.ts`, `packages/pipeline/src/rate-limiter.ts`, `data/registries/providers.yaml`
- Register & export `roboticsTcoAdapter` as Adapter **#49** in `ADAPTER_REGISTRY`.
- Add rate limit `'robotics-tco': { minIntervalMs: 500, maxConcurrent: 1 }` and `'bls-ecec': { minIntervalMs: 500, maxConcurrent: 1 }`.
- Append `bls-ecec` (`tier: A3`, `ring: '2B'`, `auth_mode: 'none'`, `license_spdx: 'Public-Domain'`, `canonical_targets: ['occupation_exposure', 'sources']`) to `data/registries/providers.yaml` preserving all YAML comments.

#### [NEW] `packages/pipeline/test/robotics-tco.test.ts`
- Deterministic unit tests for:
  1. `parseBlsEcecTable4` HTML extraction & exact `Total Comp / Wages` ratio assertions (`1.5290`, `1.4555`, `1.2395`, etc.).
  2. Closed-form `computeCrf`, `computeRobotFteTco`, and `computeBreakevenCapexUsd` identity check (plugging `CapEx*` back into `computeRobotFteTco` yields `TCO_FTE === W_loaded` within `$1`!).
  3. 4-factor S-curve monotonicity (`low <= mid <= high` and `2030 <= 2035 <= 2040`), `white_collar_reference` quarantine (`<= 2.0%` / `<= 5.0%`), and regional institutional ordering (`EU/DE < US < JP/KR` holding wage equal).
  4. Zero `canonical_url` collisions and zero Phase 3/4 `source_ids` inside `TCO_MODEL_RING2B_SOURCES`.
  5. Offline `0`-diff replay via `runAdapter(roboticsTcoAdapter, { mode: 'offline', dryRun: true })`.

---

### Component 2 — Validation, SQLite Views & CLI (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Append **Pass `4am`** (right after Pass `4al`; activated when any row in `parsed.occupation_exposure` carries non-null `tco_model_evidence_tier` or `fully_loaded_annual_wage_usd`, keeping minimal `Pass 4ak` fixtures unaffected), enforcing `5` invariants:
  1. **`64/64` completeness & `E5` tier lock**: all `occupation_exposure` rows must have non-null `robot_fte_breakeven_capex_usd`, `employer_benefit_multiplier`, `fully_loaded_annual_wage_usd`, `robot_fte_annual_tco_mid_usd`, `tco_wage_ratio_2030_mid`, all `9` replacement-rate cells, `tco_model_evidence_tier === 'E5_STRUCTURAL_ESTIMATE'`, and non-null `tco_model_notes`.
  2. **Arithmetic parity**: `|fully_loaded_annual_wage_usd - median_annual_wage_usd * employer_benefit_multiplier| / fully_loaded_annual_wage_usd <= 0.005`, and `|tco_wage_ratio_2030_mid - (robot_fte_annual_tco_mid_usd / fully_loaded_annual_wage_usd)| <= 0.01`.
  3. **Full 9-cell uncertainty & temporal monotonicity**: `low <= mid <= high` at each of `2030`, `2035`, `2040` and `2030 <= 2035 <= 2040` across `low`, `mid`, and `high` tracks.
  4. **White-collar physical-only ceiling**: every `white_collar_reference` row must satisfy `replacement_rate_2030_mid_pct <= 2.0` and `replacement_rate_2040_high_pct <= 5.0`.
  5. **`tco_model_source_ids` hygiene**: non-empty, deduplicated, and not repeating `source_id`.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Extend View `#53 v_occupation_exposure_panel` additively with the `11` new `P5.07` columns.
- Append SQLite View **`#55 v_robotics_tco_replacement_curves`** (`55` SQL views / `56` JSON exports), grouped strictly by `sector_group` (**zero cross-sector pooled grand mean**):
  - `sector_group`, `soc_count`, `sector_emp_k`
  - `wtd_base_annual_wage_usd`, `wtd_benefit_multiplier`, `wtd_loaded_annual_wage_usd`
  - `wtd_breakeven_capex_usd`, `wtd_robot_fte_tco_mid_usd`, `wtd_tco_wage_ratio_2030_mid`
  - `wtd_rep_2030_low_pct`, `wtd_rep_2030_mid_pct`, `wtd_rep_2030_high_pct`
  - `wtd_rep_2035_low_pct`, `wtd_rep_2035_mid_pct`, `wtd_rep_2035_high_pct`
  - `wtd_rep_2040_low_pct`, `wtd_rep_2040_mid_pct`, `wtd_rep_2040_high_pct`
  - `implied_displaced_2030_low_k`, `implied_displaced_2030_mid_k`, `implied_displaced_2030_high_k`
  - `implied_displaced_2035_mid_k`, `implied_displaced_2040_mid_k`
  - `wtd_phys_exposure`, `wtd_moravec_barrier`, `tco_model_evidence_tier`
  - Ordered by `wtd_rep_2035_mid_pct DESC, sector_group ASC`.

#### [NEW] `packages/cli/src/robotics-tco-scurves.ts` & `packages/cli/test/robotics-tco-scurves.test.ts`
- Zero-dep deterministic analyzer wired as **`bun run analyze:robotics-tco [--json]`** (`packages/cli/src/index.ts`, `package.json`):
  1. **9-Sector SQLite Summary** from `v_robotics_tco_replacement_curves` (strictly non-pooled; `pooledGrandMean: null`).
  2. **TCO Component Breakdown & Sensitivity Grid**: 3 humanoid regimes (`optimistic`, `central_2030`, `conservative`) + `amazon-proteus-amr` / `fanuc-industrial-6axis-ref` baselines, sweeping `ASP ($20k–$65k)`, `life (3–5 yr)`, `maint (10%–25%)`, `uptime (55%–90%)`, `teleop N (2–30)`, and `shifts (1.0–2.5)`.
  3. **4-Region Comparative Breakeven Matrix** reading live `P5.04` SQLite series (`US`, `DE`, `EU-27`, `JP`, `KR`, `CN`) — un-multiplied Eurostat `lc_lci_lev`, `JP/KR` statutory loads + weak-yen stress, `CN` under Western vs. `$18k–$28k` domestic ASP, plus `P5.06` institutional multipliers (`US 1.00×`, `EU/DE 0.65×`, `JP/KR 1.10×`, `CN 0.85×`).
  4. **Physical Fleet Supply-Feasibility Sanity Check**: translates implied `2030`/`2035`/`2040` US gross displaced FTEs (`8` physical sectors) into implied robot units (`displaced_FTEs / FTE_eff`) and compares against `P5.01` (`603,307` IFR 2025 global installs) and `P5.03` NdFeB / actuator / hand-DoF ceilings — flagging any scenario exceeding feasible manufacturing ramp.
  5. **`3` Symmetric Falsifiable Hypotheses (`H1–H3`)**: `H1` Teleop & Hand-Wear Dominance Over Bare ASP, `H2` Regional Wage vs. Domestic BOM Arbitrage (`CN`/`JP`/`KR` vs. `US`/`DE`), `H3` Moravec 2.0 & SPOF Ceiling vs. Multi-Shift Beachheads.
- Unit tests verify zero `NaN`/`Infinity`, `pooledGrandMean === null`, `55` views, exact `9` sectors, supply-sanity arithmetic, and live `P5.04`/`P5.05`/`P5.06` joins.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(55)` → **`56`**, assert `v_robotics_tco_replacement_curves.json` exists with `9` rows, and add **Pass `4am` negative tests** covering all `5` invariants (missing modeled column / wrong tier, loaded-wage arithmetic drift, inverted `2035`/`2040` bounds, `white_collar_reference > 2.0%` 2030 mid, duplicate `tco_model_source_ids`).

---

### Component 3 — Canonical Data, Dossiers & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/robotics/occupation-exposure.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Merged exclusively via `bun run sync robotics-tco` → `bun run merge <run-id> --apply`:
  - `occupation_exposure`: `64` rows updated (`17` `P5.07` columns populated; `P5.05` empirical fields untouched).
  - `sources`: `1,982 → 1,983` (`+1` `src-p507-bls-ecec-2026-q3` SHA-256 verified, `dup_urls = 4`).
  - `prisma_logs`: `118 → 119`.

#### [NEW] `content/robotics/repetitive-workspace-replacement-curves.md`
- 8-section SQLite-anchored monograph:
  1. **Executive Verdict & Non-Pooling / `E5` Scope Rules** (gross task-FTE vs. net unemployment deferred to `P5.08`).
  2. **First-Principles Robot-FTE TCO Model & BLS ECEC Burden Table** (exact CRF formula, `3` humanoid regimes, AMR/6-axis baselines, `USDL-26-1860` ratios + Footnote 2).
  3. **4-Region Comparative Wage & Breakeven Matrix** (`US`, `DE`, `EU-27`, `JP`, `KR`, `CN` — un-multiplied Eurostat, weak-yen sensitivity, Chinese domestic `$18k–$28k` ASP).
  4. **8-Sector (+ White-Collar Control) `2030/2035/2040` Replacement S-Curves** (exact `v_robotics_tco_replacement_curves` table + flagship SOC profiles).
  5. **Sensitivity Analysis (`ASP`, Depreciation, Maintenance, Uptime, `1:N` Teleop, Shifts)**.
  6. **Layer-6 SPOF Supply-Feasibility Sanity Check & `P5.06` Institutional Haircuts**.
  7. **Steelmanned Counter-Evidence** (against both rapid humanoid substitution *and* slow-adoption complacency).
  8. **Bidirectional `2027–2030` Falsification Triggers & `P5.08`/`P5.09` Handoff**.

#### [MODIFY] `data/synthesis/findings.jsonl`, `data/synthesis/mechanisms.yaml`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append Paper VIII Finding **#74** (`find-robot-fte-tco-teleop-breakeven-regional-divergence-and-eight-sector-scurves-2026`, `finding_kind: 'empirical_law'` or `'policy_or_macro_verdict'` — verify `FindingKindSchema`, use `'policy_or_macro_verdict'` or `'model_or_scaling_law'` matching `P5.07`'s `E5_STRUCTURAL_ESTIMATE` modeling status, `step_id: 'P5.07'`, `rings: ['2B', '2']`, `paper_ids: ['paper_6', 'paper_8']`, `evidence_tier: 'E5_STRUCTURAL_ESTIMATE'`, citing strictly Ring 2B `src-p507-*`/`src-onet-*`/`src-oews-*`/`src-labor-*`/`src-p503-*`/`src-p506-*` — ZERO Phase 3/4 `source_ids`).
- Enrich `mech-dual-front-displacement-fiscal-contraction` prose only in `data/synthesis/mechanisms.yaml` (zero new Phase 3/4 `source_ids`).
- Update `ATTRIBUTION.md` (`BLS ECEC USDL-26-1860`, `Public-Domain`), `AGENTS.md` §5 (`analyze:robotics-tco`, View `#55`, Pass `4am`) & §6 (ECEC Footnote 2 + Eurostat non-doubling + dual-adapter replay quirks), and mark **`P5.07`** `[x]` in `ROADMAP.md`.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries**:
   - `bun run query "SELECT sector_group, soc_count, ROUND(sector_emp_k,1) AS emp_k, wtd_loaded_annual_wage_usd, wtd_breakeven_capex_usd, wtd_tco_wage_ratio_2030_mid, wtd_rep_2030_low_pct, wtd_rep_2030_mid_pct, wtd_rep_2030_high_pct, wtd_rep_2035_mid_pct, wtd_rep_2040_mid_pct FROM v_robotics_tco_replacement_curves"`
   - `bun run query "SELECT COUNT(*) AS total, COUNT(fully_loaded_annual_wage_usd) AS loaded, COUNT(replacement_rate_2035_low_pct) AS b35, COUNT(replacement_rate_2040_high_pct) AS b40, SUM(CASE WHEN tco_model_evidence_tier='E5_STRUCTURAL_ESTIMATE' THEN 1 ELSE 0 END) AS e5_cnt FROM occupation_exposure"` *(expect `64, 64, 64, 64, 64`)*
   - `bun run query "SELECT COUNT(*) AS wc_violations FROM occupation_exposure WHERE sector_group='white_collar_reference' AND (replacement_rate_2030_mid_pct > 2.0 OR replacement_rate_2040_high_pct > 5.0)"` *(expect `0`)*
   - `bun run query "SELECT COUNT(*) AS mono_violations FROM occupation_exposure WHERE replacement_rate_2030_low_pct > replacement_rate_2030_mid_pct OR replacement_rate_2030_mid_pct > replacement_rate_2030_high_pct OR replacement_rate_2035_low_pct > replacement_rate_2035_mid_pct OR replacement_rate_2035_mid_pct > replacement_rate_2035_high_pct OR replacement_rate_2040_low_pct > replacement_rate_2040_mid_pct OR replacement_rate_2040_mid_pct > replacement_rate_2040_high_pct OR replacement_rate_2030_mid_pct > replacement_rate_2035_mid_pct OR replacement_rate_2035_mid_pct > replacement_rate_2040_mid_pct"` *(expect `0`)*
   - `bun run query "SELECT source_id, content_sha256 IS NOT NULL AS sha_ok FROM sources WHERE source_id LIKE 'src-p507-%'"` *(expect `1` row, `sha_ok = 1`)*
   - `bun run query "SELECT COUNT(*) AS dup_urls FROM (SELECT canonical_url FROM sources GROUP BY canonical_url HAVING COUNT(*) > 1)"` *(expect `4`)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check modeled `US` humanoid `TCO_FTE` against `amazon-proteus-amr` (`$15k` BOM, `12h` runtime, zero hand DoF) and `fanuc-industrial-6axis-ref` (`$55k` ASP, `>100k hr MTBF`), and compare implied `2030`/`2035` US fleet units directly against `P5.01` (`603k/yr` global IFR) and `P5.03` (`MP Materials Independence TX 3,000 t/yr`, `3.62M` IFR actuators/yr).
   - Steelman **against rapid substitution**: `22-DoF` hand replacement cycles, undisclosed continuous intervention `%` (`0/24` VLAs), `1:3` conservative teleop dragging TCO above US low-wage food/retail/cleaning sectors, `Park & Shin (ADB 2025)` zero AI+robot synergy, union retention (`Dauth`), and `CN` `$8k–$18k` wage hurdle.
   - Steelman **against slow substitution**: Chinese domestic BOM deflation (`Unitree G1 $9k/$16k`, `AgiBot $22k/$35k`), `2.0`-shift factory/warehouse amortization halving `TCO_FTE`, `JP`/`KR`/`DE`/`CN` demographic shrinkage creating willingness-to-pay above short-run accounting payback, and `1,000 Hz` dual-system VLA scaling (`Helix 02`, `π*0.6`).

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**:
   - `bun test packages/schema/test/schema.test.ts packages/pipeline/test/robotics-tco.test.ts packages/pipeline/test/onet-oews.test.ts packages/cli/test/robotics-tco-scurves.test.ts packages/cli/test/pipeline.test.ts packages/cli/test/phase4-inventory.test.ts packages/cli/test/ring1b-inventory.test.ts`
   - `bun run sync robotics-tco --offline --dry-run` → `0` added / `0` updated / `0` conflicts.
   - `bun run sync onet-oews --offline --dry-run` → `0` added / `0` updated / `0` conflicts.
   - `bun run sync robotics-econometrics --offline --dry-run`, `bun run sync labor-unemployment --offline --dry-run`, `bun run sync phase4-cards --offline --dry-run`, `bun run sync ring1b-cards --offline --dry-run` → `0` diffs & `0` stagedFile drift.
2. **Analytical & Inventory Checks**:
   - `bun run analyze:robotics-tco --json`
   - `bun run inventory:phase4` (`0 / 7,856` `unfilled_gap`) & `bun run inventory:ring1b` (`0 / 1,312` `unfilled_gap`).
3. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` *(must exit `0`)*.
4. **Commit Gate**:
   - `bun run runner:commit --message "auto(P5.07): model robot-FTE TCO breakeven and 8-sector replacement S-curves" --branch auto/phases-4-8 --mode implement --unit phase_5_step_07 --step P5.07 --json`.
5. **Phase 5 Threaded Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 5 --step P5.07 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver as a reply on Phase 5 thread `1a2b7f9a35d9415e`.
