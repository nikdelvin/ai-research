# Implementation Plan — `P4.08` (Country-by-Country Geographic Placement, Industrial Parks & Maritime Corridor Audit)

## Goal Description
Map every node of the `19`-node hardware and robotics SPOF DAG in `data/geopolitics/supply-chokepoints.yaml` across **Taiwan, Netherlands, Germany, Japan, South Korea, USA, China, and Chile/Peru** down to exact science parks, ports/airports, air-freight vs. maritime logistics modes, and maritime chokepoints (`taiwan_strait`, `south_china_sea`, `malacca_strait`, `suez_red_sea`, plus `panama_canal`, `trans_pacific`, `trans_atlantic`, `east_china_sea_korea_strait`, `hormuz_arabian_sea`, `black_sea_bosphorus`, `north_sea_english_channel`). Extend `SupplyChainChokepointSchema` additively with `4` logistics/reshoring fields (keeping the **19-node DAG**, **55-table manifest**, and **`25` SQL views / `26` JSON exports**), bring **`copper-supply`** and **`gallium-germanium`** to full audited status (**`13/19 -> 15/19`** audited), append `11` mineral/industrial-gas/reshoring organizations to `data/registries/orgs.yaml` (`143 -> 154`, `5` newly wired SEC CIKs), append `18–24` deep-linked `metadata_only` `PrimarySource` rows anchored by USGS MCS 2026 PDFs, `5` SEC EDGAR filings, ECA Special Report `12/2025`, US CHIPS/NIST, Japan METI/Rapidus, Korea `KRW 622T` Yongin, China Big Fund III, EIA (honest `null` SHA on WAF-403), and UNCTAD maritime reports, tighten `validator.ts` **Pass `4u`** with transport/port/corridor invariants (+ negative & schema tests), author SQLite-anchored dossier `content/macro/supply-chain-country-geography.md`, append Paper VIII **Finding #43**, and enrich `mech-spof-geopolitics-vs-defense-floor`.

**`ROADMAP.md` Completion Gate**: Map every SPOF node across **Taiwan, Netherlands, Germany, Japan, South Korea, USA, China, and Chile/Peru** down to exact science parks, ports, and maritime chokepoints (Taiwan Strait, South China Sea, Malacca Strait, Suez/Red Sea), quantifying real reshoring timelines under US CHIPS Act, EU Chips Act, and Japan METI/Rapidus.

---

