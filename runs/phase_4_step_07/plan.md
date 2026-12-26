# Implementation Plan — `P4.07` (Company SPOF Audit — US Design/Interconnect, Quartz & Industrial Power Monopolies: `NVIDIA`, `Broadcom`, `EDA Triopoly`, `Optical`, `Spruce Pine`, `Gas Turbines`/`LPTs`/`Vertiv`)

## Goal Description
Conduct a forensic, primary-source company-level audit of the six remaining technology-design, ultra-pure quartz, optical-interconnect, and industrial power/cooling single-point-of-failure nodes in `data/geopolitics/supply-chokepoints.yaml` — **`spruce-pine-quartz`** (`Sibelco`, `The Quartz Corp`), **`us-eda-software`** (`Synopsys`, `Cadence Design Systems`, `Siemens EDA`), **`nvidia-broadcom-optical`** (`NVIDIA`, `Broadcom`, `Coherent`, `Lumentum`, `InnoLight`), **`heavy-duty-gas-turbines`** (`GE Vernova`, `Siemens Energy`, `Mitsubishi Heavy Industries`), **`grid-transformers`** (`Hitachi Energy`, `Siemens Energy`, `GE Vernova`, `HD Hyundai Electric`, `Nippon Steel`, `Cleveland-Cliffs`), and **`liquid-cooling-power-gear`** (`Vertiv`, `Schneider Electric`, `Eaton`, `Delta Electronics`) — preserving the **19-node DAG topology** (`7/19 → 13/19` audited), **55-table manifest**, and **`25` SQL views / `26` JSON exports**. Add `'industrial_supplier'` additively to `OrganizationSchema.org_type`, append `19` canonical SPOF organizations to `orgs.yaml` (`124 → 143`, `21` total `P4.07` incumbents, `8` newly wired SEC CIKs), append `20–26` deep-linked `metadata_only` `PrimarySource` rows anchored by direct SEC EDGAR `10-K`/`10-Q` extraction across all `10` US SEC-reporting incumbents, tighten `validator.ts` **Pass `4u`** to enforce all four non-null `low`/`high` bounds on audited nodes (+ negative assertions in `pipeline.test.ts` & `OrganizationSchema` test in `schema.test.ts`), author SQLite-anchored dossier `content/macro/spof-us-design-power-quartz.md`, append Paper VIII **Finding #42**, and enrich `mech-spof-geopolitics-vs-defense-floor`.

**`ROADMAP.md` Completion Gate**: Audit `NVIDIA` (CUDA/NVLink/InfiniBand), `Broadcom` (custom ASICs/switches), `Synopsys`/`Cadence`/`Siemens EDA`, `Coherent`/`Lumentum`/`InnoLight` (800G–1.6T optical transceivers), `Sibelco`/`The Quartz Corp` (Spruce Pine UHPQ crucibles), heavy-duty gas turbine triopoly (`GE Vernova`, `Siemens Energy`, `MHI`), `Hitachi Energy` LPT/GOES transformers, and `Vertiv`/`Schneider`/`Eaton`/`Delta` liquid cooling CDUs.

---

