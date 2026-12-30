# Country-by-Country Geographic Placement, Industrial Parks, Maritime Corridors & Reshoring Audit (`P4.08`)

- **Step / Ring**: `P4.08` · Ring 2 / Ring 3 (`Paper III` / `Paper IV` / `Paper V` — Physical Infrastructure & Geopolitical Chokepoints)
- **Audit Date**: `2026-12-26`
- **Canonical SQLite Surface**: `supply_chokepoints` (**`19` DAG nodes**; **`15/19` audited** at `P4.08` with `last_audited_at = '2026-12-26'`, **`19/19` current audited** post-`P4.10`/`P5.03`, **`19/19` transport/corridor/reshoring-mapped**; at `P4.08`, `freshwater-arid-hubs` was deferred to `P4.10` and `3` Ring 2B robotics nodes to `P5.03`), `v_supply_chokepoints_dag` (`25` SQL views / `26` JSON exports; `5` additive logistics/count columns), `orgs` (`+11` canonical orgs → **`154` total**, `5` newly wired SEC CIKs), `sources` (`+22` deep-linked `metadata_only` rows → **`1,333` at `P4.08`**; **`2,932` current `100%` local `.md`**: `19` live `HTTP 200` SHA-256-verified primary docs incl. `5` USGS MCS 2026 PDFs, `8` SEC EDGAR filings, ECA SR `12/2025` PDF, EIA Taiwan/Chokepoints HTML, NIST TSMC, Rapidus & Big Fund summary + `3` honest `null`-SHA WAF-403 hosts), `43,946` canonical rows at `P4.08` (`83,279` current), enforced by tightened `validator.ts` Pass `4u`
- **Cross-Ring Links**: Paper X Finding #43 (`find-spof-air-maritime-asymmetry-taiwan-lng-cliff-and-reshoring-node-lag-2026`), `mech-spof-geopolitics-vs-defense-floor`, `blk/geopolitical-chokepoint-shock`, `blk/energy-grid-zoning-ceilings`, [spof-europe-euv-monopolies.md](./spof-europe-euv-monopolies.md), [spof-east-asia-silicon-hbm.md](./spof-east-asia-silicon-hbm.md), [spof-us-design-power-quartz.md](./spof-us-design-power-quartz.md)
- **Academic Scope Notice**: Strictly academic economic-geography, logistics, mineral-supply, and industrial-policy forensics anchored to public filings (`SEC EDGAR`), government statistical releases (`USGS`, `EIA`, `NIST`, `ECA`), and live SQLite data; not investment advice.

---

## 1. Executive Summary & 19-Node × 8-Geography Master Placement Matrix

While `P4.05`–`P4.07` established company-level monopoly bounds across `13/19` DAG nodes, **geographic vulnerability is determined by co-located science parks, air-vs.-sea transport physics, imported energy storage clocks, and the gap between headline subsidy announcements and qualified leading-edge nodes**. Completing full mineral audits of `copper-supply` and `gallium-germanium` (`13/19 → 15/19` audited) and mapping all `19/19` nodes across **Taiwan, Netherlands, Germany, Japan, South Korea, USA, China, and Chile/Peru** exposes three structural laws:

