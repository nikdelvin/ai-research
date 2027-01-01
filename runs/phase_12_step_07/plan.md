# Implementation Plan — `P12.07` (Build Lens 6 (`/lens/06-macro`) — Infrastructure, SPOF Supply Chain, Forensic SPVs/Private Credit/Equity Cycles, China Parallel Stack & Long-Durée Geopolitics)

## Goal Description
Build Lens 6 (`/lens/06-macro` — *Infra, SPOFs, Credit & Long-Durée Macro*) as a static-deployable 5-band Obsidian Telemetry HUD route (`apps/playground/DESIGN_SYSTEM.md` §1–§7) backed by a single segregated, dictionary-interned, tuple-encoded `<= 250 KB` (`<= 256,000 B`, dry-run `221,168 B` raw-panel / `~190–205 KB` fully tupled = `~74–80%`) build-time JSON slice (`apps/playground/src/data/generated/macro.json`) uniting all Ring 2 & 3A canonical datasets directly via `analyzeSpofDag()`, `analyzeMacroDebt()`, `analyzeHistoricalBubbles()`, `analyzeAutomationDemand()`, `analyzeChinaStack()`, `analyzeLongDuree()`, and read-only `bun:sqlite`: `101` data centers (`21.248 GW` active / `54.465 GW` planned), `42` grid queue rows, `839` electricity/DC load rows (`71` global/US/IE + `128` EIA top-9 states), `36` zoning events, `20` chip-supply quarters (`2024-Q1..2026-Q2` complete 6-vendor panel; `2026-Q3`/`Q4` masked), `19` audited SPOF nodes (`24` baseline / `25` HBM4 sensitivity edges), `33` export controls, `21` disasters, `8` debt-reconsolidation issuers (`$2,237.921B` Tier-4 nominal / `3.14×`), `52` structured-financing deals (`$271.096B` non-overlapping net contingent pool), `23` private-credit contagion rows (`93.75×` NAIC–Solvency II wedge), `43` annual SBC rows + `10` antitrust rulings + `8` reverse-acquihires + `9` secondary tenders, `295` GPU spot/salvage rows, `22` earnings-guidance patience events (`Meta 63.16%`), `227` Shiller CAPE points (`41.09` peak `2026-08`) + `8` historical bubble cycles (`1840s–2026+`), `147` BEA/BLS macro quarters + `16` automation-demand indicators, `26` Long-Durée entities (`7` Kondratiev/Perez waves, `533` sovereign debt rows, `207` UN demo rows, `343` SIPRI defense rows, `192` metascience rows), and `19`-SPOF China parallel silicon/open-weight margin stack (`25.99×` domestic growth, `68` quarantined free/sentinel rows, `0` CN in `ECI 165+`) — passing both `bun run playground:ci` and `bun run ci` (`0` errors, `0` regressions).

**`ROADMAP.md` Completion Gate**:
- Segregated `<= 250 KB` (`<= 256,000 B`) slice + 5-band Obsidian Telemetry HUD page (`DESIGN_SYSTEM.md`) with interactive sub-tabs: (a) Data Centers, Grid Queues & 19-Node Hardware SPOF DAG, (b) Re-Consolidated SPV/Private-Credit Ledger, Circular Financing Graph, Empirical GPU Spot-Price Salvage Decay, Reverse-Acquihire/SBC Forensics, NVIDIA Customer Concentration, Quarterly Shareholder CapEx-Reaction, Shiller CAPE & 1840–2025 Bubble Overlay, (c) Long-Durée Debt/Demographics/Defense Floor, China Parallel Silicon/Open-Weight Margin Stack & Metascience TFP, passing `bun run playground:ci` and `bun run ci` (`0` errors, `0` regressions) with `packages/cli/src/db-builder.ts`, `data/`, `packages/`, `content/`, `../portfolio`, and `apps/playground/DESIGN_SYSTEM.md` untouched.

---

