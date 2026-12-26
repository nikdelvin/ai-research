# Company SPOF Audit: East-Asian Foundry, Substrate, Wafer/Photoresist, Actinic Inspection & HBM Monopolies (`TSMC`, `Ajinomoto`, `Shin-Etsu`/`SUMCO`/`JSR`/`TOK`/`Fujifilm`/`Lasertec`, `SK Hynix`/`Samsung`/`Micron`)

- **Step / Ring**: `P4.06` · Ring 2 / Ring 3 (`Paper III` / `Paper IV` / `Paper V` — Physical Infrastructure & Geopolitical Chokepoints)
- **Audit Date**: `2026-12-26`
- **Canonical SQLite Surface**: `supply_chokepoints` (`19` total DAG nodes; **`7/19` audited** with `last_audited_at = '2026-12-26'`, adding `4` East-Asian nodes + completing the deferred Japanese `Lasertec` half of `trumpf-lasertec-euv-subsystems` from [spof-europe-euv-monopolies.md](./spof-europe-euv-monopolies.md)), `v_supply_chokepoints_dag` (`25` SQL views / `26` JSON exports), `orgs` (`+13` canonical SPOF orgs → `124` total; `14` total East-Asian/memory orgs incl. `tsmc`), `sources` (`+18` deep-linked `metadata_only` rows: `14` HTTP-200 verified SHA-256 + `4` honest `null` on WAF-403/timeout/HTTP2-reset), enforced by tightened `validator.ts` Pass `4u`
- **Cross-Ring Links**: Paper VIII Finding #41 (`find-east-asia-foundry-substrate-chemical-hbm-chokepoint-coupling-2026`), `mech-spof-geopolitics-vs-defense-floor`, `blk/geopolitical-chokepoint-shock`, `blk/energy-grid-zoning-ceilings`
- **Academic Scope Notice**: Strictly academic semiconductor supply-chain and industrial-concentration forensics anchored to audited public filings (`SEC EDGAR`, corporate annual/quarterly reports) and live SQLite data (`P4.03`, `P4.04`, `P4.05`); not investment advice.

---

## 1. Executive Summary & Multi-Calendar / Multi-Currency Alignment Table

While Europe's EUV triopoly (`P4.05`) gates the **lithography tool ceiling**, East Asia holds the physical manufacturing execution layer across **five tightly coupled monopolies**: sub-5 nm logic + CoWoS 2.5D packaging (**`TSMC`**, Taiwan), insulating ABF polymer film & large-body FC-BGA substrates (**`Ajinomoto Fine-Techno`**, `Ibiden`, `Unimicron`, `Shinko Electric`), 300 mm prime silicon wafers (**`Shin-Etsu`**, `SUMCO`), leading-edge EUV photoresists (**`JSR`**, `TOK`, `Shin-Etsu`, `Fujifilm`), `100%` actinic EUV patterned mask inspection (**`Lasertec`**, Yokohama), and High-Bandwidth Memory vertical DRAM stacks (**`SK Hynix`**, `Samsung Electronics`, `Micron Technology`).

Two empirical discoveries dominate this `2026-12-26` audit:

1. **TSMC Fabricates `96.29%` of Global `2026-Q2` `H100e` Compute** (`30.4790M / 31.6538M H100e` in live SQLite `chip_supply`), exceeding `P4.05`'s `95.05%` non-China EUV share because China-compliant NVIDIA/AMD chips (`0.3916M H100e`) are also fabricated at TSMC — leaving only **`3.71%` (`1.1748M H100e`)** on domestic Chinese SMIC silicon.
2. **Historic 2026 AI Memory Super-Cycle & Margin Inversion**: Supply-constrained HBM3E/HBM4 pricing lifted all three memory incumbents to unprecedented operating margins in Q3–Q4 2026 — **Micron Q1 FY2027 Form 10-Q** (`86.7%` gross margin, `82.9%` operating margin on `$63.613B` quarterly revenue), **SK hynix 3Q26** (`~80%` OPM on `KRW 104.62T` revenue), and **Samsung Electronics 3Q26 DS** (`~72%` OPM on `KRW 147.1T` revenue, while Samsung's own mobile/DX division swung to a `-KRW 0.8T` loss squeezed by memory BOM inflation). Simultaneously, **HBM4's 2,048-bit logic base die pulls SK Hynix back into TSMC's Taiwan logic foundry**, sharpening cross-node coupling across Taiwan and South Korea.

### Multi-Calendar / Multi-Currency Alignment Table

> **Fiscal-Calendar Alignment Caveat**: Never sum or subtract revenues across companies below without adjusting for **four incompatible fiscal year-ends** (`Dec 31`, `Mar 31`, `Jun 30`, `~Aug 31/Sep 3`) and **four native currencies** (`NT$`, `¥`, `KRW`, `US$`), plus recent corporate delistings (`JSR` 2024, `Shinko Electric` 2025) and M&A transitions (`Mitsui Chemicals` → `JSR`, `Ajinomoto Fine-Techno` → parent).

| Entity (`orgs.yaml` ID) | Founded | Country | Fiscal Year-End | Currency | Latest Audited / Reported Period & Headline Metric | Key Structural / Governance Status |
| :--- | :---: | :---: | :---: | :---: | :--- | :--- |
| **`TSMC`** (`tsmc`, `CIK 0001046179`) | `1987` | `TW` | `Dec 31` | `NT$` (`US$` dual) | **FY2025 20-F**: `NT$3,809.05B` (`US$121.42B`), `59.9%` GM; **9M 2026 6-K**: `NT$3,898.73B` (`66.8%` GM); **Nov 2026 YTD**: `NT$5,047.52B` | Public (`TWSE`/`NYSE`); overseas fabs lagging N2/CoWoS |
| **`Ajinomoto`** (`ajinomoto`, incl. `AFT`) | `1909` | `JP` | `Mar 31` | `¥` | **FY2025 AFT** (ended `2026-03-31`): `¥98.38B` sales, `¥53.01B` OP (`53.9%` OPM), `¥37.55B` net profit | Absorption merger of `AFT` into parent eff. `Apr 1, 2027` |
| **`IBIDEN`** (`ibiden`) | `1912` | `JP` | `Mar 31` | `¥` | **FY2025** (ended `2026-03-31`): `¥416.2B` consolidated (`~68%` Electronics); `~¥500B` multi-year CapEx plan | Public (`TSE`); Ono/Gama FC-BGA expansions |
| **`Unimicron`** (`unimicron`) | `1990` | `TW` | `Dec 31` | `NT$` | **FY2025**: `NT$131.24B` (`+13.8%` YoY vs. `NT$115.4B` FY24) | Public (`TWSE`); Oct 2020 Taoyuan fire precedent |
| **`Shinko Electric`** (`shinko-electric`) | `1946` | `JP` | `Mar 31` | `¥` | **FY2025** (ended `2025-03-31`): `¥215.02B` (`+2.4%` YoY) | **Delisted June 2025** (JIC/DNP/Mitsui buyout) |
| **`Shin-Etsu Chemical`** (`shin-etsu`) | `1926` | `JP` | `Mar 31` | `¥` | **FY2026** (ended `2026-03-31`): `¥2,573.9B` total / `¥1,015.7B` Electronics Materials | Public (`TSE`); dual 300mm wafer + EUV resist leader |
| **`SUMCO`** (`sumco`) | `1999` | `JP` | `Dec 31` | `¥` | **FY2025** (ended `2025-12-31`): `¥409.6B` total | Public (`TSE`); pure-play 300mm wafer duopoly |
| **`JSR Corporation`** (`jsr`) | `1957` | `JP` | `Mar 31` | `¥` | Privatized `2024` (`~¥900B` JIC buyout); standalone quarterly filings ceased | **`¥1.84T` Mitsui Chemicals buyout** announced `Nov 9, 2026` (`DBJ ¥200B` pref.) |
| **`TOK`** (`tokyo-ohka-kogyo`) | `1940` | `JP` | `Dec 31` | `¥` | **FY2025** (ended `2025-12-31`): `¥237.03B` (`+17.9%` YoY), `¥47.39B` OP (`+43.2%` YoY) | Public (`TSE`); pure-play ArFi/EUV resist leader |
| **`FUJIFILM Holdings`** (`fujifilm`) | `1934` | `JP` | `Mar 31` | `¥` | **FY2025 Electronics** (ended `2026-03-31`): `¥456.2B` (`+11.9%` YoY), `¥100.9B` OP (`+34.4%` YoY) | Public (`TSE`); Hsinchu TW plant opening late 2026 |
| **`Lasertec`** (`lasertec`) | `1960` | `JP` | `Jun 30` | `¥` | **FY2025**: `¥251.48B` sales / `¥105.23B` orders; **FY2026**: `¥230.49B` sales / **`¥237.50B` orders** | Public (`TSE`); `100%` actinic EUV mask inspection |
| **`SK hynix`** (`sk-hynix`) | `1983` | `KR` | `Dec 31` | `KRW` | **FY2025**: `KRW 97.15T` (`49%` OPM); **3Q26**: **`KRW 104.62T` rev / `KRW 83.33T` OP (`~80%` OPM)** | Public (`KRX`); HBM4 TSMC base-die MOU; IN packaging `2029` |
| **`Samsung Electronics`** (`samsung-electronics`) | `1969` | `KR` | `Dec 31` | `KRW` | **3Q26 Consol.**: `KRW 195.3T` rev / `KRW 107.4T` OP (**DS**: `KRW 147.1T` / `KRW 106.5T`, `~72%` OPM) | Public (`KRX`); turnkey internal 4nm HBM4 base die |
| **`Micron Technology`** (`micron`, `CIK 0000723125`) | `1978` | `US` | `~Aug 31/Sep 3` | `US$` | **FY2026 10-K**: `$133.19B` (`80.7%` GM, `$84.97B` NI); **Q1 FY27 10-Q**: **`$63.61B` (`86.7%` GM, `$52.76B` OP)** | Public (`NASDAQ`); 52/53-week FY; CHIPS ID/NY + JP |

### Canonical DAG Summary (`v_supply_chokepoints_dag` — `5` Enriched Nodes, `7/19` Total Audited)

| DAG Node ID | Top-Country Conc. | Upstream → Downstream | Diversify (`low / mid / high`) | Halt (`low / mid / high`) | Sources | Sites | Sub-Tiers |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`tsmc-advanced-node`** *(new)* | `90%` (`TW`) | `5 → 1` | `5 / 7 / 12 yr` | `24 / 60 / 84 mo` | `4` | `7` | `5` |
| **`ajinomoto-abf-substrate`** *(new)* | `95%` (`JP/TW`) | `0 → 1` | `3 / 5 / 8 yr` | `12 / 24 / 36 mo` | `2` | `4` | `3` |
| **`japan-wafers-photoresists`** *(new)* | `85%` (`JP`) | `2 → 2` | `4 / 6 / 10 yr` | `9 / 18 / 30 mo` | `4` | `5` | `4` |
| **`hbm-memory`** *(new)* | `80%` (`KR`)* | `2 → 1` | `3 / 4 / 7 yr` | `12 / 24 / 36 mo` | `6` | `5` | `4` |
| **`trumpf-lasertec-euv-subsystems`** *(Lasertec completed)* | `100%` per sub | `1 → 1` | `6 / 8 / 12 yr` | `18 / 36 / 48 mo` | `4` | `5` | `3` |

*\*South Korea (`SK hynix` + `Samsung`) holds `~77–82%` mid-2026 combined HBM share vs. Micron `~18–23%` (with `43.1%` of Micron's FY26 long-lived assets also in Taiwan).*

---

## 2. `TSMC` Foundry & CoWoS Monopoly Audit (`tsmc-advanced-node`)

Extracted directly from cached **FY 2025 Form 20-F** (`src-tsmc-20f-fy2025`, filed `2026-04-16`, SHA-256 `3eba0502589b...`), **FY 2024 Form 20-F** (`src-tsmc-20f-fy2024`, SHA-256 `d276ab9e84f5...`), and **9M 2026 Form 6-K Exhibit 99.1** (`src-tsmc-q3-2026-6k`, filed `2026-11-13`, SHA-256 `b39feed404e8...`):

| Metric (`TSMC` Audited SEC 20-F / 6-K) | FY2023 | FY2024 | FY2025 | 9M 2026 (`6-K`) |
| :--- | ---: | ---: | ---: | ---: |
| **Net Revenue (`NT$M`)** | `2,161,736` | `2,894,308` | **`3,809,054`** (`US$121,423M`) | **`3,898,727`** (`+41.1%` YoY) |
| **Gross Margin (%)** | `54.4%` | `56.1%` | **`59.9%`** | **`66.8%`** (`Q3`: `66.4%`) |
| **Net Income Attributable to Parent (`NT$M`)** | `851,740` | `1,158,380` | **`1,697,604`** (`US$54,116M`, `44.6%` NM) | — |
| **12-Inch Eq. Wafer Shipments (k wafers)** | `12,002` | `12,910` | **`15,022`** (`>17M` annual capacity) | — |
| **Capital Expenditures (`NT$M`)** | `949,817` | `956,007` | **`1,272,411`** (`US$40,895M`) | `FY26E`: **`US$52–56B`** |
| **High Performance Computing (HPC) Share** | `43%` | `51%` | **`58%`** (`NT$2,192.9B`, `+48%` YoY) | — |
| **North America Revenue Share** | `68%` | `70%` | **`75%`** (`NT$2,875.3B`; China `9%`) | — |
| **Leading-Edge Wafer Share (`3nm / 5nm / 7nm`)** | `6% / 33% / 19%` (`58%`) | `18% / 34% / 17%` (`69%`) | **`24% / 36% / 14%` (`74%`)** | N2 ramp underway |

- **CoWoS 2.5D Packaging & Taiwan Concentration**: While wafer fabrication drove `~86%` of FY2025 revenue, **CoWoS** (Chip-on-Wafer-on-Substrate — `CoWoS-S` / `CoWoS-L`) remains the acute AI accelerator packaging choke: monthly capacity is scaling from **`~75–80k wpm`** exiting 2025 toward **`~120–140k+ wpm`** exiting 2026 (TrendForce), anchored by new Taiwanese facilities (`Chiayi AP7`, `Tainan AP8`, `Kaohsiung Fab 22 [2nm]`). By FY2025 headcount (**`90,557` FTEs**, `3.6%` PhD / `49.8%` Masters), **`78,207` (`86.4%`) reside in Taiwan** (`Hsinchu 33,507`, `Tainan 24,702`, `Taichung 8,830`, `Kaohsiung 4,756`, `Miaoli 3,985`, `Taoyuan 2,413`, `Taipei 14`) vs. `5,290` (`5.8%`) North America, `4,402` China, `2,447` Japan, `209` Europe, and `2` Korea.
- **Overseas Node & Packaging Lag**:
  - **Arizona `Fab 21` (`4.78M m²`)**: Backed by up to `$6.6B` U.S. CHIPS direct grants + `$5B` proposed loans. `N4` is live, `N3` targets `H2 2027`, and `N2+` follows later. To close the transpacific packaging round-trip, **TSMC and Amkor signed a 10-year Peoria, AZ advanced packaging & test agreement** (`2026-06-16`, `src-amkor-tsmc-arizona-packaging-2026`; honest `null` SHA on HTTP/2 reset), targeting HVM **`H1 2028`**.
  - **Japan `JASM Fab 23` (`476k m²`, Kumamoto)**: Mature/specialty `40/28/22/16/12 nm` live; Fab 2 under expansion.
  - **Germany `ESMC Fab 24` (`514k m²`, Dresden)**: Up to `€5B` EU Chips Act state aid (`Regulation (EU) 2023/1781`), automotive `28/22/16/12 nm` — zero frontier AI logic.
- **Three-Tier Disruption Model**:
  1. **Tier 1 — Seismic Event (`<0.25 mo`)**: During the **April 3, 2024 Hualien M7.4 earthquake**, base-isolation dampers and automated seismic lockdowns yielded **`>70%` overall tool recovery (`>80%` at Fab 18) within 10 hours** with **zero EUV damage** and `~NT$3B` net loss in Q2 2024 (`src-tsmc-20f-fy2024`).
  2. **Tier 2 — Localized Drought / Power / Quake Shock (`1–6 mo`)**: 2021 Taiwan drought water-trucking and the **January 2025 Taiwan earthquake** (`~NT$5.3B` net loss in Q1 2025, `src-tsmc-20f-fy2025`).
  3. **Tier 3 — Taiwan Strait Blockade / Kinetic / Hsinchu–Tainan Direct M7.5+ Rupture (`24 / 60 / 84 mo`)**: Freezes frontier AI logic, HBM4 base-die output, and CoWoS packaging globally; diversification requires **`5 / 7 / 12 yr`**.

---

## 3. Packaging Substrates (`ajinomoto-abf-substrate`)

Every high-power GPU, TPU, and server CPU rests on multi-layer Flip-Chip BGA (FC-BGA) substrates built with **`Ajinomoto Build-up Film (ABF)`** polymer insulation:

- **Polymer Film Layer (`~95%+` Single-Company Monopoly)**: Wholly-owned **`Ajinomoto Fine-Techno Co., Inc. (AFT)`** (`Kawasaki` / `Gunma, JP`) generated **`¥98,383M` standalone sales**, **`¥53,012M` operating profit (`53.9%` OPM)**, and `¥37,553M` net profit in FY2025 (ended `2026-03-31`) — textbook monopoly rent extraction on a low-percentage-of-BOM dielectric film. On `November 26, 2026`, parent `Ajinomoto Co., Inc.` finalized an **absorption-type merger of `AFT` effective `April 1, 2027`** (`src-ajinomoto-aft-merger-2026`; WAF-403 honest `null` SHA), pulling ABF directly into parent operations.
- **FC-BGA Substrate Tier**:
  - **`IBIDEN`** (`Ogaki / Ono / Gama, Gifu, JP`): `¥416.2B` consolidated FY2025 sales (ended `2026-03-31`, `~68%` Electronics), executing a **`~¥500B` multi-year Electronics CapEx plan** through FY2027.
  - **`Unimicron`** (`Taoyuan / Hsinchu, TW`): `NT$131.24B` FY2025 revenue (`+13.8%` YoY). Its **October 2020 Taoyuan fire** remains the empirical base rate for localized substrate shocks (`12–36 mo` tight-supply tail across AI/CPU packages).
  - **`Shinko Electric Industries`** (`Nagano, JP`): `¥215.02B` FY2025 sales (ended `2025-03-31`). Completed **`JIC`-led tender offer** (with `DNP` and `Mitsui Chemicals`, `src-shinko-electric-jic-buyout-2025`, SHA-256 `614ebb483a44...`) and **delisted from TSE Prime in June 2025** to pursue long-horizon CapEx outside quarterly equity pressure.

---

## 4. Japan's Wafer, Photoresist & Actinic Inspection Chokepoints (`japan-wafers-photoresists` + `Lasertec`)

Combining `300mm` wafers, EUV photoresists, and actinic mask inspection under a single headline percentage obscures three sharply different concentration ratios:

1. **300 mm Silicon Wafers (`~45–55%` Global Share; Higher in `<3 nm` Epi)**: **`Shin-Etsu Chemical`** (`FY2026` ended `2026-03-31`: `¥2,573.9B` total, `¥1,015.7B` Electronics Materials; `src-shinetsu-fy2026-results`, SHA-256 `45da8c31b36b...`) + **`SUMCO`** (`FY2025` ended `2025-12-31`: `¥409.6B`; `src-sumco-financial-highlights-2026`). Upstream dependence on `Spruce Pine` UHPQ quartz crucibles (`P4.07`) ties Japan's wafer fabs directly to North Carolina flooding risk.
2. **Leading-Edge EUV Photoresists & Ultra-Pure Etchants (`~80–90%` Global Share)**: **`TOK`** (`FY2025` ended `2025-12-31`: `¥237.03B` sales, `¥47.39B` OP; `src-tok-fy2026-results-release`), **`JSR Corporation`**, **`Shin-Etsu`**, and **`FUJIFILM Holdings`** (`FY2025` Electronics: `¥456.2B` sales, `¥100.9B` OP; opening Hsinchu, TW site late 2026). Japan previously weaponized these materials during the **2019 Japan–South Korea export-control dispute** (ultra-pure HF, photoresists, fluorinated polyimides).
   - **Record `2026` Consolidation (`JIC` → `Mitsui Chemicals`)**: Following JIC's `~¥900B` privatization of `JSR` in 2024, **`Mitsui Chemicals` resolved on `November 9, 2026` to acquire `100%` of `JSR` for `¥1.84T` enterprise value (`~$11.6B`; `DBJ ¥200B` preferred equity; expected close `H2 FY2027`)** — the largest chemical M&A in Japanese history, combining Mitsui EUV pellicles with JSR CAR/MOR photoresists (`src-mitsui-chemicals-jsr-acquisition-2026`, SHA-256 `966318369b77...`).
3. **Actinic EUV Patterned Mask Inspection — Closing `P4.05`'s `Lasertec` Deferral (`trumpf-lasertec-euv-subsystems`)**: **`Lasertec Corporation`** (`Yokohama, Kanagawa, JP`, HQ & Innovation Park; FY ends `Jun 30`) holds a **`100%` global monopoly** on commercial actinic (`13.5 nm`) EUV patterned photomask inspection powered by its proprietary **`URASHIMA`** high-brightness EUV light source (`src-lasertec-company-profile-2026`, `src-lasertec-actis-a300-2026`). FY2025 sales reached `¥251,477M` (OP `¥122,843M`, orders `¥105,226M`), dipping temporarily to FY2026 sales `¥230,485M` (`-8.3%` YoY, OP `¥105,259M`) while **FY2026 orders rebounded `+125.7%` to `¥237,504M`** on High-NA anamorphic **`ACTIS A300`** and `3×`-throughput wafer-fab incoming inspection **`ACTIS A200HiT`** demand. *DAG Boundary Note*: `Lasertec` inspects masks directly at `tsmc-advanced-node` and `hbm-memory` fabs/mask shops rather than inside ASML's Veldhoven scanner assembly; keeping the composite node preserves our canonical 19-node acyclic topology.

---

## 5. HBM3E / HBM4 Triopoly (`hbm-memory`) & the HBM4 ↔ TSMC Coupling

The three-firm HBM market delivered the sharpest earnings shock in modern semiconductor history during `2026`:

- **`Micron Technology` (`CIK 0000723125`, Audited `SEC 10-K`/`10-Q`)**:
  - **FY2026 (`ended 2026-09-03`, `src-micron-10k-fy2026`)**: Revenue surged **`3.56×` YoY** from `$37,378M` (`FY25`) to **`$133,188M`** (`DRAM $100,679M`, `NAND $31,785M`), **`80.7%` gross margin** (`$107,504M`), **`$99,340M` operating income**, **`$84,969M` net income**, **`$30,712M` CapEx** (`$3,316M` government incentives), `~61,000` FTEs. Long-lived assets (`$64,031M` PP&E + ROU) concentrate **`43.1%` in Taiwan (`$27,613M`)**, `22.6%` US (`$14,463M`), `19.3%` Singapore (`$12,345M`), and `11.3%` Japan (`$7,247M`).
  - **Q1 FY2027 (`ended 2026-12-03`, `src-micron-10q-q1-fy2027`)**: **`$63,613M` revenue in a single quarter (`4.66×` YoY vs. `$13,643M`)**, **`$55,165M` gross margin (`86.7%`!)**, **`$52,763M` operating income (`82.9%`!)**, `$47,211M` net income, `$13,210M` quarterly CapEx, and **zero customers `>= 10%` of revenue** (vs. one `17%` customer in Q1 FY26). Volume `HBM3E 12H` shipments are now joined by `1-beta` **`HBM4 36GB 12H`** production and `48GB 16H` sampling.
  - **Reshoring Footprint**: Up to `$6.1B` U.S. CHIPS direct funding (`Boise, ID` 2 fabs + `Clay, NY` 2 fabs) + up to **`¥536B` (`~$3.4B`) remaining Japanese subsidy** for `Hiroshima` EUV DRAM modernization.
- **`SK hynix` (`KRX`)**: FY2025 hit `KRW 97.15T` revenue / `KRW 47.21T` OP (`49%` OPM); **3Q26** surged `+328%` YoY to **`KRW 104.62T` revenue / `KRW 83.33T` OP (`~80%` OPM)** on `HBM4` mass-production ramp (`src-sk-hynix-q3-2026-results`). Broke ground on its `$4B+` **West Lafayette, IN** packaging facility on `August 27, 2026` (`$458M` CHIPS package; HBM4E HVM targeted `H2 2029`).
- **`Samsung Electronics` (`KRX`)**: **3Q26** posted **`KRW 195.3T` consolidated revenue / `KRW 107.4T` OP** — the first tech firm to exceed `KRW 100T` in quarterly OP — driven by **DS division `KRW 147.1T` revenue / `KRW 106.5T` OP (`~72%` OPM)** as `HBM4` scaled, *while its own DX mobile/networks unit swung to a `-KRW 0.8T` loss squeezed by memory BOM inflation* (`src-samsung-q3-2026-results`; timeout honest `null` SHA).
- **Mid-2026 HBM Share Convergence & the HBM4 ↔ TSMC Coupling**: Market trackers (`src-counterpoint-dram-hbm-share-2026`, Cloudflare WAF-403 honest `null` SHA) show `SK hynix` shifting from `~44–50%` early-2026 toward `~32–37%` as `Samsung` recovers toward `~33–40%` and `Micron` holds `~18–23%`. Crucially, **HBM4's 2,048-bit logic base die breaks memory–logic isolation**: under its **April 19, 2024 MOU (`src-sk-hynix-hbm4-tsmc-mou-2024`, SHA-256 `b3fe5479eddb...`)**, `SK hynix` outsources HBM4 base dies to **`TSMC` advanced logic nodes**, pulling South Korean memory supply straight into the Taiwan Strait chokepoint (`Samsung` mitigates internally via turnkey `4 nm` base-die foundry).

---

## 6. Live SQLite Cross-Reconciliation With `P4.03`, `P4.04` & `P4.05`

Querying `chip_supply` (`2026-Q2`, complete 6-vendor panel, `28` rows) and `v_datacenter_pipeline` (`101` satellite campuses) directly inside `dist/ai-research.sqlite`:

| Vendor (`chip_supply` `2026-Q2`) | Market | Cumulative `H100e` (M) | Share of Global `H100e` | Primary Foundry Node Dependency |
| :--- | :---: | ---: | ---: | :--- |
| **`nvidia`** | Non-China | `20.5937` | `65.06%` | `TSMC` `<5 nm` + `CoWoS` + `HBM3E/HBM4` |
| **`alphabet`** | Non-China | `6.2411` | `19.72%` | `TSMC` `<5 nm` + `CoWoS` + `HBM` |
| **`amd`** | Non-China | `1.7213` | `5.44%` | `TSMC` `<5 nm` + `CoWoS` + `HBM3E` |
| **`amazon`** | Non-China | `1.5313` | `4.84%` | `TSMC` `<5 nm` + `CoWoS` + `HBM` |
| **`nvidia` + `amd`** (`0.3811 + 0.0105`) | China-Compliant | `0.3916` | `1.24%` | **`TSMC`** (export-capped dies) |
| **Total `TSMC`-Fabricated Compute** | **Global** | **`30.4790`** | **`96.29%`** | **Taiwan Strait SPOF (`+1.24 pp` above `P4.05`'s `95.05%`!)** |
| **`huawei` + `cambricon`** (`1.1151 + 0.0597`) | Domestic China | `1.1748` | `3.71%` | `SMIC` DUV SAQP (`2.94×` density penalty) |
| **Global Total (`2026-Q2` Complete Panel)** | **Global** | **`31.6538`** | **`100.00%`** | Competes for `P4.03`: `21.248` → **`54.465 GW`** (`+33.217 GW` unbuilt) |

---

## 7. Steelmanned Counter-Evidence & Bidirectional Falsification Triggers

1. **Overseas TSMC + Amkor Reshoring**: `Fab 21` AZ (`N4` live, `N3 H2 2027`), **Amkor Peoria 10-year packaging pact (`H1 2028`)**, `JASM` Kumamoto, and `ESMC` Dresden gradually reduce single-island mature/N4 exposure. *Limit*: Taiwan retains `86.4%` of TSMC headcount, `N2/A16` lead nodes, and bulk `CoWoS-L` capacity through at least `2028–2030`.
2. **Foundry & Packaging Challengers (`Intel 18A/14A` + `EMIB`, `Samsung SF2`, `Rapidus 2 nm`)**: `Intel EMIB/EMIB-T` has begun capturing overflow AI ASIC packaging wins, `Samsung` offers turnkey `HBM4 + 4 nm` base die, and Japan's `Rapidus` targets `2 nm` GAA pilot lines in Hokkaido. *Limit*: External HVM frontier AI logic yields remain unproven at TSMC scale.
3. **Glass-Core Substrates vs. `ABF` & Chinese `CXMT` DRAM**: Glass-core/TGV substrates promise lower warpage beyond organic ABF ceilings, and `CXMT` holds `~9%` of global general DRAM revenue. *Limit*: Glass-core remains pre-HVM in 2026, and export controls keep `CXMT` locked out of leading-edge EUV HBM4 stacks.
4. **Seismic & Operational Resilience (`Hualien 2024` Precedent)**: `>70–80%` tool recovery in `10 hours` during a `M7.4` earthquake falsifies claims that routine Taiwanese seismicity shuts down global AI supply for months.
5. **Memory Diversification & Multi-Vendor Base Dies**: `Micron`'s Boise/Clay (`$6.1B` CHIPS) and Hiroshima (`¥536B`) buildouts plus `SK hynix`'s West Lafayette, IN packaging site (`H2 2029`) and reported `HBM4E` foundry-diversification studies soften long-term concentration after `2028`.

### Bidirectional Falsification Triggers
- **Chokepoint-Erosion (Bear on East-Asian SPOF Severity)**: Non-Taiwan `<5 nm` logic + local `CoWoS`-class packaging exceeds **`>= 25%` of frontier AI accelerator output** (or `TSMC`'s share of global `H100e` falls **`< 80%`**), **OR** glass-core/non-ABF polymer substitutes displace **`>= 15%` of GPU/TPU package area**, **OR** `CXMT`/non-Korean-non-Micron fabs ship **`>= 10%` of HBM4/HBM4E bit supply** before `2031`.
- **Structural-Lock Confirmation (Bull on Chokepoint Severity)**: `TSMC` maintains **`>= 88%` of global `H100e`** through `2029` while overseas fabs remain `>= 1` node behind Taiwan, `Ajinomoto` ABF sustains `>40%` operating margin, `Lasertec` remains sole commercial actinic EUV mask-inspection vendor, and `HBM` gross margins exceed `55%` across two consecutive annual cycles.