## Locked Decisions From `grill.md`
- **`P4.07-Q1` (19-Node DAG Preservation, 6-Node Scope & Composite Disaggregation)**: Keep `19`-node DAG (`pipeline.test.ts:46` = `19`), `SupplyChainChokepointSchema`, 55-table manifest, and `v_supply_chokepoints_dag` (`25` SQL views / `26` JSON exports) unchanged; audit all `6` `P4.07` nodes (`spruce-pine-quartz`, `us-eda-software`, `nvidia-broadcom-optical`, `heavy-duty-gas-turbines`, `grid-transformers`, `liquid-cooling-power-gear` → `13/19` audited); keep acyclic `upstream_dependency_ids` intact while explicitly disaggregating composite layers and non-AI corporate segments inside `annual_capacity_ceiling`, `sub_tier_dependencies`, `notes`, and the dossier.
- **`P4.07-Q2` (`OrganizationSchema` `org_type: 'industrial_supplier'` & 19-Org Registry Expansion)**: Add `'industrial_supplier'` additively to `OrganizationSchema.org_type` in `packages/schema/src/core.ts` (+ unit test in `packages/schema/test/schema.test.ts` and regenerated `dist/schemas/orgs.schema.json`), then append `19` canonical SPOF incumbents to `data/registries/orgs.yaml` (`124 → 143`, preserving all comments; keeping `nvidia` `CIK 0001045810` & `broadcom` `CIK 0001730168` → `21` total `P4.07` orgs, `8` newly wired SEC CIKs): `6` `chipmaker` + `13` `industrial_supplier`, verifying founding years & HQ domiciles in Tick 2 while keeping challengers (`marvell`, `arista`, `eoptolink`, `fabrinet`, `empyrean`, `bloom-energy`, `tosoh`, `howmet`) in the dossier.
- **`P4.07-Q3` (10-Company Direct SEC EDGAR Extraction, 7-Calendar/6-Currency Alignment & Segment Isolation)**: Append `20–26` deep-linked `metadata_only` `PrimarySource` rows (zero Grade-D bare-root `/`, zero `full_markdown_snapshot` on `All-Rights-Reserved` filings/IR), anchored by directly cached SEC EDGAR `10-K`/`10-Q` filings for all `10` SEC-reporting `P4.07` incumbents (`NVDA`, `AVGO`, `SNPS`, `CDNS`, `COHR`, `LITE`, `GEV`, `CLF`, `VRT`, `ETN`) plus verified deep non-SEC IR/statutory/hazard URLs (`Sibelco`, `The Quartz Corp`, `Siemens AG`/`Siemens EDA`, `Siemens Energy`, `MHI`, `Hitachi Energy`, `HD Hyundai Electric`, `Nippon Steel`, `Schneider Electric`, `Delta Electronics`, `InnoLight`, BIS EDA controls, DOE/Wood Mackenzie LPT/GOES & turbine queue reports). Cache live fetches under `.cache/raw/spof-us-design-power/2026-12-26/` (`<= 5–10 req/s` SEC `User-Agent`, real SHA-256 on `HTTP 200`, honest `null` on WAF-403/timeout, zero bypass). Enforce a `7`-calendar × `6`-currency Alignment & Segment-Boundary Table. Keep `corporate-financials.jsonl` untouched until `P4.12` XBRL ingestion.
- **`P4.07-Q4` (`low`/`mid`/`high` Bounds, Multi-Regime Disruption, Live `P4.03`/`P4.04` Join & Counter-Evidence)**: Calibrate explicit `low`/`mid`/`high` bounds across all `6` newly audited nodes (`spruce-pine-quartz`: `4/6/10 yr`, `6/12/24 mo`; `us-eda-software`: `5/7/12 yr`, `12/24/36 mo`; `nvidia-broadcom-optical`: `3/5/8 yr`, `12/24/36 mo`; `heavy-duty-gas-turbines`: `3/5/8 yr`, `12/24/36 mo`; `grid-transformers`: `3/4/7 yr`, `12/24/36 mo`; `liquid-cooling-power-gear`: `1/2/4 yr`, `6/12/18 mo`), pair `spruce-pine-quartz` with a 2-tier Hurricane Helene disruption model (`~0.5–1 mo` vs. `6–24 mo`), cross-reconcile live `P4.04` (`NVIDIA` `66.26%` `H100e` / `81.13%` spend vs. Broadcom-TPU + AWS-Trainium custom ASICs `24.55%` `H100e` / `9.07%` spend) and `P4.03` (`+33.217 GW`, `8/101` = `11.824 GW` `natural_gas`, resolving `0/101` `liquid_direct_to_chip` satellite visibility gap), audit steelmanned counter-evidence with bidirectional falsification triggers, append Paper VIII **Finding #42** (`find-us-design-quartz-power-chokepoint-funnel-and-asic-grid-divergence-2026`), and enrich `mech-spof-geopolitics-vs-defense-floor`.
- **`P4.07-Q5` (Mechanical Validator Tightening — Pass `4u` Bounds Floor + Schema Test)**: Keep `v_supply_chokepoints_dag` (`25` SQL views / `26` JSON exports) and `SupplyChainChokepointSchema` unchanged; tighten Pass `4u` in `packages/cli/src/validator.ts` inside `if (lastAuditedAt !== null)` to require non-null `lead_time_years_low`, `lead_time_years_high`, `halt_months_low`, and `halt_months_high`; assert all four errors on `p4u-no-source` in `packages/cli/test/pipeline.test.ts`; add an `OrganizationSchema` `industrial_supplier` test in `packages/schema/test/schema.test.ts`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **SPDX Snapshot Allowlist**: Proprietary SEC `10-K`/`10-Q` filings, European/Asian corporate IR reports, press releases, and market-research/news citations MUST use `storage_mode: 'metadata_only'` — NEVER `full_markdown_snapshot`.
  - **Zero Anti-Bot / Paywall Bypass**: Use descriptive `User-Agent` headers and `<= 5–10 req/s` for SEC EDGAR (`www.sec.gov/Archives/edgar/`). Record honest `content_sha256: null` on any `403`/`401`/timeout/Cloudflare host — zero bypass, zero synthetic SHAs.
  - **Non-Investment-Advice & Bidirectional Falsification**: Strictly academic industrial-concentration and physical infrastructure forensics; every chokepoint pairs confirming physics/IP/manufacturing barriers with quantitative steelmanned counter-evidence and falsification triggers.
