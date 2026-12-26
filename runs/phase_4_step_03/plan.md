# Implementation Plan — `P4.03` (Ingest Epoch AI Frontier Data Centers: `data_centers.csv`, Timelines & Cooling)

## Goal Description
Ingest Epoch AI's satellite-verified Frontier Data Centers archive (`https://epoch.ai/data/data_centers/data_centers.zip`, `CC-BY-4.0`) into canonical `data/macro/data-centers.jsonl` (`101` campuses across `13` countries), reconciling **IT power** (`16.489 GW` current → `41.556 GW` peak planned, **`2.52x`**) against **total facility grid power** (`21.385 GW` current → `54.465 GW` peak planned, **`2.55x`**, implied PUE `1.297 → 1.311`), H100-equivalents (`17.513M → 74.086M`, `4.23x`), CapEx (`$624.62B → $1,574.24B`), cooling/water footprints, and construction timelines. Expose SQLite view `v_datacenter_pipeline`, lock physical/accounting invariants mechanically via `validator.ts` Pass `4s`, author the SQLite-anchored Ring 2 empirical dossier `content/macro/epoch-frontier-datacenters-2026.md`, and append Paper VIII finding #38 (`find-epoch-frontier-datacenters-operational-vs-planned-gap-2026`).

**`ROADMAP.md` Completion Gate**: Populate active, under-construction, permitted, announced, and delayed/cancelled AI campuses (MW/GW, H100-eq, cooling, CapEx); inspect gap between announced vs. operational GW (documenting transparently why Epoch's satellite-verified archive yields `81` `operational`, `20` `under_construction`, and `0` `permitted`/`announced`/`delayed_or_cancelled`).

---

## Locked Decisions From `grill.md`
- **`P4.03-Q1` (Power-Basis Reconciliation & Additive Schema Extension)**: Keep 55-table `DATASET_MANIFEST` intact; treat `power_capacity_mw`, `h100_equivalents_est`, and `capex_usd_b` uniformly as **peak planned facility totals** across all `101` campuses, and add strictly additive nullable/defaulted fields (`current_power_capacity_mw`, `current_it_power_mw`, `planned_it_power_mw`, `pue_est`, `current_h100_equivalents_est`, `current_capex_usd_b`, `project_name`, `owner_confidence`, `tenant_org_ids`, `chip_types`, `cooling_technologies`, `cooling_notes`, `first_observed_construction_date`, `timeline_milestones_count`, `snapshot_date`) plus FTS5 `searchFields` on `data_centers`.
- **`P4.03-Q2` (Upstream Archive Source & Cooling Hardware Catalog Scope)**: Fetch and cache the single authoritative `data_centers.zip` via `HttpCacheClient` into `.cache/raw/epoch-datacenters/<YYYY-MM-DD>/` with SHA-256 provenance, unpack via `extractZipEntries()`, join `data_centers.csv` + `data_center_timelines.csv` + `data_center_chip_quantities.csv` into `101` campus rows (converting `Water use (MGD) * 365` to `water_usage_m_gal_yr` on the `10` reporting sites and extracting `cooling_technologies` from timeline observations on `43/101` sites), and summarize the `670`-SKU chiller/cooling-tower reference library (`143` chillers + `527` cooling towers) in `content/macro/epoch-frontier-datacenters-2026.md`.
- **`P4.03-Q3` (Organization Resolution, Confidence Tags & 10 Blank-Owner Colocation Sites)**: Add the `10` real named AI-infra/tenant orgs (`nebius`, `nscale`, `g42`, `core42`, `ai-xpv-platform`, `cipher-mining`, `firmus`, `china-mobile`, `china-unicom`, `reflection-ai`) to `data/registries/orgs.yaml` plus exact `epoch-datacenters` aliases (`SpaceXAI`→`xai`, `Google`→`alphabet`, `Meta`→`meta-ai`, `Alibaba`→`alibaba-qwen`, `Softbank`→`softbank`, etc.) in `data/registries/aliases.yaml`; strip `#confident`/`#likely`/`#speculative` tags into `owner_confidence`; map the `10` blank-`Owner` colocation sites honestly to `owner_org_id: 'other-industry'` with `owner_confidence: 'unreported'` (preserving landlord names in facility `name`); populate `tenant_org_ids` from `Users` and set `operator_org_id` only when a distinct primary tenant/operator exists.
- **`P4.03-Q4` (Status Taxonomy, Satellite Survivorship Bias & Counter-Evidence)**: Keep `epoch-datacenters.ts` 100% pure Epoch-sourced (`81` `operational` + `20` `under_construction` = `101` rows, `announced_date: null`, `first_observed_construction_date`: earliest timeline date); explicitly audit Epoch's satellite survivorship bias and `0` `permitted`/`announced`/`delayed_or_cancelled` count in `content/macro/epoch-frontier-datacenters-2026.md` alongside independent macro pipeline triangulation (deferring queue/moratorium cancellations to `P4.18`/`P4.19`); extract `power_source_mix` and `zoning_friction_flag` strictly from explicit Epoch source/timeline evidence; append `find-epoch-frontier-datacenters-operational-vs-planned-gap-2026` to `data/synthesis/findings.jsonl`.
- **`P4.03-Q5` (Mechanical Validator Gate `Pass 4s`, SQLite View `v_datacenter_pipeline` & Replay Contract)**: Add `validator.ts` Pass `4s` enforcing `current <= planned` MW/H100/CapEx, `IT <= total facility` power (`PUE >= 1.0`), `operational <-> (current_power > 0)` bijection, date ordering, and `tenant_org_ids` FK parity (+ negative tests in `packages/cli/test/pipeline.test.ts`); add SQLite view `v_datacenter_pipeline` in `packages/cli/src/db-builder.ts` (`23` SQL views / `24` JSON exports); add deterministic ZIP fixture unit tests in `packages/pipeline/test/epoch-datacenters.test.ts` and verify `0`-diff offline replay.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **License & Provenance**: `CC-BY-4.0` (`Epoch AI, 'AI data centers'`, `https://epoch.ai/data/ai-data-centers`). Emit `PrimarySource` with `storage_mode: 'metadata_only'`, `license_spdx: 'CC-BY-4.0'`, real SHA-256 of the cached ZIP payload under `.cache/raw/epoch-datacenters/<YYYY-MM-DD>/`, matching existing `src-epoch-benchmark-data-2026-12-24` convention.
  - **Zero Anti-Bot Bypass**: Open direct HTTPS ZIP (`HTTP 200`, `129,218B`, no WAF/CAPTCHA).
  - **Non-Investment-Advice & Anti-Fabrication**: Strictly academic infrastructure economics; zero synthetic values for blank `Owner`, missing `Water use (MGD)`, or absent `announced_date` / `grid_queue_wait_years`.
  - **Temporal Immutability & Table Policy**: `data_centers` uses `upsert` policy in `staging.ts` (line 43); `sources` uses `upsert` protected by `preserveCanonicalSourceEnrichments()`; `prisma_logs` and `synthesis_findings` are `append_only`.
- **Verified Upstream Quirks (`AGENTS.md` §6)**:
  1. **IT vs. Total Facility Power**: `data_centers.csv` `"Current power (MW)"` (`16.489 GW`) equals `data_center_timelines.csv` `"IT power (MW)"` on **`81/81` (`100%`)** of active campuses (exact match to the latest timeline row `<= 2026-12-26`), NOT total facility grid power (`"Power (MW)"`, `21.385 GW` current, implied PUE `1.297`, median `1.300`, range `1.000–1.743`).
  2. **Archive Layout**: Standalone `data_centers_timelines.csv`, `timelines.csv`, `data_centers_cooling.csv`, `cooling.csv`, and `data/data_centers.zip` all return HTTP `404`. Only `https://epoch.ai/data/data_centers/data_centers.zip` returns `200`, bundling `README.md`, `data_centers.csv` (byte-identical to standalone CSV, `101` rows), `data_center_timelines.csv` (`625` rows, `0` unmatched joins), `data_center_chip_quantities.csv` (`276` rows), `data_center_chillers.csv` (`143` rows), `data_center_cooling_towers.csv` (`527` rows), and `chip_types.csv` (`32` rows).
  3. **Confidence Tags & Entity Naming**: `Owner` and `Users` embed `#confident` / `#likely` / `#speculative`; `SpaceXAI` maps to canonical `xai` (reflecting 2026 SpaceX–xAI consolidation on Colossus campuses); `Google` maps to `alphabet`, `Meta` to `meta-ai`, `Alibaba` to `alibaba-qwen`, `Softbank` to `softbank`.
  4. **Blank-Owner Colocation Sites (`10/101`)**: `DayOne Nusajaya`, `DayOne Kempas`, `QTS Richmond 1–3`, `YTL Johor`, `STACK Infrastructure NVA02`, `Envision Galaxy Ulanqab`, `Stream Phoenix`, and `Vantage TX1` carry blank `Owner` and `Users` — Epoch tracks compute owners rather than real-estate colocation landlords.
  5. **Address / Region Gaps**: `14` campuses have blank `Address` (`DayOne Nusajaya`, `Google Kansas City East`, `Google Storey County`, `Oracle Batam`, `China Unicom Hohhot`, `Nebius Mantsala`, `Envision Galaxy Ulanqab`, `Southgate Melbourne`, `Anthropic Barber Lake`, `Microsoft Narvik Norway`, `OpenAI Stargate Michigan/Milam/New Mexico/Wisconsin`), and `17` US sites omit standard `, ST 12345` formatting (`AWS New Albany`, `Stream Phoenix`, `Google Mesa`, etc.). Adapter must include a deterministic parser + verified facility-name region fallback map so `region_state` has `0` blanks or `"Unknown"` values.
  6. **Water & Cooling Sparsity**: Only `10/101` campuses report `Water use (MGD)` in `timelines.csv` (peak sum `24.65 MGD` = `8,998 M gal/yr`, led by `Anthropic-Amazon New Carlisle` `21 MGD`); `43/101` mention cooling equipment in timeline text (`24` chiller, `21` cooling tower/evaporative, `3` dry-cooling/air-cooled condenser, `0` direct liquid-to-chip mentions).
  7. **Satellite Selection Filter**: `0/101` rows are `permitted`, `announced` (pre-groundbreaking), or `delayed_or_cancelled` because Epoch only tracks sites with satellite-observed physical activity or groundbreaking.
- **YAML / Canonical Preservation**: Append-only edits preserving all existing comments and formatting in `data/registries/orgs.yaml`, `data/registries/aliases.yaml`, and `data/registries/providers.yaml`. Preserve all existing `sources.jsonl` enrichments.

---

## Proposed Changes

### Component 1 — Schemas, Registries & Pipeline (`packages/schema`, `packages/pipeline`)

#### [MODIFY] `packages/schema/src/macro.ts`
- Extend `DataCenterFacilitySchema` strictly additively (all new fields nullable or defaulted so existing consumers stay compatible):
  - `current_power_capacity_mw: z.number().nonnegative().nullable().default(null)` (active total facility MW including PUE; `0` for `under_construction`)
  - `current_it_power_mw: z.number().nonnegative().nullable().default(null)` (matches `data_centers.csv` `"Current power (MW)"`)
  - `planned_it_power_mw: z.number().positive().nullable().default(null)` (peak IT MW from `timelines.csv` / current)
  - `pue_est: z.number().min(1).max(3).nullable().default(null)` (implied `power_capacity_mw / planned_it_power_mw`, or operational PUE when active)
  - `current_h100_equivalents_est: z.number().nonnegative().nullable().default(null)`
  - `current_capex_usd_b: z.number().nonnegative().nullable().default(null)`
  - `project_name: z.string().min(1).nullable().default(null)` (stripped of `#confidence` tags, e.g., `Stargate`, `Hyperion`, `Prometheus`, `Project Rainier`)
  - `owner_confidence: z.enum(['confident', 'likely', 'speculative', 'unreported']).default('unreported')`
  - `tenant_org_ids: z.array(SlugIdSchema).default([])`
  - `chip_types: z.array(z.string().min(1)).default([])`
  - `cooling_technologies: z.array(z.enum(['air_cooled_chiller', 'water_cooled_chiller', 'cooling_tower_evaporative', 'dry_cooling_condenser', 'liquid_direct_to_chip'])).default([])`
  - `cooling_notes: z.string().nullable().default(null)` (concise non-empty summary extracted from timeline text when present)
  - `first_observed_construction_date: IsoDateSchema.nullable().default(null)` (earliest `data_center_timelines.csv` date)
  - `timeline_milestones_count: z.number().int().nonnegative().default(0)`
  - `snapshot_date: IsoDateSchema.nullable().default(null)` (matched active timeline date, or latest run snapshot date)
- Retain existing semantics of `power_capacity_mw` (peak planned total facility MW, `.positive().nullable()`), `h100_equivalents_est` (peak planned H100e), `capex_usd_b` (peak planned 2025 USD B), `water_usage_m_gal_yr` (`maxWaterMgd * 365` when `> 0`, else `null`), `announced_date` (`null` for Epoch satellite rows), `target_online_date`, `actual_online_date`, `grid_queue_wait_years` (`null`), `zoning_friction_flag`, `power_source_mix`, `source_id`.

#### [MODIFY] `packages/schema/src/manifest.ts`
- Add FTS5 `searchFields` to the `data_centers` entry (line 463; total table count stays **`55`**):
  ```ts
  searchFields: {
    title: 'name',
    body: ['owner_org_id', 'operator_org_id', 'country_iso2', 'region_state', 'status', 'project_name', 'cooling_notes']
  }
  ```

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add positive and negative unit tests for extended `DataCenterFacilitySchema` (valid operational+expansion row, valid 0-MW greenfield `under_construction` row, invalid `pue_est < 1`, invalid `owner_confidence`, invalid negative `current_it_power_mw`), while keeping `expect(DATASET_MANIFEST.length).toBe(55)`.

#### [NEW] `packages/pipeline/src/adapters/epoch-datacenters.ts`
- Export constants:
  - `EPOCH_DATACENTERS_ZIP_URL = 'https://epoch.ai/data/data_centers/data_centers.zip'`
  - `EPOCH_DATACENTERS_SOURCE_ID = 'src-epoch-data-centers-2026-12-26'` (or derived cleanly from `capturedAt.slice(0, 10)` so repeated same-day offline replay is byte-identical; use deterministic constant `'src-epoch-data-centers-2026-12-26'` if cache snapshot matches existing `epoch-models` / `epoch-benchmarks` pattern — verify `http.getBytes` metadata `capturedAt` convention in `epoch-benchmarks.ts` during Tick 2 so offline replay produces `0` diffs on any date!).
- Export pure helper functions for direct unit testing:
  - `parseEpochOrgTag(raw)` → `{ name: string | null; confidence: 'confident' | 'likely' | 'speculative' | 'unreported' }`
  - `parseEpochTagList(raw)` → array of `{ name, confidence }`
  - `extractCountryIso2(country)` → verified ISO-2 lookup for all 13 countries (`US`, `CN`, `MY`, `NO`, `AE`, `GB`, `ID`, `FI`, `AU`, `FR`, `PT`, `IS`, `SE`)
  - `extractRegionState(name, countryIso2, address)` → regex parser for US state abbreviations/names + international cities/regions + explicit verified fallback table covering the `14` blank-address and `17` non-standard US rows (`0` `"Unknown"` regions; double-check exact geography against Epoch `Selected Sources` / campus names)
  - `extractCoolingTechnologies(timelineTexts)` → `{ technologies, notes }` (strict regex match only on explicit Epoch timeline descriptions; never hallucinate)
  - `inferPowerSourceMix(combinedText)` → enum array (`grid`, `natural_gas`, `nuclear_ppa`, `nuclear_smr`, `renewables`) strictly from explicit Epoch evidence (default `[]` when unspecified)
  - `detectZoningFriction(combinedText)` → boolean (strict check for explicit moratorium/opposition/lawsuit/air-permit/water-permit/pushback terms; review matches during Stage 3 inspection so routine permit citations aren't false positives!)
  - `buildFacilitySlug(name)` → deterministic `dc-<slug>` matching `SlugIdSchema`
  - `summarizeCoolingCatalog(chillersCsv, towersCsv)` → helper returning counts/ranges (`143` chillers, `527` towers) for dossier checks
- Implement `epochDatacentersAdapter: SyncAdapter`:
  - `id: 'epoch-datacenters'`, `providerId: 'epoch-datacenters'`, `ring: '2'`, `paperId: 'paper_3'`, zero `requiredEnvVars`.
  - Fetch ZIP via `ctx.http.getBytes(...)` (check `HttpCacheClient` API signature in `packages/pipeline/src/http-cache.ts` first; cache lands under `.cache/raw/epoch-datacenters/<YYYY-MM-DD>/data_centers.zip`).
  - Unpack via `extractZipEntries()` from `../zip.ts`; parse `data_centers.csv`, `data_center_timelines.csv`, `data_center_chip_quantities.csv`, `data_center_chillers.csv`, `data_center_cooling_towers.csv` via `parseCsvObjects()`.
  - Join timelines 1:1 on `Data center === Name` (fail loudly if any orphan DC or timeline exists without match or log PRISMA exclusion if upstream changes).
  - Resolve `owner_org_id` via `ctx.aliases` (`other-industry` + `owner_confidence: 'unreported'` when `Owner` is blank); resolve `tenant_org_ids` from `Users` (deduplicated sorted array); set `operator_org_id` to first distinct tenant when `tenant_org_ids.length > 0 && tenant_org_ids[0] !== owner_org_id`, else `null` (when single self-owned operator, avoid redundant duplication or keep `null` consistently — document clearly in code/dossier).
  - Compute power/H100/CapEx reconciliation using `cutoffDate` (`snapshotDate` = run ISO date or latest matched operational timeline date `<=` run date, matching `epoch-models`/`epoch-benchmarks` determinism):
    - `current_it_power_mw`: from `data_centers.csv` `"Current power (MW)"` (`>= 0`).
    - Matched operational timeline row: latest timeline row with `Date <= today` where `|IT power (MW) - current_it_power_mw| < 0.01` (verified `81/81` match); fallback to `current_it_power_mw` if future CSV shifts.
    - `current_power_capacity_mw`: `0` if `status === 'under_construction'`, else matched timeline `"Power (MW)"`.
    - `planned_it_power_mw`: `max(current_it_power_mw, ...timelines.map(IT power))`.
    - `power_capacity_mw`: `max(current_power_capacity_mw, ...timelines.map(Power))` (strictly `> 0` across all `101` sites).
    - `pue_est`: `round3(current_power_capacity_mw / current_it_power_mw)` when active and `current_it_power_mw > 0`, else `round3(power_capacity_mw / planned_it_power_mw)` when `planned_it_power_mw > 0`, else `null` (clamped check: verify `>= 1.0` and `<= 3.0`).
    - `current_h100_equivalents_est`, `h100_equivalents_est` (peak), `current_capex_usd_b`, `capex_usd_b` (peak): rounded cleanly (`<= 6` sig figs or 3–4 decimals matching repo conventions).
    - `chip_types`: sorted unique union of `"Current chip types"`, `"All chip types"`, and `data_center_chip_quantities.csv` `"Chip type"` for that facility.
    - `water_usage_m_gal_yr`: `round2(maxWaterMgd * 365)` when any timeline row reports `Water use (MGD) > 0`, else `null`.
    - `status`: `current_it_power_mw > 0 ? 'operational' : 'under_construction'`.
    - `first_observed_construction_date`: earliest timeline `Date`.
    - `actual_online_date`: earliest timeline `Date` with `Power (MW) > 0` when `status === 'operational'`, else `null`.
    - `target_online_date`: for `under_construction`, earliest timeline `Date` with `Power (MW) > 0`; for `operational` with `power_capacity_mw > current_power_capacity_mw * 1.01`, the timeline `Date` achieving peak `Power (MW)`; else `null`.
  - Record PRISMA counts (`identified = dcRows.length`, `screened = dcRows.length`, `included = records.length`, `excluded = 0` or exact reason breakdown).
  - Emit `sources: [primarySource]` and `data_centers: sortedRecords` (sorted by `facility_id`).

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Register and export `epochDatacentersAdapter` as adapter **#35** in `ADAPTER_REGISTRY` (`packages/pipeline/src/index.ts`).
- Add `'epoch-datacenters': { minIntervalMs: 250, maxConcurrent: 2 }` to `DEFAULT_PROVIDER_LIMITS` (`packages/pipeline/src/rate-limiter.ts`).

#### [NEW] `packages/pipeline/test/epoch-datacenters.test.ts`
- Deterministic in-memory ZIP unit tests built with `createZipBuffer()` covering:
  1. Operational campus with brownfield expansion (`IT MW` vs. `Total Facility MW`, PUE calculation, `actual_online_date`, `target_online_date`, `water_usage_m_gal_yr = MGD * 365`, cooling extraction).
  2. Greenfield `0-MW` `under_construction` campus (`current_power_capacity_mw = 0`, `power_capacity_mw = peak > 0`, `actual_online_date = null`).
  3. Blank-`Owner` colocation fallback (`owner_org_id = 'other-industry'`, `owner_confidence = 'unreported'`).
  4. `SpaceXAI #confident` alias resolution to `xai` + multi-tenant `Users` parsing into `tenant_org_ids` & `operator_org_id`.
  5. Region/state parser edge cases (blank US address fallback, non-standard US address, non-US address).
  6. Offline replay test running `runAdapter` twice against cached ZIP fixture → verifying `0` added / `0` updated / `0` conflicts on second run.

---

### Component 2 — Validation, SQLite Views & CLI (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Add **Pass `4s`** right after Pass `4r` validating every row in `parsed.data_centers`:
  1. `current_power_capacity_mw <= power_capacity_mw` (when both non-null; tolerance `+0.01 MW`).
  2. `current_it_power_mw <= planned_it_power_mw` (when both non-null; tolerance `+0.01 MW`).
  3. `current_it_power_mw <= current_power_capacity_mw` and `planned_it_power_mw <= power_capacity_mw` (IT power cannot exceed total facility power; enforces `PUE >= 1.0`, tolerance `+0.01 MW`).
  4. `current_h100_equivalents_est <= h100_equivalents_est` and `current_capex_usd_b <= capex_usd_b` (when both non-null).
  5. Status bijection: `status === 'operational'` requires `current_power_capacity_mw > 0` (when populated); `status === 'under_construction' | 'permitted' | 'announced'` requires `current_power_capacity_mw === 0 || current_power_capacity_mw === null` and `actual_online_date === null`.
  6. Date ordering: `first_observed_construction_date <= target_online_date` and `first_observed_construction_date <= actual_online_date` when present (allowing same-day milestones).
  7. Foreign-key parity on `tenant_org_ids`: every element must exist in `pkIndex.orgs`.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Add SQLite view **`v_datacenter_pipeline`** (**23rd SQL view** → **24 JSON exports** in `dist/views/` including `summary.json`):
  - Selects campus identifiers, `owner_org_id`, joined `owner_org_name`, `operator_org_id`, `owner_confidence`, `project_name`, `country_iso2`, `region_state`, `status`, `current_it_power_mw`, `planned_it_power_mw`, `current_power_capacity_mw`, `power_capacity_mw`, `ROUND(COALESCE(power_capacity_mw, 0) - COALESCE(current_power_capacity_mw, 0), 2) AS unbuilt_expansion_mw`, `ROUND(COALESCE(current_power_capacity_mw, 0) * 100.0 / NULLIF(power_capacity_mw, 0), 2) AS operational_utilization_pct`, `pue_est`, `current_h100_equivalents_est`, `h100_equivalents_est`, `current_capex_usd_b`, `capex_usd_b`, `ROUND(capex_usd_b * 1000.0 / NULLIF(power_capacity_mw, 0), 2) AS planned_capex_usd_m_per_mw`, `water_usage_m_gal_yr`, `cooling_technologies`, `power_source_mix`, `zoning_friction_flag`, `first_observed_construction_date`, `actual_online_date`, `target_online_date`, `timeline_milestones_count`, `chip_types`, `tenant_org_ids`, `source_id`.
  - Ordered by `power_capacity_mw DESC, facility_id ASC`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(23)` → `24` (line 131).
- Add negative unit tests for **Pass `4s`**: (a) IT power > total facility power (PUE inversion), (b) `current_power_capacity_mw > power_capacity_mw`, (c) `status: 'operational'` with `current_power_capacity_mw: 0`, (d) dangling `tenant_org_ids` entry.

---

### Component 3 — Canonical Data, Dossiers & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/orgs.yaml`
- Append `10` verified organizations (preserving all existing YAML comments; verify `country_iso2` and `org_type` from official public sites during Tick 2 if uncertain):
  - `nebius` (`Nebius Group N.V.`, `hyperscaler`, `NL`, founded `2024` / spin-out — confirm official site/CIK)
  - `nscale` (`Nscale`, `hyperscaler`, `GB`)
  - `g42` (`G42`, `sovereign`, `AE`)
  - `core42` (`Core42 (G42)`, `sovereign`, `AE`)
  - `ai-xpv-platform` (`AI XPV Platform`, `capital_investor`, `US` — confirm from Epoch source note)
  - `cipher-mining` (`Cipher Mining Inc.`, `hyperscaler`, `US`)
  - `firmus` (`Firmus Technologies`, `hyperscaler`, `SG` or `AU` — confirm official HQ)
  - `china-mobile` (`China Mobile Limited`, `hyperscaler`, `CN`)
  - `china-unicom` (`China Unicom`, `hyperscaler`, `CN`)
  - `reflection-ai` (`Reflection AI`, `frontier_lab`, `US`)

#### [MODIFY] `data/registries/aliases.yaml`
- Append `epoch-datacenters` org alias entries (`entity_type: org`, `provider_id: epoch-datacenters`, preserving comments):
  - `SpaceXAI` → `xai`, `Google` → `alphabet`, `Meta` → `meta-ai`, `Alibaba` → `alibaba-qwen`, `Softbank` → `softbank`, `Amazon` → `amazon`, `Microsoft` → `microsoft`, `Oracle` → `oracle`, `CoreWeave` → `coreweave`, `OpenAI` → `openai`, `Anthropic` → `anthropic`, `Google DeepMind` → `google-deepmind`, `Mistral AI` → `mistral-ai`, `ByteDance` → `bytedance`, `Tencent` → `tencent`, `Huawei` → `huawei`, `Cursor` → `cursor`, `Nebius` → `nebius`, `Nscale` → `nscale`, `G42` → `g42`, `Core42` → `core42`, `AI XPV Platform` → `ai-xpv-platform`, `Cipher Mining` → `cipher-mining`, `Firmus` → `firmus`, `China Mobile` → `china-mobile`, `China Unicom` → `china-unicom`, `Reflection` → `reflection-ai`.
  - Confirm `AliasResolver` exact format (`alias` vs `raw_name` / `canonical_id` / `entity_type`) before appending!

#### [MODIFY] `data/registries/providers.yaml`
- Update `epoch-datacenters` `endpoint_or_url` from `https://epoch.ai/data/data_centers/data_centers.csv` to `https://epoch.ai/data/data_centers/data_centers.zip`, updating `caveats` to note byte-identical `data_centers.csv` + bundled timelines/chip-quantities/cooling-SKU CSVs and `IT power` vs `Total facility power` distinction.

#### [MODIFY] `data/macro/data-centers.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Populate via `bun run sync epoch-datacenters && bun run merge <run-id> --apply` (`101` campus rows, `1` `PrimarySource`, `1` `PrismaScreeningLog`).

#### [NEW] `content/macro/epoch-frontier-datacenters-2026.md`
- Concise, SQLite-anchored Ring 2 empirical dossier with exact tables sourced from `v_datacenter_pipeline`:
  1. **Executive Summary & Power-Basis Reconciliation**: IT (`16.49 → 41.56 GW`, `2.52x`) vs. Total Facility (`21.39 → 54.47 GW`, `2.55x`, implied PUE `1.297 → 1.311`), H100e (`17.51M → 74.09M`, `4.23x`), CapEx (`$624.62B → $1,574.24B`), contrasting why naive CSV-vs-timeline comparison inflates the ratio to `3.30x`.
  2. **Operational vs. Planned Decomposition & Top-15 Campuses**: Brownfield expansions (`80` active sites, `+14.83 GW` facility MW) vs. greenfield pre-operational (`20` sites, `18.25 GW` facility MW); top-15 table by planned MW (`Microsoft Fairwater Wisconsin`, `Meta Hyperion`, `OpenAI Stargate New Mexico`, `Colossus 2`, `Anthropic-Amazon New Carlisle`, etc.).
  3. **Geography, Owner Concentration & Colocation Opacity**: `79/101` US dominance vs. `CN`/`MY`/`NO`/`AE`/`GB`/EU/AU; owner share concentration; `10` blank-`Owner` colocation campuses.
  4. **Cooling Architecture, `670`-SKU Reference Library & Water Transparency Cliff**: `43/101` explicit timeline cooling mentions (`24` chiller, `21` evaporative tower, `3` dry cooling, `0` direct liquid mentions); summary stats of `data_center_chillers.csv` (`143` SKUs: `88` air / `55` water, `12.5–14,067 kW`) and `data_center_cooling_towers.csv` (`527` SKUs: `400–22,310 kW`); **`10/101` water disclosure rate** (`8,998 M gal/yr`, `91` unreported).
  5. **Steelmanned Counter-Evidence & Methodological Limits**: Epoch's satellite survivorship bias (`0` `permitted`/`announced`/`delayed_or_cancelled` sites; omits smaller enterprise/colocation/sovereign sites and unbuilt press announcements); cooling-based MW estimation error bands (`PUE 1.000–1.743`); explicit triangulation plan against `IEA Electricity / Data Centres` baseline, `P4.04` (Epoch Chip Sales power draw), and `P4.18`/`P4.19` (LBNL queue & moratorium cancellations).

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Finding #38** (`find-epoch-frontier-datacenters-operational-vs-planned-gap-2026`, `finding_kind: 'empirical_law'`, `rings: ['2', '3', '4']`, `paper_ids: ['paper_3', 'paper_4', 'paper_5', 'paper_8']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, linked to `blk/energy-grid-zoning-ceilings`, `blk/capex-depreciation-patience`, `mech-deflation-capex-margin-squeeze`, `mech-spof-geopolitics-vs-defense-floor`) anchored to `src-epoch-data-centers-2026-12-26`.
- Update `ATTRIBUTION.md` with `Epoch AI — AI Data Centers (CC-BY-4.0)` row & BibTeX reference.
- Update `AGENTS.md` §6 with Epoch Data Centers quirks (ZIP-only bundled timelines/cooling, `Current power (MW)` = IT MW `81/81` match, `10` blank-`Owner` colocation sites, `91/101` unreported water, `0` pre-groundbreaking/cancelled rows).
- Mark `P4.03` as `[x]` in `ROADMAP.md` with `2026-12-26` date and concise verified empirical summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (run after `bun run merge <run-id> --apply && bun run build:db`):
   - `bun run query "SELECT status, COUNT(*) AS n, ROUND(SUM(current_it_power_mw)/1000.0,3) AS cur_it_gw, ROUND(SUM(planned_it_power_mw)/1000.0,3) AS plan_it_gw, ROUND(SUM(current_power_capacity_mw)/1000.0,3) AS cur_fac_gw, ROUND(SUM(power_capacity_mw)/1000.0,3) AS plan_fac_gw, ROUND(SUM(capex_usd_b),2) AS plan_capex_b FROM data_centers GROUP BY status;"`
   - `bun run query "SELECT COUNT(*) AS total, SUM(CASE WHEN region_state IS NULL OR region_state IN ('', 'Unknown') THEN 1 ELSE 0 END) AS bad_region, SUM(CASE WHEN water_usage_m_gal_yr IS NOT NULL THEN 1 ELSE 0 END) AS has_water, SUM(CASE WHEN cooling_notes IS NOT NULL THEN 1 ELSE 0 END) AS has_cooling, SUM(CASE WHEN owner_confidence = 'unreported' THEN 1 ELSE 0 END) AS blank_owner FROM data_centers;"`
   - `bun run query "SELECT country_iso2, COUNT(*) AS sites, ROUND(SUM(power_capacity_mw)/1000.0,3) AS planned_gw, ROUND(SUM(current_power_capacity_mw)/1000.0,3) AS active_gw FROM v_datacenter_pipeline GROUP BY country_iso2 ORDER BY planned_gw DESC;"`
   - `bun run query "SELECT name, owner_org_id, country_iso2, region_state, status, current_power_capacity_mw, power_capacity_mw, pue_est, capex_usd_b, water_usage_m_gal_yr FROM v_datacenter_pipeline LIMIT 15;"`
   - `bun run query "SELECT facility_id, name, zoning_friction_flag, power_source_mix FROM data_centers WHERE zoning_friction_flag = 1 OR power_source_mix != '[]';"` (manually inspect every flagged row for false positives!).
   - `bun run search "Stargate"` (verify FTS5 indexing on `data_centers`).
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check total `21.39 GW` operational / `54.47 GW` planned frontier AI facility power against published **IEA Electricity / Data Centres** global baseline (noting Epoch covers *frontier AI* campuses only, a subset of total global DC load) and flag direct reconciliation with **`P4.04`** (Epoch Chip Sales implied GW) on the next step.
   - Steelman counter-evidence: (a) Epoch's satellite-only filter excludes unbuilt announcements and cancelled proposals, understating *true* announced-vs-operational hype ratios; (b) `91/101` missing water disclosures and `58/101` missing cooling-text descriptions prevent generalizing cooling water intensity across the fleet; (c) PUE `1.297` is modeled from satellite cooling area + manufacturer catalogs rather than utility-metered annual PUE; (d) `2027–2030` peak `power_capacity_mw` assumes full buildout of currently scheduled phases despite `3–7 yr` grid queues (`blk/energy-grid-zoning-ceilings`).

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**:
   - `bun test packages/pipeline/test/epoch-datacenters.test.ts packages/schema/test/schema.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run sync epoch-datacenters --offline --dry-run` → verify `0` added / `0` updated / `0` conflicts / `0` unresolved aliases.
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0` across `typecheck`, `lint`, `test`, `validate`, `build:db`, `export:parquet`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.03): ingest Epoch AI frontier data centers, timelines, and cooling" --branch auto/phases-4-8 --mode implement --unit phase_4_step_03 --step P4.03 --json`
4. **Threaded Phase 4 Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 4 --step P4.03 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver via Gmail reply helper onto thread `1a2b099619d04fad`.