## Locked Decisions From `grill.md`
- **`P12.07-Q1` (Single Dictionary-Interned `<= 256 KB` Route Slice vs. Sharding, Direct 6-Analyzer Reuse & Locked `db-builder.ts`)**: Keep `packages/cli/src/db-builder.ts` untouched (`86` SQL / `87` JSON views) and keep `LENSES[5]` (`06-macro`) `primaryViews[0] === 'v_macro_debt_reconsolidation'` (`8` rows stable in Overview) while flipping `status: 'live'`. Reuse all 6 canonical analyzers directly (`analyzeSpofDag`, `analyzeMacroDebt`, `analyzeHistoricalBubbles`, `analyzeAutomationDemand`, `analyzeChinaStack`, `analyzeLongDuree`) over read-only `bun:sqlite` (closed in `finally`), emitting ONE dictionary-interned, tuple-encoded static slice `apps/playground/src/data/generated/macro.json` (dry-run `221,168 B` raw-panel / `~190–205 KB` fully tupled `<= 256,000 B`, zero extra shards) with deterministic multi-decade projections (`227` Shiller CAPE rows, `533` sovereign debt rows, `207` UN demo rows, `343` SIPRI defense rows, `192` metascience rows, `71` DC load + `128` EIA top-9 state rows, plus `100%` of `101` DCs, `19` SPOFs / `24` edges, `52` deals, `295` GPU spot rows, `26` Long-Durée entities).
- **`P12.07-Q2` (Non-Overlapping Off-BS Pools, Complete Chip-Quarter Guard, Unpooled Macro Metrics & Confounder Disclosures)**: Enforce all 5 Ring 2 & 3A statistical/accounting invariants: (1) complete 6-vendor chip panel cutoff at `2026-Q2` (masking/badging partial `2026-Q3`/`2026-Q4`); (2) strict separation of the `$271.096B` non-overlapping net contingent pool (`include_in_net_off_bs_sum = 1`, `8` deals) & 4-tier hyperscaler leverage ladder (`$560.45B → $2,237.92B`) from gross insurer/private-credit channel AUM (`$4,777.09B` / `$1,280.5B` never added to corporate debt); (3) explicit contrast between legally GAAP-disclosed 2026 loops (`9` `E1` pools + `10/20/35%` `E5` bands) and 2000 `Lucent`/`Nortel` fraud controls, plus excluding right-censored debt defaults from the ongoing `2022–2026+` AI bubble; (4) `pooledLongDureeStressScore === null` & `pooledGrandMean === null`, `68` free/sentinel API pricing rows quarantined from China margin ratios (`0` CN models in `ECI 165+`), and SIPRI headline defense (`$954.4B/$335.5B`) strictly separated from dedicated sovereign AI/compute outlays (`US $17.72B = 2.61%`, `CN $3.17B/yr = 0.47%`); (5) Apprenticeship hiring flow (`Indeed -64.2%`, `NY Fed 5.23%`) separated from incumbent stock (`BLS CPS +0.42pp`), and `Meta`'s `12/19 = 63.16%` share flagged on the Patience Thermometer.
- **`P12.07-Q3` (Academic Non-Investment-Advice Guardrail, `E5` Tagging, Source Deep-Links & Zero-Leak Hygiene)**: Surface the mandatory `AGENTS.md` §4 / `SPEC.md` §14 academic non-investment-advice disclaimer prominently in the Capital sub-tab & Band 5 drawer, badge `E5_STRUCTURAL_ESTIMATE` explicitly on compound SPOF hazard probabilities, circular-revenue sensitivity bands, and macro depreciation hurdles, deep-link every `source_id` cleanly to `/lens/04-timeline?tab=sources&q=<encoded>`, and mechanically assert `0` `FORBIDDEN_PATTERNS` hits across `macro.json` and built `/lens/06-macro` assets.
- **`P12.07-Q4` (5-Band Obsidian Telemetry HUD Layout, 3 URL-Synced Sub-Tabs (`infra|capital|geopolitics`), Live 3–6 yr GPU Breakeven Calculator & Copy-Density Contract)**: Ship `apps/playground/src/pages/lens/06-macro.astro` + `apps/playground/src/features/macro/` implementing all 5 bands of `DESIGN_SYSTEM.md` §6.2 & §7: Band 1 `LensHeader` (`<= 22`-word thesis), Band 2 `4`-card `LensKpiStrip`, Band 3 `MacroHeroDeck.tsx` (`client:load`, `heightPx={400}`) with persistent URL-synced 3-sub-tab bar (`?section=infra|capital|geopolitics`) + sub-tab hero chart, Band 3–4 `MacroBelowFoldDeck.tsx` (`client:visible`, synced via URL + custom window event) housing `InfraGridDcCharts`, `CapitalCreditForensicsCharts` (incl. interactive 3–6 yr GPU CRF/depreciation revenue-hurdle calculator), `GeopoliticsLongDureeCharts`, and searchable/paginated `MacroExplorerTable` w/ RFC-4180 CSV export, and Band 5 `5`-bullet `CounterEvidenceDrawer`.
- **`P12.07-Q5` (Pure Engine, Live 6-Analyzer Parity, Accounting/Budget & Hygiene Test Contract)**: Implement pure TS `apps/playground/src/features/macro/macro-engine.ts` (zero React/DOM/SQLite imports) and add `apps/playground/test/macro-lens.test.ts` mechanically locking: `LENSES[5]` (`06-macro`) live/`v_macro_debt_reconsolidation` at `[0]`, exact live SQLite & 6-analyzer parity across all 3 sub-tabs, GPU breakeven CRF formula parity against `computeCapitalRecoveryFactor()`, strict `$271.096B` non-overlapping net contingent pool & `2026-Q2` chip cutoff, `macro.json <= 256,000 B` in `mkdtempSync` & live output, `0` `FORBIDDEN_PATTERNS` hits, `academicDisclaimer` non-empty, pure `macro-engine.ts` filter/sort/CSV/graph unit tests, and zero drift in `packages/cli/src/db-builder.ts` (`86` SQL views), `apps/playground/DESIGN_SYSTEM.md`, `data/`, `packages/`, `content/`, and `../portfolio`.