- **Verified `P4.07` Upstream Quirks**:
  - **7 Incompatible Fiscal Year-Ends × 6 Currencies**: `Jan 25` (`NVDA` `US$`), `Mar 31` (`MHI` / `Nippon Steel` `¥`), `Jun 27–30` (`COHR` / `LITE` `US$`), `Sep 30` (`Siemens EDA` / `Siemens Energy` `€`), `Oct 31` (`SNPS` `US$`), `Nov 1` (`AVGO` `US$`), and `Dec 31` (`CDNS` / `GEV` / `CLF` / `VRT` / `ETN` `US$`; `Sibelco` / `Schneider Electric` `€`; `Hitachi Energy` `US$`/`CHF`; `HD Hyundai Electric` `KRW`; `Delta Electronics` `NT$`; `InnoLight` `CNY`; `The Quartz Corp` private JV `US$`/`€`).
  - **Legacy SEC Filenames & Legal Domiciles**: `COHR` (`CIK 0000820318`) retains legacy `iivi-*.htm` primary document filenames (from II-VI merger); `ETN` (`CIK 0001551182`) is legally domiciled in Ireland (`IE`) with US operational headquarters; `Sibelco` (`BE`) and `The Quartz Corp` (`NO`, `Imerys`/`Norsk Mineral` JV) are European-owned operators of the Spruce Pine, North Carolina mines.
  - **Non-AI Segment Mixing Hazards**: Isolate `Broadcom` `Semiconductor Solutions` (incl. custom AI XPUs & Tomahawk/Jericho Ethernet switches) from VMware `Infrastructure Software`; `Synopsys` post-`Ansys` FY25/FY26 M&A consolidation baseline; `GE Vernova` `Power`/`Electrification` from `Wind`; `Siemens Energy` `Gas Services`/`Grid Technologies` from `Siemens Gamesa` wind; `Eaton` `Electrical Americas`/`Global` from `Aerospace`/`Vehicle`; `Hitachi Energy` inside parent `Hitachi`.
  - **Epoch `P4.03` Cooling Visibility Artifact**: Live `data_centers` reports `0/101` `liquid_direct_to_chip` tags solely because satellite imagery sees *external heat rejection* (`30/101` sites: evaporative towers `20` / `7.795 GW`, air chillers `7` / `2.706 GW`, dry condensers) rather than indoor white-space rack CDUs.
- **YAML / Canonical Preservation**: Preserve all `# Layer` comments in `data/geopolitics/supply-chokepoints.yaml` and all existing comments/records in `data/registries/orgs.yaml` and `data/synthesis/mechanisms.yaml`. Keep `DATASET_MANIFEST.length === 55`, `supply_chokepoints === 19`, and `viewsWritten.length === 26`. Defer `corporate-financials.jsonl` strictly to `P4.12`.

---

## Proposed Changes

### Component 1 — Schema, Validator & Regression Tests (`packages/schema`, `packages/cli`)

#### [MODIFY] `packages/schema/src/core.ts`
- Add `'industrial_supplier'` to `OrganizationSchema.org_type` `z.enum([...])` (line ~27, alongside `'chipmaker'` and `'robotics_oem'`). Strictly additive; zero breaking changes.

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add a focused test verifying `OrganizationSchema` accepts `org_type: 'industrial_supplier'` (with `sec_cik` both populated and `null`) while preserving existing `org_type` enums.