## Locked Decisions From `grill.md`
- **`P4.08-Q1` (19-Node DAG Preservation, `13/19 -> 15/19` Audit Scope & Full Geographic Metadata)**: Keep the `19`-node DAG (`pipeline.test.ts:46` = `19`), `55`-table manifest, and `25` SQL views / `26` JSON exports (`viewsWritten.length === 26`). Fully audit `copper-supply` and `gallium-germanium` (`13/19 -> 15/19`, `last_audited_at: "2026-12-26"`, full `low`/`mid`/`high` bounds, `annual_capacity_ceiling`, `key_sites`, `sub_tier_dependencies`, `primary_source_ids`). Populate structured geographic, transport-mode, port/airport, corridor, and reshoring metadata across ALL `19/19` nodes while leaving `last_audited_at: null` on `freshwater-arid-hubs` (`P4.10`) and the `3` Ring 2B robotics nodes (`P5.03`).
- **`P4.08-Q2` (Additive Geography/Logistics Schema Extension & View Integration)**: Add `primary_transport_mode`, `maritime_corridors[]`, `key_ports_and_airports[]`, and `reshoring_programs[]` to `SupplyChainChokepointSchema` (`packages/schema/src/history.ts`), add the 3 array fields to `manifest.ts` `searchFields.body`, expose `primary_transport_mode`, `maritime_corridors`, `maritime_corridor_count`, `port_airport_count`, and `reshoring_program_count` inside existing `v_supply_chokepoints_dag` (`db-builder.ts`), and add positive/negative tests in `packages/schema/test/schema.test.ts` (regenerating `dist/schemas/supply_chokepoints.schema.json`).
- **`P4.08-Q3` (Registry Expansion `143 -> 154` Orgs & Primary Sources)**: Append `11` canonical orgs (`5` `chipmaker`: `intel`, `amkor`, `rapidus`, `smic`, `cxmt`; `6` `industrial_supplier`: `codelco`, `freeport-mcmoran`, `bhp`, `jiangxi-copper`, `air-liquide`, `linde`, wiring `5` new SEC CIKs) to `data/registries/orgs.yaml` and `18–24` deep-linked `metadata_only` `PrimarySource` rows to `data/observations/sources.jsonl` (cached under `.cache/raw/spof-geography-reshoring/2026-12-26/`, real SHA-256 on `HTTP 200`, honest `null` on WAF-403). Keep `policy-social-events.jsonl` untouched until `P4.09`/`P4.10`.
- **`P4.08-Q4` (Air-vs-Maritime LNG Cliff, Mineral Bounds, Reshoring Lag & Counter-Evidence)**: Separate air-freight silicon from ocean-heavy bulk inputs and Taiwan's `~10–11 day` land-based LNG storage cliff; calibrate disaggregated bounds for `copper-supply` (`8/12/18 yr`, `12/18/30 mo`) and `gallium-germanium` (`3/5/9 yr`, `6/9/18 mo`); quantify real vs. headline reshoring timelines across US CHIPS Act, EU Chips Act (ECA SR `12/2025`), Japan METI/Rapidus, Korea `KRW 622T` Yongin, and China Big Fund III (`CNY 344B`); stress-test steelmanned counter-evidence with bidirectional falsification triggers; append Finding #43 (`find-spof-air-maritime-asymmetry-taiwan-lng-cliff-and-reshoring-node-lag-2026`); and enrich `mech-spof-geopolitics-vs-defense-floor`.
- **`P4.08-Q5` (Mechanical Pass `4u` Transport/Port/Corridor Checks)**: Reject duplicate `maritime_corridors` slugs on ANY node; require `primary_transport_mode !== null` on audited nodes; require `key_ports_and_airports.length >= 1` on audited physical nodes (`air_freight_dominant`, `hybrid_air_sea`, `ocean_heavy_bulk`); require `maritime_corridors.length >= 1` on audited `ocean_heavy_bulk` / `hybrid_air_sea` nodes (exempting `digital_ip` and `local_utility`). Assert all four new errors in `packages/cli/test/pipeline.test.ts` + schema tests.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **SPDX Snapshot Allowlist**: Proprietary SEC `10-K`/`20-F`/`10-Q` filings, corporate IR disclosures, news/policy releases, and UNCTAD reports MUST use `storage_mode: 'metadata_only'`. USGS MCS 2026 PDFs are US Public Domain binary PDFs — store `storage_mode: 'metadata_only'` with exact SHA-256 cached in `.cache/raw/spof-geography-reshoring/2026-12-26/`.
  - **Zero Anti-Bot / Paywall Bypass**: Use descriptive `User-Agent` headers and `<= 5–10 req/s` for SEC EDGAR. `eia.gov` returned `HTTP 403` on bare headless `fetch` — record honest `content_sha256: null` if WAF-403 persists, NEVER bypass and NEVER fabricate synthetic hashes.
  - **Non-Investment-Advice & Bidirectional Falsification**: Strictly academic geography, logistics, and industrial-policy research pairing physical bottlenecks with steelmanned counter-evidence (e.g., Red Sea Cape rerouting, 2022 neon diversification, TSMC AZ N4 yield parity).