---

## Guardrails & Upstream Quirks Verified
- **Codebase Locks (`packages/cli/test/pipeline.test.ts`)**: Keep `packages/cli/src/db-builder.ts` (`86` SQL / `87` JSON views), `data/`, `packages/`, `content/`, `../portfolio`, and `apps/playground/DESIGN_SYSTEM.md` byte-untouched.
- **Complete 6-Vendor Chip Panel Cutoff**: `2026-Q3` (`2` vendors) and `2026-Q4` (`1` vendor) are incomplete in `v_chip_supply_quarterly`; exclude/mask them from headline market-share curves and badge `2026-Q2` (`31.6538M` H100e) as the latest complete panel quarter.
- **Non-Overlapping Off-BS Pool vs. Gross Channel AUM**: Only the `8` deals flagged `include_in_net_off_bs_sum = 1` sum to `$271.096B` (`exactMatch: true`). Gross insurer/pension channel rows (`$4,777.09B`) and private-credit DC rows (`$1,280.5B`) MUST NEVER be summed into corporate debt.
- **GAAP Loops vs. 2000 Fraud Controls & `E5` Sensitivity Tags**: 2026 vendor-cycled pools (`9` `E1` deals) are GAAP-disclosed (distinct from `Lucent $1.148B` / `Nortel $1.40B` secret side letters). Compound SPOF shock hazards, `10%/20%/35%` circular revenue shares, and depreciation revenue hurdles MUST carry visible `E5_STRUCTURAL_ESTIMATE` tags.
- **Right-Censored AI Bubble & Unpooled Indices**: Exclude debt-default severity from ongoing `2022–2026+` bubble similarity scoring; preserve `pooledLongDureeStressScore === null` and `pooledGrandMean === null`; quarantine `68` free/sentinel API pricing rows (`0` CN models in `ECI 165+`); separate SIPRI headline defense (`$954.4B/$335.5B`) from dedicated sovereign AI/compute outlays (`US $17.72B = 2.61%`, `CN $3.17B/yr = 0.47%`); separate Apprenticeship flow (`Indeed -64.2%`, `NY Fed 5.23%`) from stock (`BLS CPS +0.42pp`); flag `Meta`'s `12/19 = 63.16%` share on the Patience Thermometer.
- **Academic Non-Investment-Advice Notice (`AGENTS.md` §4 / `SPEC.md` §14)**: Render `academicDisclaimer` visibly inside the Capital sub-tab and Band 5 drawer — strictly academic economic research, never investment advice.
- **Compile-Time & Client-Side Safety**: `.astro` and `.tsx` modules import ONLY `import type` from `@data/builders/macro` and static JSON from `@data/generated/macro.json` (never import `bun:sqlite` or `packages/cli/src/*` into client React bundles). Every chart widget renders inside `HudChart` (ErrorBoundary + fixed `min-height` + `ResizeObserver` + PNG/CSV export) with URL-synced `URLSearchParams` + custom window event (zero global store).
- **Visual, Legibility & Copy Density (`DESIGN_SYSTEM.md` §1.1, §4.2, §7)**: `.hud-chroma` restricted strictly to hero titles, ring tags, and anomaly badges; `.font-mono-tabular` on all KPIs, axes, tables, `p`, ratios; zero CRT/rain overlays; copy budgets (`<= 22` words header thesis, `<= 8` words KPI sub-label, `<= 16` words chart subtitle, `<= 15` words/cell, `3–5` tight `[Caveat] -> [Anchor] -> [Impact]` bullets); zero external CDNs, zero local workstation paths, zero portfolio PII.
- **Biome `2.6.12` & Strict TS**: `strict: true`, `noUncheckedIndexedAccess: true`, `verbatimModuleSyntax: true`, `noExplicitAny: error`, `useImportType: error`, `useNodejsImportProtocol: error`, no semicolons, single quotes, no trailing commas, 2-space indent, 120 col width.

