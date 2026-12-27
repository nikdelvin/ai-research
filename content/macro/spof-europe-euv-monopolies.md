# Company SPOF Audit: European EUV Lithography & Optical Monopolies (`ASML`, `Carl Zeiss SMT`, `TRUMPF` & `Cymer`)

- **Step / Ring**: `P4.05` · Ring 2 / Ring 3 (`Paper III` / `Paper IV` / `Paper V` — Physical Infrastructure & Geopolitical Chokepoints)
- **Audit Date**: `2026-12-26`
- **Canonical SQLite Surface**: `supply_chokepoints` (`19` total DAG nodes; `3` European EUV nodes audited with `last_audited_at = '2026-12-26'`), `v_supply_chokepoints_dag` (`25`th SQL view / `26` JSON exports), `orgs` (`asml`, `carl-zeiss-smt`, `trumpf`), `sources` (`+11` deep-linked `metadata_only` rows; **post-Wave-2 `2539a54`: `9/11` SHA-verified, `2` honest `null`-SHA WAF-403 hosts**), enforced by `validator.ts` Pass `4u`
- **Cross-Ring Links**: Paper VIII Finding #40 (`find-europe-euv-triopoly-capacity-ceiling-and-asymmetric-disruption-2026`), `mech-spof-geopolitics-vs-defense-floor`, `blk/geopolitical-chokepoint-shock`, `blk/energy-grid-zoning-ceilings`
- **Academic Scope Notice**: Strictly academic semiconductor supply-chain and industrial-concentration research anchored to audited public filings (`SEC EDGAR`, corporate annual reports) and live SQLite data (`P4.03`, `P4.04`); not investment advice.

---

## 1. Executive Summary & European EUV Triopoly Dependency Matrix

Every frontier AI accelerator fabricated below 5 nm relies on a single, indivisible European hardware chain spanning three legal entities and four core manufacturing hubs across the Netherlands, Germany, and the United States (wholly-owned `Cymer` in San Diego). Unlike competing foundry or memory layers where second-source challengers exist at lower share, **each European EUV tier operates at `100%` global single-company concentration** — and **`Carl Zeiss SMT` is legally tied to `ASML` as an unconsolidated Variable Interest Entity (VIE)** (`24.9%` equity stake, `€3,922.0M` balance-sheet carrying exposure, minimum adjusted FCF-floor prepayments, and Carl Zeiss AG-guaranteed long-term loans).

Across live SQLite (`dist/ai-research.sqlite`), **`v_supply_chokepoints_dag`** maps the three audited nodes (`asml-euv`, `zeiss-euv-mirrors`, `trumpf-lasertec-euv-subsystems`) alongside **`P4.04` global compute supply** (`95.05%` of complete `2026-Q2` `H100e` stock sits outside the China-market sub-ledger) and **`P4.03` satellite data centers** (`54.465 GW` planned facility power competing for `2027–2028` constrained EUV scanner output).