1. **Air-Freight Silicon vs. Taiwan's Maritime Energy Cliff**: Leading-edge wafers, EUV scanners (`3 × Boeing 747` freighters), HBM stacks, photoresists, and optical transceivers move predominantly by **air freight (`9/19` nodes)** — explaining why the 2023–2026 Red Sea/Suez crisis (which cut Suez oil/SUMED flows **`-44%`** from `8.8 → 4.9 million b/d` and Bab el-Mandeb **`-55%`** from `9.3 → 4.2 million b/d` by `1H25`, per U.S. EIA) caused **zero AI fab halts**. Maritime interdiction threatens frontier silicon primarily via **energy** and **heavy bulk inputs**: Taiwan imported **`>94%`** of its energy in `2024`, retired its last operating nuclear reactor in `2025`, and holds just **`10–11 days` of land-based LNG storage** (`1,013 Bcf/yr` across `3` terminals — U.S. EIA Apr 2, 2026).
2. **Mining vs. Refining Split & US Critical Mineral Reclassification**: In `copper-supply`, mining is anchored in **Chile (`5,300 kt`, `23.0%`)**, DRC (`3,200 kt`, `13.9%`), and **Peru (`2,700 kt`, `11.7%`)**, whereas refining sits inside **China (`14,000 kt`, `48.3%` in `2025e`, up from `44.9%` in `2024`)**. On **November 7, 2025**, USGS formally added copper to the U.S. Final Critical Minerals List (`90 FR 50494`) as U.S. net import reliance jumped `45% → 57%`. In `gallium-germanium`, China holds **`~99%`** of primary gallium (`900,000 kg`; zero U.S. primary since `1987`), driving germanium's EU annual average price **`2.06×`** (`$1,991 → $4,100/kg`, peaking `$5,380/kg` in Oct 2025) under export controls.
3. **Real vs. Headline Reshoring Lag (`2026–2035`)**: Sovereign subsidy envelopes systematically overstate near-term `<5 nm` autonomy. **EU Chips Act** (`€86B` headline / only **`~€4.5B`** EC-managed) is **"very unlikely"** to hit its `20%` 2030 target — **ECA Special Report `12/2025` projects `11.7%`** (`Intel Magdeburg` formally **discontinued** in Intel's FY25 10-K; `ESMC Dresden` builds `28–12 nm` only = **`0%` EU `<5 nm` AI logic**). **U.S. CHIPS Act** delivers `TSMC AZ` Fab 21 (`N4` live, `N3` H2 2027) and `Amkor Peoria` packaging (`$407M`, `$0` drawn as of Q3 2026, H1 2028) = `1–2` node lag; **Intel** surrendered milestone conditions for **`$5.7B` accelerated disbursement + `275M` equity shares + `241M` warrants** (`Aug 27, 2025`) while slowing Ohio and posting **`-$10.32B` FY25 / `-$6.38B` 9M26 Foundry operating losses**.

### Live SQLite 19-Node × Transport Mode × Corridor Matrix (`v_supply_chokepoints_dag`)

| DAG Node ID | Audited | Primary Mode | Key Geographies (`country_iso2s`) | Corridors | Ports / Airports | Reshoring Programs | Primary Sources | Sites |
| :--- | :---: | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **`tsmc-advanced-node`** | Yes | `air_freight_dominant` | `TW` (+ AZ/JP/DE satellites) | `6` | `4` | `5` | `10` | `7` |
| **`asml-euv`** | Yes | `air_freight_dominant` | `NL, DE, US` | `6` | `3` | `3` | `8` | `7` |
| **`gallium-germanium`** | Yes | `hybrid_air_sea` | `CN, UA, US, QA` | `5` | `4` | `4` | `6` | `6` |
| **`hbm-memory`** | Yes | `air_freight_dominant` | `KR, US, JP, TW` | `5` | `3` | `3` | `6` | `5` |
| **`grid-transformers`** | Yes | `ocean_heavy_bulk` | `CH, DE, KR, US, CN` | `5` | `3` | `2` | `5` | `4` |
| **`liquid-cooling-power-gear`** | Yes | `hybrid_air_sea` | `US, FR, TW` | `5` | `2` | `2` | `6` | `4` |
| **`copper-supply`** | Yes | `ocean_heavy_bulk` | `CL, PE, CN` (+ ID/US) | `4` | `3` | `4` | `5` | `5` |
| **`nvidia-broadcom-optical`** | Yes | `air_freight_dominant` | `US, CN, TW` (+ TH/MY/IL) | `4` | `3` | `2` | `8` | `5` |
| **`trumpf-lasertec-euv-subsystems`** | Yes | `air_freight_dominant` | `DE, JP, US` (+ KR) | `4` | `4` | `2` | `4` | `5` |
| **`heavy-duty-gas-turbines`** | Yes | `ocean_heavy_bulk` | `US, DE, JP` | `4` | `3` | `2` | `4` | `3` |
| **`spruce-pine-quartz`** | Yes | `ocean_heavy_bulk` | `US` (+ NO refining) | `4` | `3` | `2` | `2` | `2` |
| **`japan-wafers-photoresists`** | Yes | `air_freight_dominant` | `JP` (+ TW/US/BE) | `3` | `3` | `3` | `4` | `5` |
| **`ajinomoto-abf-substrate`** | Yes | `air_freight_dominant` | `JP, TW` | `3` | `3` | `2` | `2` | `4` |
| **`zeiss-euv-mirrors`** | Yes | `air_freight_dominant` | `DE` | `2` | `3` | `2` | `3` | `3` |
| **`us-eda-software`** | Yes | `digital_ip` | `US, DE` | `0` | `0` | `2` | `3` | `3` |
| *`precision-robot-actuators`* (`P5.03`) | No | `hybrid_air_sea` | `JP, DE, CN` | `5` | `2` | `2` | `0` | `0` |
| *`ndfeb-rare-earth-magnets`* (`P5.03`) | No | `hybrid_air_sea` | `CN, JP` | `4` | `2` | `2` | `0` | `0` |
| *`dexterous-tactile-hands`* (`P5.03`) | No | `air_freight_dominant` | `US, CN, DE, JP` | `2` | `2` | `1` | `0` | `0` |
| *`freshwater-arid-hubs`* (`P4.10`) | No | `local_utility` | `TW, US, IE, ES, AE` | `0` | `0` | `2` | `0` | `0` |

*Transport-mode distribution (`19/19` mapped): `air_freight_dominant = 9`, `ocean_heavy_bulk = 4`, `hybrid_air_sea = 4`, `digital_ip = 1`, `local_utility = 1`.*

---

## 2. Country-by-Country Deep-Dive Across All 8 Geographies

| Geography | Exact Science Parks / Industrial Sites | Primary Ports & Air-Cargo Gateways | Exposed SPOF Nodes | Key Structural Constraint |
| :--- | :--- | :--- | :--- | :--- |
| **Taiwan (`TW`)** | **Hsinchu Science Park** (`TSMC` HQ, Fab 12/20 `2 nm`, `FUJIFILM` hub), **Central Taiwan SP — Taichung** (Fab 15, `Micron` `$27.6B` TW assets), **Southern Taiwan SP — Tainan** (Fab 14/18 `3/5 nm`, AP8), **Kaohsiung Nanzih** (Fab 22 `2 nm`), **Chiayi AP7** (CoWoS), **Taoyuan** (`Unimicron`, `Delta Electronics`) | `TPE` (Taoyuan) & `KHH` (Kaohsiung) air cargo; **Port of Kaohsiung & Taichung**; LNG terminals: **Yung-An (`576 Bcf`), Taichung (`293 Bcf`), Taoyuan (`144 Bcf`)** | `tsmc-advanced-node`, `hbm-memory`, `ajinomoto-abf-substrate`, `liquid-cooling-power-gear`, `freshwater-arid-hubs` | `>94%` imported energy (`2024`), `2025` nuclear exit, **`10–11 day` LNG buffer** + plate-boundary seismicity |
| **Netherlands (`NL`)** | **Veldhoven** (`ASML` HQ, EUV & High-NA final assembly), **Eindhoven / Brainport `BIC North`** (planned domestic expansion) | **`AMS` (Amsterdam Schiphol)** air cargo (`3 × 747` freighters/EUV scanner, `~180 t`); `EIN`; **Port of Rotterdam** (heavy non-optical frames & DUV sub-modules) | `asml-euv` (downstream feeder to `95.05%` non-China `H100e`) | Dutch electrical-grid congestion & single-campus concentration |
| **Germany (`DE`)** | **Oberkochen** (`Carl Zeiss SMT` `+25,000 m²` expansion), **Wetzlar** & **Roßdorf** (optical R&D), **Ditzingen** & **Schramberg** (`TRUMPF` CO₂ drive lasers), **Berlin** (`ASML Berlin` `53k m²` wafer clamps; `Omterra` gas turbines), **Mainz** (`SCHOTT ZERODUR`), **Nuremberg / Dresden** (`ESMC` `28–12 nm`; `Omterra` Grid Tech), *cancelled* **Magdeburg** (`Intel`) | **`FRA` (Frankfurt)** & **`STR` (Stuttgart)** air cargo (optical columns & `17–20+ t` lasers); **Port of Hamburg / Bremen** & Inland **Westhafen Berlin** | `zeiss-euv-mirrors`, `trumpf-lasertec-euv-subsystems`, `asml-euv`, `heavy-duty-gas-turbines`, `grid-transformers`, `us-eda-software`, `precision-robot-actuators` | Single-site optical/laser cleanrooms; **`0%` EU `<5 nm` AI logic** after Magdeburg exit |
| **Japan (`JP`)** | **Kumamoto** (`JASM` Fab 23 `40–12 nm`/`6 nm`, `TOK`), **Chitose, Hokkaido** (`Rapidus` IIM-1 `2 nm` pilot Apr 2025; `SUMCO`), **Yokohama** (`Lasertec` ACTIS), **Kawasaki/Gunma** (`Ajinomoto Fine-Techno`), **Gifu** (`Ibiden` Ogaki/Ono/Gama), **Nagano** (`Shinko Electric`, `Harmonic Drive`), **Yokkaichi** (`JSR`), **Imari/Saga** (`SUMCO`), **Hiroshima** (`Micron`), **Takasago, Hyogo** (`MHI` GTCC), **Yawata/Hirohata** (`Nippon Steel` GOES) | **`NRT`/`HND`/`KIX`/`FUK`/`NGO`/`HIJ`** air cargo; **Ports of Yokohama, Nagoya, Kobe, Hakata & Yokkaichi** | `japan-wafers-photoresists`, `ajinomoto-abf-substrate`, `trumpf-lasertec-euv-subsystems`, `hbm-memory`, `heavy-duty-gas-turbines`, `grid-transformers`, `ndfeb-rare-earth-magnets`, `precision-robot-actuators` | Seismic exposure (`Nankai Trough`, `2024 Noto`) & unproved Rapidus `2 nm` HVM yields |
| **South Korea (`KR`)** | **Icheon & Cheongju (`M15X`)** (`SK hynix`), **Pyeongtaek & Hwaseong** (`Samsung DS`; `Cymer` `13k m²` light-source site), **Yongin Semiconductor Mega Cluster** (`KRW 622T`, `2024–2047`), **Ulsan** (`HD Hyundai Electric` `765 kV` LPTs) | **`ICN` (Seoul Incheon)** air cargo (HBM KGD); **Ports of Busan, Pyeongtaek & Ulsan** (Ro-Ro/heavy-lift transformers) | `hbm-memory`, `grid-transformers`, `trumpf-lasertec-euv-subsystems` | Peninsula military proximity + Yongin HV transmission & water buildout |
| **USA (`US`)** | **Phoenix–Peoria, AZ** (`TSMC` Fab 21, `Amkor` Peoria, `Intel` Ocotillo), **Spruce Pine, NC** (`Sibelco`/`TQC` UHPQ), **Silicon Valley, CA / Wilsonville, OR / San Diego, CA** (`NVIDIA`, `Broadcom`, `Synopsys`, `Cadence`, `Cymer`), **Taylor, TX** (`Samsung` `2 nm` -> 2027), **New Albany, OH** (`Intel` slowed), **Boise, ID & Clay, NY** (`Micron`), **West Lafayette, IN** (`SK hynix` HBM packaging), **Greenville, SC / Schenectady, NY / Charlotte, NC / Savannah, GA** (`GEV`/`Omterra`/`MHI`), **South Boston, VA / Montgomery, AL / Butler, PA** (LPT/GOES), **Morenci, AZ & El Paso, TX** (Cu) + **`79` Epoch AI campuses (`45.891 GW`, `84.3%`)** | **`PHX`, `SFO`, `LAX`, `SAN`, `DFW`, `CMH`, `BUF`, `AUS`** air cargo; **Ports of Savannah, Charleston, Norfolk, Mobile, Houston & LA/Long Beach** | `us-eda-software`, `spruce-pine-quartz`, `nvidia-broadcom-optical`, `heavy-duty-gas-turbines`, `grid-transformers`, `liquid-cooling-power-gear`, `hbm-memory`, `gallium-germanium`, `copper-supply`, `freshwater-arid-hubs`, `dexterous-tactile-hands` | Heavy-duty power/LPT queues (`2029–2031+`), `1–2` node foundry lag, `57%` Cu import reliance |
| **China (`CN`)** | **Shanghai / Zhangjiang** (`SMIC`, `Jiangxi Copper` coastal hubs), **Hefei** (`CXMT`), **Beijing / Shenzhen** (`Huawei`, EDA/optics), **Suzhou** (`InnoLight`, `Leaderdrive`), **Guixi, Jiangxi / Shandong / Zhejiang / Anhui** (`48.3%` global Cu refining), **Guangxi / Shandong / Henan** (`99%` Ga), **Yunnan / Inner Mongolia** (Ge), **Baotou & Ganzhou** (REEs / NdFeB) + **`7` Epoch AI campuses (`4.163 GW`, `7.6%`)** | **`PVG`, `SZX`, `HKG`, `PEK`** air cargo; **Ports of Qingdao, Ningbo-Zhoushan, Shanghai, Tianjin & Shenzhen** | `copper-supply`, `gallium-germanium`, `nvidia-broadcom-optical`, `ndfeb-rare-earth-magnets`, `precision-robot-actuators`, `dexterous-tactile-hands`, `grid-transformers` | `2.94×` AI compute density penalty (`P4.04`) vs. dominant refining & magnet leverage |
| **Chile & Peru (`CL`/`PE`)** | **Chile**: `Escondida` (`BHP`, `1,261 kt` FY26), `Chuquicamata`/`El Teniente` (`Codelco`, `1.44M t` total), `Collahuasi`, `El Abra` (`FCX`). **Peru**: `Cerro Verde` (`FCX`), `Las Bambas`, `Antamina` (`BHP` JV) | **Ports of Antofagasta, Mejillones & Coloso (`CL`)**; **Ports of Callao & Matarani (`PE`)** -> `Qingdao`/`Ningbo`/`Shanghai` | `copper-supply` | Atacama drought (desalination CapEx), falling ore grades (`0.90%` Escondida FY26), Andean seismicity |

---

## 3. Disaggregated Mineral Audits: `copper-supply` & `gallium-germanium` (`13/19 → 15/19` Audited)

### 3.1 `copper-supply` — Mining vs. Refining Split & 2025 US Critical Mineral Designation

Data from **USGS Mineral Commodity Summaries 2026 (`Copper`, `Public-Domain`, `sha256: c4971f7e...`)** refutes treating copper as a single geographic pool:

| Country | `2024` Mine (`kt`) | `2025e` Mine (`kt` / `%`) | `2024` Refinery (`kt`) | `2025e` Refinery (`kt` / `%`) | Reserves (`kt`) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **China** | `1,840` | `1,800` (`7.8%`) | **`12,400` (`44.9%`)** | **`14,000` (`48.3%`)** | `41,000` |
| **Chile** | `5,510` | **`5,300` (`23.0%`)** | `1,940` | `1,700` (`5.9%`) | **`180,000`** |
| **Congo (Kinshasa)** | `2,990` | `3,200` (`13.9%`) | `2,560` | `2,800` (`9.7%`) | `80,000` |
| **Peru** | `2,740` | **`2,700` (`11.7%`)** | `385` | `340` (`1.2%`) | `85,000` |
| **Japan** | `0` | `0` | `1,570` | `1,400` (`4.8%`) | `0` |
| **United States** | `1,050` | `1,000` (`4.3%`) | `921` | `850` (`2.9%`) | `47,000` |
| **World Total (rounded)** | **`23,000`** | **`23,000`** | **`27,600`** | **`29,000`** | **`980,000`** |

- **2025 Policy & Price Shock**: On **November 7, 2025**, USGS placed copper on the **Final 2025 List of Critical Minerals (`90 FR 50494`)**. U.S. refined imports surged (`903 → 1,700 kt`), lifting **net import reliance `45% → 57%`** and pushing COMEX average prices to a record `$4.80/lb` (`+14%` YoY).
- **Corporate Anchors (`orgs.yaml` + SEC Filings)**: **`BHP`** (`FY26 20-F`, ended `Jun 30, 2026`, `sha256: 5536d94a...`) generated `$58,760M` revenue, **`1,953 kt`** copper (`Escondida 1,261 kt` at `$1.07/lb` cost; **`$5.74/lb`** realized `+35%` YoY; Copper EBITDA `$18,187M`, spot `>$13,000/t` in `2H FY26`). **`Freeport-McMoRan`** (`FY25 10-K`, `sha256: 86de3350...`; `Q3 2026 10-Q`, `sha256: 28915be3...`) posted `$25,915M` FY25 / `$20,809M` 9M26 revenue (`$4.5B` CapEx; Indonesian **Manyar smelter** produced first cathode `Jul 2025` before temporary suspension following the `Sep 2025` Grasberg mud rush). **`Codelco`** (`2025`: `1.44M t` total incl. JVs, Cloudflare WAF `null` SHA); **`Jiangxi Copper`** (`2025`: `~2.38M t` cathode, targeting `2.39M t` in 2026).

### 3.2 `gallium-germanium` — China Controls vs. Allied Helium & Diversified Neon

| Commodity (`USGS MCS 2026`) | `2025e` World Output | Dominant Producer / Share | US Net Import Reliance | Key 2024–2026 Shock / Price Signal |
| :--- | :---: | :--- | :---: | :--- |
| **Primary Gallium** (`sha256: 15df2a3e...`) | `900,000 kg` | **China `900,000 kg` (`99%`)**; RU `6k`, JP `3k` | **`100%`** (`0` primary since `1987`) | Dec 2024 US ban suspended `1 yr` in Nov 2025; unit value `$439 → $580/kg` (`+32%`); `$29.9M` DPA Title III LA demo |
| **Germanium** (`sha256: 52d520ef...`) | Undisclosed (opaque) | **China leading refiner** (BE/CA/DE/US/RU small) | **`>50%`** (`0` primary refinery) | EU `99.999%` avg **`$1,991 → $4,100/kg`** (`2.06×`, peak **`$5,380/kg`** Oct 2025); US metal imports **`-67%`**; CN Jan–Sep exports `36.7t (2023) → 7.5t (2025)` |
| **Rare Earths (REO)** (`sha256: 0116a192...`) | `390,000 t` mine | **China `270,000 t` (`69.2%`)**; US `51k` (`13.1%`) | **`67%`** compounds/metals (vs. `>95%` 2021–22) | Apr 2025 **heavy-REE controls** (`Sm/Gd/Tb/Dy/Lu/Sc/Y`) **remain active**; Oct 2025 expansion suspended `1 yr` Nov 2025 |
| **Helium (Grade-A)** (`sha256: e7c806d3...`) | `190M m³` | **US `81M m³` (`42.6%`)**, **Qatar `63M m³` (`33.2%`)**, RU `18M m³` | **Net Exporter (`E`)** | `$12/m³` base price; `6` new US plants + Beaumont TX storage cavern online in `2025` |
| **Neon / Kr / Xe** (`sha256: e7c806d3...`) | `800M` / `110M` / `12M L` | Multi-region ASUs (`Linde`, `Air Liquide`) | Ne `52%`, Kr `93%`, Xe `98%` | Post-2022 RU/UA supply constrained, **offset by Asian ASUs & recycling**; **`Linde`** FY25 `$33,986M` sales (`IE` domicile) |

*Canonical bounds locked in `supply-chokepoints.yaml`*: **`copper-supply`**: `8 / 12 / 18 yr` diversify, `12 / 18 / 30 mo` halt (`top_country_concentration_pct: 45` 2024 floor, noting `2025e` `48.3%`); **`gallium-germanium`**: `3 / 5 / 9 yr` diversify, `6 / 9 / 18 mo` halt (`85%` composite concentration).

---

## 4. Air-Freight Silicon vs. Maritime Bulk & Energy Logistics Asymmetry

Popular commentary wrongly treats **all `19` SPOF nodes** as equally vulnerable to Suez/Red Sea container delays. Disaggregating transport modes across our DAG separates three fundamentally different physical supply chains:

- **`air_freight_dominant` (`9/19` nodes)** — Extreme value-to-weight ratios make commercial cargo jets (`AMS`, `FRA`, `STR`, `NRT`, `ICN`, `TPE`, `HKG`, `PVG`, `PHX`, `SFO`) the primary export lane for `ASML` EUV scanners (`3 × 747` freighters), `Zeiss` Bragg optical columns, `TRUMPF` lasers, `Lasertec` tools, `300 mm` wafers/photoresists, `ABF` film, `TSMC` AI dies, `HBM` stacks, `800G/1.6T` transceivers, and robotic tactile hands. **Maritime rerouting (`+10–14 days`) has near-zero direct latency impact on finished chips.**
- **`ocean_heavy_bulk` (`4/19` nodes)** — Heavy-lift turbines (`100–400 t`), `UHV LPT` transformers (requiring specialized Schnabel railcars), `Spruce Pine` bulk quartz sand, and Andean copper concentrates **cannot fly economically**; vessel displacement, canal draft restrictions, and port strikes bind directly.
- **`hybrid_air_sea` (`4/19`) / `digital_ip` (`1/19`) / `local_utility` (`1/19`)** — `us-eda-software` carries `0` physical ports/corridors (vulnerable strictly to legal `BIS` licensing switches); `freshwater-arid-hubs` is locally piped.

---

## 5. Maritime Chokepoint Forensics & Taiwan's `10–11 Day` LNG Energy Cliff

Live SQLite `json_each(maritime_corridors)` ranks the `11` modeled corridors across `19` DAG nodes: **`trans_pacific` (`15`)**, **`east_china_sea_korea_strait` (`9`)**, **`south_china_sea` (`9`)**, **`taiwan_strait` (`7`)**, **`trans_atlantic` (`7`)**, **`malacca_strait` (`6`)**, **`north_sea_english_channel` (`6`)**, **`suez_red_sea` (`6`)**, **`panama_canal` (`3`)**, **`hormuz_arabian_sea` (`2`)**, and **`black_sea_bosphorus` (`1`)**.

U.S. EIA *World Oil Transit Chokepoints* (`src-eia-world-oil-transit-chokepoints`, `sha256: ef56bea6...`, `million b/d` maritime petroleum flows `2020–1H25`):

| Chokepoint | `2022` | `2023` | `2024` | `1H25` | `2023 → 1H25` Shift & Key Dynamic |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **Strait of Malacca** | `23.0` | `24.0` | `22.5` | **`23.2`** | `-3.3%` — primary energy artery for `TW`/`JP`/`KR`/`CN` (Qatar→CN LNG doubled `14% → 28%` `2020–1H25`) |
| **Strait of Hormuz** | `21.9` | `21.8` | `20.7` | **`20.9`** | `-4.1%` — feeds Qatar `63M m³` helium + LNG to East-Asian fabs |
| **Cape of Good Hope** | `6.1` | `6.2` | **`9.3`** | **`9.1`** | **`+46.8%`** — Red Sea detour absorption buffer (`+10–14 days`, higher ton-miles) |
| **Suez Canal & SUMED** | `7.3` | `8.8` | `4.8` | **`4.9`** | **`-44.3%`** — UNCTAD RMT 2025 confirms Suez tonnage **`~70%` below 2023 avg** |
| **Bab el-Mandeb** | `8.0` | `9.3` | `4.1` | **`4.2`** | **`-54.8%`** — sustained maritime security detour since late 2023 |
| **Panama Canal** | `2.2` | `2.2` | `2.0` | **`2.3`** | Recovery from 2023–24 El Niño low-water drought slot caps |

- **Taiwan's Maritime Energy Cliff (`src-eia-taiwan-energy-profile`, updated `Apr 2, 2026`, `sha256: f25fc6dd...`)**: Taiwan imported **`>94%`** of its energy in `2024`, shut down its **last operating nuclear reactor in `2025`**, and relies on **3 LNG regasification terminals (`1,013 Bcf/yr`)**: `Yung-An` (`576 Bcf`, `1990`), `Taichung` (`293 Bcf`, `2009`), and `Taoyuan` (`144 Bcf`, `2025`). Unlike oil (`146 days` stockpiled per MOEA), Taiwan's **natural gas stock covers only `10 to 11 days` of consumption** — proving that even if air cargo remained open during a Taiwan Strait maritime quarantine/blockade, **grid collapse halts `<5 nm` fabs and CoWoS within `~2 weeks`**.

---

## 6. Sovereign Reshoring Reality Check (`2026–2035`): Headline Grants vs. Real Node Lag

| Program / Region | Headline Public / Total Capital | Key Projects & Audited Status (`2026`) | Real `<5 nm` AI Logic + Local Packaging Lag |
| :--- | :--- | :--- | :--- |
| **U.S. CHIPS Act** (`NIST` / `SEC`) | `~$52.7B` statute (`TSMC $6.6B + $5B loan`, `Intel $7.865B`, `Micron $6.165B`, `Samsung $4.745B`, `Amkor $407M`, `SK hynix $458M`) | **`TSMC AZ` Fab 21**: `N4` live, `N3` `H2 2027`. **`Amkor Peoria`**: **`$0` CHIPS drawn** (Q3 2026 10-Q), `+$33M` land (`May 2026`), `HVM H1 2028`. **`Intel`**: `Aug 27, 2025` agreement dropped milestones for **`$5.7B` accelerated + `275M` shares + `241M` warrants (`$20`) + `159M` escrow**; **Ohio slowed (`2030–2032`)**; FY25 Foundry **`-$10.32B`** (`9M26 -$6.38B`). **`Samsung Taylor TX`**: `2 nm` slipped to `2027`. **`Micron`** Boise/Clay + **`SK hynix`** IN (`H2 2029`) | **`1–2` node lag + `~2–3 yr` domestic CoWoS-class packaging gap** until `Amkor Peoria` (`2028`) ramps |
| **EU Chips Act** (`ECA SR 12/2025`) | **`€86B`** (`€43B` policy-driven + `€43B` private); **only `~€4.5B` EC-managed** (`~10%` of public!) | ECA (`pdf`, `sha256: 19a9a57b...`) concludes `20%` 2030 target is **"very unlikely"**, projecting **`11.7%`** (baseline `~9%` 2020, **`0` EU fabs `<22 nm` in 2020**). **`Intel Magdeburg` & Poland formally discontinued** (Intel FY25 10-K). **`ESMC Dresden`** (`TSMC 70%`): **`28–12 nm` automotive/industrial**, late `2027` ramp | **`0%` EU `<5 nm` AI logic** through `2030+` |
| **Japan METI / Rapidus** | Multi-trillion-`¥` METI awards (`JASM`, `Micron ~¥536B`, `Rapidus`) | **`JASM Kumamoto`**: `40–12 nm` live / `6 nm` Fab 2 expanding. **`Rapidus` Chitose `IIM-1`** (`src-rapidus-news-topics-2026`): **`2 nm` GAA pilot started Apr 2025**; HVM targeted **`H2 FY2027`** (`1,024` FTEs) | **Unproven HVM yield, anchor customers & 3D packaging scale** for `Rapidus` `2 nm` |
| **South Korea Mega Cluster** (`MOTIE`) | **`KRW 622T`** (`~$471B` private through `2047`) | Yongin–Pyeongtaek–Hwaseong–Icheon: `13` new prod + `3` R&D fabs (`Samsung KRW 360T`, `SK hynix KRW 122T`); `7.7M wpm` `2030` target | **Long-horizon `2029–2047`** buildout gated by HV power transmission & water supply |
| **China Big Fund III** (`May 2024`) | **`CNY 344B`** (`~$47.5B`, after `I: 138.7B`, `II: 204B`) | Targets EUV/DUV tools, advanced packaging, HBM (`CXMT`), `SMIC`, & `EDA` (`Empyrean`); `19` state investors incl. Big-4 banks | **`P4.04` live `2026-Q2`: `3.71%` domestic SMIC `H100e` share & `2.94×` China density penalty** |

---

## 7. Live SQLite Cross-Reconciliation (`supply_chokepoints` × `data_centers` × `chip_supply`)

Live `data_centers` (`101` satellite-verified campuses, `54.465 GW` planned total facility power) vs. `chip_supply` (`2026-Q2`, `31.6538M H100e`):

| Country (`data_centers`) | Sites | Active GW | Planned GW | Share of Planned GW | Contrast With Upstream SPOF Geography |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **`US`** | **`79`** | `17.376` | **`45.891`** | **`84.3%`** | Hosts **`84.3%`** of frontier AI campus GW yet only `4.3%` Cu mining / `2.9%` Cu refining, `0%` primary Ga, `~0%` ABF film, and `1–2` node lag in `<5 nm` logic |
| **`CN`** | `7` | `1.359` | `4.163` | `7.6%` | Hosts `48.3%` Cu refining, `99%` primary Ga, `69.2%` REE mining, yet just `3.71%` domestic SMIC `H100e` |
| **`MY`** | `4` | `1.722` | `1.956` | `3.6%` | Growing SE-Asian DC/OSAT spillover hub adjacent to Malacca Strait |
| **`AE`** | `1` | `0.280` | `1.400` | `2.6%` | Gulf sovereign compute cluster reliant on imported silicon & desalinated cooling |
| **Rest (`PT`/`FI`/`NO`/`GB`/`ID`/`SE`/`AU`/`FR`/`IS`)** | `10` | `0.511` | `1.055` | `1.9%` | Zero EU frontier AI megasites (`>1 GW`) operational or under construction in Epoch's archive |

---

## 8. Steelmanned Counter-Evidence & Bidirectional Falsification Triggers

1. **Cape of Good Hope Rerouting Resilience (`2023–2026`)**: Despite Suez/SUMED falling `-44.3%` and Bab el-Mandeb `-54.8%` (EIA `1H25`; UNCTAD `~70%` tonnage drop), global maritime logistics absorbed the shock via Cape routing (`+46.8%` oil/freight detour, `+10–14 days`) with **zero AI wafer or EUV fab halts**.
2. **2022 Ukraine Neon Adaptation & Non-Ukrainian ASUs**: Loss of `Mariupol`/`Odesa` neon triggered rapid fab excimer-laser gas recycling and new Asian/US ASU purification lines (USGS MCS 2026 notes `4` new US rare-gas ASUs started in `2025` alone).
3. **Taiwan LNG Storage Expansion**: Taiwan MOEA and CPC target lifting natural-gas safety stock from **`10–11 days` to `14 days` (`2027`)** and expanding receiving terminals beyond `1,013 Bcf/yr` (though `14 days` still represents acute vulnerability versus `146 days` oil).
4. **TSMC AZ Yield Parity + Allied Memory Diversification**: `TSMC` AZ Fab 21 `N4` achieved competitive yields alongside the `10-yr` `Amkor Peoria` packaging pact (`H1 2028`), `Micron` `$6.165B` US / `~¥536B` Hiroshima HBM buildouts, and `SK hynix` Indiana (`H2 2029`).
5. **Rapidus `2 nm` & Optical/Copper Substitution Upside**: If `Rapidus` hits commercial `2 nm` GAA HVM in `H2 FY2027` with competitive yields, it creates a second East-Asian frontier foundry outside Taiwan; meanwhile copper scrap supplies **`~30%` of U.S. demand**, aluminum substitutes in HV overhead lines, and optical fiber displaces telecom copper.

### Bidirectional Falsification Triggers
- **Bull / Resilience Falsifier**: Non-Taiwan `<5 nm` logic + local CoWoS-class packaging exceeds **`>=25%`** of global AI accelerator `H100e` **AND** Taiwan builds **`>=30 days`** of land-based LNG storage (or restarts nuclear baseload) **AND** non-China primary gallium + copper refining exceed **`>=25%` / `>=65%`** respectively before `2031`.
- **Bear / Fragility Confirmer**: A Taiwan Strait maritime quarantine/disruption `>=14 days` forces TSMC power rationing or fab curtailment; China re-imposes permanent Ga/Ge/heavy-REE export bans lifting germanium `>$8,000/kg`; OR `>=2` flagship U.S. CHIPS / Rapidus `2 nm` ramps slip `>=24 months` past stated HVM dates.