---

## Proposed Changes

### Component 1 — Build-Time Segregated Macro Pipeline (`apps/playground/src/data/builders/`, `scripts/`, `config/`)
#### [NEW] `apps/playground/src/data/builders/macro.ts`
- Export compact dictionary-interned types (`MacroMeta`, `MacroDicts`, `DcTuple`, `GridQueueTuple`, `DcLoadTuple`, `EiaPriceTuple`, `ZoningTuple`, `ChipQuarterTuple`, `SpofNodeTuple`, `GeoDisasterTuple`, `DealTuple`, `SbcAnnualTuple`, `AntitrustTuple`, `GpuSpotTuple`, `PatienceEventTuple`, `ShillerTuple`, `MacroSeriesTuple`, `DemandScorecardTuple`, `LongDureeEntityTuple`, `SovHistoryTuple`, `DemoProjTuple`, `DefHistoryTuple`, `MetaSeriesTuple`, `ChinaSpofTuple`, `MacroPayload`).
- Implement `buildMacroData(paths?: { readonly dbPath?: string }): MacroPayload`:
  - Opens `new Database(dbPath, { readonly: true })` (closed in `finally`).
  - Calls all 6 canonical analyzers directly: `analyzeSpofDag(dbPath)`, `analyzeMacroDebt(dbPath)`, `analyzeHistoricalBubbles(dbPath)`, `analyzeAutomationDemand(dbPath)`, `analyzeChinaStack(dbPath)`, and `analyzeLongDuree(dbPath)`.
  - Builds shared dictionaries (`orgs`, `srcs`, `ctrys`, `statuses`, `cats`) and tuple-encodes all dense tables — including `geopolitics.panel` (`26` entities) and `china.spofs` (`19` nodes) to hold total size around **`~190–205 KB`** (well below `256,000 B`, `>= 50 KB` headroom).
  - Enforces build-time structural guards: `spofEdges.length === spof.topology.edgeCount` (`24`, derived from `spof.topology.nodes[].directDownstream`), `debt.reconsolidatedLeverage.contingentPoolReconciliation.exactMatch === true` (`$271.096B`), `ld.pooledLongDureeStressScore === null`, `china.pooledGrandMean === null`, `debt.academicDisclaimer.length > 0`, and `china.latestCompleteChipQuarter === '2026-Q2'`.
  - Strips verbose duplicate prose fields (truncating event summaries to `<= 120` chars for compact table display with deep link to `/lens/04-timeline?tab=sources&q=<id>`).

#### [MODIFY] `apps/playground/scripts/build-data.ts`
- Import `buildMacroData` from `../src/data/builders/macro.ts`, invoke it, and emit `writeGeneratedSlice(GENERATED_DATA_DIR, 'macro.json', macro)` into the `slices` array logged in `slice-budget.json`.

#### [MODIFY] `apps/playground/src/config/lenses.ts`
- Flip `LENSES[5]` (`slug: '06-macro'`) from `status: 'planned'` to `status: 'live'`, retaining `primaryViews: ['v_macro_debt_reconsolidation', 'v_long_duree_ring3_synthesis', 'v_spof_blast_radius']` (`primaryViews[0] === 'v_macro_debt_reconsolidation'` keeps Overview `primaryViewRows: 8`).

---

