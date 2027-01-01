# Implementation Plan — `P4.11` (End-to-End SPOF Dependency Graph & Cascading Global Compute Failure Modeling)

## Goal Description
Synthesize `P4.05`–`P4.10` into a reproducible, SQLite- and TypeScript-backed end-to-end model of the **`19`-node, `24`-edge `supply_chokepoints` DAG** (`16/19` Ring 2 nodes audited; `3` Ring 2B robotics nodes stay `last_audited_at: null` for `P5.03`). Keep the **`55`-table manifest**, **`13`-blocker constitution** (`data/registries/blockers.yaml`), **`5` regime hypotheses** (`data/registries/regimes.yaml`), **`1,388` verified primary sources**, and all existing SQL view counts (`v_copyright_litigation_timeline=46`, `v_geopolitical_export_controls=33`, `v_supply_chain_disasters=21`, `v_supply_chokepoints_dag=19`) completely intact. Extend `ProgressBlockerSchema` additively with typed `linked_chokepoint_ids[]` and `source_ids[]` FKs, append recursive SQL view #28 **`v_spof_blast_radius`** (`viewsWritten.length: 28 -> 29`), tighten `validator.ts` Pass `4u` (duplicate `upstream_dependency_ids`) and add **Pass `4v`** (blocker dedup & citation guard), build zero-dependency analyzer `packages/cli/src/spof-dag-analysis.ts` (`bun run analyze:spof [--json]`) + unit tests, author SQLite-anchored capstone dossier `content/macro/ai-supply-chain-spof-fragility.md`, enrich `blk/geopolitical-chokepoint-shock` and `blk/energy-grid-zoning-ceilings` (severity calibrated at `4/5`), append Paper VIII **Finding #46**, enrich `mech-spof-geopolitics-vs-defense-floor`, and sync `AGENTS.md` / `ROADMAP.md`.

**`ROADMAP.md` Completion Gate**: Analyze the validated `supply_chokepoints` DAG (`upstream_dependency_ids`), quantify single-node blast radii (`estimated_global_halt_months_if_failed`), model compound geopolitical/seismic/climate shock probabilities, and link supply-chain fragility directly into Regimes `A`–`E`.

---