- **Verified `P4.08` Upstream Quirks**:
  - **Air-Freight vs. Maritime Container Asymmetry**: Leading-edge wafers, EUV scanners (`3x747`), HBM stacks, photoresists, and optical transceivers move predominantly by **air freight**, NOT Suez/Red Sea containers — do NOT attribute naive container transit delays to chip output. Maritime disruption hits AI fabs primarily via **energy** (Taiwan `~94–97%` energy-import dependence, `~43–47%` LNG power, `~10–11 days` land-based LNG storage) and **bulk/heavy inputs** (copper concentrates, UHPQ sand, 100–400t turbines/LPTs).
  - **Copper Mining vs. Refining Non-Equivalence**: Chile (`~23–24%`) and Peru (`~10–11%`) dominate copper *mining*; China (`~45–47%`) dominates copper *smelting/refining*. USGS formally added copper to the US Critical Minerals list in `2025`.
  - **Incompatible Fiscal Calendars & Domiciles**: `BHP` (`AU`, `20-F`, FYE `Jun 30`); `LIN` (`IE` legal domicile, `10-K`, FYE `Dec 31`); `INTC` (`US`, 52/53-wk FYE `Dec 26–27`); `FCX` & `AMKR` (`US`, FYE `Dec 31`); `Codelco` (`CL` state miner, `US$`); `Jiangxi Copper` (`CN`, `CNY`); `Air Liquide` (`FR`, `€`).
  - **EU Chips Act Headline vs. Audit Reality**: Headline `€43B`/`€86B` mobilization packages mask only `~€4.5B` managed directly by the European Commission (ECA Special Report `12/2025`); `Intel Magdeburg` was shelved/cancelled; `ESMC Dresden` builds `28–12nm` automotive/industrial silicon (`0%` EU `<5nm` AI logic).
  - **YAML / Canonical Preservation**: Preserve all `# Layer` comments in `data/geopolitics/supply-chokepoints.yaml` and all existing comments/records in `data/registries/orgs.yaml` and `data/synthesis/mechanisms.yaml`. Keep `DATASET_MANIFEST.length === 55`, `supply_chokepoints === 19`, and `viewsWritten.length === 26`. Defer `policy-social-events.jsonl` to `P4.09`/`P4.10`, `freshwater-arid-hubs` full audit to `P4.10`, and 3 robotics nodes full audit to `P5.03`.

---

## Proposed Changes

### Component 1 — Schema, FTS5 Manifest, SQLite View, Validator & Regression Tests (`packages/schema`, `packages/cli`)

#### [MODIFY] `packages/schema/src/history.ts`
- Add `4` strictly additive, backward-compatible fields to `SupplyChainChokepointSchema`:
  - `primary_transport_mode`: `z.enum(['air_freight_dominant', 'hybrid_air_sea', 'ocean_heavy_bulk', 'digital_ip', 'local_utility']).nullable().default(null)`
  - `maritime_corridors`: `z.array(z.enum(['taiwan_strait', 'south_china_sea', 'malacca_strait', 'suez_red_sea', 'panama_canal', 'trans_pacific', 'trans_atlantic', 'east_china_sea_korea_strait', 'hormuz_arabian_sea', 'black_sea_bosphorus', 'north_sea_english_channel'])).default([])`
  - `key_ports_and_airports`: `z.array(z.string().min(1)).default([])`
  - `reshoring_programs`: `z.array(z.string().min(1)).default([])`

#### [MODIFY] `packages/schema/src/manifest.ts`
- Add `'maritime_corridors'`, `'key_ports_and_airports'`, and `'reshoring_programs'` to `supply_chokepoints.searchFields.body` (keeping `55` tables).

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Extend existing `v_supply_chokepoints_dag` SELECT list with:
  - `sc.primary_transport_mode`
  - `sc.maritime_corridors`
  - `json_array_length(COALESCE(sc.maritime_corridors, '[]')) AS maritime_corridor_count`
  - `json_array_length(COALESCE(sc.key_ports_and_airports, '[]')) AS port_airport_count`
  - `json_array_length(COALESCE(sc.reshoring_programs, '[]')) AS reshoring_program_count`
- Preserves `25` SQL views / `26` JSON exports (`viewsWritten.length === 26`).