### Component 2 — Lens 6 Feature Slice (`apps/playground/src/features/macro/`)
#### [NEW] `apps/playground/src/features/macro/url-state.ts`
- Allowlist-validated `URLSearchParams` reader/writer (mirroring `corpora/url-state.ts` / `timeline/url-state.ts`) for `section` (`infra|capital|geopolitics`), `infraHero` (`dag|chips|shocks`), `hbm4` (`0|1`), `capHero` (`leverage|circular|bubbles`), `geoHero` (`collision|china|waves`), `gridView` (`dcs|queues|load|prices`), `capView` (`gpu|nvda|patience|credit|sbc|demand`), `geoView` (`debt|defense|china|meta`), `tab`, `q`, `filter`, and `sort`, using `window.history.replaceState` plus a typed custom window event (`macro:section-change`) keeping `MacroHeroDeck` (`client:load`) and `MacroBelowFoldDeck` (`client:visible`) synchronized with zero global store.

#### [NEW] `apps/playground/src/features/macro/macro-engine.ts`
- Pure deterministic TS module (zero React/DOM/SQLite imports, directly unit-tested in `macro-lens.test.ts`):
  - Dictionary unpackers for all tupled arrays (`unpackDcs`, `unpackSpofs`, `unpackDeals`, `unpackSbcAnnual`, `unpackGpuSpot`, `unpackPatienceEvents`, `unpackShiller`, `unpackMacroSeries`, `unpackDemandScorecard`, `unpackLongDureeEntities`, `unpackChinaSpofs`, `unpackEvents`).
  - **Deterministic GPU Breakeven Simulator (`computeGpuBreakevenSimulation`)**: replicates `computeCapitalRecoveryFactor(wacc, lifeYears)` exactly (`r*(1+r)^n / ((1+r)^n - 1)` with `r === 0 ? 1/n` edge guard), computing blended silicon+shell annual depreciation, annualized CRF capital charge, and required end-user AI revenue across gross margin (`50%/60%/70%`) and silicon life (`3–6 yr`), WACC (`6%–14%`), and capital base (`$492.5B` chip stock / `$709.8B` TTM CapEx / `$931.0B` Q-ann CapEx).
  - SPOF DAG graph & HBM4 sensitivity toggle helper (adds `tsmc-advanced-node -> hbm-memory` edge `24 → 25`, recomputes node depths/badges cleanly).
  - Circular financing force/graph node-edge builder contrasting `9` `E1` GAAP-disclosed loops against `2000` `Lucent`/`Nortel` fraud controls.
  - Filter, sort, pagination, and RFC-4180 CSV builders across all table views + `sourceArchiveHref(sourceId)` → `/lens/04-timeline?tab=sources&q=<encoded>`.

#### [NEW] `apps/playground/src/features/macro/MacroHeroDeck.tsx`
- Persistent URL-synced 3-sub-tab bar (`Infra & SPOFs` | `Capital, Credit & Bubbles` | `Long-Durée & China`) + active hero `HudChart` (`client:load`, `heightPx={400}`):
  - `infra` hero (`?infraHero=dag|chips|shocks`): `dag` interactive 19-node hardware SPOF DAG w/ live HBM4 toggle (`24→25` edges, depth `4→5`, `tsmc → hbm`); `chips` complete-panel `2022–2026-Q2` H100e & vendor shares (`2026-Q3`/`Q4` masked/badged); `shocks` `E5_STRUCTURAL_ESTIMATE` `5`-cluster compound shock hazard (`2027–2030 / 2035 / 2040`).
  - `capital` hero (`?capHero=leverage|circular|bubbles`): `leverage` 4-tier hyperscaler ladder (`$560.5B → $882.1B → $1,854.3B → $2,237.9B`, plus issuer breakdown Oracle `11.98×`, Meta `4.95×`, NVDA `$290.7B` incl. backstops, CRWV `$46.9B`); `circular` interactive ECharts graph of `9` `E1` GAAP-disclosed loops vs. `Lucent/Nortel` fraud controls; `bubbles` `1881–2026` Shiller CAPE (`41.09` peak `2026-08` vs `44.20` `1999-12`) + `1840s–2026+` CapEx % GDP & asset-life overlay (right-censored defaults disclosed).
  - `geopolitics` hero (`?geoHero=collision|china|waves`): `collision` `26`-entity debt×OADR×tax bubble matrix (`pooledLongDureeStressScore: null`); `china` `19`-SPOF status stacked bar + `5`-band West-Closed vs. China-Open API price ratio (`40.3× → 8.8×`, `0` CN in `ECI 165+`, `68` quarantined); `waves` Kondratiev/Perez Waves `0–6` (`1450–2026+`) Gantt timeline.