| DAG Node / Entity | Legal Org ID (Founded) | Primary Sites | Fiscal Year-End | Latest Audited / Reported Revenue | Upstream → Downstream | Diversify (`low / mid / high`) | Catastrophic Halt (`low / mid / high`) |
| :--- | :--- | :--- | :---: | :--- | :---: | :---: | :---: |
| **`asml-euv`** (`ASML Holding N.V.`) | `asml` (`1984`, `CIK 0000937966`) | Veldhoven & Eindhoven (NL), Berlin (DE), Wilton CT & San Diego CA (US), Linkou/Tainan (TW), Pyeongtaek (KR) | `Dec 31` | **CY2025**: `€32,667.3M` net sales (`€11,602.7M` EUV = `47.41%` of systems); **FY2026E**: `€44–45B` | `2 → 2` | `8 / 10 / 15 yr` | `24 / 48 / 60 mo` |
| **`zeiss-euv-mirrors`** (`Carl Zeiss SMT GmbH`) | `carl-zeiss-smt` (`2001`, DE) | Oberkochen (`~25,000 m²` expansion), Wetzlar, Roßdorf (DE) | `Sep 30` | **FY25/26**: `€6.144B` SMT segment (`+22%` YoY vs. `€5.055B` FY24/25; `€4,406.9M` ASML CY2025 purchases) | `0 → 1` | `10 / 12 / 18 yr` | `24 / 48 / 60 mo` |
| **`trumpf-lasertec-euv-subsystems`** (`TRUMPF SE + Co. KG`)* | `trumpf` (`1923`, DE) | Ditzingen & Schramberg (DE); Cymer: San Diego CA (US) & Pyeongtaek (KR) | `Jun 30` | **FY25/26**: `€791M` EUV laser field (`+9.2%` YoY vs. `€724M` FY24/25, `€943M` FY23/24) | `1 → 1` | `6 / 8 / 12 yr` | `18 / 36 / 48 mo` |
| **`Cymer`** *(wholly-owned ASML div., acq. 2013)* | inside `asml` | San Diego, CA (US); Pyeongtaek (`13,000 m²` ext. 2025, KR) | `Dec 31` | Consolidated inside ASML (`2025` Form 20-F) | inside `trumpf-lasertec-euv-subsystems` | — | — |
| **`ASML Berlin`** *(ex-Berliner Glas, acq. 2020)* | inside `asml` | Berlin, DE (`10` buildings, `53,000 m²`) | `Dec 31` | Consolidated inside ASML (`€257.1M` purchase, `2020`) | inside `asml-euv` | — | — |

*\*Composite Node Boundary (`P4.05-Q1`): `trumpf-lasertec-euv-subsystems` preserves the canonical 19-node DAG topology. `top_country_concentration_pct = 100` denotes 100% single-country concentration per constituent sub-monopoly. `P4.05` audits **`TRUMPF`** (CO₂ drive lasers, DE) and **`Cymer/ASML`** (LPP tin-droplet light source, US/KR); **`Lasertec`** (Yokohama, JP — actinic EUV photomask inspection) is deferred to `P4.06`.*

> **Fiscal-Calendar Alignment Caveat**: Never subtract `ASML` CY2025 Zeiss SMT purchases (`€4,406.9M`, year ended `Dec 31, 2025`) directly from `ZEISS Group` FY2025/26 SMT revenue (`€6.144B`, year ended `Sep 30, 2026`) or `TRUMPF` FY2025/26 EUV revenue (`€791M`, year ended `Jun 30, 2026`) without adjusting for **3- to 6-month fiscal offsets** plus Zeiss's non-ASML/DUV/service/mask-optics mix.

---

## 2. Company-by-Company Forensic Audit

### 2.1 `ASML Holding N.V.` (`Veldhoven, NL` · `CIK 0000937966`)

Extracted directly from the cached **FY 2025 Form 20-F** (`src-asml-20f-fy2025`, filed `2026-02-25`, SHA-256 `776a03bc9db1...`) and **Q3 2026 Form 6-K Exhibit 99.1** (`src-asml-q3-2026-results`, filed `2026-10-14`, SHA-256 `6d4417f7addd...`):

| Technology / Financial Line | CY2023 Units | CY2023 (`€M`) | CY2024 Units | CY2024 (`€M`) | CY2025 Units | CY2025 (`€M`) | CY2025 Implied ASP |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **EXE (`0.55 NA` High-NA EUV)** | `0` | `0.0` | `2` | `465.0` | **`4`** | **`1,156.9`** | **`€289.2M`** |
| **NXE (`0.33 NA` Low-NA EUV)** | `53` | `9,124.0` | `42` | `7,856.4` | **`44`** | **`10,445.8`** | **`€237.4M`** |
| **Total EUV (`EXE + NXE`)** | **`53`** | **`9,124.0`** | **`44`** | **`8,321.4`** | **`48`** | **`11,602.7`** | **`€241.7M`** |
| ArF Immersion (`ArFi`) | `125` | `9,017.4` | `129` | `9,667.0` | `131` | `10,311.4` | `€78.7M` |
| ArF Dry | `32` | `780.2` | `28` | `774.4` | `16` | `427.0` | `€26.7M` |
| KrF | `184` | `2,202.5` | `152` | `1,991.2` | `78` | `1,001.3` | `€12.8M` |
| I-line | `55` | `278.4` | `65` | `369.2` | `54` | `307.3` | `€5.7M` |
| Metrology & Inspection | `151` | `536.1` | `165` | `645.5` | `208` | `824.6` | `€4.0M` |
| **Total Net System Sales** | **`600`** | **`21,938.6`** | **`583`** | **`21,768.7`** | **`535`** | **`24,474.3`** | — |
| Net Service & Field Option Sales (`IBM`) | — | `5,619.9` | — | `6,494.2` | — | `8,193.0` | `25.1%` of total |
| **Total Net Sales** | — | **`27,558.5`** | — | **`28,262.9`** | — | **`32,667.3`** | **`+15.6%` YoY** |