## Locked Decisions From `grill.md`
- **`P4.11-Q1` (Deterministic DAG & Compound-Shock Engine)**: Keep the `55`-table manifest and `19`-node DAG (`16/19` Ring 2 audited; `3` Ring 2B robotics stay `last_audited_at: null` for `P5.03`). Build zero-dependency deterministic TypeScript analyzer `packages/cli/src/spof-dag-analysis.ts` exposed via `bun run analyze:spof [--json]` (`packages/cli/src/index.ts`, `package.json`) + unit tests `packages/cli/test/spof-dag-analysis.test.ts`, and append recursive SQLite view #28 `v_spof_blast_radius` (`viewsWritten.length: 28 -> 29`, updating `pipeline.test.ts` line `131` and `AGENTS.md` §5).
- **`P4.11-Q2` (Multi-Axis Blast-Radius Taxonomy)**: Preserve the exact `19`-node, `24`-edge DAG (no synthetic 20th `ai-datacenter` sink; model `SK hynix HBM4 -> TSMC` base-die coupling explicitly as a sensitivity edge). Decompose every node across 4 orthogonal axes: (1) topological reach (`dag_depth`, `trans_anc`, `trans_desc`, subsystem bridging), (2) temporal severity envelope (`halt_months_{low,mid,high}` × `lead_time_years_{low,mid,high}`), (3) live `P4.03`/`P4.04` stock-vs.-flow compute & GW exposure (Flow-Stop vs. Expansion-Freeze vs. Campus-Expansion `AND`-Gate), and (4) Two-Tier Buffer-Absorption split (`<1–6 mo` absorbed vs. `>=12–60 mo` cliffs).
- **`P4.11-Q3` (Compound Shock Probability Model)**: Implement closed-form continuous-time Poisson survival math (`P(T) = 1 - exp(-lambda * T)`, `lambda = -ln(1 - P_T0) / T0`) across `3` horizons (`2027–2030` [4 yr], `2027–2035` [9 yr], `2027–2040` [14 yr]) × `3` parametric envelopes (`low`/`mid`/`high`, tagged `E5_STRUCTURAL_ESTIMATE`, keeping `data/audits/forecasts.jsonl` untouched for `P4.32`). Contrast a Naive Independent Series-Chain Baseline against `5` correlated common-mode shock clusters: (1) Taiwan Strait Blockade/Kinetic, (2) Japan Nankai Trough & Multi-Corridor Megathrust (exact HERP 30-yr `20–50%` Model B vs. `60–90%` Model A × disruption weight), (3) Direct Shallow Taiwan Fab-Corridor Rupture `Mw >= 7.5`, (4) Sovereign Export-Control & Critical-Mineral Retaliation, and (5) Multi-Hub Extreme-Weather / Grid-Water Compound Stress.
- **`P4.11-Q4` (`ProgressBlockerSchema` Linkage & Validator Pass `4u`/`4v`)**: Keep the `13`-blocker constitution (`order: 1..13`), `55`-table manifest, and `regimes.yaml` untouched. Extend `ProgressBlockerSchema` additively with `linked_chokepoint_ids[]` and `source_ids[]`; register both array FKs in `manifest.ts` (`-> supply_chokepoints`, `-> sources`) and add `'tracking_indicators'` to `blockers.searchFields.body`. Update `blk/geopolitical-chokepoint-shock` (`order: 12`, severity `4`, `14` chokepoints, `>=12` verified `source_ids`) and `blk/energy-grid-zoning-ceilings` (`order: 8`, severity `4`, `5` chokepoints, verified `P4.03`/`P4.07`/`P4.08`/`P4.10` `source_ids`). Tighten Pass `4u` (duplicate `upstream_dependency_ids`) and add Pass `4v` (blocker array dedup + require `source_ids.length >= 1` when `linked_chokepoint_ids.length > 0`) + tests.
- **`P4.11-Q5` (Regime `A`–`E` Transmission & Paper VIII Finding #46)**: Author 8-section capstone dossier `content/macro/ai-supply-chain-spof-fragility.md` anchored 100% to `bun run analyze:spof --json` and `v_spof_blast_radius` with asymmetric Regime `A`–`E` transmission, Sovereign Defense Floor nuance, and steelmanned counter-evidence. Keep `sources.jsonl` cleanly at `1,388` verified rows (zero fabricated sources), append Finding #46 (`find-spof-dag-stock-flow-asymmetry-common-mode-compound-risk-and-regime-transmission-2026`), enrich `mech-spof-geopolitics-vs-defense-floor`, sync `AGENTS.md` §5/§6, and mark `P4.11` `[x]` in `ROADMAP.md`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Parametric Sensitivity vs. Pre-Registered Forecasts**: Every compound shock rate in `spof-dag-analysis.ts` MUST be labeled `E5_STRUCTURAL_ESTIMATE` with explicit `low`/`mid`/`high` sensitivity bounds. Do NOT insert rows into `data/audits/forecasts.jsonl` (reserved for `P4.32` Brier-scored registration).
  - **Zero Fabricated Sources**: Keep `data/observations/sources.jsonl` strictly at `1,388` verified rows — link `blockers.yaml`, `findings.jsonl`, and `mechanisms.yaml` strictly to existing verified `source_id`s from `P4.03`–`P4.10`.
  - **Bidirectional Falsification & Non-Investment-Advice**: Preserve strong `bull_falsification_trigger` and `bear_confirmation_trigger` on both updated blockers and `Finding #46`. Avoid partisan commentary or equity-return advice.
  - **Boundary Discipline**: Keep all `3` Ring 2B robotics nodes (`ndfeb-rare-earth-magnets`, `precision-robot-actuators`, `dexterous-tactile-hands`) with `last_audited_at: null` (reserved for `P5.03`). Reserve LBNL *Queued Up* interconnection queues and zoning moratoriums for `P4.18`/`P4.19`.
- **Verified Codebase & Data Invariants**:
  - `DATASET_MANIFEST.length === 55`, `blockers.yaml === 13`, `regimes.yaml === 5`, `supply_chokepoints === 19` (`16/19` audited, `24` directed edges, `1` weakly connected component, `0` cycles, max depth `4`).
  - Existing SQL views locked: `v_copyright_litigation_timeline === 46`, `v_geopolitical_export_controls === 33`, `v_supply_chain_disasters === 21`, `v_supply_chokepoints_dag === 19`. Appending SQL view #28 `v_spof_blast_radius` moves `viewsWritten.length` from **`28 -> 29`** (`packages/cli/test/pipeline.test.ts` line `131`).
  - `v_supply_chokepoints_dag` omits `upstream_dependency_ids`; `spof-dag-analysis.ts` reads raw `supply_chokepoints` alongside `v_spof_blast_radius`, `v_geopolitical_export_controls`, `v_supply_chain_disasters`, `v_chip_supply_quarterly`, `v_datacenter_pipeline`, `blockers`, and `regimes`.
  - **Live `P4.03`/`P4.04` Reconciliation Quirks**: Use `2026-Q2` (`complete_6vendor_panel_flag = 1`: `31.6538M H100e`, `18.9248 GW` chip TDP, `$492.5167B` priced spend) for all vendor/foundry shares (`TSMC 96.29%`, `NVIDIA 66.26%`, `Alphabet TPU + AWS Trainium 24.55%`, `China 4.95%`, `SMIC 3.71%`) rather than incomplete `2026-Q3`/`2026-Q4` rows. Note `freshwater-arid-hubs` uniquely bridges Silicon (`tsmc-advanced-node`) and Power/Cooling (`liquid-cooling-power-gear`); `gallium-germanium` uniquely bridges Silicon and Robotics (`9` transitive descendants = `10/19` nodes incl. self).
  - **Formatting & TypeScript Rules**: `strict: true`, `noUncheckedIndexedAccess: true`, `verbatimModuleSyntax: true`, `noExplicitAny: error`, no semicolons, single quotes, no trailing commas, `import type`, `node:` prefix. Preserve YAML comments in `data/synthesis/mechanisms.yaml`.

---

## Proposed Changes

### Component 1 — Schemas, Manifest FKs, SQL View #28, Validator Passes `4u`/`4v` & Tests (`packages/schema`, `packages/cli`)

#### [MODIFY] `packages/schema/src/audits.ts`
- Extend `ProgressBlockerSchema` strictly additively:
  - `linked_chokepoint_ids: z.array(SlugIdSchema).default([])`
  - `source_ids: z.array(SlugIdSchema).default([])`

#### [MODIFY] `packages/schema/src/manifest.ts`
- Keep `55` tables.
- On `blockers`:
  - Add array FKs: `{ field: 'linked_chokepoint_ids', targetTable: 'supply_chokepoints', isArray: true }` and `{ field: 'source_ids', targetTable: 'sources', isArray: true }`.
  - Add `'tracking_indicators'` to `searchFields.body`.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Leave all `27` existing SQL views completely untouched.
- Append SQL view #28 **`v_spof_blast_radius`** to `ANALYTICAL_VIEWS_SQL` (`viewsWritten.length`: `28 -> 29`):
  - Uses `WITH RECURSIVE` CTEs (`edges`, `descendants`, `ancestors`, `depths`) over `supply_chokepoints` to compute `dag_depth`, `direct_upstream_count`, `transitive_ancestor_count`, `direct_downstream_count`, `transitive_descendant_count`.
  - Classifies `subsystem` deterministically (`'robotics'` for `ndfeb-rare-earth-magnets`/`precision-robot-actuators`/`dexterous-tactile-hands`; `'power_grid_cooling'` for `copper-supply`/`heavy-duty-gas-turbines`/`grid-transformers`/`liquid-cooling-power-gear`; `'cross_bridge_water'` for `freshwater-arid-hubs`; `'cross_bridge_minerals'` for `gallium-germanium`; `'silicon_euv_stack'` otherwise).
  - Joins counts from `v_geopolitical_export_controls` (`geopolitical_events_count`) and `v_supply_chain_disasters` (`disaster_events_count`) plus `total_linked_events_count`.
  - Exposes `id`, `name`, `category`, `dominant_geography`, `top_country_concentration_pct`, `lead_time_years_low`, `lead_time_to_diversify_years`, `lead_time_years_high`, `halt_months_low`, `estimated_global_halt_months_if_failed`, `halt_months_high`, `kinetic_or_embargo_risk_level`, `natural_hazard_risk_level`, `primary_transport_mode`, `audited_flag`, ordered by `transitive_descendant_count DESC, estimated_global_halt_months_if_failed DESC, id ASC`.

#### [MODIFY] `packages/cli/src/validator.ts`
- Tighten **Pass `4u`** on `supply_chokepoints`: reject duplicate entries inside `upstream_dependency_ids` (`duplicate upstream_dependency_ids entry "<id>"`).
- Add **Pass `4v`** on `blockers`:
  1. Reject duplicate entries inside `linked_chokepoint_ids` (`duplicate linked_chokepoint_ids entry "<id>"`).
  2. Reject duplicate entries inside `source_ids` (`duplicate source_ids entry "<id>"`).
  3. Require `source_ids.length >= 1` whenever `linked_chokepoint_ids.length > 0` (`blockers linking supply_chokepoints require at least 1 primary source_ids citation`).

#### [MODIFY] `packages/schema/test/schema.test.ts` & `packages/cli/test/pipeline.test.ts`
- `schema.test.ts`: Add positive/negative `ProgressBlockerSchema` tests verifying `linked_chokepoint_ids`/`source_ids` default to `[]`, accept valid slugs, and reject malformed slugs.
- `pipeline.test.ts`:
  - Update `expect(dbResult.viewsWritten.length).toBe(28)` -> `29` (line `131`) and assert `v_spof_blast_radius.json` exists.
  - Extend Pass `4u` test with a duplicate `upstream_dependency_ids` negative case.
  - Add Pass `4v` test verifying duplicate `linked_chokepoint_ids`, duplicate `source_ids`, and non-empty `linked_chokepoint_ids` with empty `source_ids` all fail CI mechanically.

---

### Component 2 — Deterministic DAG & Compound-Shock Modeling Engine (`packages/cli`, `package.json`)

#### [NEW] `packages/cli/src/spof-dag-analysis.ts`
- Zero external dependencies (imports `Database` from `bun:sqlite`, `existsSync` from `node:fs`).
- Pure, exported functions (matching `ring1a-analysis.ts` / `ring1b-field-analysis.ts` conventions):
  - `rateFromPeriodProb(periodProb, periodYears)` -> exact `-Math.log(1 - periodProb) / periodYears`.
  - `poissonCumulativeProb(annualLambda, years)` -> exact `1 - Math.exp(-annualLambda * years)`.
  - `computeGraphMetrics(nodes)` -> Kahn topological sort + cycle check, undirected BFS weakly connected component count, exact `dag_depth`, `directUpstream`, `transitiveAncestors`, `directDownstream`, `transitiveDescendants`, root/sink lists, longest critical path (`gallium-germanium -> trumpf-lasertec-euv-subsystems -> asml-euv -> tsmc-advanced-node -> nvidia-broadcom-optical`), country/corridor overlap counts, and 4-axis blast-radius classification (`flow_stop`, `expansion_freeze`, `campus_and_gate`, `robotics_chain`).
  - `computeHbm4CouplingSensitivity(nodes)` -> clones the edge list adding `tsmc-advanced-node -> hbm-memory` (modeling SK hynix HBM4 logic base-die outsourcing MOU) and returns exact deltas (`tsmc-advanced-node` `trans_desc: 1 -> 2`, `hbm-memory` `dag_depth: 3 -> 4`, `trans_anc: 6 -> 10`).
  - `computeCommonModeCompoundShocks(nodes, params?)` -> computes `3` horizons (`4`, `9`, `14` yr: `2027–2030`, `2027–2035`, `2027–2040`) × `3` envelopes (`low`/`mid`/`high`, `E5_STRUCTURAL_ESTIMATE`) across:
    1. **Naive Independent Series-Chain Baseline** (all `19` nodes treated as uncorrelated annual failure risks, illustrating correlation distortion).
    2. **5 Correlated Common-Mode Shock Clusters**:
       - `taiwan_strait_blockade_kinetic` (`TW` `6` nodes / `taiwan_strait` `7` nodes / `10–11d` LNG): annual severe hazard `0.01 / 0.03 / 0.06` (`>=12 mo` silicon halt).
       - `japan_nankai_multicorridor_quake` (`JP` `8` nodes): exact HERP 30-yr `0.20..0.50` Model B (`lambda = 0.00744..0.02310/yr`) and `0.60..0.90` Model A (`lambda = 0.03054..0.07675/yr`), scaled by conditional severe multi-month fab-disruption weight `0.15 / 0.35 / 0.60` (reporting Model B low, midpoint blend mid, Model A high).
       - `taiwan_shallow_fab_quake` (`tsmc-advanced-node` + `hbm-memory` + `ajinomoto-abf-substrate`): annual `Mw >= 7.5` direct shallow rupture hazard `0.005 / 0.015 / 0.03`.
       - `export_control_mineral_retaliation` (`CN` `7` nodes + `gallium-germanium` `9` descendants + `us_china`/`us_allies`/`korea`): annual `>=6 mo` growth-throttle hazard `0.03 / 0.08 / 0.15`.
       - `multi_hub_weather_grid_water_stress` (`TX 9.174 GW` + `US SW 4.469 GW` = `25.05%` planned GW, `Spruce Pine`, `IE 23%`, `NL AMS €12B` Delta gap): annual `>=12 mo` GW-expansion delay hazard `0.04 / 0.10 / 0.20`.
    - Computes exact `atLeastOneSevereSiliconHaltProb`, `atLeastOneGrowthThrottleProb`, and `simultaneousDualShockProb` (`P(A >= 1 AND B >= 1)` between severe silicon halt & growth/weather throttle) per `(horizon, envelope)`.
  - `buildRegimeTransmissionMatrix(regimes, metrics, shocks)` -> structured 5-regime (`A`–`E`) transmission map with polarity (`strongly_opposes`, `mixed_efficiency_spur`, `mixed_scarcity_and_capex_stress`, `strongly_favors`, `asymmetric_defense_floor`), primary transmission channels, key gating nodes, and empirical falsification signals aligned with `regimes.yaml`.
  - `analyzeSpofDag(dbPath)` -> queries live SQLite (`supply_chokepoints`, `v_spof_blast_radius`, `v_chip_supply_quarterly`, `chip_supply`, `v_datacenter_pipeline`, `data_centers`, `blockers`, `regimes`, `v_geopolitical_export_controls`, `v_supply_chain_disasters`) and returns complete typed `SpofDagAnalysisReport`.

#### [NEW] `packages/cli/test/spof-dag-analysis.test.ts`
- Deterministic math tests: `rateFromPeriodProb` ↔ `poissonCumulativeProb` round-trip, exact HERP `0.20`/`0.50`/`0.60`/`0.90` 30-yr conversions, monotonic probabilities across `4 < 9 < 14 yr` and `low < mid < high`, all probabilities strictly in `[0, 1]`.
- Live SQLite tests against `dist/ai-research.sqlite` (or temp-built DB): `19` nodes, `24` edges, `1` component, `0` cycles, max depth `4`, `gallium-germanium` `9` descendants, `nvidia-broadcom-optical` `11` ancestors, `tsmc-advanced-node` `96.29%` `2026-Q2` `H100e`, `HBM4` sensitivity delta (`tsmc` `1 -> 2` descendants, `hbm` depth `3 -> 4`), `5` clusters, `5` regimes, `16/19` audited (`3` robotics deferred).

#### [MODIFY] `packages/cli/src/index.ts` & `package.json`
- Add `analyze:spof [--json]` handler in `packages/cli/src/index.ts` (mirroring `analyze:fields`, printing concise summary tables when `--json` is omitted and full JSON with `--json`).
- Add `"analyze:spof": "bun packages/cli/src/index.ts analyze:spof"` to `package.json`.

---

### Component 3 — Canonical Registries, Capstone Dossier, Paper VIII Synthesis & Docs (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/blockers.yaml`
- Keep exact `13` blockers (`order: 1..13`), keeping all other `11` blockers unchanged (their new fields default cleanly to `[]`).
- **`blk/energy-grid-zoning-ceilings` (`order: 8`, keep `current_severity_1_5: 4`)**:
  - Update `mechanism`, `tracking_indicators`, and bidirectional `bull_falsification_trigger` / `bear_confirmation_trigger` with verified `P4.03` (`+33.217 GW` unbuilt expansion, `11.824 GW` gas), `P4.07` (sold-out turbine/LPT/CDU backlogs), `P4.08` (`Cu 48.3% CN refining`), and `P4.10` (`TX 9.174 GW` / `SB 6` / `ERCOT 177.4 GW` / `LBNL ~12×` indirect water) metrics (reserving LBNL *Queued Up* queues/zoning moratoriums for `P4.18`/`P4.19`).
  - Set `linked_chokepoint_ids`: `[copper-supply, freshwater-arid-hubs, heavy-duty-gas-turbines, grid-transformers, liquid-cooling-power-gear]` (`5` nodes).
  - Set `source_ids`: verified `P4.03`/`P4.07`/`P4.08`/`P4.10` IDs from `sources.jsonl` (e.g., `src-epoch-data-centers-2026-12-26`, `src-ge-vernova-10q-q3-2026`, `src-siemens-energy-omterra-q4-fy2026`, `src-hitachi-energy-south-boston-va-2026`, `src-vertiv-10q-q3-2026`, `src-eaton-10q-q3-2026`, `src-usgs-mcs2026-copper`, `src-doe-energy-lbnl-dc-report-2024`, `src-cso-ie-dc-electricity-2025`, `src-tx-capitol-sb6-89r`, `src-ercot-peak-2026-batch-zero`).
- **`blk/geopolitical-chokepoint-shock` (`order: 12`, keep `current_severity_1_5: 4`)**:
  - Update `mechanism`, `tracking_indicators`, and bidirectional `bull_falsification_trigger` / `bear_confirmation_trigger` with verified `P4.05`–`P4.11` metrics (19-node DAG, `96.29%` TSMC / `95.05%` non-China EUV, `10–11d` Taiwan LNG, `33` export/geopolitical events, `21` physical/climate events, `2`-tier buffer absorption vs. compound shock cliffs, and `P5.03` robotics magnet/actuator link).
  - Set `linked_chokepoint_ids`: all `14` non-power-only silicon/mineral/export/robotics/water nodes (`spruce-pine-quartz`, `gallium-germanium`, `freshwater-arid-hubs`, `japan-wafers-photoresists`, `ajinomoto-abf-substrate`, `zeiss-euv-mirrors`, `trumpf-lasertec-euv-subsystems`, `asml-euv`, `us-eda-software`, `tsmc-advanced-node`, `hbm-memory`, `nvidia-broadcom-optical`, `ndfeb-rare-earth-magnets`, `precision-robot-actuators`) — verify every single ID exists in `supply-chokepoints.yaml` during Tick 2.
  - Set `source_ids`: `>=12` verified `P4.05`–`P4.10` IDs from `sources.jsonl` (e.g., `src-asml-20f-fy2025`, `src-zeiss-annual-report-fy2025-26`, `src-trumpf-euv-lithography-fy2025-26`, `src-tsmc-20f-fy2025`, `src-micron-10q-q1-fy2027`, `src-sk-hynix-hbm4-tsmc-mou-2024`, `src-nvidia-10q-q3-fy2027`, `src-eia-taiwan-energy-profile`, `src-usgs-mcs2026-gallium`, `src-bis-fr-2026-23529-remote-access-16nm`, `src-bis-fr-2026-25447-quantum-cryo-ecad`, `src-govinfo-s6088-enr-2026`, `src-usgs-eq-2024-hualien-us7000m9g4`, `src-usgs-eq-2025-yujing-us6000pl8h`, `src-herp-nankai-trough-eval`, `src-noaa-nhc-helene-tcr-2024`, `src-nl-delta-fund`, `src-eca-sr-2025-12-eu-chips-act`).

#### [NEW] `content/macro/ai-supply-chain-spof-fragility.md`
- Complete 8-section monograph dossier anchored 1:1 to `bun run analyze:spof --json` and `v_spof_blast_radius`:
  1. **Executive Summary & End-to-End 19-Node, 24-Edge DAG Topology** (Mermaid `flowchart LR` diagram with quoted node labels, full 19-node `v_spof_blast_radius` matrix, root/sink/subsystem counts).
  2. **Four-Axis Single-Node Blast-Radius Decomposition & HBM4 Coupling Sensitivity** (Topology vs. Halt/Lead Bounds vs. Live `P4.03`/`P4.04` Flow-Stop / Expansion-Freeze / Campus-`AND`-Gate + `SK hynix HBM4 -> TSMC` edge sensitivity).
  3. **The Two-Tier Buffer-Absorption Paradox** (`0` multi-month global AI halts across `7+` 2020–2026 shocks vs. discontinuous Tier-2/3 cliffs past `10–11d` LNG / `3–6 mo` crucible/wafer/spares buffers).
  4. **Compound Shock Probability Modeling: Naive Independence vs. 5 Correlated Common-Mode Clusters** (closed-form Poisson math, `4/9/14 yr` × `low/mid/high` `E5_STRUCTURAL_ESTIMATE` tables, exact HERP Nankai conversion, simultaneous dual-shock overlap).
  5. **Asymmetric Regime `A`–`E` Transmission & Sovereign Defense Floor** (Regime `A` strongly opposed, Regime `D` strongly favored, Regime `E` asymmetric tug-of-war cushioned by Sovereign Defense Floor, Regimes `B`/`C` scarcity-driven algorithmic efficiency spur).
  6. **Steelmanned Counter-Evidence & Bidirectional Falsification Triggers** (`TSMC AZ`/`Amkor Peoria`/`Rapidus`/`Micron`, `24.55%` custom ASICs, `40–45°C` DLC dry cooling, reverse Silicon Shield deterrence, China DUV/EUV R&D, algorithmic efficiency multipliers).
  7. **Calibrated `blockers.yaml` Governance Summary** (`blk/geopolitical-chokepoint-shock` `4/5` & `blk/energy-grid-zoning-ceilings` `4/5`, keeping `13`-blocker constitution intact).
  8. **Methodology, Parametric Assumptions & Downstream Handoffs** (`P4.12` SEC EDGAR CapEx/debt, `P4.18`–`P4.19` LBNL grid/zoning, `P4.32` Brier-scored forecasts, `P5.03` Ring 2B robotics audit).

#### [MODIFY] `data/synthesis/findings.jsonl`, `data/synthesis/mechanisms.yaml`, `AGENTS.md`, `ROADMAP.md`
- Append **Finding #46** (`find-spof-dag-stock-flow-asymmetry-common-mode-compound-risk-and-regime-transmission-2026`, `finding_kind: 'cross_ring_paradox'`, `evidence_tier: 'E5_STRUCTURAL_ESTIMATE'`, `confidence_level: 'moderate'`, `rings: ['2', '2B', '3', '4']`, `paper_ids: ['paper_3', 'paper_4', 'paper_5', 'paper_6', 'paper_8']`, linked to `mech-spof-geopolitics-vs-defense-floor`, `blk/geopolitical-chokepoint-shock`, `blk/energy-grid-zoning-ceilings`, relevant `linked_regime_ids`, and verified `source_ids`).
- Enrich `mech-spof-geopolitics-vs-defense-floor` in `data/synthesis/mechanisms.yaml` (preserving YAML formatting/comments) with `P4.11` DAG topology, `5`-cluster compound shock summary, and Regime `A`–`E` synthesis.
- Update `AGENTS.md` §5 (`28` SQL views / `29` JSON exports incl. `v_spof_blast_radius` + `bun run analyze:spof [--json]`) and §6 (verified `P4.11` DAG/Pass `4v` invariants, `blockers.yaml` FK linkage, `E5_STRUCTURAL_ESTIMATE` vs. `P4.32` separation).
- Mark **`P4.11` as `[x]`** in `ROADMAP.md` with `2026-12-26` completion date and concise empirical summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite & Analyzer Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT COUNT(*) AS copyright_rows FROM v_copyright_litigation_timeline;"` *(MUST equal `46`!)*
   - `bun run query "SELECT COUNT(*) AS geo_rows FROM v_geopolitical_export_controls;"` *(MUST equal `33`!)*
   - `bun run query "SELECT COUNT(*) AS disaster_rows FROM v_supply_chain_disasters;"` *(MUST equal `21`!)*
   - `bun run query "SELECT id, subsystem, dag_depth, transitive_ancestor_count, transitive_descendant_count, halt_months_mid, total_linked_events_count FROM v_spof_blast_radius;"` *(MUST return `19` rows!)*
   - `bun run query "SELECT id, current_severity_1_5, json_array_length(linked_chokepoint_ids) AS n_cp, json_array_length(source_ids) AS n_src FROM blockers WHERE id IN ('blk/geopolitical-chokepoint-shock','blk/energy-grid-zoning-ceilings');"` *(MUST return `14` and `5` chokepoints with `>=12` and `>=8` sources!)*
   - `bun run analyze:spof --json` *(verify exact topological counts, `HBM4` sensitivity delta, `5` common-mode clusters, `4/9/14 yr` × `low/mid/high` bounds, `5` regimes)*
   - `bun run search "tsmc-advanced-node"` and `bun run search "177.4 GW"` *(verify FTS5 `tracking_indicators` indexing on `blockers`)*
   - `bun run inventory:ring1b --json` *(verify `unfilled_gap === 0` unaffected)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check all numbers inside `content/macro/ai-supply-chain-spof-fragility.md` directly against `bun run analyze:spof --json` and `v_spof_blast_radius` (`0` prose-vs-SQLite drift).
   - Stress-test naive independence vs. common-mode correlation and steelman rapid recovery (`Hualien` `10h`, `Helene` `14d`), buffers (`3–6 mo` HPQ/crucibles), `24.55%` custom ASICs, `40–45°C` DLC dry cooling, reverse Silicon Shield deterrence, and algorithmic efficiency gains.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Regression Tests**:
   - `bun test packages/schema/test/schema.test.ts packages/cli/test/pipeline.test.ts packages/cli/test/spof-dag-analysis.test.ts`
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0` across `typecheck`, `lint`, `test`, `validate`, `build:db`, `export:parquet`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.11): model end-to-end SPOF DAG blast radii, compound shocks & regime transmission" --branch auto/phases-4-8 --mode implement --unit phase_4_step_11 --step P4.11 --json`
4. **Threaded Phase 4 Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 4 --step P4.11 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver via Gmail reply helper onto thread `1a2b099619d04fad`.