#### [MODIFY] `packages/cli/src/validator.ts`
- Inside **Pass `4u`** (`packages/cli/src/validator.ts` lines ~1612–1754), add `4` deterministic invariants:
  1. **Global duplicate-corridor guard** (audited and unaudited nodes): if `new Set(maritimeCorridors).size !== maritimeCorridors.length`, push `pass: 'policy'`, `table: 'supply_chokepoints'`, message `duplicate maritime_corridors entry "${dup}"`.
  2. Inside `if (lastAuditedAt !== null)`:
     - Require `primaryTransportMode !== null` -> message `audited node (last_audited_at="${lastAuditedAt}") requires non-null primary_transport_mode`.
     - Require `keyPortsAndAirports.length >= 1` when `primaryTransportMode ∈ {'air_freight_dominant', 'hybrid_air_sea', 'ocean_heavy_bulk'}` -> message `audited physical node (primary_transport_mode="${primaryTransportMode}") requires at least 1 key_ports_and_airports entry`.
     - Require `maritimeCorridors.length >= 1` when `primaryTransportMode ∈ {'ocean_heavy_bulk', 'hybrid_air_sea'}` -> message `audited maritime/hybrid node (primary_transport_mode="${primaryTransportMode}") requires at least 1 maritime_corridors entry`.

#### [MODIFY] `packages/schema/test/schema.test.ts` & `packages/cli/test/pipeline.test.ts`
- `schema.test.ts`: Add positive & negative tests for the `4` new additive `SupplyChainChokepointSchema` fields (valid populated, valid legacy omitted defaulting to `null`/`[]`, invalid transport mode enum, invalid maritime corridor slug).
- `pipeline.test.ts`: Extend the Pass `4u` negative test with cases covering all `4` new invariants (duplicate `maritime_corridors`, audited node missing `primary_transport_mode`, audited `air_freight_dominant` missing `key_ports_and_airports`, audited `ocean_heavy_bulk` / `hybrid_air_sea` missing `maritime_corridors`) while keeping `supply_chokepoints === 19` and `viewsWritten.length === 26`.

---

### Component 2 — Canonical Organizations & Primary Sources (`data/registries/`, `data/observations/`)

#### [MODIFY] `data/registries/orgs.yaml`
- Append commented `# Ring 3 — Critical Minerals, Industrial Gases & Sovereign Reshoring Anchors (P4.08)` block (`143 -> 154`, preserving all comments; verify founding years, domiciles, and official URLs from corporate/regulatory pages in Tick 2):
  - **`5` `chipmaker`**:
    - `intel` (`Intel Corporation`, `US`, `sec_cik: "0000050863"`, `founded_year: 1968`, `https://www.intel.com`)
    - `amkor` (`Amkor Technology, Inc.`, `US`, `sec_cik: "0001047127"`, `founded_year: 1968`, `https://amkor.com`)
    - `rapidus` (`Rapidus Corporation`, `JP`, `sec_cik: null`, `founded_year: 2022`, `https://www.rapidus.inc`)
    - `smic` (`Semiconductor Manufacturing International Corporation (SMIC)`, `CN`, `sec_cik: null`, `founded_year: 2000`, `https://www.smics.com`)
    - `cxmt` (`ChangXin Memory Technologies, Inc. (CXMT)`, `CN`, `sec_cik: null`, `founded_year: 2016`, `https://www.cxmt.com`)
  - **`6` `industrial_supplier`**:
    - `codelco` (`Corporación Nacional del Cobre de Chile (Codelco)`, `CL`, `sec_cik: null`, `founded_year: 1976`, `https://www.codelco.com`)
    - `freeport-mcmoran` (`Freeport-McMoRan Inc.`, `US`, `sec_cik: "0000831259"`, `founded_year: 1987` [verify heritage vs. current entity in Tick 2], `https://www.fcx.com`)
    - `bhp` (`BHP Group Limited`, `AU`, `sec_cik: "0000811809"`, `founded_year: 1885`, `https://www.bhp.com`)
    - `jiangxi-copper` (`Jiangxi Copper Company Limited`, `CN`, `sec_cik: null`, `founded_year: 1979`, `https://www.jxcc.com`)
    - `air-liquide` (`Air Liquide S.A.`, `FR`, `sec_cik: null`, `founded_year: 1902`, `https://www.airliquide.com`)
    - `linde` (`Linde plc`, `IE`, `sec_cik: "0001707925"`, `founded_year: 1879` [verify heritage vs. 2018 Praxair merger in Tick 2], `https://www.linde.com`)