#### [MODIFY] `packages/cli/src/validator.ts`
- Inside **Pass `4u`** (`if (lastAuditedAt !== null)` block, lines ~1688–1721), add four mechanical completeness checks requiring explicit uncertainty bounds on every audited SPOF node:
  1. `leadLow === null` → `pass: 'policy'`, `table: 'supply_chokepoints'`, message `audited node (last_audited_at="${lastAuditedAt}") requires non-null lead_time_years_low`.
  2. `leadHigh === null` → message `audited node (last_audited_at="${lastAuditedAt}") requires non-null lead_time_years_high`.
  3. `haltLow === null` → message `audited node (last_audited_at="${lastAuditedAt}") requires non-null halt_months_low`.
  4. `haltHigh === null` → message `audited node (last_audited_at="${lastAuditedAt}") requires non-null halt_months_high`.
- Confirm all `7/7` existing audited nodes (`P4.05`–`P4.06`) and all `6` newly audited `P4.07` nodes pass (`13/19` audited).

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Inside the existing `Pass 4u` negative test (lines `1761–1879`), add explicit assertions confirming `p4u-no-source` triggers all four new messages (`requires non-null lead_time_years_low`, `requires non-null lead_time_years_high`, `requires non-null halt_months_low`, `requires non-null halt_months_high`).
- Keep `expect(report.counts.supply_chokepoints).toBe(19)` and `expect(dbResult.viewsWritten.length).toBe(26)` intact.

---

### Component 2 — Canonical Organizations & Primary Sources (`data/registries/`, `data/observations/`)

#### [MODIFY] `data/registries/orgs.yaml`
- Append a commented `# Ring 3 — US Design/Interconnect, Quartz & Industrial Power/Cooling Monopolies (P4.07)` block (`124 → 143` orgs, verifying exact founding years, legal names & official URLs from corporate profiles in Tick 2; keeping existing `nvidia` `CIK 0001045810` & `broadcom` `CIK 0001730168`):
  - **`6` `chipmaker`**:
    - `synopsys` (`Synopsys, Inc.`, `US`, `sec_cik: "0000883241"`, `founded_year: 1986`, `https://www.synopsys.com`)
    - `cadence` (`Cadence Design Systems, Inc.`, `US`, `sec_cik: "0000813672"`, `founded_year: 1988`, `https://www.cadence.com`)
    - `siemens-eda` (`Siemens EDA (Siemens Digital Industries Software)`, `DE`, `sec_cik: null`, `founded_year: 1981` [verify Mentor Graphics / Siemens EDA convention in Tick 2], `https://eda.sw.siemens.com`)
    - `coherent` (`Coherent Corp.`, `US`, `sec_cik: "0000820318"`, `founded_year: 1971`, `https://www.coherent.com`)
    - `lumentum` (`Lumentum Holdings Inc.`, `US`, `sec_cik: "0001633978"`, `founded_year: 2015`, `https://www.lumentum.com`)
    - `innolight` (`Zhongji Innolight Co., Ltd.`, `CN`, `sec_cik: null`, `founded_year: 2005` [verify in Tick 2], `https://www.innolight.com`)
  - **`13` `industrial_supplier`**:
    - `sibelco` (`SCR-Sibelco NV`, `BE`, `sec_cik: null`, `founded_year: 1872`, `https://www.sibelco.com`)
    - `the-quartz-corp` (`The Quartz Corp`, `NO`, `sec_cik: null`, `founded_year: 2011` [verify in Tick 2], `https://www.thequartzcorp.com`)
    - `ge-vernova` (`GE Vernova Inc.`, `US`, `sec_cik: "0001996810"`, `founded_year: 2024` [verify spin-off vs. heritage convention], `https://www.gevernova.com`)
    - `siemens-energy` (`Siemens Energy AG`, `DE`, `sec_cik: null`, `founded_year: 2020`, `https://www.siemens-energy.com`)
    - `mitsubishi-heavy-industries` (`Mitsubishi Heavy Industries, Ltd.`, `JP`, `sec_cik: null`, `founded_year: 1884`, `https://www.mhi.com`)
    - `hitachi-energy` (`Hitachi Energy Ltd`, `CH`, `sec_cik: null`, `founded_year: 2020`, `https://www.hitachienergy.com`)
    - `hd-hyundai-electric` (`HD Hyundai Electric Co., Ltd.`, `KR`, `sec_cik: null`, `founded_year: 2017`, `https://www.hd-hyundaielectric.com`)
    - `nippon-steel` (`Nippon Steel Corporation`, `JP`, `sec_cik: null`, `founded_year: 1950`, `https://www.nipponsteel.com`)
    - `cleveland-cliffs` (`Cleveland-Cliffs Inc.`, `US`, `sec_cik: "0000764065"`, `founded_year: 1847`, `https://www.clevelandcliffs.com`)
    - `vertiv` (`Vertiv Holdings Co`, `US`, `sec_cik: "0001674101"`, `founded_year: 2016` [verify vs. Liebert heritage], `https://www.vertiv.com`)
    - `schneider-electric` (`Schneider Electric SE`, `FR`, `sec_cik: null`, `founded_year: 1836`, `https://www.se.com`)
    - `eaton` (`Eaton Corporation plc`, `IE`, `sec_cik: "0001551182"`, `founded_year: 1911`, `https://www.eaton.com`)
    - `delta-electronics` (`Delta Electronics, Inc.`, `TW`, `sec_cik: null`, `founded_year: 1971`, `https://www.deltaww.com`)