- **Capacity Ceilings, Ramp & Demand Excess (`Q3 2026` 6-K + `2024` Investor Day 6-K)**:
  - **CY2025 Baseline**: Gross margin `52.8%`, R&D `€4,698.8M`, net income `€9.6B`, free cash flow `€11,027.3M`, year-end backlog `€38.8B`, `44,209` total FTEs (`43,520` payroll, `689` temporary; `>45,500` FTEs by Q3 2026). First full-spec **`TWINSCAN EXE:5200B`** shipped in April 2025 (`175 wph`, `+60%` productivity vs. `EXE:5000`); `SEMI S23` measurements in 2025 record `NXE:3800E` at `1.26 MW` (`230 wph`) and `EXE:5000A` at `1.37 MW` (`53 wph`).
  - **2026–2030 Horizon**: In Q3 2026 (`2026-10-14`), ASML posted record `€11,662M` net sales (`€3,289M` Installed Base Management, `57.5%` gross margin, `113` new + `8` used lithography units, `€4,960M` net income), guided Q4 2026 at `€14.2–15.2B` and **FY2026 at `€44–45B` (`~56%` gross margin)**. Management confirmed plans to **raise 2026 Low-NA EUV and DUV immersion capacity `+30%` in 2027**, is investigating **`>30%` additional expansion in 2028**, and explicitly stated: *"our supply as currently planned for both 2027 and 2028 will not fully meet the demand of our customers"* — with customers inquiring about **2029–2030** delivery slots. Long-term 2030 Investor Day (`src-asml-investor-day-2024`) scenarios span **`€44B–€60B`** revenue (`€22–32B` EUV, `€11–15B` non-EUV, `€11–13B` IBM; `56–60%` GM).
- **Subsidiary Concentration (`ASML Berlin` & `Wilton, CT`)**: `ASML Berlin GmbH` (ex-Berliner Glas, acquired Oct 30, 2020 for `€257.1M`; non-semiconductor medical/Swiss Optic/technical glass divested in 2021 for `€339.4M`) operates **`10` buildings / `53,000 m²`** producing electrostatic wafer clamps and optical modules. `Wilton, CT` hosts **`5` buildings** for alignment optics and wafer-stage mechatronics. New **Brainport Eindhoven (`BIC North`)** campus expansion is planned for late-decade capacity relief.

### 2.2 `Carl Zeiss SMT GmbH` (`Oberkochen / Wetzlar / Roßdorf, DE`)