#### [MODIFY] `data/observations/sources.jsonl`
- Live-capture reachable URLs into gitignored `.cache/raw/spof-geography-reshoring/2026-12-26/` (descriptive `User-Agent`, `<= 5–10 req/s` on SEC EDGAR, real SHA-256 on `HTTP 200`, honest `content_sha256: null` on WAF-403/timeout, zero bypass).
- Append **`18–24` deep-linked `metadata_only` `PrimarySource` rows** (zero Grade-D bare-root `/` URLs):
  - **5 USGS Mineral Commodity Summaries 2026 PDFs (`Public-Domain`, verified `HTTP 200`)**:
    1. `src-usgs-mcs2026-copper`: `https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-copper.pdf`
    2. `src-usgs-mcs2026-gallium`: `https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-gallium.pdf`
    3. `src-usgs-mcs2026-germanium`: `https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-germanium.pdf`
    4. `src-usgs-mcs2026-rare-earths`: `https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-rare-earths.pdf`
    5. `src-usgs-mcs2026-helium`: `https://pubs.usgs.gov/periodicals/mcs2026/mcs2026-helium.pdf`
  - **5–8 SEC EDGAR Filings (verified live accession paths)**:
    6. `src-fcx-10k-fy2025`: `https://www.sec.gov/Archives/edgar/data/831259/000083125926000012/fcx-20251231.htm` (`2026-02-13`)
    7. `src-fcx-10q-q3-2026`: `https://www.sec.gov/Archives/edgar/data/831259/000083125926000051/fcx-20260930.htm` (`2026-11-06`)
    8. `src-bhp-20f-fy2026`: `https://www.sec.gov/Archives/edgar/data/811809/000119312526354647/bhp-20260630.htm` (`2026-08-18`)
    9. `src-linde-10k-fy2025`: `https://www.sec.gov/Archives/edgar/data/1707925/000162828026011430/lin-20251231.htm` (`2026-02-25`)
    10. `src-intel-10k-fy2025`: `https://www.sec.gov/Archives/edgar/data/50863/000005086326000011/intc-20251227.htm` (`2026-01-23`)
    11. `src-intel-10q-q3-2026`: `https://www.sec.gov/Archives/edgar/data/50863/000005086326000191/intc-20260926.htm` (`2026-10-30`)
    12. `src-amkor-10k-fy2025`: `https://www.sec.gov/Archives/edgar/data/1047127/000104712726000014/amkr-20251231.htm` (`2026-02-20`)
    13. `src-amkor-10q-q3-2026`: `https://www.sec.gov/Archives/edgar/data/1047127/000104712726000052/amkr-20260930.htm` (`2026-10-27`)
  - **Sovereign Industrial Policy, Non-SEC Miners/Gases & Maritime Energy Primary Sources (`6–11` verified deep URLs)**:
    - `ECA Special Report 12/2025` (`https://www.eca.europa.eu/en/publications/SR-2025-12`, verified `HTTP 200`)
    - `US CHIPS Act / NIST` deep award announcements (`TSMC`, `Intel`, `Samsung`, `Micron`, `Amkor`, `SK hynix`)
    - `Japan METI / Rapidus` (`https://www.rapidus.inc/en/news_topics/` + specific 2nm pilot / METI release) & `JASM` Kumamoto
    - `Korea MOTIE` `KRW 622T` Yongin Mega Cluster disclosure & `China Big Fund III` (`CNY 344B`) primary/press disclosure
    - `Codelco`, `Jiangxi Copper`, and `Air Liquide` annual/operational disclosures
    - `EIA` Taiwan country energy profile (`https://www.eia.gov/international/analysis/country/TWN`) & World Oil Transit Chokepoints (`https://www.eia.gov/international/analysis/special-topics/World_Oil_Transit_Chokepoints`) — honest `content_sha256: null` if WAF-403 persists
    - `UNCTAD` Review of Maritime Transport (Red Sea/Suez & Panama Canal disruption stats)

---

### Component 3 — Canonical SPOF DAG (`supply-chokepoints.yaml`), Dossier, Synthesis & Docs (`data/`, `content/`, Docs)