#### [MODIFY] `data/observations/sources.jsonl`
- Live-capture reachable URLs via `curl` / `fetch` (descriptive SEC `User-Agent`, `<= 5–10 req/s`, zero WAF bypass) into gitignored `.cache/raw/spof-us-design-power/2026-12-26/`, recording real SHA-256 on `HTTP 200` and honest `content_sha256: null` on WAF-403/timeout hosts.
- Append `20–26` verified deep-linked `metadata_only` `PrimarySource` rows (zero bare-root `/` URLs, zero `full_markdown_snapshot`):
  - **10 SEC EDGAR Filers (14–16 verified direct URLs)**:
    1. `src-nvidia-10k-fy2026`: `https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm` (`2026-02-25`)
    2. `src-nvidia-10q-q3-fy2027`: `https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm` (`2026-12-09`)
    3. `src-broadcom-10k-fy2026`: `https://www.sec.gov/Archives/edgar/data/1730168/000173016826000094/avgo-20261101.htm` (`2026-12-16`)
    4. `src-synopsys-10k-fy2026`: `https://www.sec.gov/Archives/edgar/data/883241/000088324126000027/snps-20261031.htm` (`2026-12-17`)
    5. `src-cadence-10k-fy2025`: `https://www.sec.gov/Archives/edgar/data/813672/000081367226000016/cdns-20251231.htm` (`2026-02-19`)
    6. `src-cadence-10q-q3-2026`: `https://www.sec.gov/Archives/edgar/data/813672/000081367226000121/cdns-20260930.htm` (`2026-10-28`)
    7. `src-coherent-10k-fy2026`: `https://www.sec.gov/Archives/edgar/data/820318/000082031826000020/iivi-20260630.htm` (`2026-08-14`)
    8. `src-coherent-10q-q1-fy2027`: `https://www.sec.gov/Archives/edgar/data/820318/000082031826000023/iivi-20260930.htm` (`2026-11-04`)
    9. `src-lumentum-10k-fy2026`: `https://www.sec.gov/Archives/edgar/data/1633978/000162828026057358/lite-20260627.htm` (`2026-08-17`)
    10. `src-lumentum-10q-q1-fy2027`: `https://www.sec.gov/Archives/edgar/data/1633978/000162828026069615/lite-20260926.htm` (`2026-11-03`)
    11. `src-ge-vernova-10k-fy2025`: `https://www.sec.gov/Archives/edgar/data/1996810/000199681026000015/gev-20251231.htm` (`2026-01-29`)
    12. `src-ge-vernova-10q-q3-2026`: `https://www.sec.gov/Archives/edgar/data/1996810/000199681026000163/gev-20260930.htm` (`2026-10-28`)
    13. `src-cleveland-cliffs-10k-fy2025`: `https://www.sec.gov/Archives/edgar/data/764065/000076406526000025/clf-20251231.htm` (`2026-02-09`)
    14. `src-cleveland-cliffs-10q-q3-2026`: `https://www.sec.gov/Archives/edgar/data/764065/000076406526000115/clf-20260930.htm` (`2026-10-20`)
    15. `src-vertiv-10k-fy2025`: `https://www.sec.gov/Archives/edgar/data/1674101/000167410126000008/vrt-20251231.htm` (`2026-02-13`)
    16. `src-vertiv-10q-q3-2026`: `https://www.sec.gov/Archives/edgar/data/1674101/000162828026067893/vrt-20260930.htm` (`2026-10-28`)
    17. `src-eaton-10k-fy2025`: `https://www.sec.gov/Archives/edgar/data/1551182/000155118226000007/etn-20251231.htm` (`2026-02-26`)
    18. `src-eaton-10q-q3-2026`: `https://www.sec.gov/Archives/edgar/data/1551182/000155118226000040/etn-20260930.htm` (`2026-11-03`)
    *(Trim optional intermediate `10-Q`s only if redundant to stay cleanly within `20–26` total `P4.07` sources — or include key `10-K` + latest `10-Q` alongside non-SEC docs!)*
  - **Non-SEC European / Asian / Statutory / Hazard Primary Sources (8–10 verified deep URLs)**:
    - `Sibelco` Spruce Pine / Hurricane Helene statement & FY2025 report
    - `The Quartz Corp` Spruce Pine recovery / operations disclosure
    - `Siemens AG` / `Siemens EDA` annual or segment disclosure
    - `Siemens Energy` FY2025/FY2026 Gas Services & Grid Technologies results
    - `Mitsubishi Heavy Industries (MHI)` GTCC gas-turbine order/backlog release
    - `Hitachi Energy` LPT / HVDC capacity & expansion announcement
    - `HD Hyundai Electric` / `Nippon Steel` GOES electrical steel disclosures
    - `Schneider Electric` / `Delta Electronics` data-center power & liquid-cooling disclosures
    - `Zhongji Innolight` annual/optical transceiver disclosure
    - `US BIS` EDA export-control / `DOE` or `Wood Mackenzie` LPT & gas-turbine queue report (as verified live in Tick 2)

