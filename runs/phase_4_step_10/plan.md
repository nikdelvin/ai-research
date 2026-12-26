# Implementation Plan — `P4.10` (Seismic, Extreme-Weather & Climate-Change Disaster Audit Across All Chokepoint Nodes)

## Goal Description
Execute a forensic physical-hazard, climate-stress, and engineering-defense audit across all **`19` nodes** of the AI/robotics hardware SPOF DAG — completing the full audit of **`freshwater-arid-hubs`** (`15/19 -> 16/19` audited = **`100%` of Ring 2 silicon/mineral/power/water nodes**; `3` Ring 2B robotics nodes remain strictly deferred to `P5.03`). Extend `PolicySocialEventSchema` (`'natural_disaster_climate'`, `hazard_class`) and `SupplyChainChokepointSchema` (`natural_hazard_risk_level`, `primary_hazard_types[]`) strictly additively while keeping the **`55`-table manifest**, locking `v_copyright_litigation_timeline` at **`46` rows** and `v_geopolitical_export_controls` at **`33` rows**, exposing hazard attributes in FTS5 and `v_supply_chokepoints_dag`, and adding SQL view #27 **`v_supply_chain_disasters`** (`27 -> 28` JSON exports). Append `16–22` deep-linked `metadata_only` `PrimarySource` rows anchored to live `HTTP 200` `USGS ComCat`, `NOAA NHC`, `NASA Earth Observatory`, `Japan HERP`, `Ireland CSO`, `US DOE OSTI`, `USBR`, `Netherlands Delta Programme`, and `CC-BY-SA-4.0` Wikipedia REST records (honest `content_sha256: null` on WAF-403 hosts, zero bypass), append `18–24` chronologically ordered `natural_disaster_climate` events (`79 -> 97–103`), tighten `validator.ts` **Pass `4p`** and **Pass `4u`** (+ schema, negative, and `local_utility` positive tests), author SQLite-anchored dossier `content/macro/supply-chain-disasters-and-climate.md`, append Paper VIII **Finding #45**, and enrich `mech-spof-geopolitics-vs-defense-floor`.

**`ROADMAP.md` Completion Gate**: Forensic hazard & engineering-defense audit: **Taiwan seismicity** (Philippine Sea–Eurasian plate, 1999 Jiji M7.6/7.7, 2024 Hualien M7.4, TSMC base-isolation dampers & rapid 24h recovery vs. direct shallow M7.5+ Hsinchu/Tainan tail risk), **Japan seismicity** (Nankai Trough megathrust, 2011 Tohoku / 2024 Noto), **US extreme weather** (Hurricane Helene halting Spruce Pine quartz in Sept 2024; Texas grid freezes/heatwaves), **climate drought & water stress** (Taiwan 2021 fab drought; US Southwest/Ireland/Spain/Gulf water & wet-bulb PUE), and Dutch coastal flood infrastructure.

---