- **Legal & Financial Lock-In (`FY 2025` Form 20-F Note 25 — Related Parties & VIEs)**: ASML discloses plainly that *"Carl Zeiss SMT GmbH is our single supplier, and we are their single customer, of optical columns for lithography systems."* Under the **2021 framework agreement** (`"two companies, one business"`), ASML holds a **`24.9%` equity stake** in `Carl Zeiss SMT Holding GmbH & Co. KG` (ultimate parent: `Carl Zeiss AG`, spin-off founded `2001`), classifying it as an **unconsolidated VIE**:
  - **Audited ASML purchases from Carl Zeiss SMT**: CY2023 **`€3,325.9M`** → CY2024 **`€3,946.5M`** → CY2025 **`€4,406.9M`** (`38.71%` of ASML's `€11,384.0M` cost of system sales; `13.49%` of total net sales; plus **`€22.5M`** High-NA R&D funding in CY2025 vs. `€45.1M` in CY2024 and `€67.6M` in CY2023).
  - **Balance-sheet exposure (Dec 31, 2025)**: **`€1,907.5M`** loans receivable (`10-year` terms, `3-year` grace period, **`0.01%–1%` capped interest**, parental guarantee from `Carl Zeiss AG`) + **`€1,191.9M`** advance payments (enforcing a **minimum adjusted free cash flow floor**) + **`€822.6M`** equity carrying value = **`€3,922.0M` total carrying exposure** (`€1,085.8M` accounts payable).
- **Scale & Single-Site Footprint**: ZEISS Group FY2025/26 (`src-zeiss-annual-report-fy2025-26`, ended `Sep 30, 2026`) posted **`€13.067B`** group revenue (`+10%` YoY) and **`€2.076B`** EBIT (`+34%`), anchored by **SMT segment revenue of `€6.144B` (`+22%` YoY vs. `€5.055B` FY24/25)** — expanding via `~25,000 m²` of new production area at **Oberkochen**, precision optics testing in **Wetzlar**, and R&D cleanroom capacity in **Roßdorf**. Multi-layer Mo/Si Bragg mirrors require sub-atomic flatness (`<0.1 mm` bump scaled across Germany), making diversification Lead Time the longest of the triopoly (`10 / 12 / 18 yr`).

### 2.3 `TRUMPF SE + Co. KG` (`Ditzingen / Schramberg, DE`) & `Cymer / ASML` (`San Diego, CA` / `Pyeongtaek, KR`)

- **`TRUMPF` (`trumpf`, founded `1923`; Wave 2 `2539a54` SHA-256 verified `452356308f4b...` via `content/sources/digests/trumpf-euv-lithography-fy2025-26.md`, lifting `P4.05` from `8→9` SHA-verified / `3→2` honest `null`-SHA WAF-403 hosts)**: Sole supplier of the **`30–40 kW+` CO₂ tin-plasma drive laser amplifiers** (`>450,000` individual parts, **`17–20+` metric tons** on next-generation high-energy units) manufactured across **Ditzingen** (integration) and **Schramberg** (`TRUMPF Laser SE`). EUV business-field revenue cycled **`€943M` (FY23/24) → `€724M` (FY24/25) → `€791M` (FY25/26, ended `Jun 30, 2026`, `+9.2%` YoY)** — roughly `12.9%` of ZEISS SMT's FY25/26 segment revenue, reflecting cyclical system deliveries and multi-year inventory buffering.
- **`Cymer` (wholly-owned ASML subsidiary, acquired `2013`)**: Operates in **San Diego, CA** (tin-droplet LPP `13.5 nm` EUV light-source R&D and assembly, firing `50,000` molten tin droplets/second struck by dual-pulse TRUMPF CO₂ lasers) and **Pyeongtaek, South Korea** (light-source manufacturing extended to **`13,000 m²` in 2025**, per Form 20-F). Note again that **`Lasertec`** (Yokohama, JP) inside the same composite DAG node is audited in `P4.06`.

---

## 3. Sub-Tier Dependency Web (`5,100` Suppliers)

Per ASML's FY2025 Form 20-F sustainability disclosures, ASML's supplier base totaled **`5,100` suppliers** in 2025 (vs. `5,150` in 2024): **`900` product-related suppliers generate `72%` of `€16.2B` total procurement spend** (`4,200` non-product-related = `28%`), concentrated heavily in **the Netherlands (`47%`)**, alongside North America (`12%`) and Asia (`7%`), with `1,450` / `700` regional supplier tiers highlighted in the report. Three upstream sub-tier bottlenecks govern the optical and laser layers:

1. **Ultra-Low-Expansion Mirror Blanks**: **`SCHOTT ZERODUR`** glass-ceramic (`Mainz, DE`, `src-subtier-schott-zerodur-euv`, HTTP 200 SHA-256 `268d9abe889a...`; `ZERODUR pico` engineered for picometer stability in lithography stages/optics) and **`Corning ULE` / `EXTREME ULE`** titania-silicate glass (`Canton, NY, US`; `corning.com` returned a 10-byte stub so no fake SHA was stored). Zero drop-in commodity substitutes meet EUV thermal-expansion tolerances.
2. **High-Power `10.6 μm` Infrared Optics (`TRUMPF` / `Cymer`)**: **`Coherent` (ex-II-VI)** chemical-vapor-deposition **Zinc Selenide (`ZnSe`)** lenses/windows and **synthetic diamond heat-spreader windows** withstand multi-tens-of-kilowatt CO₂ laser flux without thermal lensing.
3. **Tin-Plasma & Precision Mechatronics**: Ultra-pure molten tin droplet generators, high-voltage RF amplifiers, `ASML Berlin` electrostatic wafer clamps, and `Wilton, CT` alignment stages.

---

## 4. Three-Tier Asymmetric Disruption Model & Remote-Disablement Tether

Single-point `"48-month global fab halt"` headlines conflate three structurally distinct shock regimes. `P4.05` separates them explicitly using empirical precedents and `low / mid / high` uncertainty bounds stored in `supply-chokepoints.yaml`:

| Disruption Tier | Physical / Legal Trigger | Empirical Precedent / Source | Impact Channel | Recovery / Degradation Horizon |
| :--- | :--- | :--- | :--- | :---: |
| **Tier 1 — Localized Subcomponent Incident** | Fire, contamination, or single-line outage at a Tier-1/2 module site | **2022 `ASML Berlin` fire** (`src-asml-20f-fy2022-berlin-fire`, Item 3D; Jan 3, 2022 wafer-clamp plant incident) | Temporary parts bottleneck; managed via spares, expedited rebuild, and fab sequencing | **`1–6 mo`** mitigation (did **not** halt global operating fabs) |
| **Tier 2 — Catastrophic Hub Loss (New-Tool Freeze)** | Destruction/sabotage of **Veldhoven** final assembly, **Oberkochen/Wetzlar** Bragg mirror halls, or **Ditzingen/Schramberg** laser lines | `ASML` 20-F sole-supplier disclosure; `ZEISS` single-site halls (`lead_time_years`: `6–18 yr` diversify) | **Freezes incremental sub-5 nm / HBM capacity expansion**; *installed scanners keep running* until spares expire | **`18–60 mo`** new-tool halt (`zeiss`: `24/48/60`; `asml`: `24/48/60`; `trumpf`: `18/36/48`) |
| **Tier 3 — Installed-Base Spares, Consumables & Software Cutoff** | Export embargo, sanctions, or crisis remote lockout severing maintenance/updates/spares | **Bloomberg May 21, 2024** (`src-bloomberg-asml-remote-disable-2024`; honest `null` SHA on HTTP 403) | Degrades **active TSMC/Samsung/Intel wafer output** as collector mirrors, droplet consumables, and remote diagnostics fail | **`3–12 mo`** active-fleet output decay (faster if remote lockout triggered) |

> **Why Tier 3 Matters More Than Tier 2 for Immediate AI Shock**: ASML's `€8,193.0M` CY2025 Installed Base Management revenue (`25.1%` of total sales; `€3,289M` in Q3 2026 alone = `28.2%`!) measures ongoing physical dependence of every already-installed EUV scanner on continuous proprietary spares, software patches, and field service. A sudden geopolitical severance degrades active global frontier silicon output **years faster** than a construction freeze on new fabs.

---

## 5. Live SQLite Cross-Reconciliation With `P4.03` & `P4.04`

Joining `v_supply_chokepoints_dag` against live canonical `P4.03` and `P4.04` SQLite tables exposes how tightly Europe's single-site EUV triopoly binds global AI compute expansion:

| Metric (Live `dist/ai-research.sqlite`) | Non-China / Global EUV-Dependent | China-Market Sub-Ledger (`8` lines) | Total / Ratio |
| :--- | ---: | ---: | ---: |
| **`chip_supply` (`2026-Q2`, Complete `6/6` Panel)** — Cumulative Units | `22.4838M` (`85.43%`) | `3.8354M` (`14.57%`) | `26.3192M` |
| **`chip_supply` (`2026-Q2`, Complete `6/6` Panel)** — Cumulative `H100e` | **`30.0874M` (`95.05%`)** | **`1.5664M` (`4.95%`)** | **`31.6538M` (`2.94×` China density penalty)** |
| **`chip_supply` (Late-2026 Carried-Forward)** — Total Stock | — | — | `28.886M` units / **`39.247M H100e`** / `22.456 GW` TDP |
| **`v_datacenter_pipeline` (`P4.03`, `101` Satellite Campuses)** | — | — | `21.248 GW` active → **`54.465 GW` planned** (`+33.217 GW` unbuilt) |

- **Binding Physical Implication**: At CY2025 output (`48` EUV tools recognized, `~€242M` blended ASP), supplying the incremental silicon required by **`+33.217 GW` of unbuilt satellite-verified AI campuses** (`P4.03`) alongside `HBM3E/HBM4` DRAM lithography hits **simultaneous 2027–2028 EUV scanner scarcity** acknowledged directly by ASML's CEO in Q3 2026 (`src-asml-q3-2026-results`). Meanwhile, China's non-EUV silicon supply ledger (`4.95%` of `2026-Q2` `H100e` despite `14.57%` of units) quantifies the empirical cost of losing access to Veldhoven–Oberkochen–Ditzingen tools.

---

## 6. Steelmanned Counter-Evidence & Bidirectional Falsification Triggers

To avoid treating Europe's `100%` EUV monopoly as immutable law, we audit four steelmanned counter-mechanisms:

1. **China's Shenzhen 13.5 nm EUV Prototype (`src-reuters-china-euv-prototype-2025`, Dec 17, 2025; honest `null` SHA on HTTP 401)**: Reuters documented a classified, state-backed Shenzhen facility (involving `CIOMP`, former ASML engineers under security protocols, and secondary-market parts from older ASML/Nikon/Canon equipment) that **successfully generated `13.5 nm` EUV light** in early 2025. *Counter-weight*: The prototype spans roughly an entire factory floor (vs. bus-sized commercial ASML scanners), has produced **zero working chips**, and still lacks commercial Zeiss-grade Bragg optics, source uptime, and overlay yield (analysts project 2028–2030 earliest functional pilot).
2. **Canon `FPA-1200NZ2C` Nanoimprint Lithography (`src-canon-nil-fpa1200nz2c-2023`, `src-canon-nil-tie-delivery-2024`, both HTTP 200 verified)**: Direct mechanical stamping achieves `14 nm` minimum linewidth (`5 nm`-equivalent, roadmapped to `10 nm` / `2 nm`-equiv) without EUV plasma sources or mirrors, slashing energy consumption — with the first tool delivered to the **Texas Institute for Electronics (TIE)** on September 26, 2024. *Counter-weight*: Particle/defect density from direct wafer contact, overlay alignment, and reticle life currently confine NIL to 3D NAND and R&D niches rather than frontier AI logic.
3. **DUV SAQP Multi-Patterning & `Nikon` Packaging/DUV Pivot**: Domestic `ArFi` immersion multi-patterning (self-aligned quadruple patterning) sustains `7 nm`-class logic without EUV, demonstrated by Huawei Ascend `910B`/`910C` shipments in `P4.04`. *Counter-weight*: Multi-patterning compounds mask counts, yield loss, energy use, and cycle time — visible directly in the **`2.94×` China `H100e`/unit density penalty** (`P4.04`).
4. **Localized Disruption Resilience (`2022` Berlin Precedent)**: As noted in Tier 1 above, localized fires or component shocks inside ASML's `5,100`-supplier network have historically been absorbed inside `1–6 months`, falsifying alarmist claims that any single European factory incident instantly halts global AI compute.

### Bidirectional Falsification Triggers
- **Monopoly-Erosion (Bear on `asml-euv` Chokepoint Severity)**: A non-European EUV vendor ships **`>= 10` high-volume commercial sub-5 nm scanners/yr** (or China domestic silicon crosses **`> 15%` of global `H100e`**), **OR** Canon/peer NIL achieves **`< 10 defects/cm²` HVM sub-3 nm logic layers** before `2030`.
- **Structural-Lock Confirmation (Bull on Chokepoint Severity)**: `ASML` remains the sole commercial EUV/High-NA vendor through `2030` with 2027–2028 EUV lead times exceeding `24 months`, ZEISS SMT remains a `100%` unconsolidated single-site supplier (`>95%` revenue dependency), and any Tier 2/Tier 3 disruption event triggers `>= 15%` YoY frontier-node wafer-start contraction.