#### [MODIFY] `data/geopolitics/supply-chokepoints.yaml`
- Preserve all `# Layer` comments, all `19` node IDs, and all existing acyclic `upstream_dependency_ids` (zero regressions on `P4.05`–`P4.07` audited metrics).
- **Bring `2` mineral nodes to full audited status (`13/19 -> 15/19`, `last_audited_at: "2026-12-26"`)**:
  1. **`copper-supply`**: `top_country_concentration_pct: 45` (China refining ~45–47% vs. Chile ~23–24% + Peru ~10–11% mining; USGS 2025 Critical Mineral), `8 / 12 / 18 yr` diversify, `12 / 18 / 30 mo` halt, `primary_transport_mode: ocean_heavy_bulk`, `maritime_corridors: [trans_pacific, east_china_sea_korea_strait, panama_canal, suez_red_sea]`, exact Chile/Peru mines & ports (`Antofagasta`, `Mejillones`, `Callao`, `Matarani`) -> China smelters (`Qingdao`, `Ningbo`, `Shanghai`), `annual_capacity_ceiling`, `sub_tier_dependencies`, `reshoring_programs`, `primary_source_ids` (`src-usgs-mcs2026-copper`, `src-fcx-10k-fy2025`, `src-bhp-20f-fy2026`, `codelco`/`jiangxi-copper`).
  2. **`gallium-germanium`**: `top_country_concentration_pct: 85` (China ~98% primary Ga / ~60–68% Ge / `>95%` US heavy-REE import reliance vs. US/Qatar helium & post-2022 diversified neon), `3 / 5 / 9 yr` diversify, `6 / 9 / 18 mo` halt, `primary_transport_mode: hybrid_air_sea`, `maritime_corridors: [south_china_sea, malacca_strait, hormuz_arabian_sea, black_sea_bosphorus, trans_pacific]`, exact refining/gas hubs & ports/airports, `annual_capacity_ceiling`, `sub_tier_dependencies`, `reshoring_programs`, `primary_source_ids` (`src-usgs-mcs2026-gallium`, `src-usgs-mcs2026-germanium`, `src-usgs-mcs2026-rare-earths`, `src-usgs-mcs2026-helium`, `src-linde-10k-fy2025`, `air-liquide`).
- **Populate `primary_transport_mode`, `maritime_corridors`, `key_ports_and_airports`, and `reshoring_programs` on ALL `13` previously audited nodes (`P4.05`–`P4.07`)**:
  - `air_freight_dominant`: `asml-euv`, `zeiss-euv-mirrors`, `trumpf-lasertec-euv-subsystems`, `tsmc-advanced-node`, `hbm-memory`, `nvidia-broadcom-optical`, `japan-wafers-photoresists`, `ajinomoto-abf-substrate` (noting `maritime_corridors` where bulk chemical/tool/energy inputs or Taiwan LNG power transit sea lanes — e.g. `taiwan_strait`, `south_china_sea`, `malacca_strait`, `east_china_sea_korea_strait`, `trans_pacific`, `north_sea_english_channel` — while clearly recording air freight as the primary finished-good mode!).
  - `digital_ip`: `us-eda-software` (`maritime_corridors: []`, `key_ports_and_airports: []`).
  - `ocean_heavy_bulk`: `spruce-pine-quartz`, `heavy-duty-gas-turbines`, `grid-transformers`.
  - `hybrid_air_sea`: `liquid-cooling-power-gear`.
- **Add geographic/corridor/reshoring metadata to the `4` deferred nodes (keeping `last_audited_at: null` for `P4.10` and `P5.03`)**:
  - `freshwater-arid-hubs` (`local_utility`, `maritime_corridors: []`, `reshoring_programs` noting desalination/reclaimed-water initiatives; full audit in `P4.10`).
  - `ndfeb-rare-earth-magnets` (`hybrid_air_sea`), `precision-robot-actuators` (`hybrid_air_sea`), `dexterous-tactile-hands` (`air_freight_dominant`) — full audits deferred to `P5.03`.

