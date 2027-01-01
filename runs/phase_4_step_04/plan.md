# Implementation Plan — `P4.04` (Ingest Epoch AI Chip Sales & Global Compute Supply)

## Goal Description
Ingest Epoch AI's AI Chip Sales archive (`https://epoch.ai/data/ai_chip_sales.zip`, `28,250 B`, `CC-BY-4.0`, updated `2026-12-23`) via zero-auth Adapter #36 (`packages/pipeline/src/adapters/epoch-chipsales.ts`) into canonical `data/macro/chip-supply.jsonl` (**`277` quarterly panel rows** across `20` quarters `2022-Q1..2026-Q4`, `6` chip designers, and `29` chip lines — `176` active single-quarter shipment rows + `101` legacy stock carry-forward rows). Expose SQLite view `v_chip_supply_quarterly` (**24th SQL view** / **25 JSON exports** including `summary.json`) with an explicit `complete_6vendor_panel_flag`, enforce physical/CI/monotonicity/anti-zero-sentinel invariants mechanically via `validator.ts` **Pass `4t`**, author the SQLite-anchored Ring 2 empirical dossier `content/macro/epoch-ai-chip-sales-2026.md` reconciling directly against `P4.03` (`data_centers` / `v_datacenter_pipeline`), and append Paper VIII Finding #39 (`find-epoch-ai-chip-sales-compute-power-capex-reconciliation-2026`).

**`ROADMAP.md` Completion Gate**: Quantify quarterly global installed H100-equivalents, Blackwell/Rubin/TPU/AMD/Huawei shipments, estimated total electrical GW draw, and implied hardware CapEx (preserving honest `null`s for unpriced/no-TDP ASICs and flagging partial trailing quarters `2026-Q3`/`Q4`).

---