---

### Component 3 — Canonical SPOF DAG Nodes, Dossier, Synthesis & Docs (`data/`, `content/`, Docs)

#### [MODIFY] `data/geopolitics/supply-chokepoints.yaml`
- Preserve all `# Layer` comments, all `19` node IDs, and all existing `upstream_dependency_ids` (zero cycles, zero regressions on `P4.05`–`P4.06` nodes). Enrich all **`6` `P4.07` nodes** (`7/19 → 13/19` audited, `last_audited_at: "2026-12-26"`):
  1. **`spruce-pine-quartz`**: `top_country_concentration_pct: 80` (`US` mine, `BE` `Sibelco` + `NO` `TQC`), `4 / 6 / 10 yr`, `6 / 12 / 24 mo`, 2-tier Helene (`~0.5–1 mo` vs. `6–24 mo` depleted-buffer), audited `annual_capacity_ceiling`, `key_sites`, `sub_tier_dependencies`, `primary_source_ids`.
  2. **`us-eda-software`**: `top_country_concentration_pct: 80` (`US` + US-EAR-controlled `Siemens EDA`; `>90%` sub-5nm), `5 / 7 / 12 yr`, `12 / 24 / 36 mo`, audited `SNPS` (post-`Ansys`) & `CDNS` FY25/FY26 metrics, BIS export controls, PDK coupling to TSMC/Samsung/Intel.
  3. **`nvidia-broadcom-optical`**: `top_country_concentration_pct: 85` (disaggregating US GPU/ASIC/InP design vs. China/SE Asia transceiver assembly `InnoLight`/`Coherent`/`Fabrinet`), `3 / 5 / 8 yr`, `12 / 24 / 36 mo`, audited `NVDA` Data Center/Networking + `ASC 280` concentration, `AVGO` `Semiconductor Solutions` vs. VMware, `COHR` & `LITE` datacom/InP laser metrics, live `P4.04` `66.26%` vs. `24.55%` ASIC split.
  4. **`heavy-duty-gas-turbines`**: `top_country_concentration_pct: 75` (explicitly noting allied H/J-class triopoly vs. US single-country share), `3 / 5 / 8 yr`, `12 / 24 / 36 mo`, audited `GEV` Power/Gas backlog/GW, `Siemens Energy` Gas Services, `MHI` GTCC orders, single-crystal nickel-superalloy blade investment casting (PCC/Howmet) & `2029–2030+` queues.
  5. **`grid-transformers`**: `top_country_concentration_pct: 45` (multi-country LPT OEMs vs. concentrated hi-B GOES steel incl. sole-US `Cleveland-Cliffs`), `3 / 4 / 7 yr`, `12 / 24 / 36 mo`, audited `Hitachi Energy`, `GEV` Electrification, `Siemens Energy` Grid Technologies, `HD Hyundai Electric`, `Nippon Steel`, `CLF`, `120–210+ wk` UHV lead times.
  6. **`liquid-cooling-power-gear`**: `top_country_concentration_pct: 60`, `1 / 2 / 4 yr`, `6 / 12 / 18 mo`, audited `VRT`, `ETN` Electrical vs. Aerospace/Vehicle, `Schneider Electric`, `Delta Electronics`, 120–600 kW Rubin-class CDUs/QDCs/MV switchgear, noting `P4.03` external-cooling vs. indoor CDU visibility gap.