#### [NEW] `apps/playground/src/features/macro/InfraGridDcCharts.tsx`
- Renders Sub-tab (a) below-fold `HudChart` deck (`?gridView=dcs|queues|load|prices`): `101`-site DC country/region active-vs-planned GW chart (`US 45.89 GW`, `TX+SW 13.64 GW`), LBNL grid queue wait (`1.83–9.17 yr`, `13%` completion) vs. `3–6 yr` GPU lifecycle, IEA global (`2020–2035`) & LBNL US DC TWh scenarios, and EIA `861M` top-9 state industrial vs. residential price trends (`c/kWh`).

#### [NEW] `apps/playground/src/features/macro/CapitalCreditForensicsCharts.tsx`
- Prominent academic non-investment-advice banner (`academicDisclaimer`) + interactive 2-row deck (`?capView=gpu|nvda|patience|credit|sbc|demand`):
  - **GPU Spot-Price Salvage Decay** (`295` rows across `A100/H100/H200/B200/B300/MI300X`, CoreWeave `-63.6%..-71.3%`, AWS `-25%..-44%`, `6` GAAP server-life policies).
  - **Interactive 3–6 yr GPU Depreciation & Revenue-Hurdle Calculator** (live sliders for silicon life `3–6 yr`, WACC `6%–14%`, silicon share `50%–100%`, gross margin `50%–70%`, capital base toggle → updates CRF charge, required AI revenue `$B`, `% US GDP`, `% US COE`, and ratio vs. `$188.5B` TTM D&A instantly).
  - **NVIDIA `ASC 280` Customer Concentration & EBITDA Stress Matrix** (`10` filings + `48%/54%` buyer-pullback × ASIC-shift heatmap; `3.32×` spend compression `$19,051` vs `$5,745/H100e`).
  - **Quarterly CapEx-Patience Thermometer** (`22` events: `2024–2025` raised vs. `2026` raised `-5.28%` 5d vs. `2026` maintained `+10.99%` 5d, `p=0.0083`, `Meta 12/19 = 63.16%` badge).
  - **Private-Credit & Shadow-Banking Contagion Panel** (`$271.096B` non-overlapping pool, BIS `$1.174T`, Fed `$2.6T`, `93.75×` NAIC–Solvency II wedge, `2001 vs. 2008` 3-scenario scorecard).
  - **SBC Dilution, Reverse-Acquihire & Insider Secondary Forensics** (`43` annual rows across `8` firms, `8` acquihires `$43.15B` all `no_unreported`, `9` tenders `$48.91B`, `10` antitrust rulings).
  - **Automation-Demand Scorecard** (`16` indicators: `2` Compute-Jevons, `8` Amber/Mixed, `6` Resilient; COE/GDP `-78.9 bps/yr` AI-ramp `3.57×` pre-2019).

#### [NEW] `apps/playground/src/features/macro/GeopoliticsLongDureeCharts.tsx`
- Renders Sub-tab (c) below-fold `HudChart` deck (`?geoView=debt|defense|china|meta`): `1870–2026` sovereign debt & crisis markers + `1990–2050` UN WA-pop/OADR & `2024` OECD labor+VAT tax shock, SIPRI `1995–2025` headline defense strictly separated from dedicated sovereign AI/compute outlays (`US $17.72B = 2.61%`, `CN $3.17B/yr = 0.47%`), China `25.99×` domestic H100e trajectory + `L2→L1` license shift (`5/8` `ECI 155+` restricted), and Apprenticeship flow-vs-stock cliff + Metascience TFP (`101.94→108.85`), FDA NME (`46→61`), academic AI frontier share (`34.55%→0.0%`), & `5` USGS mineral SPOFs.

#### [NEW] `apps/playground/src/features/macro/MacroExplorerTable.tsx`
- Context-aware searchable/sortable paginated evidence table (`30`/page, `<= 15`-word cells, RFC-4180 CSV export, `/lens/04-timeline?tab=sources&q=<id>` deep links) offering tab switches scoped to the active sub-tab:
  - `infra`: `dcs` (`101`), `spofs` (`19`), `zoning` (`36`), `geo_disasters` (`54`).
  - `capital`: `deals` (`52`), `issuers` (`8`), `sbc_antitrust` (`53`), `demand` (`16`).
  - `geopolitics`: `sovereigns` (`26`), `china_spofs` (`19`), `export_controls` (`33`).