## Locked Decisions From `grill.md`
- **`P4.04-Q1` (Authoritative ZIP Join, Chip-Name Normalization & Additive Schema)**: Keep 55-table `DATASET_MANIFEST` intact; ingest single `ai_chip_sales.zip` (`CC-BY-4.0`) via `HttpCacheClient` + `extractZipEntries()`, joining `timelines_by_chip.csv` + `cumulative_timelines.csv` + `chip_types.csv` (excluding stale `cumulative_timelines_by_designer.csv` from primary ingestion) on `(Chip manufacturer, normalizeChipGeneration(Chip type, Chip type (linked)), End date)` — unifying `H100`/`H200` as `"H100/H200"`, `R200`/`Rubin` as `"Rubin (R200)"`, and using `Chip type (linked)` (`Instinct MI*`) for AMD and all other chips — synthesizing the `3` initial `Google 2022-Q4` (`TPU v4`, `TPU v4i`, `TPU v5e`) cumulative rows from `timelines_by_chip.csv` to yield **`277` complete quarterly panel rows**; extend `GlobalComputeSupplySchema` strictly additively with `15` nullable/defaulted fields + FTS5 `searchFields` on `chip_supply`.
- **`P4.04-Q2` (Airtable Zero-Sentinel Hygiene, Google TPU Pricing Basis & Huawei H100e Preservation)**: Convert upstream `"0"` sentinels strictly to `null` whenever `shipped_units_est > 0` and `Chip Cost (USD) <= 0` (`implied_hardware_capex_usd_b = null`, `cumulative_hardware_capex_usd_b = null` across all rows of unpriced chip lines) or both official and unofficial TDP are blank (`chip_tdp_watts = null`, `estimated_power_gw = null`, `quarterly_power_gw = null`; retain `300 W` unofficial TDP for `Trainium1`); treat `timelines_by_chip.csv` `Chip Cost (USD)` / `Cost Estimate (USD)` as authoritative pricing (running-summing `cumulative_hardware_capex_usd_b` across quarters, setting `implied_hardware_capex_usd_b = 0` only on true zero-shipment legacy carry-forward rows); and preserve Epoch's exact modeled H100e medians and 5th/95th percentiles verbatim rather than recomputing `units * chip_types.H100e`.
- **`P4.04-Q3` (Vendor Registry `cambricon`, Aliases & `providers.yaml` Endpoint Pinning)**: Append `cambricon` (`Cambricon Technologies Corporation Limited`, `org_type: chipmaker`, `country_iso2: CN`, `founded_year: 2016`, `official_urls: ['https://www.cambricon.com']`) to `data/registries/orgs.yaml` (preserving all comments); append `6` exact `epoch-chipsales` org aliases (`Nvidia->nvidia`, `Google->alphabet`, `AMD->amd`, `Amazon->amazon`, `Huawei->huawei`, `Cambricon->cambricon`) to `data/registries/aliases.yaml`; and upgrade `providers.yaml` `epoch-chipsales` `endpoint_or_url` to `https://epoch.ai/data/ai_chip_sales.zip` with `canonical_targets: ['chip_supply', 'sources']` and verified caveats.
- **`P4.04-Q4` (Staggered Vendor Cutoffs, `P4.03` Cross-Reconciliation & Counter-Evidence)**: Ingest all `277` Epoch-reported rows faithfully with `is_incomplete_quarter` flagged; build SQLite view `v_chip_supply_quarterly` exposing quarterly flows, cumulative stock, `reporting_vendors_count`, `incomplete_rows_count`, and `complete_6vendor_panel_flag` (`reporting_vendors_count = 6 AND incomplete_rows_count = 0`); author SQLite-anchored `content/macro/epoch-ai-chip-sales-2026.md` reconciling both the `2026-Q2` complete 6-vendor snapshot (`31.654M H100e`, `18.925 GW` chip-only TDP) and late-2026 carried-forward global stock (`~39.27M H100e`, `~22.46 GW` chip TDP → `~34–46 GW` implied facility nameplate at `1.4–1.6×` server overhead × `1.289` `P4.03` PUE, `~$600B` priced chip spend) directly against `P4.03` (`17.513M` active H100e = `~45%` of global stock, `16.489 GW` IT / `21.248 GW` facility, `$624.62B` all-in campus CapEx) plus steelmanned counter-evidence; and append Paper VIII Finding #39 (`find-epoch-ai-chip-sales-compute-power-capex-reconciliation-2026`).
- **`P4.04-Q5` (Mechanical Validator Gate `Pass 4t`, `append_only` Offline Replay & Test Coverage)**: Add `validator.ts` Pass `4t` enforcing (1) unique `(period_quarter, vendor_org_id, chip_generation)` tuple, (2) 90% CI ordering `p05 <= median <= p95` on both `shipped_units` and `cumulative_h100_eq`, (3) chronological non-decreasing `cumulative_units_est` and `cumulative_h100_eq_millions` per `(vendor_org_id, chip_generation)` within `1%` Monte Carlo rounding tolerance (explicitly accommodating Epoch's `0.0014%` `Ascend 910B` `208,784 -> 208,781` jitter), (4) flow `<=` cumulative stock (`shipped_units_est <= cumulative_units_est * 1.01 + 1` and `quarterly_h100_eq_millions <= cumulative_h100_eq_millions * 1.01 + 0.001`), and (5) anti-zero-sentinel check forbidding `implied_hardware_capex_usd_b === 0` or `estimated_power_gw === 0` when `shipped_units_est > 0` (+ negative unit tests in `packages/cli/test/pipeline.test.ts`); add `v_chip_supply_quarterly` (`24` SQL views / `25` JSON exports); and add deterministic ZIP fixture tests in `packages/pipeline/test/epoch-chipsales.test.ts` verifying AMD `MI300X`/`Instinct MI300X` join, `Q4 2026 H100/H200` merge, `Google 2022-Q4` synthesis, zero-sentinel `-> null` hygiene, and `0`-diff / `0`-conflict `append_only` offline replay.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **License & Provenance**: `CC-BY-4.0` (`Epoch AI, 'Data on AI chip sales'`, `https://epoch.ai/data/ai-chip-sales`). Emit `PrimarySource` with `storage_mode: 'metadata_only'`, `license_spdx: 'CC-BY-4.0'`, real SHA-256 of the cached ZIP under `.cache/raw/epoch-chipsales/<YYYY-MM-DD>/ai-chip-sales.zip`.
  - **Zero Anti-Bot Bypass**: Open direct HTTPS ZIP (`HTTP 200`, `28,250 B`, zero WAF/CAPTCHA).
  - **Non-Investment-Advice & Anti-Fabrication**: Strictly academic semiconductor supply economics; zero synthetic prices/TDPs for unpriced ASICs (`Trainium1/3`, `Siyuan 590`, `Ascend 950PR`) or missing TDPs (`TPU v8i`, `Ascend 950PR`); zero fabricated trailing vendor rows.
  - **Temporal Immutability & Table Policy**: `chip_supply` uses **`append_only`** write policy in `staging.ts` (line 60); deterministic `record_id = sanitizeSlug('cs-epoch-' + vendorOrgId + '-' + chipSlug + '-' + periodQuarter.toLowerCase(), 96)` guarantees `0`-diff / `0`-conflict offline replay. `sources` uses `upsert` protected by `preserveCanonicalSourceEnrichments()`; `prisma_logs` and `synthesis_findings` are `append_only`.
- **Verified Upstream Quirks (`AGENTS.md` §6 — All 7 Live-Confirmed)**:
  1. **Stale Designer Rollup CSV**: `cumulative_timelines_by_designer.csv` (`75` rows) is **stale on Nvidia** (generated `08-27-2026`: `22.160M H100e` in `2026-Q3`, missing `2026-Q4`) vs. `timelines_by_chip.csv` & `cumulative_timelines.csv` (updated `11-24-2026`/`12-23-2026`: `26.285M H100e` complete `2026-Q3`, `27.851M H100e` partial `2026-Q4` incl. `Rubin R200`). Never ingest `cumulative_timelines_by_designer.csv` as primary data.
  2. **Cross-CSV Chip-Name Divergence**: AMD drops `"Instinct "` inside `timelines_by_chip.csv` `Chip type` (`"MI300X"` vs. `"Instinct MI300X"` in `Chip type (linked)` and `cumulative_timelines.csv` — `35` rows would break on naive `Chip type` joins). Nvidia `Q4 2026 - H100/H200` flips `Chip type (linked)` from `"H100"` to `"H200"` while keeping `Chip type = "H100/H200"`. Fix via `normalizeChipGeneration(chipType, chipTypeLinked)`.
  3. **`Google 2022-Q4` Omission in `cumulative_timelines.csv`**: `timelines_by_chip.csv` contains `3` initial `2022-Q4` rows (`TPU v4`, `TPU v4i`, `TPU v5e`), absent from `cumulative_timelines.csv` even though `2023-Q1` cumulative rows include them (`20,588 + 9,629 = 30,217` exact on `TPU v4i`). Synthesize the `3` initial cumulative rows from `timelines_by_chip.csv` (`274 + 3 = 277` total rows).
  4. **Airtable `"0"` Sentinels**: `16` active shipment rows (`Trainium1` `4Q`, `Trainium3` `1Q`, `Siyuan 590` `10Q`, `Ascend 950PR` `1Q`) emit `Chip Cost (USD) = 0` / `Cost Estimate (USD) = 0`, and `3` active rows (`TPU v8i` `2026-Q2/Q3`, `Ascend 950PR` `2026-Q2`) emit `Total TDP (W) = 0`. Convert strictly to `null` (while retaining `Trainium1`'s `Unofficial estimated TDP (W) = 300`).
  5. **Google TPU Pricing Delta**: `timelines_by_chip.csv` carries lower, refined unit costs (`TPU v4i $2,322`, `v4 $3,389`, `v5e $2,704`, `v5p $6,022`, `v6e $4,059`, `v7 $11,737`) vs. `chip_types.csv` approximate placeholders (blank, `$3,900`..`$13,000` — a `+$3.1B` cumulative gap). Use `timelines_by_chip.csv` as authoritative cost basis.
  6. **Huawei `Ascend 910B` Modeled H100e & Rounding Jitter**: Timeline CSVs report `0.336–0.354 H100e/unit` (vs. `0.190` in `chip_types.csv`, incorporating INT8/FP16 uncertainty), and `Ascend 910B` exhibits a `0.0014%` Monte Carlo rounding step (`208,784 -> 208,781` H100e) from `2025-Q4` to `2026-Q1`. Preserve Epoch's medians verbatim and allow `1%` tolerance in Pass `4t`.
  7. **Staggered Vendor Reporting Cutoffs**: `2022-Q1..Q3` = Nvidia only (`1/6`), `2022-Q4..2023-Q4` = Nvidia + Google (`2/6`), `2024-Q1..2026-Q2` = complete `6/6` global panel, `2026-Q3` = Nvidia (complete) + Google (`Incomplete=True`), `2026-Q4` = Nvidia (`Incomplete=True`, fiscal Q ending `2026-10-25`, early `Rubin R200`).
- **YAML / Canonical Preservation**: Append-only edits preserving all existing comments and formatting in `data/registries/orgs.yaml`, `data/registries/aliases.yaml`, and `data/registries/providers.yaml`. Preserve all existing `sources.jsonl` enrichments via `preserveCanonicalSourceEnrichments()`.

---

## Proposed Changes

### Component 1 — Schemas, Registries & Pipeline (`packages/schema`, `packages/pipeline`)

#### [MODIFY] `packages/schema/src/macro.ts`
- Extend `GlobalComputeSupplySchema` strictly additively (`15` nullable/defaulted fields; core legacy fields retain exact names & semantics: `shipped_units_est` and `implied_hardware_capex_usd_b` = single-quarter flows; `cumulative_h100_eq_millions` and `estimated_power_gw` = cumulative stock):
  - `chip_type_linked: z.string().min(1).nullable().default(null)` (canonical Epoch `Chip type (linked)` spec key, e.g., `'H100'`, `'H200'`, `'R200'`, `'Instinct MI300X'`)
  - `is_china_market: z.boolean().default(false)` (from `chip_types.csv` `"Primarily for Chinese market"`)
  - `is_incomplete_quarter: z.boolean().default(false)` (from CSV `Incomplete === 'True'`)
  - `shipped_units_p05: z.number().int().nonnegative().nullable().default(null)`
  - `shipped_units_p95: z.number().int().nonnegative().nullable().default(null)`
  - `cumulative_units_est: z.number().int().nonnegative().nullable().default(null)`
  - `quarterly_h100_eq_millions: z.number().nonnegative().nullable().default(null)`
  - `cumulative_h100_eq_p05_millions: z.number().nonnegative().nullable().default(null)`
  - `cumulative_h100_eq_p95_millions: z.number().nonnegative().nullable().default(null)`
  - `quarterly_power_gw: z.number().nonnegative().nullable().default(null)`
  - `chip_tdp_watts: z.number().positive().nullable().default(null)` (official or unofficial TDP; `null` when missing)
  - `unit_h100e: z.number().positive().nullable().default(null)` (effective H100e per unit from Epoch timeline or `chip_types.csv`)
  - `chip_cost_usd: z.number().positive().nullable().default(null)` (authoritative per-unit purchase cost from `timelines_by_chip.csv`; `null` on unpriced lines)
  - `cumulative_hardware_capex_usd_b: z.number().nonnegative().nullable().default(null)` (running sum of quarterly priced CapEx per `(vendor_org_id, chip_generation)`; `null` when chip line is unpriced)
  - `snapshot_date: IsoDateSchema.nullable().default(null)`

#### [MODIFY] `packages/schema/src/manifest.ts`
- Add FTS5 `searchFields` to the `chip_supply` entry (lines 488–498; total table count stays **`55`**):
  ```ts
  searchFields: {
    title: 'chip_generation',
    body: ['period_quarter', 'vendor_org_id', 'chip_type_linked', 'foundry_bottleneck_notes']
  }
  ```

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add positive and negative unit tests for extended `GlobalComputeSupplySchema` (valid active flow+stock row, valid unpriced `null`-cost / legacy zero-shipment carry-forward row, invalid negative `cumulative_hardware_capex_usd_b`, invalid `chip_tdp_watts: 0`, invalid `period_quarter` format) while keeping `expect(DATASET_MANIFEST.length).toBe(55)`.

#### [NEW] `packages/pipeline/src/adapters/epoch-chipsales.ts`
- Export constants & pure helpers for direct unit testing:
  - `EPOCH_CHIPSALES_ZIP_URL = 'https://epoch.ai/data/ai_chip_sales.zip'`
  - `dateToPeriodQuarter(isoDate)` → converts quarter end dates (`YYYY-03-31` → `YYYY-Q1`, `06-30` → `Q2`, `09-30` → `Q3`, `12-31` → `Q4`; throws on malformed/non-quarter date)
  - `normalizeChipGeneration(chipType, chipTypeLinked)` → unifies `H100`/`H200`/`H100/H200` → `'H100/H200'`, `R200`/`Rubin` → `'Rubin (R200)'`, else `chipTypeLinked || chipType` (fixes AMD `'MI300X'` vs `'Instinct MI300X'`)
  - `parsePositiveOrNull(raw)` → converts blank, non-numeric, or `<= 0` sentinel strings strictly to `null`
  - `cleanEpochNotes(rawNote, sourceLink, isIncomplete, usedUnofficialTdp)` → strips noisy Airtable generation timestamps (`Estimates generated on: ...`), keeps methodology URLs/fiscal-quarter caveats/unofficial-TDP tags, returns concise non-empty string or `null`
  - `buildChipSupplyRecordId(vendorOrgId, chipGeneration, periodQuarter)` → `sanitizeSlug('cs-epoch-' + vendorOrgId + '-' + chipGeneration + '-' + periodQuarter.toLowerCase(), 96)`
- Implement `createEpochChipsalesAdapter` / `epochChipsalesAdapter: SyncAdapter`:
  - `id: 'epoch-chipsales'`, `providerId: 'epoch-chipsales'`, `ring: '2'`, `paperId: 'paper_3'`, zero `requiredEnvVars`.
  - Fetch ZIP via `ctx.http.fetch({ providerId: 'epoch-chipsales', url: zipUrl, slug: 'ai-chip-sales', extension: 'zip', signal: ctx.signal })` (cached under `.cache/raw/epoch-chipsales/<YYYY-MM-DD>/ai-chip-sales.zip`).
  - Unpack via `extractZipEntries()` and parse `chip_types.csv`, `timelines_by_chip.csv`, and `cumulative_timelines.csv` via `parseCsvObjects()` (intentionally skipping stale `cumulative_timelines_by_designer.csv`).
  - Index `chip_types.csv` by `Name` for `is_china_market` (`Primarily for Chinese market === 'True'`), fallback `TDP` (`TDP (W) (from ML Hardware (linked))` or `Unofficial estimated TDP (W)`), and `H100e`.
  - Build outer-join panel keyed by `${vendorRaw}|${chipGen}|${periodQuarter}` across `timelines_by_chip.csv` (`176` rows) and `cumulative_timelines.csv` (`274` rows):
    - Synthesize the `3` initial `Google 2022-Q4` (`TPU v4`, `TPU v4i`, `TPU v5e`) cumulative stock values directly from their `timelines_by_chip.csv` rows (setting `cumulative_units_est = shipped_units_est`, `cumulative_h100_eq_millions = quarterly_h100_eq_millions`, `estimated_power_gw = quarterly_power_gw`, p05/p95 copied verbatim from flow).
    - For the `101` legacy stock carry-forward rows present only in `cumulative_timelines.csv`, set `shipped_units_est = 0`, `shipped_units_p05 = 0`, `shipped_units_p95 = 0`, `quarterly_h100_eq_millions = 0`, `quarterly_power_gw = 0` (when TDP exists, else `null`), and `implied_hardware_capex_usd_b = 0` (only when the chip line has a known unit cost, else `null`).
    - Enforce Airtable zero-sentinel hygiene: on any row with `shipped_units_est > 0`, convert `Chip Cost (USD) <= 0` / `Cost Estimate (USD) <= 0` → `chip_cost_usd = null`, `implied_hardware_capex_usd_b = null`; convert missing official & unofficial TDP (`Total TDP (W) <= 0`) → `chip_tdp_watts = null`, `quarterly_power_gw = null`, `estimated_power_gw = null`.
    - Sort per `(vendor_org_id, chip_generation)` chronologically by `period_quarter` and compute running `cumulative_hardware_capex_usd_b` strictly for priced chip lines (propagating `chip_cost_usd` from priced quarters onto carry-forward quarters of the same chip line; keeping `null` on unpriced lines like `Trainium1`, `Trainium3`, `Siyuan 590`, `Ascend 950PR`).
    - For `Nvidia` `Q4 2026 - H100/H200`, record `chip_generation = 'H100/H200'` and `chip_type_linked = 'H200'` (or `'H100/H200'` on carry-forward — prefer flow row's `Chip type (linked)` when present, else cumulative row's `Chip type (linked)`).
    - Resolve `vendor_org_id` via `ctx.aliases.resolve('org', 'epoch-chipsales', vendorRaw)` (throw if unresolved — guarantees `0` silent fallback to `other-industry`).
  - Record PRISMA counts (`identified`, `screened`, `included = 277`, `excluded = 0`, logging stale designer CSV exclusion note in `searchQueryExact`).
  - Emit `sources: [primarySource]` (`src-epoch-ai-chip-sales-${capturedDate}`, `CC-BY-4.0`, `metadata_only`, real SHA-256) and `chip_supply: sortedRecords` (sorted by `period_quarter`, `vendor_org_id`, `chip_generation`).

#### [MODIFY] `packages/pipeline/src/index.ts` & `packages/pipeline/src/rate-limiter.ts`
- Register and export `epochChipsalesAdapter` as Adapter **#36** in `ADAPTER_REGISTRY` (`packages/pipeline/src/index.ts`).
- Add `'epoch-chipsales': { minIntervalMs: 250, maxConcurrent: 2 }` to `DEFAULT_PROVIDER_LIMITS` (`packages/pipeline/src/rate-limiter.ts`).

#### [NEW] `packages/pipeline/test/epoch-chipsales.test.ts`
- Deterministic in-memory ZIP unit tests built with `createZipBuffer()` covering:
  1. AMD `MI300X` (`timelines_by_chip.csv`) ↔ `Instinct MI300X` (`cumulative_timelines.csv`) exact join without orphan rows.
  2. Nvidia `H100/H200` `Q4 2026` (`Chip type (linked) = H200`) merge + `Rubin (R200)` `is_incomplete_quarter = true` + stale `cumulative_timelines_by_designer.csv` ignored.
  3. `Google 2022-Q4` initial cumulative synthesis (`TPU v4`, `TPU v4i`, `TPU v5e`).
  4. Airtable `"0"` sentinel hygiene (`Trainium3`/`Siyuan 590` cost `-> null`, `TPU v8i`/`Ascend 950PR` TDP `-> null`, `Trainium1` retains unofficial `300 W` TDP while cost `-> null`).
  5. Legacy zero-shipment carry-forward rows (`shipped_units_est = 0`, `implied_hardware_capex_usd_b = 0` on priced line vs `null` on unpriced line; running cumulative spend preserved).
  6. `0`-diff / `0`-conflict `append_only` offline replay running `runAdapter` twice against cached ZIP fixture.

---

### Component 2 — Validation, SQLite Views & CLI (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Add **Pass `4t`** right after Pass `4s` validating every row in `parsed.chip_supply`:
  1. Unique `(period_quarter, vendor_org_id, chip_generation)` tuple.
  2. 90% CI ordering: `shipped_units_p05 <= shipped_units_est <= shipped_units_p95` (when p05/p95/median non-null) and `cumulative_h100_eq_p05_millions <= cumulative_h100_eq_millions <= cumulative_h100_eq_p95_millions`.
  3. Chronological monotonicity per `(vendor_org_id, chip_generation)`: `cur.cumulative_units_est >= prev.cumulative_units_est * 0.99 - 1` and `cur.cumulative_h100_eq_millions >= prev.cumulative_h100_eq_millions * 0.99 - 0.001` (`1%` tolerance accommodating Epoch's `0.0014%` `Ascend 910B` rounding step).
  4. Flow `<=` cumulative stock: `shipped_units_est <= cumulative_units_est * 1.01 + 1` and `quarterly_h100_eq_millions <= cumulative_h100_eq_millions * 1.01 + 0.001`.
  5. Anti-zero-sentinel guard: when `shipped_units_est > 0`, reject `implied_hardware_capex_usd_b === 0` or `estimated_power_gw === 0` or `quarterly_power_gw === 0` (must be `null` if unknown, or strictly positive if known).

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Add SQLite view **`v_chip_supply_quarterly`** (**24th SQL view** → **25 JSON exports** in `dist/views/` including `summary.json`), grouped by `period_quarter` and ordered ascending:
  - `period_quarter`
  - `reporting_vendors_count` (`COUNT(DISTINCT vendor_org_id)`)
  - `total_chip_lines_count` (`COUNT(*)`)
  - `active_chip_lines_count` (`SUM(CASE WHEN COALESCE(shipped_units_est, 0) > 0 THEN 1 ELSE 0 END)`)
  - `incomplete_rows_count` (`SUM(CASE WHEN is_incomplete_quarter = 1 THEN 1 ELSE 0 END)`)
  - `complete_6vendor_panel_flag` (`CASE WHEN COUNT(DISTINCT vendor_org_id) = 6 AND SUM(CASE WHEN is_incomplete_quarter = 1 THEN 1 ELSE 0 END) = 0 THEN 1 ELSE 0 END`)
  - `quarterly_shipped_units`, `cumulative_shipped_units`
  - `quarterly_h100_eq_millions`, `cumulative_h100_eq_millions`, `cumulative_h100_eq_p05_millions`, `cumulative_h100_eq_p95_millions`
  - `quarterly_power_gw`, `cumulative_power_gw`
  - `quarterly_priced_capex_usd_b`, `cumulative_priced_capex_usd_b`
  - `unpriced_active_rows_count` (`SUM(CASE WHEN COALESCE(shipped_units_est, 0) > 0 AND implied_hardware_capex_usd_b IS NULL THEN 1 ELSE 0 END)`)
  - `missing_tdp_rows_count` (`SUM(CASE WHEN estimated_power_gw IS NULL THEN 1 ELSE 0 END)`)
  - `china_market_cumulative_h100_eq_millions`
  - `nvidia_cumulative_h100_eq_millions`
  - `nvidia_h100_eq_share_pct` (`ROUND(nvidia_cum * 100.0 / NULLIF(total_cum, 0), 2)`)

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(24)` → `25` (line 131).
- Add negative unit tests for **Pass `4t`**: (a) duplicate `(period_quarter, vendor_org_id, chip_generation)`, (b) inverted 90% CI (`p05 > median`), (c) non-monotonic cumulative drop `> 1%`, (d) `shipped_units_est > cumulative_units_est`, (e) zero-sentinel `implied_hardware_capex_usd_b: 0` on active shipment row (`shipped_units_est > 0`).

---

### Component 3 — Canonical Data, Dossiers & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/orgs.yaml`
- Append `cambricon` (preserving all existing YAML comments):
  ```yaml
  - id: cambricon
    name: "Cambricon Technologies Corporation Limited"
    org_type: chipmaker
    country_iso2: CN
    sec_cik: null
    founded_year: 2016
    official_urls:
      - "https://www.cambricon.com"
  ```

#### [MODIFY] `data/registries/aliases.yaml`
- Append `6` exact `epoch-chipsales` org aliases (`entity_type: org`, `provider_id: epoch-chipsales`, preserving comments):
  `Nvidia` → `nvidia`, `Google` → `alphabet`, `AMD` → `amd`, `Amazon` → `amazon`, `Huawei` → `huawei`, `Cambricon` → `cambricon`.

#### [MODIFY] `data/registries/providers.yaml`
- Pin `epoch-chipsales` `endpoint_or_url` from `https://epoch.ai/data` to `https://epoch.ai/data/ai_chip_sales.zip`, update `canonical_targets: ["chip_supply", "sources"]`, and document verified caveats (`timelines_by_chip` + `cumulative_timelines` join, stale designer CSV, zero-sentinel nulls, staggered `2026-Q3`/`Q4` cutoffs, `H100e` FP8 basis).

#### [MODIFY] `data/macro/chip-supply.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Populate via `bun run sync epoch-chipsales && bun run merge <run-id> --apply` (`277` `chip_supply` rows, `1` `PrimarySource`, `1` `PrismaScreeningLog`).

#### [NEW] `content/macro/epoch-ai-chip-sales-2026.md`
- Concise, SQLite-anchored Ring 2 empirical dossier citing exact SQL queries from `chip_supply`, `v_chip_supply_quarterly`, and `v_datacenter_pipeline`:
  1. **Executive Summary & Global Trajectory (`2022-Q1..2026-Q4`)**: Complete `6`-vendor panel (`2024-Q1..2026-Q2`: `26.32M` chips, `31.65M H100e`, `18.93 GW` chip-only TDP, exact `timelines_by_chip` priced spend) vs. partial trailing quarters (`2026-Q3` Nvidia complete + Google incomplete; `2026-Q4` Nvidia incomplete incl. `Rubin R200`).
  2. **Vendor Share & Silicon Generation Transition**: Nvidia (`A100` → `H100/H200` → `B200/B300` → `Rubin R200`), Google (`TPU v4..v8i`), AMD (`MI250X..MI355X`), Amazon (`Trainium1..3`), Huawei (`Ascend 910B/910C/950PR`), Cambricon (`Siyuan 590`).
  3. **Export-Control & China-Market Silicon Sub-Ledger**: Track `is_china_market = 1` chips (`A800`, `H800`, `H20`, `MI308X`, `Ascend 910B/910C/950PR`, `Siyuan 590`) share of global `H100e` and unit volume (staging `P4.09` / `P7.*`).
  4. **Direct Cross-Reconciliation With `P4.03` Frontier Data Centers**: Compare `P4.04` late-2026 carried-forward global stock (`~39.27M H100e`, `~22.46 GW` chip TDP → `~34–46 GW` implied facility nameplate at `1.4–1.6×` server overhead × `1.289` `P4.03` PUE, `~$600B` priced chip spend) against `P4.03` (`17.513M` active H100e = `~45%` of global stock, `16.489 GW` IT / `21.248 GW` facility, `$624.62B` all-in frontier campus CapEx — explaining server/rack/building/cooling multiplier vs. bare-chip purchase price!).
  5. **Steelmanned Counter-Evidence & Methodological Limits**: `~2×` Monte Carlo 90% CIs & non-additivity of medians; unpriced (`Trainium1/3`, `Siyuan 590`, `Ascend 950PR`) & missing-TDP (`TPU v8i`, `Ascend 950PR`) chips; omitted accelerators (`Microsoft Maia`, `Meta MTIA`, `Tesla Dojo`, `Baidu Kunlunxin`, `Intel Gaudi`, `Cerebras`, `Groq`); `0%` retirement/scrappage/failure modeling; FP8 peak spec vs. HBM bandwidth/interconnect reality; `cumulative_timelines_by_designer.csv` staleness (`-4.125M H100e` lag on Nvidia `2026-Q3`).

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Finding #39** (`find-epoch-ai-chip-sales-compute-power-capex-reconciliation-2026`, `finding_kind: 'empirical_law'`, `rings: ['2', '3', '4']`, `paper_ids: ['paper_3', 'paper_4', 'paper_5', 'paper_8']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, linked to `blk/hardware-chokepoints-foundry`, `blk/energy-grid-zoning-ceilings`, `blk/capex-depreciation-patience`, `mech-deflation-capex-margin-squeeze`, `mech-spof-geopolitics-vs-defense-floor`) anchored to `src-epoch-ai-chip-sales-2026-12-26` and `src-epoch-data-centers-2026-12-26`.
- Update `ATTRIBUTION.md` with `Epoch AI — Data on AI chip sales (CC-BY-4.0)` row & BibTeX citation.
- Update `AGENTS.md` §6 with all 7 verified `ai_chip_sales.zip` quirks.
- Mark `P4.04` as `[x]` in `ROADMAP.md` with `2026-12-26` date and concise verified empirical summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (run after `bun run merge <run-id> --apply && bun run build:db`):
   - `bun run query "SELECT COUNT(*) AS total, COUNT(DISTINCT vendor_org_id) AS vendors, COUNT(DISTINCT chip_generation) AS chips, COUNT(DISTINCT period_quarter) AS quarters, SUM(CASE WHEN shipped_units_est > 0 THEN 1 ELSE 0 END) AS active_rows, SUM(CASE WHEN shipped_units_est = 0 THEN 1 ELSE 0 END) AS carry_rows, SUM(CASE WHEN shipped_units_est > 0 AND implied_hardware_capex_usd_b IS NULL THEN 1 ELSE 0 END) AS unpriced_active, SUM(CASE WHEN estimated_power_gw IS NULL THEN 1 ELSE 0 END) AS missing_tdp FROM chip_supply;"`
   - `bun run query "SELECT * FROM v_chip_supply_quarterly ORDER BY period_quarter;"`
   - `bun run query "SELECT vendor_org_id, MAX(period_quarter) AS max_q, COUNT(DISTINCT chip_generation) AS chip_lines FROM chip_supply GROUP BY vendor_org_id ORDER BY max_q DESC, vendor_org_id;"`
   - `bun run query "WITH latest AS (SELECT vendor_org_id, chip_generation, MAX(period_quarter) AS max_q FROM chip_supply GROUP BY 1,2) SELECT cs.vendor_org_id, ROUND(SUM(cs.cumulative_h100_eq_millions),3) AS h100e_m, ROUND(SUM(COALESCE(cs.estimated_power_gw,0)),3) AS tdp_gw, ROUND(SUM(COALESCE(cs.cumulative_hardware_capex_usd_b,0)),2) AS priced_capex_b, SUM(cs.cumulative_units_est) AS units FROM chip_supply cs JOIN latest l ON cs.vendor_org_id=l.vendor_org_id AND cs.chip_generation=l.chip_generation AND cs.period_quarter=l.max_q GROUP BY cs.vendor_org_id ORDER BY h100e_m DESC;"`
   - `bun run query "SELECT period_quarter, vendor_org_id, chip_generation, shipped_units_est, cumulative_units_est, cumulative_h100_eq_millions, estimated_power_gw, implied_hardware_capex_usd_b, is_incomplete_quarter FROM chip_supply WHERE chip_generation IN ('Rubin (R200)','B300','TPU v7','TPU v8i','Ascend 950PR','Trainium3') ORDER BY chip_generation, period_quarter;"`
   - `bun run query "SELECT vendor_org_id, chip_generation, period_quarter, cumulative_units_est, cumulative_h100_eq_millions FROM chip_supply WHERE is_china_market = 1 AND period_quarter = '2026-Q2' ORDER BY cumulative_h100_eq_millions DESC;"`
   - `bun run query "SELECT COUNT(*) AS bad_zero_sentinels FROM chip_supply WHERE shipped_units_est > 0 AND (implied_hardware_capex_usd_b = 0 OR estimated_power_gw = 0 OR quarterly_power_gw = 0);"` *(MUST equal `0`!)*
   - `bun run search "Rubin"` (verify FTS5 indexing on `chip_supply`).
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Reconcile `P4.04` global stock & TDP power directly against **`P4.03`** (`v_datacenter_pipeline`: `17.513M` active H100e, `16.489 GW` IT / `21.248 GW` facility, `$624.62B` CapEx) and **IEA *Energy and AI*** (`415 TWh` 2024 global DC electricity).
   - Sanity-check NVIDIA cumulative priced chip revenue (`$400B–$501B` end-user list price through `2026-Q2`/`Q4`) against public NVIDIA Data Center revenue order-of-magnitude (exact 10-K/10-Q reconciliation queued for `P4.12`).
   - Steelman counter-evidence: `~2×` CIs, omitted hyperscaler/domestic ASICs, `0%` chip retirement assumption, missing cost/TDP on `4` ASIC lines (`Trainium1/3`, `Siyuan 590`, `Ascend 950PR`), and FP8 peak specs overstating real memory-bandwidth-bound utilization.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**:
   - `bun test packages/pipeline/test/epoch-chipsales.test.ts packages/schema/test/schema.test.ts packages/cli/test/pipeline.test.ts`
   - `bun run sync epoch-chipsales --offline --dry-run` → verify `0` added / `0` updated / `0` conflicts / `0` unresolved aliases.
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0` across `typecheck`, `lint`, `test`, `validate`, `build:db`, `export:parquet`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.04): ingest Epoch AI chip sales and global compute supply" --branch auto/phases-4-8 --mode implement --unit phase_4_step_04 --step P4.04 --json`
4. **Threaded Phase 4 Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 4 --step P4.04 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver via Gmail reply helper onto thread `1a2b099619d04fad`.