#### [NEW] `content/macro/supply-chain-country-geography.md`
- Complete 8-section SQLite-anchored forensic dossier:
  1. **Executive Summary & 19-Node x 8-Geography Master Placement Matrix**
  2. **Country-by-Country Deep-Dive Across All 8 Geographies** (`Taiwan` science parks [Hsinchu/Taichung/Tainan/Kaohsiung/Chiayi], `Netherlands` [Veldhoven/Brainport BIC North/Schiphol/Rotterdam], `Germany` [Oberkochen/Wetzlar/Roßdorf/Ditzingen/Schramberg/Berlin/Dresden/cancelled Magdeburg], `Japan` [Kumamoto/Chitose/Yokohama/Gifu/Kawasaki/Yokkaichi/Imari/Nagano/Takasago], `South Korea` [Icheon/Cheongju/Pyeongtaek/Hwaseong/Yongin Mega Cluster/Ulsan], `USA` [Phoenix-Peoria AZ/Spruce Pine NC/Silicon Valley/Taylor TX/New Albany OH/Boise ID/Clay NY/West Lafayette IN/Greenville SC/South Boston VA/Sherman TX + `P4.03` `79` US campuses = `45.891 GW`], `China` [Zhangjiang-Shanghai/Beijing/Shenzhen/Hefei/Wuhan/Suzhou/Baotou/Ganzhou/Guixi + Ga/Ge/Cu refining], `Chile & Peru` [Escondida/Chuquicamata/Collahuasi/Cerro Verde/Las Bambas/Antamina])
  3. **`copper-supply` & `gallium-germanium` Forensic Audits** (USGS MCS 2026 PDFs + `FCX`/`BHP`/`LIN`/`Codelco`/`Jiangxi Copper`/`Air Liquide`)
  4. **Air-Freight Silicon vs. Maritime Bulk/Energy Logistics Asymmetry & Port/Airport Gateway Map**
  5. **Maritime Chokepoint Forensics** (`Taiwan Strait` + Taiwan's `~10–11 day` LNG Energy Cliff, `South China Sea`, `Malacca Strait`, `Suez/Red Sea` Cape rerouting, `Panama Canal`, `East China Sea / Korea Strait`, `Hormuz`, `Black Sea`)
  6. **Sovereign Reshoring Reality Check (`2026–2035`)**: US CHIPS Act vs. EU Chips Act (ECA SR `12/2025`) vs. Japan METI/Rapidus/JASM vs. Korea `KRW 622T` Yongin vs. China Big Fund III (`CNY 344B`) — headline grants vs. real node-lag & packaging-lag timelines
  7. **Live SQLite Cross-Reconciliation** (`supply_chokepoints` x `data_centers` x `chip_supply`: `84.3%` US planned DC GW vs. `96.29%` TSMC `H100e` fabrication, `~95%+` Japan ABF, and `~45%+` China copper refining)
  8. **Steelmanned Counter-Evidence & Bidirectional Falsification Triggers** (Cape of Good Hope `+10–14d` zero-fab-halt resilience, 2022 Ukraine neon recycling/diversification, TSMC AZ N4 yield parity + Amkor Peoria 2028 + Micron US/JP HBM ramp, Rapidus 2nm upside, copper scrap/aluminum substitution, Taiwan LNG storage expansion `11 -> 14–24 days`)

#### [MODIFY] `data/synthesis/findings.jsonl`, `data/synthesis/mechanisms.yaml`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Finding #43** (`find-spof-air-maritime-asymmetry-taiwan-lng-cliff-and-reshoring-node-lag-2026`, `finding_kind: 'empirical_law'`, `rings: ['2', '3', '4']`, `paper_ids: ['paper_3', 'paper_4', 'paper_5', 'paper_8']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, linked to `mech-spof-geopolitics-vs-defense-floor`, `blk/geopolitical-chokepoint-shock`, `blk/energy-grid-zoning-ceilings`, and verified `P4.08` `source_ids`).
- Enrich `mech-spof-geopolitics-vs-defense-floor` in `data/synthesis/mechanisms.yaml` with `15/19` audited coverage, air-vs-maritime LNG cliff, reshoring node-lag metrics, and newly verified `source_ids`.
- Update `ATTRIBUTION.md` (USGS MCS 2026, ECA SR `12/2025`, US CHIPS/NIST, METI/Rapidus, MOTIE Yongin, EIA, UNCTAD, `FCX`/`BHP`/`LIN`/`INTC`/`AMKR`/Codelco/Jiangxi Copper/Air Liquide).
- Update `AGENTS.md` §6 with verified `P4.08` quirks (`4` additive chokepoint logistics fields, Pass `4u` transport/port/corridor rules, USGS MCS 2026 URLs, EIA WAF-403 honest `null` SHA, air-vs-maritime Taiwan LNG cliff, ECA SR `12/2025` `11.7%` projection).
- Mark **`P4.08` as `[x]`** in `ROADMAP.md` with `2026-12-26` date and concise verified empirical summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT COUNT(*) AS total_nodes, SUM(CASE WHEN last_audited_at IS NOT NULL THEN 1 ELSE 0 END) AS audited_nodes, SUM(CASE WHEN primary_transport_mode IS NOT NULL THEN 1 ELSE 0 END) AS transport_mapped FROM supply_chokepoints;"` *(MUST equal `19` / `15` / `19`!)*
   - `bun run query "SELECT primary_transport_mode, COUNT(*) AS n, GROUP_CONCAT(id, ', ') AS nodes FROM supply_chokepoints GROUP BY primary_transport_mode ORDER BY n DESC;"`
   - `bun run query "SELECT je.value AS corridor, COUNT(*) AS node_count, GROUP_CONCAT(sc.id, ', ') AS nodes FROM supply_chokepoints sc, json_each(sc.maritime_corridors) je GROUP BY je.value ORDER BY node_count DESC, je.value ASC;"`
   - `bun run query "SELECT id, name, org_type, country_iso2, sec_cik, founded_year FROM orgs WHERE id IN ('intel','amkor','rapidus','smic','cxmt','codelco','freeport-mcmoran','bhp','jiangxi-copper','air-liquide','linde') ORDER BY org_type, id;"` *(MUST return `11` rows!)*
   - `bun run query "SELECT country_iso2, COUNT(*) AS n_sites, ROUND(SUM(COALESCE(current_power_capacity_mw,0))/1000.0,3) AS cur_gw, ROUND(SUM(COALESCE(power_capacity_mw,0))/1000.0,3) AS plan_gw FROM data_centers GROUP BY country_iso2 ORDER BY plan_gw DESC;"`
   - `bun run search "Malacca"`, `bun run search "Rapidus"`, `bun run search "Antofagasta"`, `bun run search "CHIPS Act"`, `bun run search "Magdeburg"` *(verify FTS5 indexing across new `searchFields.body` fields).*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Extract exact copper/gas/foundry figures directly from cached USGS MCS 2026 PDFs and SEC EDGAR HTML (`FCX`, `BHP`, `LIN`, `INTC`, `AMKR`) and cross-check against `Codelco`/`Jiangxi Copper`/`Air Liquide` disclosures.
   - Cross-check EU Chips Act `20%` claim directly against ECA Special Report `12/2025` (`~9.8% -> ~11.7%`), US CHIPS awards against NIST/DOC milestones & `INTC`/`AMKR` filings, Japan Rapidus against METI/Rapidus releases, and China Big Fund III against `P4.04`'s `3.71%` domestic SMIC `H100e` share.
   - Stress-test steelmanned counter-evidence: Red Sea Cape rerouting (`+10–14d`), 2022 neon shock adaptation, TSMC AZ N4 yield parity + Amkor Peoria packaging, Rapidus `2nm` upside, copper scrap/aluminum substitution, and Taiwan LNG storage expansion (`11 -> 14–24 days`).

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Regression Tests**:
   - `bun test packages/schema/test/schema.test.ts packages/cli/test/pipeline.test.ts`
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0` across `typecheck`, `lint`, `test`, `validate`, `build:db`, `export:parquet`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.08): audit country geography, parks, maritime corridors & reshoring" --branch auto/phases-4-8 --mode implement --unit phase_4_step_08 --step P4.08 --json`
4. **Threaded Phase 4 Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 4 --step P4.08 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver via Gmail reply helper onto thread `1a2b099619d04fad`.