#### [NEW] `content/macro/spof-us-design-power-quartz.md`
- Complete 8-section SQLite-anchored forensic dossier:
  1. **Executive Summary & 7-Calendar / 6-Currency Alignment + Segment-Boundary Table** (`21` companies, exact FYE, currency, AI-exposed vs. excluded segment, ownership/domicile notes).
  2. **Spruce Pine UHPQ Crucibles (`spruce-pine-quartz`) & Hurricane Helene Base Rate** (`Sibelco`/`TQC`, 3–6 mo crucible buffers, 2-tier weather vs. prolonged-loss model, upstream tie to `P4.06` Japanese wafers).
  3. **US EDA Triopoly (`us-eda-software`) + `Ansys` Consolidation & BIS Export Controls** (`SNPS`, `CDNS`, `Siemens EDA`, sub-5nm PDK lock-in, 2025 BIS China EDA licensing cycle, `Empyrean`/`OpenROAD` challengers).
  4. **Accelerators, Switching & Optical Interconnects (`nvidia-broadcom-optical`)**: `NVDA` CUDA/NVLink/InfiniBand & `ASC 280` customer concentration, `AVGO` custom AI XPUs & Ethernet switching (VMware excluded), `COHR`/`LITE`/`InnoLight` 800G–1.6T transceivers & InP/GaAs lasers + Thailand/Malaysia shifts.
  5. **Heavy-Duty Gas Turbine Triopoly (`heavy-duty-gas-turbines`)**: `GEV`, `Siemens Energy`, `MHI`, H/J-class slot backlogs (`2029–2030+`), single-crystal nickel-superalloy blades, live `P4.03` `11.824 GW` natural-gas campuses.
  6. **Large Power Transformers, HVDC & GOES Steel (`grid-transformers`)**: `Hitachi Energy`, `Siemens Energy`, `GEV`, `HD Hyundai Electric`, `Nippon Steel`, sole-US GOES producer `Cleveland-Cliffs`, `120–210+ wk` UHV lead times.
  7. **Liquid Cooling CDUs, High-Density Power & the `P4.03` Satellite-vs-White-Space Reconciliation (`liquid-cooling-power-gear`)**: `VRT`, `ETN`, `Schneider Electric`, `Delta Electronics`, Blackwell/Rubin 120–600 kW thermal transition, explaining `0/101` `liquid_direct_to_chip` in Epoch's external-only imagery.
  8. **Live `P4.03`/`P4.04` SQLite Cross-Reconciliation + Steelmanned Counter-Evidence & Bidirectional Falsification Triggers**: `NVIDIA` `66.26%` `H100e` (`81.13%` spend) vs. custom ASIC `24.55%` (`9.07%` spend) trapped in the shared EDA+TSMC+HBM+quartz funnel; Helene 2-week recovery + synthetic quartz; Empyrean/OpenROAD; Triton/UEC/CPO; aero-derivatives/Bloom SOFCs/BESS/nuclear/amorphous cores/OEM CapEx expansions; explicit bull-falsification & bear-confirmation thresholds.

