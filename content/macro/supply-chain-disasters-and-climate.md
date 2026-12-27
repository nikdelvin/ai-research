# Seismic, Extreme-Weather & Climate-Change Disaster Audit Across All 19 SPOF Chokepoints (`P4.10`)

> **Scope & Epistemic Tag**: `[EVIDENCE]` — Forensic physical-hazard, climate-stress, and engineering-defense audit across all **`19` nodes** of [`supply-chokepoints.yaml`](../../data/geopolitics/supply-chokepoints.yaml), completing the audit of **`freshwater-arid-hubs`** (`15/19 → 16/19` audited = **`100%` of Ring 2 silicon, mineral, power, and water nodes**; the `3` Ring 2B robotics nodes retain `last_audited_at: null` for `P5.03`). All event rows (`21` `natural_disaster_climate` entries in SQL view **`v_supply_chain_disasters`**) are isolated from `v_copyright_litigation_timeline` (`46` rows) and `v_geopolitical_export_controls` (`33` rows). *(Wave 1/2 sync: backfilled `linked_org_ids`, current repo `1,828` `100%` local `.md` sources; DAG blast-radius completed in [`P4.11`](./ai-supply-chain-spof-fragility.md), forecasts in [`P4.32`](../audits/preregistered-forecasts-v1.md).)*
> **Academic Research & Non-Investment-Advice Notice**: Strictly academic physical-hazard, water-stress, and infrastructure-engineering research anchored in official USGS/NOAA/NASA/DOE/CSO records; not financial or investment advice.
>
> **Core Empirical Thesis (*Engineering-Defense vs. Tail-Geometry Paradox*)**: Empirical primary records refute *both* naive single-event catastrophism and naive engineering complacency. Modern engineering defenses repeatedly absorb **distant or buffer-cushioned shocks** (`Hualien Mw 7.4`: `>70%` tool recovery in `10h`, `~NT$3B` net loss; `Hurricane Helene`: `14d` Sibelco / `27d` TQC restart, `0` wafer halts; `2021 Taiwan drought`: `0` global AI wafer halts). Yet physical risk concentrates sharply along **four non-linear geometries**: (1) *fault proximity/depth* (`2025 Yujing Mw 6.0` released `~125.9×` less seismic energy than `2024 Hualien Mw 7.4` yet inflicted **`1.77×`** larger TSMC losses); (2) *multi-corridor megathrust exposure* (Japan `Nankai Trough` dual-model `60–90%+` vs. `20–50%`); (3) *indirect power-generation water & peak grid concentration* (`LBNL ~12×` indirect/direct water asymmetry; Texas `9.174 GW` / `16.84%` global planned frontier GW on ERCOT's `91.1 GW` heatwave grid); and (4) *elevation asymmetry* (`Veldhoven +20–23 m NAP` vs. `Schiphol AMS -3 to -4.5 m NAP` behind a `€12B`-underfunded Delta Fund through 2050).

---

## 1. Executive Summary & All-19-Node Natural Hazard Matrix

Rebuilt SQLite snapshot (`dist/ai-research.sqlite`, `44,062` canonical rows, `27` SQL views / `28` JSON exports, `4,767` FTS5-indexed rows) exposes structured hazard metadata across **`19 / 19` chokepoints** (`natural_hazard_risk_level`: **`3` `critical`**, **`7` `high`**, **`6` `medium`**, **`3` `low`**) and **`21` verified `natural_disaster_climate` events** in `v_supply_chain_disasters` (`100` total `policy_social_events` rows).

### `v_supply_chain_disasters` Breakdown (Live SQLite, `n = 21`)
| Hazard Class | Events | Share | Primary Countries |
| :--- | ---: | ---: | :--- |
| `seismic_tsunami` | `8` | `38.1%` | `TW` (`4`), `JP` (`4`) |
| `drought_water_stress` | `5` | `23.8%` | `US` (`2`), `IE` (`2`), `TW` (`1`) |
| `extreme_weather_flood` | `4` | `19.0%` | `US` (`3`), `NL` (`1`) |
| `heatwave_grid_stress` | `3` | `14.3%` | `US` (`2`), `AE` (`1`) |
| `industrial_fire_accident` | `1` | `4.8%` | `DE` (`1`) |
| **Total** | **`21`** | **`100.0%`** | `US=7, TW=5, JP=4, IE=2, NL=1, DE=1, AE=1` |

*Top linked chokepoints across `v_supply_chain_disasters` (`json_each`)*: `freshwater-arid-hubs` (`9` events), `japan-wafers-photoresists` (`6`), `tsmc-advanced-node` (`6`), `heavy-duty-gas-turbines` (`4`), `grid-transformers` (`3`), `ajinomoto-abf-substrate` (`2`), `asml-euv` (`2`), `liquid-cooling-power-gear` (`2`), `spruce-pine-quartz` (`2`), `zeiss-euv-mirrors` (`2`), `hbm-memory` (`1`).

### Complete 19-Node Natural Hazard Matrix (`v_supply_chokepoints_dag`)
| Chokepoint ID | Category | Top-Country % | Kinetic Risk | Natural Hazard Risk | `primary_hazard_types` | Diversify (yr) | Halt (mo) | `last_audited_at` |
| :--- | :--- | ---: | :---: | :---: | :--- | ---: | ---: | :---: |
| `ajinomoto-abf-substrate` | `packaging_substrate` | `95%` | `high` | **`critical`** | `seismic_tsunami`, `industrial_fire_grid`, `extreme_weather_flood` | `5` | `24` | `2026-12-26` |
| `japan-wafers-photoresists` | `wafers_photoresists` | `85%` | `high` | **`critical`** | `seismic_tsunami`, `extreme_weather_flood` | `6` | `18` | `2026-12-26` |
| `tsmc-advanced-node` | `semiconductor_fab` | `90%` | `critical` | **`critical`** | `seismic_tsunami`, `drought_water_stress`, `extreme_weather_flood` | `7` | `60` | `2026-12-26` |
| `copper-supply` | `critical_mineral` | `45%` | `medium` | **`high`** | `seismic_tsunami`, `drought_water_stress`, `industrial_fire_grid` | `12` | `18` | `2026-12-26` |
| `freshwater-arid-hubs` | `water` | `35%` | `medium` | **`high`** | `drought_water_stress`, `heatwave_wet_bulb` | `3` | `6` | `2026-12-26` |
| `grid-transformers` | `grid_hardware` | `45%` | `medium` | **`high`** | `extreme_weather_flood`, `heatwave_wet_bulb`, `industrial_fire_grid` | `4` | `24` | `2026-12-26` |
| `hbm-memory` | `memory` | `80%` | `high` | **`high`** | `seismic_tsunami`, `drought_water_stress`, `industrial_fire_grid` | `4` | `24` | `2026-12-26` |
| `precision-robot-actuators` | `robotics_actuators` | `65%` | `high` | **`high`** | `seismic_tsunami`, `industrial_fire_grid` | `4` | `12` | *`P5.03`* |
| `spruce-pine-quartz` | `quartz_crucibles` | `80%` | `medium` | **`high`** | `extreme_weather_flood`, `industrial_fire_grid` | `6` | `12` | `2026-12-26` |
| `trumpf-lasertec-euv-subsystems` | `lasers_inspection` | `100%` | `high` | **`high`** | `seismic_tsunami`, `industrial_fire_grid` | `8` | `36` | `2026-12-26` |
| `asml-euv` | `lithography` | `100%` | `critical` | **`medium`** | `coastal_flood_sea_level`, `industrial_fire_grid` | `10` | `48` | `2026-12-26` |
| `gallium-germanium` | `critical_mineral` | `85%` | `high` | **`medium`** | `drought_water_stress`, `industrial_fire_grid` | `5` | `9` | `2026-12-26` |
| `heavy-duty-gas-turbines` | `power_cooling_equipment` | `75%` | `low` | **`medium`** | `seismic_tsunami`, `heatwave_wet_bulb`, `extreme_weather_flood` | `5` | `24` | `2026-12-26` |
| `liquid-cooling-power-gear` | `power_cooling_equipment` | `60%` | `low` | **`medium`** | `heatwave_wet_bulb`, `drought_water_stress`, `industrial_fire_grid` | `2` | `12` | `2026-12-26` |
| `ndfeb-rare-earth-magnets` | `rare_earth_magnets` | `90%` | `critical` | **`medium`** | `drought_water_stress`, `extreme_weather_flood` | `7` | `24` | *`P5.03`* |
| `nvidia-broadcom-optical` | `accelerator_interconnect` | `85%` | `high` | **`medium`** | `extreme_weather_flood`, `seismic_tsunami`, `industrial_fire_grid` | `5` | `24` | `2026-12-26` |
| `dexterous-tactile-hands` | `tactile_end_effectors` | `55%` | `medium` | **`low`** | `industrial_fire_grid`, `heatwave_wet_bulb` | `4` | `12` | *`P5.03`* |
| `us-eda-software` | `eda_software` | `80%` | `high` | **`low`** | `seismic_tsunami` | `7` | `24` | `2026-12-26` |
| `zeiss-euv-mirrors` | `optical_mirrors` | `100%` | `critical` | **`low`** | `industrial_fire_grid`, `extreme_weather_flood` | `12` | `48` | `2026-12-26` |

*Audit cross-check*: Notice the **kinetic-vs-natural risk divergence**. `zeiss-euv-mirrors` (`100%` DE) and `us-eda-software` carry `critical`/`high` geopolitical risk yet `low` natural-hazard risk, whereas `spruce-pine-quartz` and `grid-transformers` carry `medium` kinetic risk yet `high` extreme-weather exposure. Only **`tsmc-advanced-node`** is simultaneously **`critical`** on *both* axes (executing **`96.29%`** of `2026-Q2` global `H100e` compute per [`spof-east-asia-silicon-hbm.md`](./spof-east-asia-silicon-hbm.md)).

---

## 2. Taiwan Seismicity & the Proximity-over-Magnitude Law

Taiwan sits at the active oblique collision between the Philippine Sea Plate and Eurasian Plate. Comparing all four benchmark Taiwan earthquakes verified directly from cached **USGS ComCat GeoJSON** (`Public-Domain`) against TSMC's audited Form 20-F losses exposes a sharp **Proximity-over-Magnitude Law**:

| Event | USGS ComCat ID | UTC Timestamp | Magnitude (`magType`) | Depth | Location | Empirical Fab Impact & Audited Loss |
| :--- | :--- | :--- | :---: | ---: | :--- | :--- |
| **1999 Chi-Chi / Jiji** | `usp0009eq0` | `1999-09-20T17:47:18Z` | **`Mw 7.7 mwc`** *(CWB ML 7.3 / Mw 7.6)* | `33 km` | `21 km S of Puli` | Chelungpu rupture severed north-south HV grid; multi-day Hsinchu halt; catalyzed Taiwan seismic-damper & automatic-trip codes |
| **2016 Meinong** | `us20004y6h` | `2016-02-05T19:57:27Z` | **`Mw 6.4 mww`** | `23 km` | `25 km SE of Yujing` | Struck near Tainan Science Park (`Fab 6`, `Fab 14` temporary halt); exposed shallow southern-Taiwan WIP vulnerability |
| **2024 Hualien** | `us7000m9g4` | `2024-04-02T23:58:12Z` *(04-03 CST)* | **`Mw 7.4 mww`** | `40 km` | `15 km S of Hualien City` | Distant east coast: **`>70%` overall tool recovery (`>80%` Fab 18) in `10h`**, `0` EUV damage, **`~NT$3B` Q2 2024 net loss** (`FY2024 20-F`) |
| **2025 Dapu / Yujing** | `us6000pl8h` | `2025-01-20T16:17:26Z` *(01-21 CST)* | **`Mw 6.0 mww`** | **`16 km`** | `10 km NE of Yujing` | Shallow southwest rupture near Tainan: **`~NT$5.3B` Q1 2025 net loss** (`FY2025 20-F`) = **`1.77×` Hualien** despite **`~125.9×` less seismic energy** |

*Energy scaling check*: Gutenberg–Richter seismic-moment energy scales as $10^{1.5 \Delta M_w}$. Between Hualien (`Mw 7.4`) and Yujing/Dapu (`Mw 6.0`), $\Delta M_w = 1.4 \implies 10^{2.1} \approx \mathbf{125.9\times}$ less radiated energy — yet Yujing's shallower depth (`16 km` vs. `40 km`) and proximity to Tainan's `3nm`/`5nm` **Fab 18** (`24,702` FTEs, TSMC FY2025 20-F) caused **`~NT$5.3B`** in Q1 2025 wafer-scrap/recertification loss versus **`~NT$3B`** for Hualien.

- **Tail-risk implication (`P4.11` handoff)**: Rapid `10h` recovery after an east-coast `Mw 7.4` event **does not bound** a shallow **`M7.5+` crustal rupture** directly beneath **Hsinchu (`33,507` FTEs, Fab 12/20 2nm)** or **Tainan (`24,702` FTEs, Fab 14/18 3nm/5nm & AP8)**, where high-frequency PGA destroys EUV pellicle alignment, quartz tubes, ultrapure piping, and HV substations simultaneously.
- **Note on upstream magnitude conventions**: CWB/Taiwan media frequently cite `1999 Chi-Chi` as local magnitude `ML 7.3` or `Mw 7.6`, whereas USGS ComCat reports `Mw 7.7 mwc` (`usp0009eq0`). This ledger pins exact USGS `mag` + `magType` + UTC timestamp throughout.
- **Non-seismic industrial fire note (`Unimicron`)**: Taiwan's substrate belt also carries localized cleanroom fire risk: Unimicron's **Shanying plant in Taoyuan** suffered fires on **Oct 28, 2020** (primarily **BT/FC-CSP** substrate lines, followed by a secondary dismantling fire on **Feb 4, 2021**), tightening overall IC substrate industry capacity even though ABF lines were housed largely elsewhere.

---

## 3. Japan Multi-Corridor Seismicity & the Nankai Trough Megathrust

Japan's upstream materials monopolies (`45–55%` of 300mm wafers, `80–90%` of EUV photoresists, `95%+` of ABF film, `100%` of actinic EUV patterned mask inspection) span **multiple decoupled tectonic corridors** rather than one island fault:

| Event / Assessment | Source ID | UTC Date | Mag / Probability | Depth | AI Chokepoint Footprint |
| :--- | :--- | :--- | :---: | ---: | :--- |
| **2011 Great Tohoku** | `official20110311054624120_30` | `2011-03-11` | **`Mw 9.1 mww`** | `29 km` | Disrupted northeastern Japan wafer/material supply (incl. **Shin-Etsu Shirakawa** 300mm) & grid |
| **2016 Kumamoto** | `us20005iis` | `2016-04-15` | **`Mw 7.0 mww`** | `10 km` | Hit Kyushu Silicon Island (`6 km ESE of Kumamoto`) — same prefecture now hosting **TSMC JASM Fab 23** & material plants |
| **2024 Noto Peninsula** | `us6000m0xl` | `2024-01-01` | **`Mw 7.5 mww`** | `10 km` | West-coast inspection/logistics pauses near **Shin-Etsu Naoetsu** & Hokuriku component suppliers |
| **HERP Nankai Trough** | `src-herp-nankai-trough-eval` | `2025-09-26` | **Dual-model 30-yr**: `60–90%+` *(Model A)* / `20–50%` *(Model B)* | Megathrust (`M8–9`) | Spans Shizuoka (**Fujifilm**), Mie (**JSR Yokkaichi**), Gifu (**Ibiden**), Hyogo (**MHI Takasago**), and Kyushu (**SUMCO/JASM**) |

- **Critical epistemic nuance on HERP (`nankai_2.pdf`)**: Japan's Headquarters for Earthquake Research Promotion explicitly reports **two divergent statistical models** (`Model A` time-predictable slip-deficit vs. `Model B` standard renewal) — `60–90%+` versus `20–50%` over 30 years. Any single-number headline citing `"80%"` hides deep structural model uncertainty.
- **Cross-ring exposure**: Unlike Taiwan's single-island TSMC concentration, a Nankai Trough rupture simultaneously threatens **EUV photoresists** (`JSR`/`Fujifilm`), **FC-BGA substrates** (`Ibiden` Gifu), **heavy-duty gas turbines** (`MHI` Takasago), and **mature foundry diversification** (`JASM` Kumamoto) — correlated with Japanese port/power restoration. Note `Micron`'s FY2026 10-K also holds **`$7.2B` (`11.3%`)** of long-lived assets in Hiroshima, Japan alongside **`$27.6B` (`43.1%`)** in Taiwan ([`spof-east-asia-silicon-hbm.md`](./spof-east-asia-silicon-hbm.md)).

---

## 4. US Extreme Weather, Spruce Pine & Texas ERCOT `9.174 GW` Concentration

### 4.1 Hurricane Helene (`AL092024`) — Two-Tier Mine-Disruption Evidence
- On **`2024-09-26`**, Hurricane Helene (`NOAA NHC AL092024`, `17.2 MB` TCR cached, `sha256: 1c26d49e...`) devastated Mitchell County, NC — halting both operators of the **Spruce Pine alaskite pegmatite** (`~80%+` of global ultra-high-purity quartz crucible sand): European-owned **SCR-Sibelco NV** (BE) and **The Quartz Corp** (NO).
- **Verified restart**: Sibelco resumed operations **`2024-10-10` (`14 days`)** and TQC began a phased return **`2024-10-23` (`27 days`)** (`src-tqc-spruce-pine-reopen-2024`), producing **`0` reported downstream 300mm wafer halts** because wafer makers and TQC's Drag, Norway depot held **`~3–6 mo` feedstock buffers**.
- **Risk boundary**: That rapid restart validates a **two-tier disruption model** (`0.5–1 mo` weather halt absorbed by buffers vs. `6/12/24 mo` catastrophic global wafer halt only under prolonged structural mine loss or multi-quarter corridor severing).

### 4.2 Texas ERCOT — From Winter Storm Uri to `91.1 GW` Peak & `9.174 GW` Frontier AI Exposure
Live `P4.03` SQLite data (`data_centers`, `101` satellite-verified campuses = **`54.465 GW`** planned across `13` countries) shows **Texas is the #1 AI data-center region on Earth**:
- **`15` campuses = `9.174 GW` (`16.84%` of all global planned satellite-tracked GW)** — including `dc-openai-stargate-shackelford` (`1,960 MW`), `dc-goodnight` (`1,294.1 MW`), `dc-openai-stargate-milam` (`1,200 MW`), `dc-openai-stargate-abilene` (`1,154 MW`), `dc-crusoe-abilene-expansion` (`941 MW`), and `dc-coreweave-helios` (`800 MW`).
- **Extreme weather & cooling transparency gap**: **`0 / 15` (`0%`)** of Texas campuses disclose water consumption (`13 / 15` = `8.751 GW` also lack cooling-tech tags; `1` `cooling_tower_evaporative` `0.123 GW`, `1` `air_cooled_chiller` `0.300 GW`).
- **Historical & 2025–2026 stress timeline**:
  1. **`2021-02-15` Winter Storm Uri** (`src-ferc-nerc-uri-2021`, WAF-403 `null` SHA; `src-wiki-texas-power-crisis-2021`): Left `4.5M+` Texas homes and businesses without power and forced shutdowns at Austin semiconductor fabs (incl. Samsung).
  2. **`2025-06-20` Texas `89(R) Senate Bill 6`** (`src-tx-capitol-sb6-89r`, `HTTP 200` `sha256: 8efd94a1...`): Effective immediately, placing **`>=75 MW` large loads** under PUCT financial security frameworks, transmission cost recovery, duplicate-request disclosure, behind-the-meter co-location scrutiny, and emergency curtailment protocols.
  3. **`2026-07-22` Record Heatwave Peak & Dec 2026 `Batch Zero` Audit** (`src-ercot-peak-2026-batch-zero`, WAF-403 `null` SHA; cross-checked via EIA Form `EIA-930` Hourly Electric Grid Monitor): Hourly peak demand hit **`91,155 MW` (`91.1 GW`)** at `6 p.m. CT` (`48%` natural gas + `32%` solar; `+6.6%` over Aug 2023 `85.5 GW`). By December 2026, ERCOT's large-load survey recorded **`177.4 GW`** requested across tracked facilities (`184.3 GW` gross peak forecast by 2032); the **Batch Zero** eligibility audit disqualified `18` unenergized projects (`11.2 GW`) while advancing `234` (`155.6 GW`; `344` / `~180 GW` incl. already-energized sites) — nearly **double** Texas's entire record `91.1 GW` grid peak.

---

## 5. Climate Drought, Water Stress & Wet-Bulb PUE Physics (`freshwater-arid-hubs`)

### 5.1 Live `P4.03` Regional Power, Water Disclosure & Cooling Audit (`data_centers`)
| Region (`country_iso2` / `region_state`) | Sites | Planned GW | Global Share | Water-Disclosed Sites | Disclosed Water (`M gal/yr`) | Evap-Tower Sites (GW) |
| :--- | ---: | ---: | ---: | ---: | ---: | :--- |
| **`US` / `TX`** | `15` | **`9.174`** | `16.84%` | **`0 / 15`** | `0.00` | `1` (`0.123 GW`) |
| **`US` / `IN`** | `3` | `3.586` | `6.58%` | `1 / 3` | **`7,665.00`** *(New Carlisle = `85.2%` of total)* | `1` (`1.035 GW`) |
| **`CN` / `Inner Mongolia`** | `5` | `3.372` | `6.19%` | `0 / 5` | `0.00` | `2` (`1.419 GW`) |
| **`US` / `LA`** | `2` | `3.116` | `5.72%` | `0 / 2` | `0.00` | `0` (`2` untagged) |
| **`US` / `NM`** | `2` | `2.723` | `5.00%` | `1 / 2` | `7.30` | `0` (`2` untagged) |
| **`US` / `VA`** | `7` | `1.984` | `3.64%` | **`0 / 7`** | `0.00` | **`4` (`0.909 GW`)** |
| **`MY` / `Johor`** | `4` | `1.956` | `3.59%` | `0 / 4` | `0.00` | `2` (`0.704 GW`) |
| **`AE` / `Abu Dhabi`** | `1` | **`1.400`** | `2.57%` | `0 / 1` | `0.00` | `0` (`1` untagged) |
| **`US` / `AZ`** | `3` | `0.767` | `1.41%` | **`0 / 3`** | `0.00` | `0` (`1` air `0.237 GW`) |
| **`US` / `UT`** | `2` | `0.590` | `1.08%` | `0 / 2` | `0.00` | `0` (`1` air `0.411 GW`) |
| **`US` / `NV`** | `1` | `0.389` | `0.71%` | `1 / 1` | `0.18` | `0` (`1` dry `0.389 GW`) |
| **`IE` & `ES`** *(satellite filter omission)* | **`0`** | **`0.000`** | `0.00%` | — | — | *Cloud hubs omitted; see §5.3* |
| **All `101` Epoch Campuses (`13` countries)** | **`101`** | **`54.465`** | **`100.0%`** | **`10 / 101`** | **`8,997.96`** | **`21` sites** (`20` pure + `1` air+evap; `71` untagged) |

### 5.2 The `~12×` Indirect Water Asymmetry (DOE / LBNL-2001637)
Public debate fixates on on-site evaporative cooling towers, yet the U.S. DOE/LBNL *2024 United States Data Center Energy Usage Report* (`LBNL-2001637`, `DOI: 10.71468/P1WC7Q`, anchored via `HTTP 200` `src-doe-energy-lbnl-dc-report-2024`) reveals an order-of-magnitude inversion:
- **U.S. DC electricity**: rose from `58 TWh` (`2014`) to **`176 TWh` (`2023`, `4.4%` of U.S. electricity)**, projected to reach **`325–580 TWh` (`6.7%–12.0%`) by 2028**.
- **Water footprint**: **`66 billion liters` (`~17.4B gal`)** direct on-site evaporation vs. **`~800 billion liters`** indirect thermoelectric power-plant water — a **`~12×` indirect-to-direct asymmetry**. Even a campus with zero on-site water consumption (dry cooler) still drives substantial basin water consumption if powered by water-cooled steam/nuclear/combined-cycle plants inside the Colorado River or ERCOT watersheds.

### 5.3 Five Regional Water & Wet-Bulb Realities
1. **Taiwan 2021 56-Year Worst Drought** (`src-nasa-eo-taiwan-drought-2021`): Severe reservoir depletion forced agricultural irrigation halts and continuous water-truck convoys into Hsinchu, Taichung, and Tainan science parks — yet produced **`0` global AI wafer halts**. Post-2021 investments lifted TSMC's process-water recycling to **`~88.1%` (2024)** and reclaimed-water substitution to **`18%` (`23.53M m³` in 2025; `>60%` target by 2030)**, alongside dedicated Hsinchu/Tainan desalination and TSMC Arizona's 15-acre Industrial Water Reclamation Plant (`~90%` recycling target).
2. **US Southwest Colorado River Basin (`4.469 GW`, `8.21%` Global Planned)** (`src-usbr-colorado-river-24mo`): Ongoing Lake Mead/Powell structural shortage operations constrain `NM` (`2.723 GW`), `AZ` (`0.767 GW`), `UT` (`0.590 GW`), and `NV` (`0.389 GW`), where only `2 / 8` sites disclose water usage.
3. **Ireland (`CSO 2025`: `7,663 GWh` / `23%` National Share)** (`src-cso-ie-dc-electricity-2024`, `src-cso-ie-dc-electricity-2025`): Although Epoch's satellite-filtered frontier AI training archive logs **`0`** campuses in Ireland, official metered utility data proves Irish data centres jumped **`+10%` YoY** from `6,973 GWh` (revised 2024; `6,969 GWh` unrevised; `6,335 GWh` 2023) to **`7,663 GWh` in 2025** (`Q1 2015: 291 GWh → Q4 2025: 1,991 GWh` = `6.84×`; `23%` of national metered electricity vs. `5%` in 2015; Large Energy Users `33%` / `10,812 GWh`).
4. **Spain Aragón & Madrid Drought Friction**: Investigative reporting (April 2025 *Guardian* / *SourceMaterial* public records) documented **`755,720 m³/yr`** of water licenses for three proposed AWS campuses in arid **Aragón** — illustrating acute agricultural-vs-DC tension and national approval guardrails even where satellite-verified frontier AI training sites (`0` in Epoch `P4.03`) are absent.
5. **UAE Abu Dhabi Stargate (`dc-openai-stargate-uae`, `1.400 GW`) & Wet-Bulb PUE Physics**: At **`45–50°C` summer ambient dry-bulb** temperatures, traditional evaporative cooling collides with coastal desalination supply, exposing the core **WUE-vs-PUE thermodynamic trade-off**: evaporative towers (`20/30` tagged `P4.03` sites) minimize electricity PUE by consuming local freshwater, whereas **`40–45°C` warm-water closed-loop direct-to-chip (DLC)** liquid cooling (mandatory for `120–600 kW+` Blackwell/Rubin racks, [`spof-us-design-power-quartz.md`](./spof-us-design-power-quartz.md)) enables **low/zero-water dry heat rejection** at a modest compressor/fan PUE penalty.

---

## 6. Dutch Coastal Flood Infrastructure & Elevation Asymmetry

A widespread oversimplification treats ASML's Netherlands monopoly (`100%` of global EUV/High-NA EUV) as uniformly "below sea level." Primary geography and the official **Netherlands National Delta Programme** (`src-nl-delta-programme`, `src-nl-delta-fund`, `src-wiki-nl-delta-works`) expose a sharp **elevation asymmetry**:

| Dutch AI-Lithography Asset | Approximate Elevation (NAP) | Primary Exposure | Engineering Defense & 2050 Constraint |
| :--- | :---: | :--- | :--- |
| **ASML Veldhoven HQ & Final EUV Assembly** (`Noord-Brabant`) | **`~+20 to +23 m NAP`** | **Safe from coastal storm surge**; inland rainfall / **TenneT grid congestion** | Inland siting avoids North Sea surge; primary physical expansion bottleneck is regional HV grid capacity |
| **Amsterdam Schiphol Airport (`AMS`)** (`3× 747 freighters / EUV scanner`) | **`~-3.0 to -4.5 m NAP`** | Sub-sea-level polder; extreme coastal surge / pluvial flooding | Haarlemmermeer polder dikes, pumping stations, Delta Programme |
| **Port of Rotterdam** *(heavy non-optical frames & DUV sub-modules)* | **`~0 to +3 m NAP`** *(river delta)* | Storm surge + Rhine/Meuse river-discharge flood compounding | **Delta Works** (`1954–1997`) & **`Maeslantkering`** storm surge barrier |

- **Official `€12B` Delta Fund Shortfall (Verified Directly in Cached HTML)**: On [`english.deltaprogramma.nl/delta-programme/delta-fund`](https://english.deltaprogramma.nl/delta-programme/delta-fund), the Delta Programme Commissioner explicitly discloses: *"Until 2050, the Delta Fund is expected to have **€28 billion** available for the Delta Programme, while **€40 billion** is needed"* — a **`€12 billion` funding gap** alongside market operational-capacity pressure that protects the sub-sea-level logistics arteries (**`AMS`** and **Rotterdam**) serving ASML Veldhoven.
- **Localized industrial fire control (`2022-01-02`)**: The **ASML Berlin GmbH** fire (`src-asml-20f-fy2022-berlin-fire`, FY2022 Form 20-F Item 3D) serves as the empirical Tier-1 non-weather baseline (`1–6 mo` component recovery, `0` installed-base freeze).

---

## 7. Steelmanned Counter-Evidence & Bidirectional Falsification Triggers

### Steelmanned Engineering Defenses (Why Doomsday Collapse Claims Fail)
1. **Taiwan Seismic Resilience**: Base-isolation dampers, automated wafer-trip lockdowns, and trained recovery crews restored **`>70%` overall (`>80%` Fab 18)** of TSMC tools within `10 hours` of Hualien `Mw 7.4` with zero EUV damage (`~NT$3B` = `<0.1%` of FY2025 `NT$3,809B` revenue).
2. **Buffer-Backed Weather Recovery**: European HPQ stockpiles and crucible inventories (`~3–6 mo`) absorbed Hurricane Helene's `14d` Sibelco / `27d` TQC restart with **`0` wafer halts**.
3. **Industrial Water Reclamation**: Taiwan's science parks absorbed a `56-yr` worst drought with zero AI chip halts; TSMC already recycles **`~88.1%`** of process water and targets **`>60%`** reclaimed substitution by 2030, while Phoenix's IRWP targets `~90%`.
4. **Closed-Loop Liquid Cooling & Dry Rejection**: Next-gen `40–45°C` warm-water DLC eliminates the historic necessity of evaporative water loss for high-density racks (provided regional power grids supply the modest dry-cooler fan penalty).
5. **Grid & Flood Adaptability**: Post-Uri ERCOT winterization, utility-scale BESS, and `SB 6` large-load curtailment rules reduce systemic freeze risk, while **Veldhoven itself sits `+20–23 m NAP`** safely above coastal surges.

### Bidirectional Falsification Triggers (`P4.11` & `P4.32` Boundaries)
- **Bull Falsification (Engineering-Defense Dominance)**: Non-Taiwan `<5nm` logic + CoWoS exceeds `>=25%` of frontier AI compute; TSMC hits `>=60%` reclaimed water by 2030 while `>=50%` of new US/Gulf AI campuses adopt closed-loop dry-rejected DLC with full metered water/PUE disclosure; ERCOT completes transmission + BESS hardening keeping reserve margins safe through `>120 GW` load; Netherlands closes the `€12B` Delta Fund gap.
- **Bear Confirmation (Tail-Geometry Realization)**: A shallow `Mw >= 7.0` rupture hits within `50 km` of Hsinchu/Tainan causing **`>14 days`** fab outage (`>NT$25B` loss), OR a Nankai Trough `M8+` event halts Mie/Gifu/Shizuoka/Hyogo materials/turbines simultaneously, OR a multi-day heatwave/freeze triggers forced ERCOT AI curtailment during `>100 GW` peak demand, OR municipal water moratoriums cancel `>=20%` of planned US SW/TX/EU capacity.

---

## 8. Methodology, Source Provenance & `P4.11` Handoff Notes

- **Primary Sources Appended (`22` new `metadata_only` rows in `data/observations/sources.jsonl`, `1,366 → 1,388`)**:
  - `20` live **`HTTP 200`** SHA-256-verified payloads cached in `.cache/raw/supply-chain-disasters/2026-12-26/`: `7` USGS ComCat GeoJSON records (`Public-Domain`), `noaa-nhc-helene-tcr-2024` (`17.2 MB`), `nasa-eo-taiwan-drought-2021`, `doe-energy-lbnl-dc-report-2024` (`energy.gov` release; note `doi.org/10.71468/P1WC7Q → escholarship.org` returns WAF `403`, NEVER bypassed), `usbr-colorado-river-24mo` (`819 KB`), `herp-nankai-trough-eval` (`nankai_2.pdf`, `13.7 MB`), `cso-ie-dc-electricity-2025` & `2024` (`keyfindings/`), `nl-delta-programme` & `nl-delta-fund`, `tx-capitol-sb6-89r`, and `3` `CC-BY-SA-4.0` Wikipedia REST summaries.
  - `2` honest **`content_sha256: null`** WAF-403 hosts (never bypassed): `src-ferc-nerc-uri-2021` (`ferc.gov`) and `src-ercot-peak-2026-batch-zero` (`ercot.com`).
  - Reused existing canonical sources: `src-tsmc-20f-fy2024`, `src-tsmc-20f-fy2025`, `src-asml-20f-fy2022-berlin-fire`, `src-sibelco-helene-spruce-pine-2024`, `src-tqc-spruce-pine-reopen-2024`, `src-eia-taiwan-energy-profile`, `src-epoch-data-centers-2026-12-26`.
- **Verification Discipline**: Rejected an incorrect `osti.gov/biblio/2475003` ID (HTML `<title>` revealed an unrelated mindfulness paper), a redirected `eia.gov` article ID, and a wrong Focus Taiwan URL (`COVID-19` headline) during live `<title>` verification before committing canonical rows.
- **Data Boundary & `P4.11` Handoff**: `16 / 19` chokepoint nodes are now fully audited (`100%` of Ring 2); `3` Ring 2B robotics nodes (`ndfeb-rare-earth-magnets`, `precision-robot-actuators`, `dexterous-tactile-hands`) carry structured hazard tags only and await `P5.03`. **`P4.11`** (`ai-supply-chain-spof-fragility.md`) now consumes the complete Ring 2 DAG + `P4.08` corridors + `P4.09` 4-theater geopolitics (`33` events) + `P4.10` physical/climate hazards (`21` events) to model cascading blast radii and update `blockers.yaml`.