#### [NEW] `apps/playground/src/features/macro/MacroBelowFoldDeck.tsx`
- Composable `client:visible` container subscribing to `macro:section-change` + URL query state, rendering the active sub-tab's charts (`InfraGridDcCharts` / `CapitalCreditForensicsCharts` / `GeopoliticsLongDureeCharts`) and `MacroExplorerTable` inside fixed `min-height` containers (zero CLS).

---

### Component 3 — Dedicated Astro Route, Tests & ROADMAP Gate
#### [NEW] `apps/playground/src/pages/lens/06-macro.astro`
- Full 5-band Obsidian Telemetry HUD route importing `macro.json`, `overview.json`, and `search-index.json`:
  - **Band 1 (`LensHeader`)**: `ringLabel="Rings 2 & 3A"`, `paper="Papers III–IV"`, `status="live"`, `stepId="P12.07"`, `<= 22`-word thesis: `54.5 GW DC pipeline meets 19 SPOFs, $2.24T Tier-4 hyperscaler debt, 41.09 CAPE peak, and 25.99× China domestic H100e.`
  - **Band 2 (`LensKpiStrip`)**: `4` corner-bracketed cards (`Active / Planned DC` `21.2 / 54.5 GW` [`101 sites · $1.57T planned · 25% TX+SW`], `5-Hyperscaler T4 Debt` `$2.24T / 3.14×` [`+$271.1B net off-BS · SBC-FCF -$76.3B`], `Shiller CAPE Peak` `41.09 / #2` [`2026-08 · 7.0% below 1999 · ICT 5.38%`], `China Domestic H100e` `25.99× / 3.7%` [`2024-Q1→2026-Q2 · 0 CN in ECI 165+`]).
  - **Band 3 Hero**: `MacroHeroDeck` (`client:load`).
  - **Band 3–4 Below-Fold**: `MacroBelowFoldDeck` (`client:visible`).
  - **Band 5 (`CounterEvidenceDrawer`)**: `5` tight `[Caveat] -> [Anchor] -> [Impact]` bullets:
    1. *SPV/AUM non-additivity & 2000 contrast* → `$271.1B net contingent vs. $4.78T/$1.28T gross channel; 9 GAAP loops vs. Lucent/Nortel` → *Pooling AUM inflates leverage; 2026 structures are disclosed, not secret side letters.*
    2. *Right-censored AI bubble & OCF fortress* → `Ongoing 2026+ cycle; $728.1B 5-firm OCF; NVDA 16.1× P/E` → *Credit-default severity is unresolved; cash-flow fortresses break classic CLEC analogs.*
    3. *Patience confounder & partial chip panel* → `Meta 12/19 = 63.16% raised events; 2026-Q3/Q4 only 2/1 vendors` → *Small-sample concentration and incomplete quarters distort headline trends if unmasked.*
    4. *Unpooled macro & China pricing quarantine* → `pooled*=null; 68 free/sentinel prices excluded; 0 CN in ECI 165+` → *Headline defense ($954B) dwarfs dedicated AI ($17.7B); open-weight margins trail peak frontier.*
    5. *Apprenticeship flow-vs-stock & scientific lag* → `Indeed -64.2% vs. CPS +0.42pp; academic AI 34.6%→0%; 0/13 Tier-4` → *Hiring-cycle compression precedes structural displacement; autonomous discovery remains unverified.*
  - **Footer**: `LensFooterNav` (`prev: 05 Corpora /lens/05-corpora`, `next: 07 Trajectories /lens/07-trajectories`).