#### [MODIFY] `data/synthesis/findings.jsonl`, `data/synthesis/mechanisms.yaml`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Finding #42** (`find-us-design-quartz-power-chokepoint-funnel-and-asic-grid-divergence-2026`, `finding_kind: 'empirical_law'`, `rings: ['2', '3', '4']`, `paper_ids: ['paper_3', 'paper_4', 'paper_5', 'paper_8']`, `evidence_tier: 'E4_EMPIRICAL_FORENSIC'`, linked to `mech-spof-geopolitics-vs-defense-floor`, `blk/geopolitical-chokepoint-shock`, `blk/energy-grid-zoning-ceilings`, and verified `P4.07`/`P4.03`/`P4.04` `source_ids`).
- Update `mech-spof-geopolitics-vs-defense-floor` in `data/synthesis/mechanisms.yaml` to append verified `P4.07` `source_ids` and incorporate `13/19` audited coverage, `NVIDIA` vs. ASIC divergence, and `P4.03` gas/cooling bottlenecks.
- Update `ATTRIBUTION.md` (all `10` SEC EDGAR filers + non-SEC European/Asian IR & DOE/Wood Mackenzie/BIS sources).
- Update `AGENTS.md` §6 with verified `P4.07` quirks (`industrial_supplier` org enum, Pass `4u` 4-bound requirement, 7 calendars × 6 currencies, `COHR` `iivi-*.htm`, `ETN` `IE` domicile, `Sibelco`/`TQC` EU ownership of US mines, non-AI segment boundaries, and `P4.03` `0/101` cooling visibility artifact).
- Mark **`P4.07` as `[x]`** in `ROADMAP.md` with `2026-12-26` date and concise verified empirical summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT id, upstream_count, downstream_dependents_count, top_country_concentration_pct, lead_time_years_low, lead_time_to_diversify_years, lead_time_years_high, halt_months_low, estimated_global_halt_months_if_failed, halt_months_high, audited_flag, primary_source_count, site_count, sub_tier_count FROM v_supply_chokepoints_dag ORDER BY audited_flag DESC, downstream_dependents_count DESC, id;"`
   - `bun run query "SELECT COUNT(*) AS total_nodes, SUM(CASE WHEN last_audited_at IS NOT NULL THEN 1 ELSE 0 END) AS audited_nodes FROM supply_chokepoints;"` *(MUST equal `19` / `13`!)*
   - `bun run query "SELECT id, name, org_type, country_iso2, sec_cik, founded_year FROM orgs WHERE id IN ('nvidia','broadcom','synopsys','cadence','siemens-eda','coherent','lumentum','innolight','sibelco','the-quartz-corp','ge-vernova','siemens-energy','mitsubishi-heavy-industries','hitachi-energy','hd-hyundai-electric','nippon-steel','cleveland-cliffs','vertiv','schneider-electric','eaton','delta-electronics') ORDER BY org_type, id;"` *(MUST return `21` rows!)*
   - `bun run query "SELECT vendor_org_id, ROUND(SUM(cumulative_h100_eq_millions),4) AS h100e_m, ROUND(SUM(cumulative_hardware_capex_usd_b),2) AS capex_b FROM chip_supply WHERE period_quarter='2026-Q2' GROUP BY vendor_org_id ORDER BY h100e_m DESC;"`
   - `bun run query "SELECT power_source_mix, COUNT(*) AS n, ROUND(SUM(power_capacity_mw)/1000.0,3) AS plan_fac_gw FROM data_centers GROUP BY power_source_mix ORDER BY plan_fac_gw DESC;"`
   - `bun run search "Spruce Pine"`, `bun run search "Vernova"`, `bun run search "Synopsys"`, `bun run search "Vertiv"` (verify FTS5 indexing across enriched nodes & orgs).
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Extract exact figures directly from cached SEC EDGAR HTML for all `10` filers and cross-check `NVDA` / `AVGO` revenue trajectories against live Epoch `P4.04` `chip_supply` (`2026-Q2`/`Q3`/`Q4`).
   - Cross-check `GEV` / `Siemens Energy` / `MHI` turbine backlogs and `Hitachi Energy` / `ETN` / `CLF` transformer/GOES disclosures against `P4.03`'s `+33.217 GW` incremental planned campus demand (`11.824 GW` disclosed natural gas).
   - Verify live HTTP statuses and honest `content_sha256` (`null` on WAF-403/timeout, zero bypass) for every newly added `PrimarySource`.
   - Stress-test steelmanned counter-evidence: Helene 2-week recovery + synthetic quartz, Empyrean/OpenROAD, `24.55%` custom ASIC share + PyTorch/Triton + UEC Ethernet + CPO/Thailand optics, aero-derivatives + Bloom SOFCs + BESS/solar + nuclear restarts + amorphous-metal cores + OEM CapEx expansions.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Regression Tests**:
   - `bun test packages/schema/test/schema.test.ts packages/cli/test/pipeline.test.ts`
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0` across `typecheck`, `lint`, `test`, `validate`, `build:db`, `export:parquet`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.07): audit US design/interconnect, quartz & industrial power monopolies" --branch auto/phases-4-8 --mode implement --unit phase_4_step_07 --step P4.07 --json`
4. **Threaded Phase 4 Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 4 --step P4.07 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver via Gmail reply helper onto thread `1a2b099619d04fad`.