## Locked Decisions From `grill.md`
- **`P4.10-Q1` (Additive Hazard Schema, View Isolation & SQL View #27)**: Keep the `55`-table manifest. Add `'natural_disaster_climate'` to `PolicySocialEventSchema.category` + nullable defaulted `hazard_class` (`packages/schema/src/macro.ts`), locking `content_modality: 'infrastructure_non_ip'` and `bilateral_theater: null` on every `P4.10` event so `v_copyright_litigation_timeline` stays at `46` rows, `v_geopolitical_export_controls` stays at `33` rows, and `ring1b-cards.ts` stays at `0` gap. Add `natural_hazard_risk_level` and `primary_hazard_types[]` to `SupplyChainChokepointSchema` (`packages/schema/src/history.ts`). Update `manifest.ts` FTS5 `searchFields`, project `natural_hazard_risk_level`/`primary_hazard_types`/`hazard_type_count` in `v_supply_chokepoints_dag`, and append SQL view #27 `v_supply_chain_disasters` (`viewsWritten.length`: `27 -> 28`) + schema tests.
- **`P4.10-Q2` (`freshwater-arid-hubs` Audit `16/19` & All-19 Hazard Map)**: Preserve the `19`-node DAG and YAML comments. Complete the full forensic audit of `freshwater-arid-hubs` (`15/19 -> 16/19` = `100%` of Ring 2 nodes; keep the `3` Ring 2B robotics nodes' `last_audited_at: null` deferred to `P5.03`). Populate structured `natural_hazard_risk_level` AND `primary_hazard_types` across all `19/19` nodes (including the `3` robotics nodes, matching `P4.08`'s all-19 transport precedent) and enrich hazard/defense prose & `primary_source_ids` on key physical nodes.
- **`P4.10-Q3` (5-Domain Disaster Event Ledger `18–24` Events & Primary Sources)**: Preserve lines `1–79` of `policy-social-events.jsonl` untouched. Append `18–24` `infrastructure_non_ip` `natural_disaster_climate` events (`79 -> 97–103`, `bilateral_theater: null`, `linked_chokepoint_ids.length >= 1`) across Taiwan seismicity/fire (`4–5`), Japan seismicity/Nankai (`4`), US extreme weather/Spruce Pine/Texas ERCOT (`4–5`), climate drought/water/wet-bulb hubs + Berlin fire control (`5–6`), and Dutch coastal flood infrastructure (`1–2`). Append `16–22` deep-linked `metadata_only` `PrimarySource`s cached under `.cache/raw/supply-chain-disasters/2026-12-26/` (reusing existing `src-tsmc-20f-fy2024`, `src-tsmc-20f-fy2025`, `src-asml-20f-fy2022-berlin-fire`, `src-sibelco-helene-spruce-pine-2024`, `src-tqc-spruce-pine-reopen-2024`, `src-eia-taiwan-energy-profile`). Keep `orgs.yaml` at `160` rows unless a verified corporate entity is missing.
- **`P4.10-Q4` (Disaster Dossier, Counter-Evidence & Paper VIII Finding #45)**: Author 8-section SQLite-anchored `content/macro/supply-chain-disasters-and-climate.md` synthesizing: (1) Taiwan proximity-over-magnitude paradox (`Hualien M7.4` `~NT$3B` vs. `Yujing M6.0` `~NT$5.3B`); (2) Japan multi-corridor seismic risk + HERP dual-model Nankai (`60–90%+` vs. `20–50%`); (3) US weather & ERCOT `9.174 GW` concentration (`Helene` restart vs. `Uri` `34 GW` / `SB 6` / `91.1 GW` peak / `177.4 GW` Batch Zero); (4) global water & wet-bulb PUE physics (`LBNL ~12×` indirect/direct water ratio, `P4.03` `10/101` disclosure gap, Taiwan `~88–90%` recycling, Ireland CSO `23%`, Spain Aragón, UAE Stargate `1.4 GW`, `40–45°C` DLC WUE-vs-PUE trade-off); and (5) Dutch elevation asymmetry (`Veldhoven +20–23 m NAP` vs. `Schiphol AMS -3 to -4.5 m NAP` + `Maeslantkering` + TenneT congestion), plus steelmanned counter-evidence & bidirectional falsification. Defer `blockers.yaml` DAG blast-radius math to `P4.11` and Brier odds to `P4.32`. Append Finding #45 and enrich `mech-spof-geopolitics-vs-defense-floor`.
- **`P4.10-Q5` (Mechanical Pass `4p` / Pass `4u` Hazard Guards & Tests)**: Tighten Pass `4p` for `natural_disaster_climate` (non-null `hazard_class`, `linked_chokepoint_ids.length >= 1`, `bilateral_theater === null`, `content_modality === null || 'infrastructure_non_ip'`). Tighten Pass `4u` (duplicate `primary_hazard_types` rejected globally; non-null `natural_hazard_risk_level` and `primary_hazard_types.length >= 1` required when `last_audited_at !== null`). Update `pipeline.test.ts` (`viewsWritten.length === 28`, negative hazard/dedup/isolation tests, update `p4u-digital-ok`, add positive `p4u-local-utility-ok`) and `schema.test.ts`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **SPDX Snapshot Allowlist**: Use `storage_mode: 'metadata_only'` on all new `PrimarySource` entries (zero `full_markdown_snapshot` on proprietary or non-allowlisted docs).
  - **Zero Anti-Bot / WAF Bypass**: Verified `HTTP 403` hosts: `ferc.gov`, `eta.lbl.gov`, and `escholarship.org`. Never bypass — anchor LBNL via `https://www.osti.gov/biblio/2475003` (`HTTP 200`, `Public-Domain`) and record honest `content_sha256: null` when citing any WAF-403 gov/corporate page directly. Zero synthetic hashes.
  - **Append-Only Temporal Immutability & Cross-View Isolation**: Preserve lines `1–79` of `data/macro/policy-social-events.jsonl` untouched (`v_copyright_litigation_timeline === 46`, `v_geopolitical_export_controls === 33`, `ring1b-inventory` `0 / 1,306` gap).
  - **Evidence-vs-Forecast Separation & Zero Ad Hominem**: Keep `P4.10` strictly `[EVIDENCE]`; defer compound shock probability / `blockers.yaml` math to `P4.11` and Brier-scored odds to `P4.32`. Pair every physical disaster scenario with steelmanned engineering defenses and historical rapid recoveries.
- **Verified `P4.10` Upstream Quirks**:
  - **USGS Earthquake ComCat API (`Public-Domain`)**: Returns `HTTP 200` GeoJSON; note moment-magnitude differences vs. prose shorthand (`1999 Chi-Chi` is `Mw 7.7` in USGS `usp0009eq0` vs. `ML 7.3` / `Mw 7.6` CWB shorthand; `2024 Noto` is `Mw 7.5` `us6000m0xl`; `2025-01-20 UTC` / `2025-01-21 CST` Yujing/Dapu is `Mw 6.0` `us6000pl8h`). Record exact USGS `mag` + UTC timestamp and explain regional scale differences in notes.
  - **Zero-Auth Primary URLs Verified `HTTP 200`**: `nhc.noaa.gov/data/tcr/AL092024_Helene.pdf`, `earthobservatory.nasa.gov/images/148421/drought-depletes-taiwans-reservoirs`, `jishin.go.jp/main/chousa/kaikou_pdf/nankai_2.pdf`, `cso.ie/.../datacentresmeteredelectricityconsumption2025/` and `...2024/`, `osti.gov/biblio/2475003`, `usbr.gov/lc/region/g4000/24mo.pdf`, `usbr.gov/coloradoriverbasin/`, `english.deltaprogramma.nl/delta-programme`, Wikipedia REST `2021_Texas_power_crisis`, `Delta_Works`, `Nankai_megathrust_earthquakes` (`404` on `2021_Taiwan_drought` and `delta-programme/delta-decisions/flood-risk-management` — do NOT use 404 paths).
  - **YAML / Canonical Preservation**: Preserve all `# Layer` comments in `supply-chokepoints.yaml` and comments in `mechanisms.yaml`. Keep `DATASET_MANIFEST.length === 55`, `supply_chokepoints === 19` (`16/19` audited), `orgs === 160`, `viewsWritten.length === 28` (`27` SQL views + `summary.json`).
  - **Known Test Pitfall**: Existing fixture `p4u-digital-ok` in `packages/cli/test/pipeline.test.ts` (lines `1956–1981`) has `last_audited_at: "2026-12-26"` and asserts `0` errors — Tick 2 MUST add `natural_hazard_risk_level: low` and `primary_hazard_types: [seismic_tsunami]` to `p4u-digital-ok` so the tightened Pass `4u` guard does not break it.

---

## Proposed Changes

### Component 1 — Schemas, Manifest FK/FTS5, SQLite Views, Validator Passes `4p`/`4u` & Tests (`packages/schema`, `packages/cli`)

#### [MODIFY] `packages/schema/src/macro.ts`
- Extend `PolicySocialEventSchema` strictly additively:
  - Add `'natural_disaster_climate'` to `category` enum.
  - Add `hazard_class`: `z.enum(['seismic_tsunami', 'extreme_weather_flood', 'drought_water_stress', 'heatwave_grid_stress', 'industrial_fire_accident']).nullable().default(null)`.

#### [MODIFY] `packages/schema/src/history.ts`
- Extend `SupplyChainChokepointSchema` strictly additively:
  - Add `natural_hazard_risk_level`: `z.enum(['low', 'medium', 'high', 'critical']).nullable().default(null)`.
  - Add `primary_hazard_types`: `z.array(z.enum(['seismic_tsunami', 'extreme_weather_flood', 'drought_water_stress', 'heatwave_wet_bulb', 'coastal_flood_sea_level', 'industrial_fire_grid'])).default([])`.

#### [MODIFY] `packages/schema/src/manifest.ts`
- Keep `55` tables.
- On `policy_social_events`: add `'hazard_class'` to `searchFields.body`.
- On `supply_chokepoints`: add `'natural_hazard_risk_level'` and `'primary_hazard_types'` to `searchFields.body`.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Leave `v_copyright_litigation_timeline` (`46` rows) and `v_geopolitical_export_controls` (`33` rows) completely untouched.
- In `v_supply_chokepoints_dag`, append:
  - `sc.natural_hazard_risk_level`,
  - `sc.primary_hazard_types`,
  - `json_array_length(COALESCE(sc.primary_hazard_types, '[]')) AS hazard_type_count`.
- Append SQL view #27 **`v_supply_chain_disasters`** to `ANALYTICAL_VIEWS_SQL` (`viewsWritten.length`: `27 -> 28`):
  - Projects `event_id`, `date`, `country_iso2`, `jurisdiction`, `category`, `hazard_class`, `impact_direction`, `docket_or_statute_id`, `legal_posture`, `target_country_iso2s`, `linked_org_ids`, `linked_chokepoint_ids`, `linked_facility_ids`, `json_array_length(COALESCE(p.linked_chokepoint_ids, '[]')) AS linked_chokepoint_count`, `monetary_impact_usd_m`, `summary`, `source_id`, `ps.title AS source_title`, `ps.canonical_url AS source_url`.
  - Joins `sources ps ON ps.source_id = p.source_id`, filters `WHERE p.category = 'natural_disaster_climate'`, orders `ORDER BY p.date ASC, p.hazard_class ASC, p.event_id ASC`.

#### [MODIFY] `packages/cli/src/validator.ts`
- Tighten **Pass `4p`** for `category === 'natural_disaster_climate'`:
  1. Require non-null `hazard_class` (`natural_disaster_climate events require non-null hazard_class`).
  2. Require `linked_chokepoint_ids.length >= 1` (`natural_disaster_climate events require at least 1 linked_chokepoint_ids entry`).
  3. Require `bilateral_theater === null` (`natural_disaster_climate events must set bilateral_theater to null`).
  4. Require `content_modality === null || content_modality === 'infrastructure_non_ip'` (`natural_disaster_climate events must set content_modality to "infrastructure_non_ip" or null (protecting v_copyright_litigation_timeline)`).
- Tighten **Pass `4u`** on `supply_chokepoints`:
  1. Reject duplicate entries inside `primary_hazard_types` on ANY row (`duplicate primary_hazard_types entry "<type>"`).
  2. When `last_audited_at !== null`, require non-null `natural_hazard_risk_level` AND `primary_hazard_types.length >= 1`.

#### [MODIFY] `packages/schema/test/schema.test.ts` & `packages/cli/test/pipeline.test.ts`
- `schema.test.ts`: Add positive & negative tests for `PolicySocialEventSchema` (`natural_disaster_climate` + `hazard_class`, legacy omission defaulting to `null`, invalid `hazard_class` enum) and `SupplyChainChokepointSchema` (`natural_hazard_risk_level` + `primary_hazard_types[]`, legacy omission defaulting to `null`/`[]`, invalid hazard enum).
- `pipeline.test.ts`:
  - Update `expect(dbResult.viewsWritten.length).toBe(27)` -> `28` (line `131`) and assert `v_supply_chain_disasters.json` exists.
  - Extend Pass `4p` negative test with a bad `natural_disaster_climate` row missing `hazard_class` + empty `linked_chokepoint_ids` + non-null `bilateral_theater` + leaked `content_modality: 'books'`.
  - Extend Pass `4u` test: add `natural_hazard_risk_level: low` and `primary_hazard_types: [seismic_tsunami]` to `p4u-digital-ok`, add positive `p4u-local-utility-ok` fixture (`primary_transport_mode: local_utility`, empty ports/corridors, valid hazard fields, asserting `0` errors), add `p4u-dup-hazard` unaudited row with duplicate `primary_hazard_types`, and assert `p4u-no-source` triggers missing `natural_hazard_risk_level` and `primary_hazard_types`.

---

### Component 2 — Canonical Sources, Chokepoint Hazard Map & 5-Domain Disaster Events (`data/`)

#### [MODIFY] `data/observations/sources.jsonl`
- Live-capture reachable `HTTP 200` endpoints into `.cache/raw/supply-chain-disasters/2026-12-26/` (descriptive `User-Agent`, real SHA-256 on `HTTP 200`, honest `content_sha256: null` on WAF-403 hosts, zero bypass).
- Append **`16–22` deep-linked `metadata_only` `PrimarySource` rows** (zero Grade-D bare-root `/` URLs):
  - **7 USGS ComCat GeoJSON records (`Public-Domain`)**: `src-usgs-eq-1999-chichi-usp0009eq0`, `src-usgs-eq-2016-meinong-us20004y6h`, `src-usgs-eq-2024-hualien-us7000m9g4`, `src-usgs-eq-2025-yujing-us6000pl8h`, `src-usgs-eq-2011-tohoku`, `src-usgs-eq-2016-kumamoto-us20005iis`, `src-usgs-eq-2024-noto-us6000m0xl`.
  - **US Federal / Scientific (`Public-Domain`)**: `src-noaa-nhc-helene-tcr-2024` (`AL092024_Helene.pdf`), `src-nasa-eo-taiwan-drought-2021` (`148421`), `src-doe-osti-lbnl-dc-energy-2024` (`osti.gov/biblio/2475003`), `src-usbr-colorado-river-24mo` (`24mo.pdf`), `src-ferc-nerc-uri-2021` (`metadata_only`, honest `null` SHA if WAF-403 persists).
  - **International Official / Open**: `src-herp-nankai-trough-eval` (`jishin.go.jp/.../nankai_2.pdf`), `src-cso-ie-dc-electricity-2025`, `src-cso-ie-dc-electricity-2024`, `src-nl-delta-programme`, plus `3` Wikipedia REST `CC-BY-SA-4.0` companion summaries (`src-wiki-texas-power-crisis-2021`, `src-wiki-nl-delta-works`, `src-wiki-nankai-megathrust`).
  - **Regional Drought / Texas / Unimicron / UAE Citations** (verified live URLs in Tick 2; honest `null` SHA only if paywalled/WAF-403): ERCOT Dec 2026 DC Report / SB 6, Spain Aragón/Madrid water scrutiny, TSMC water/reclaimed sustainability report, Unimicron Oct 2020 Taoyuan fire.
  - Reuse existing: `src-tsmc-20f-fy2024`, `src-tsmc-20f-fy2025`, `src-asml-20f-fy2022-berlin-fire`, `src-sibelco-helene-spruce-pine-2024`, `src-tqc-spruce-pine-reopen-2024`, `src-eia-taiwan-energy-profile`.

#### [MODIFY] `data/geopolitics/supply-chokepoints.yaml`
- Preserve all `# Layer` comments and exact `19`-node DAG topology.
- Complete full audit of **`freshwater-arid-hubs`** (`15/19 -> 16/19` audited = **`100%` of Ring 2 nodes**):
  - `last_audited_at: "2026-12-26"`, `lead_time_years_low: 2`, `lead_time_to_diversify_years: 3`, `lead_time_years_high: 6`, `halt_months_low: 1`, `estimated_global_halt_months_if_failed: 6`, `halt_months_high: 12`, `natural_hazard_risk_level: high`, `primary_hazard_types: [drought_water_stress, heatwave_wet_bulb]`.
  - Complete `annual_capacity_ceiling` (LBNL `66B L` direct / `~800B L` indirect US DC water; live `P4.03` `8,997.96 M gal/yr` across `10/101` sites + regional GW `TX 9.174 / US SW 4.469 / AE 1.400 / MY Johor 1.956 / CN Inner Mongolia 3.372`; TSMC `~88–90%` recycling & `~18%` reclaimed substitution; Ireland CSO 2025 `7,663 GWh / 23%`; Spain Aragón/Madrid; USBR Colorado River Basin; Abu Dhabi desalination & wet-bulb cooling wall), `key_sites`, `sub_tier_dependencies`, `primary_source_ids`, and `notes`.
- Populate `natural_hazard_risk_level` and `primary_hazard_types` across **ALL `19/19` nodes** (leaving the `3` Ring 2B robotics nodes' `last_audited_at: null` untouched for `P5.03`).
- Enrich `natural_hazard_and_climate_risk`, `engineering_defense_and_resilience`, and `primary_source_ids` on key physical nodes (`tsmc-advanced-node`, `japan-wafers-photoresists`, `ajinomoto-abf-substrate`, `trumpf-lasertec-euv-subsystems`, `hbm-memory`, `spruce-pine-quartz`, `asml-euv`, `heavy-duty-gas-turbines`, `grid-transformers`, `liquid-cooling-power-gear`, `copper-supply`).

#### [MODIFY] `data/macro/policy-social-events.jsonl`
- Preserve lines `1–79` untouched.
- Append **`18–24` chronologically ordered `natural_disaster_climate` rows** (`79 -> 97–103`), every row using `content_modality: 'infrastructure_non_ip'`, `bilateral_theater: null`, non-null `hazard_class`, `linked_chokepoint_ids.length >= 1`, unique `(date|docket_or_statute_id|legal_posture)` tuple, and verified `linked_org_ids`/`linked_facility_ids`/`source_id` FKs across:
  - Taiwan seismicity & fire (`4–5`): `1999-09-20` Chi-Chi M7.7, `2016-02-05` Meinong M6.4, `2020-10-28` Unimicron Taoyuan fire, `2024-04-02` Hualien M7.4, `2025-01-20` Yujing/Dapu M6.0.
  - Japan seismicity & Nankai (`4`): `2011-03-11` Tohoku M9.1, `2016-04-15` Kumamoto M7.0, `2024-01-01` Noto M7.5, `2025-09` HERP Nankai Trough dual-model reassessment.
  - US extreme weather & ERCOT (`4–5`): `2021-02-15` Winter Storm Uri, `2024-09-26` Hurricane Helene (`AL092024`), `2025` TX SB 6 large-load law, `2026-07-22` / `2026-12-10` ERCOT `91.1 GW` heatwave peak & `177.4 GW` Batch Zero audit.
  - Drought, water stress, wet-bulb & Berlin fire control (`5–6`): `2021-04` Taiwan 56-year drought, `2022-01-02` ASML Berlin fire control, `2021–2024` USBR Colorado River + LBNL water report, `2025` Ireland CSO `23%` / CRU-EirGrid framework, `2024–2025` Spain Aragón/Madrid drought controls, `2025–2026` UAE Stargate (`dc-openai-stargate-uae`) desalination + wet-bulb cooling wall.
  - Dutch flood defense (`1–2`): Netherlands Delta Programme 2025/2026 `<=5 m` sea-level stress-test & Maeslantkering/Delta Works (`Veldhoven +20–23 m NAP` vs. `Schiphol AMS -3 to -4.5 m NAP` + Port of Rotterdam).

---

### Component 3 — Curated Dossier, Paper VIII Synthesis & Docs (`content/`, `data/synthesis/`, Docs)

#### [NEW] `content/macro/supply-chain-disasters-and-climate.md`
- Complete 8-section SQLite-anchored forensic dossier:
  1. **Executive Summary & All-19-Node Natural Hazard Matrix** (`v_supply_chokepoints_dag` + `v_supply_chain_disasters` counts)
  2. **Taiwan Seismicity & the Proximity-over-Magnitude Law**: `1999` Chi-Chi / `2016` Meinong / `2024` Hualien (`M7.4`, `10h` `>70%` recovery, `~NT$3B`) vs. `2025` Yujing (`M6.0`, `~125×` less energy, `~NT$5.3B` = `1.77×` loss) -> shallow Hsinchu/Tainan M7.5+ tail risk
  3. **Japan Multi-Corridor Seismicity & Nankai Trough**: `2011` Tohoku / `2016` Kumamoto / `2024` Noto + HERP dual-model (`60–90%+` vs. `20–50%`) exposure across Mie/Gifu/Shizuoka/Hyogo/Kyushu
  4. **US Extreme Weather, Spruce Pine & Texas ERCOT `9.174 GW` Concentration**: Hurricane Helene (`14d`/`27d` restart, `0` wafer halts) vs. Winter Storm Uri (`~34 GW` outages) -> post-Uri winterization, BESS, TX `SB 6`, `91.1 GW` peak & `177.4 GW` Batch Zero queue
  5. **Climate Drought, Water Stress & Wet-Bulb PUE Physics**: LBNL `66B L` direct vs. `~800B L` indirect (`~12×` asymmetry), `P4.03` `10/101` water disclosure (`0/15` TX, `0/3` AZ, `20/30` evap cooling), Taiwan 2021 drought (`~88–90%` recycling + desalination), Ireland CSO `23%` (`7,663 GWh`), Spain Aragón/Madrid, UAE Stargate `1.4 GW`, and `40–45°C` closed-loop DLC WUE-vs-PUE trade-off
  6. **Dutch Coastal Flood Infrastructure & Elevation Asymmetry**: `Veldhoven +20–23 m NAP` vs. `Schiphol AMS -3 to -4.5 m NAP` + Port of Rotterdam / `Maeslantkering` / Delta Programme `<=5 m` SLR + TenneT grid congestion
  7. **Steelmanned Counter-Evidence & Bidirectional Falsification Triggers**: base-isolation dampers, European HPQ buffers, TSMC reclamation/desalination, ERCOT BESS/winterization, closed-loop dry cooling, and high-elevation Veldhoven siting — explicitly deferring `blockers.yaml` DAG blast-radius math to `P4.11` and Brier odds to `P4.32`
  8. **Methodology, Source Provenance & `P4.11` Handoff Notes**

#### [MODIFY] `data/synthesis/findings.jsonl`, `data/synthesis/mechanisms.yaml`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Finding #45** (`find-spof-engineering-defense-vs-tail-geometry-and-indirect-water-asymmetry-2026`, `finding_kind: 'empirical_law'`, `rings: ['2', '3', '4']`, `paper_ids: ['paper_3', 'paper_4', 'paper_5', 'paper_8']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, linked to `mech-spof-geopolitics-vs-defense-floor`, `blk/geopolitical-chokepoint-shock`, `blk/energy-grid-zoning-ceilings`, and verified `P4.10` `source_ids`).
- Enrich `mech-spof-geopolitics-vs-defense-floor` in `data/synthesis/mechanisms.yaml` with `16/19` Ring 2 completion, disaster counts, Taiwan `NT$3B` vs. `NT$5.3B` loss inversion, Nankai dual-model probabilities, TX `9.174 GW` / ERCOT `177.4 GW`, LBNL `~12×` indirect water ratio, and verified `source_ids`.
- Update `ATTRIBUTION.md` (USGS ComCat API, NOAA NHC, NASA Earth Observatory, Japan HERP, Ireland CSO, DOE OSTI/LBNL, USBR, Netherlands Delta Programme, ERCOT).
- Update `AGENTS.md` §5 (`27` SQL views / `28` JSON exports incl. `v_supply_chain_disasters`) and §6 (verified `P4.10` quirks: USGS ComCat magnitudes vs. CWB shorthand, `osti.gov/biblio/2475003` vs. `eta.lbl.gov`/`ferc.gov` WAF-403, Pass `4p`/`4u` hazard guards, `local_utility` exemption, Veldhoven vs. Schiphol elevation asymmetry).
- Mark **`P4.10` as `[x]`** in `ROADMAP.md` with `2026-12-26` date and concise empirical summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT COUNT(*) AS copyright_rows FROM v_copyright_litigation_timeline;"` *(MUST equal `46`!)*
   - `bun run query "SELECT COUNT(*) AS geo_rows FROM v_geopolitical_export_controls;"` *(MUST equal `33`!)*
   - `bun run query "SELECT hazard_class, COUNT(*) AS n FROM v_supply_chain_disasters GROUP BY hazard_class ORDER BY n DESC;"`
   - `bun run query "SELECT COUNT(*) AS total, SUM(audited_flag) AS audited, SUM(CASE WHEN natural_hazard_risk_level IS NOT NULL THEN 1 ELSE 0 END) AS rated, SUM(CASE WHEN hazard_type_count > 0 THEN 1 ELSE 0 END) AS typed FROM v_supply_chokepoints_dag;"` *(MUST return `19, 16, 19, 19`!)*
   - `bun run query "SELECT id, natural_hazard_risk_level, primary_hazard_types, last_audited_at FROM v_supply_chokepoints_dag ORDER BY natural_hazard_risk_level, id;"`
   - `bun run query "SELECT country_iso2, region_state, COUNT(*) AS n, ROUND(SUM(COALESCE(power_capacity_mw, 0))/1000.0, 3) AS gw, SUM(CASE WHEN water_usage_m_gal_yr IS NOT NULL THEN 1 ELSE 0 END) AS water_sites FROM data_centers WHERE region_state IN ('TX','NM','AZ','UT','NV','VA','IN','LA') OR country_iso2 IN ('AE','MY','CN','IE','ES') GROUP BY country_iso2, region_state ORDER BY gw DESC;"`
   - `bun run search "Hualien"`, `bun run search "Nankai"`, `bun run search "Helene"`, `bun run search "Maeslantkering"`, `bun run search "Colorado River"` *(verify FTS5 indexing across both tables)*
   - `bun run inventory:ring1b --json` *(verify `unfilled_gap === 0` unaffected)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check all `7` seismic magnitudes/timestamps directly against cached USGS ComCat GeoJSON payloads, TSMC FY2024/FY2025 Form 20-F quake losses (`~NT$3B` vs. `~NT$5.3B`), NOAA NHC `AL092024_Helene.pdf`, Japan HERP `nankai_2.pdf`, Ireland CSO `2025` `7,663 GWh / 23%`, and DOE OSTI `2475003` LBNL water figures.
   - Stress-test steelmanned counter-evidence: TSMC 10h recovery & `~88–90%` water recycling, Sibelco 14d Helene restart with `0` wafer halts, post-Uri ERCOT winterization/BESS, `40–45°C` closed-loop DLC dry cooling, and Veldhoven's `+20–23 m NAP` siting above storm surges.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Regression Tests**:
   - `bun test packages/schema/test/schema.test.ts packages/cli/test/pipeline.test.ts`
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0` across `typecheck`, `lint`, `test`, `validate`, `build:db`, `export:parquet`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.10): audit seismic, extreme-weather & climate hazards across SPOF DAG" --branch auto/phases-4-8 --mode implement --unit phase_4_step_10 --step P4.10 --json`
4. **Threaded Phase 4 Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 4 --step P4.10 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver via Gmail reply helper onto thread `1a2b099619d04fad`.