#### [NEW] `apps/playground/test/macro-lens.test.ts`
- Pure-TS `bun:test` suite verifying:
  - `LENSES[5]` (`06-macro`) is `status === 'live'`, `primaryViews[0] === 'v_macro_debt_reconsolidation'`, `LENSES.length === 15`.
  - Exact live SQLite & 6-analyzer parity across all 3 sub-tabs (`101` DCs, `19` SPOFs / `24` edges, `2026-Q2` `31.6538M` H100e, `52` deals, `$2,237.921B` Tier-4 nominal, `$271.096B` non-overlapping net contingent pool `exactMatch === true`, `295` GPU spot rows, `8` bubble cycles, `41.09` CAPE peak, `16` demand indicators, `26` Long-Durée entities, `pooledLongDureeStressScore === null`, `pooledGrandMean === null`, `25.99×` China domestic multiple, `68` quarantined pricing rows, `0` CN in `ECI 165+`).
  - GPU breakeven simulator parity against `computeCapitalRecoveryFactor()` across edge cases (`r = 0`, `3/4.5/6 yr`, `50/60/70%` margins).
  - Complete 6-vendor chip panel cutoff (`2026-Q2` flagged latest complete, `2026-Q3`/`Q4` `complete === 0`).
  - Payload budget (`macro.json <= 256,000 B` in `mkdtempSync` AND live `generated/macro.json`).
  - Security & disclaimer hygiene (`0` `FORBIDDEN_PATTERNS` hits, non-empty `academicDisclaimer`, zero local paths/CDNs/PII).
  - Pure `macro-engine.ts` unit tests (unpackers, HBM4 toggle `24→25`, circular graph edges, filter/sort/CSV, deep-link encoding).
  - Zero drift in `packages/cli/src/db-builder.ts` (`86` SQL views) and `apps/playground/DESIGN_SYSTEM.md`.

#### [MODIFY] `ROADMAP.md` (Tick 2 Only)
- Mark **`P12.07`** `[x]` with completion date, exact `macro.json` byte size, test count, and zero-regression confirmation.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite & 6-Analyzer Parity Checks**:
   - Confirm `bun run playground:data` emits `macro.json` (`<= 256,000 B`, expected `~190–205 KB`) and updates `slice-budget.json`.
   - `bun run query "SELECT COUNT(*) n FROM v_datacenter_pipeline"` (`101`), `"SELECT COUNT(*) n FROM v_spof_blast_radius"` (`19`), `"SELECT COUNT(*) n FROM v_structured_financing_audit WHERE include_in_net_off_bs_sum=1"` (`8`), `"SELECT ROUND(SUM(net_off_bs_contribution_usd_b),3) s FROM v_structured_financing_audit WHERE include_in_net_off_bs_sum=1"` (`271.096`), `"SELECT COUNT(*) n FROM v_gpu_spot_depreciation"` (`295`), `"SELECT COUNT(*) n FROM v_long_duree_ring3_synthesis"` (`26`).
   - Run `bun run analyze:spof --json`, `bun run macro-audit --json`, `bun run analyze:bubbles --json`, `bun run analyze:demand --json`, `bun run analyze:china-stack --json`, `bun run analyze:long-duree --json` to confirm headline numbers match `macro.json` 1:1.
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Verify `2026-Q3`/`Q4` chip rows are visually masked in headline charts, confirm `$271.096B` never double-counts `$4.78T`/`$1.28T` gross channel AUM, inspect `academicDisclaimer` rendering on Capital sub-tab, and surface all `5` caveats inside Band 5 `CounterEvidenceDrawer`.

## Verification Plan (Tick 2 Stage 6)
1. **Observatory Build & Static Hygiene Gate**: `bun run playground:ci` (`playground:data`, `astro check`, `astro build`, `verify-build.ts` — `16/16` routes, `6` live routes placeholder-free, `0` CDN/PII/local-path hits across HTML/CSS/JS/JSON, all slices `<= 256,000 B`).
2. **Unit & Regression Tests + Full CI**: `bun test apps/playground/test/macro-lens.test.ts apps/playground/test/corpora-lens.test.ts apps/playground/test/timeline-lens.test.ts apps/playground/test/economics-lens.test.ts apps/playground/test/lineage-lens.test.ts apps/playground/test/progress-lens.test.ts apps/playground/test/playground-shell.test.ts && bun run runner:clean-staging --json && bun run format && bun run ci` (`0` errors, `0` regressions).
3. **Read-Only Guard Checks**: `git diff --stat packages/cli/src/db-builder.ts apps/playground/DESIGN_SYSTEM.md data/ content/` (empty) and `git -C ../portfolio status --short` (unchanged).
4. **Commit Gate**: `bun run runner:commit --message "auto(P12.07): build Lens 6 (/lens/06-macro) Infra, SPOFs, Credit & Long-Duree Observatory" --branch auto/phases-4-8 --mode implement --unit phase_12_step_07 --step P12.07 --json`.
