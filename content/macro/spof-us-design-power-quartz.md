# Company SPOF Audit: US Design/Interconnect, Spruce Pine Quartz & Industrial Power/Cooling Monopolies (`NVIDIA`, `Broadcom`, `EDA Triopoly`, `Optical`, `Sibelco`/`TQC`, `Gas Turbines`/`LPTs`/`Vertiv`/`Eaton`)

- **Step / Ring**: `P4.07` · Ring 2 / Ring 3 (`Paper III` / `Paper IV` / `Paper V` — Physical Infrastructure & Geopolitical Chokepoints)
- **Audit Date**: `2026-12-26`
- **Canonical SQLite Surface**: `supply_chokepoints` (`19` total DAG nodes; **`13/19` audited** with `last_audited_at = '2026-12-26'`, adding `6` nodes across design/interconnect, quartz, and power/cooling alongside [spof-europe-euv-monopolies.md](./spof-europe-euv-monopolies.md) & [spof-east-asia-silicon-hbm.md](./spof-east-asia-silicon-hbm.md)), `v_supply_chokepoints_dag` (`25` SQL views / `26` JSON exports), `orgs` (`+19` canonical SPOF orgs → **`143` total** using additive `org_type: 'industrial_supplier'`; `21` total `P4.07` incumbents incl. `nvidia` & `broadcom`, `8` newly wired SEC CIKs), `sources` (`+26` deep-linked `metadata_only` rows → `1,311` at `P4.07`, **`1,828` current `100%` local `.md`**; **post-Wave-2 `2539a54`: `25/26` SHA-verified, `1` honest `null`-SHA host** after upgrading `src-schneider-motivair-acquisition-2025`), enforced by tightened `validator.ts` Pass `4u` (requiring all four non-null `low`/`high` bounds on audited nodes)
- **Cross-Ring Links**: Paper VIII Finding #42 (`find-us-design-quartz-power-chokepoint-funnel-and-asic-grid-divergence-2026`), `mech-spof-geopolitics-vs-defense-floor`, `blk/geopolitical-chokepoint-shock`, `blk/energy-grid-zoning-ceilings`
- **Academic Scope Notice**: Strictly academic industrial-concentration and physical-infrastructure forensics anchored to audited public filings (`SEC EDGAR`), corporate annual/quarterly reports, and live SQLite data ([epoch-frontier-datacenters-2026.md](./epoch-frontier-datacenters-2026.md), [epoch-ai-chip-sales-2026.md](./epoch-ai-chip-sales-2026.md)); not investment advice.

---

## 1. Executive Summary & 7-Calendar / 6-Currency Alignment + Segment-Boundary Table

While Europe's EUV triopoly (`P4.05`) gates the lithography tool ceiling and East Asia (`P4.06`) holds frontier fabrication, substrates, chemicals, and HBM, the **six `P4.07` nodes bookend the entire AI stack**: raw Appalachian ultra-high-purity quartz sand (`spruce-pine-quartz`) feeding Japanese `300 mm` ingot crucibles at Layer 0; chip-design EDA toolchains (`us-eda-software`) and AI accelerators/optical interconnects (`nvidia-broadcom-optical`) at Layer 3; and behind-the-meter heavy-duty gas turbines (`heavy-duty-gas-turbines`), large power transformers / hi-B GOES electrical steel (`grid-transformers`), and `120–600 kW+` liquid-cooling CDUs & power gear (`liquid-cooling-power-gear`) at Layer 4.

Two empirical findings dominate this `2026-12-26` audit:

1. **The Shared-Funnel Illusion (`NVIDIA` `66.26%` vs. Custom ASICs `24.55%`)**: Live `P4.04` SQLite data (`chip_supply` `2026-Q2`, `31.6538M H100e` / `$492.52B` priced spend) refutes naive `>90%` CUDA monopoly headlines — Broadcom-co-designed Google TPUs (`6.2411M H100e`, `19.72%`) and AWS Trainium (`1.5313M`, `4.84%`) already supply **`24.55%` of global `H100e` compute for only `9.07%` (`$44.65B`) of priced spend**. Yet *both* GPUs and hyperscaler custom ASICs pass through the exact same upstream funnel: `Synopsys`/`Cadence`/`Siemens EDA` → `TSMC` `<5 nm` + `CoWoS` → `HBM3E/HBM4` → `ASML` EUV → `Spruce Pine` quartz.
2. **Power & Thermal Execution Bottlenecks Have Replaced Chip-Only Framing**: Heavy-duty gas turbines (`GE Vernova` **`$196.72B` RPO / `36.7 GW` 9M 2026 orders**, `Siemens Energy / Omterra` **`€164B` record backlog**, `MHI` **`~37 GW` backlog**), UHV LPT/GOES transformers (`120–210+ wk` leads), and **`$10.4B+` in 2025–2026 liquid-cooling M&A** (`Eaton` **`$9.55B` `Boyd Thermal`** acquisition closed `Mar 12, 2026` + `Schneider Electric` `$850M` EV `75%` `Motivair` stake + `Vertiv`/`PurgeRite`) directly govern whether `P4.03`'s **`+33.217 GW`** unbuilt campus power energizes on schedule.

### 7-Calendar / 6-Currency Alignment & Segment-Boundary Table (`21` Canonical Incumbents)

> **Fiscal-Calendar & Segment-Isolation Caveat**: Never sum revenues naively across the `21` incumbents below — they span **seven incompatible fiscal year-ends** (`Jan 25`, `Mar 31`, `Jun 27–30`, `Sep 30`, `Oct 31`, `Nov 1`, `Dec 31`) and **six native currencies** (`US$`, `€`, `¥`, `KRW`, `NT$`, `CNY`), and several conglomerates bundle huge non-AI segments (VMware software, wind turbines, aerospace/vehicles, commodity flat steel).

| Entity (`orgs.yaml` ID) | Type | Founded | Domicile | FYE | Currency | Latest Audited / Reported Metric & AI-Exposed vs. Excluded Segment | Ownership / Filing Notes |
| :--- | :---: | :---: | :---: | :---: | :---: | :--- | :--- |
| **`NVIDIA`** (`nvidia`, `CIK 0001045810`) | `chipmaker` | `1993` | `US` | `Jan 25` | `US$` | **FY26 10-K**: `$215,938M` (`DC $193,737M`: Compute `$162,361M`, Networking `$31,376M`); excl. Gaming `$16,042M` / ProViz `$3,191M` / Auto `$2,349M`. **Q3 FY27 10-Q**: `$115,844M` (`DC $107.6B`, 9M `$293,681M`) | `$13.0B` `Groq` IP license (Dec 2025); `~42k` FTEs (`~6k` Israel) |
| **`Broadcom`** (`broadcom`, `CIK 0001730168`) | `chipmaker` | `1961` | `US` | `Nov 1` | `US$` | **FY26 10-K**: `$106,531M` (`+67%`); **Semi Solutions `$74,897M`** (`70%`, `+103%`, `61%` OPM; XPUs/Ethernet); **excl. VMware Infra. Software `$31,634M`** (`30%`, `81%` OPM) | `1` distributor = `49%`; top-5 end customers `~50%`; `~31k` FTEs |
| **`Synopsys`** (`synopsys`, `CIK 0000883241`) | `chipmaker` | `1986` | `US` | `Oct 31` | `US$` | **FY26 10-K**: `$9,774.0M` (`Design Automation $7,915.6M` incl. full-year `Ansys`, `Design IP $1,858.4M`; `73.2%` GM; China `$979.6M` / `10.0%`) | `$34.86B` `Ansys` closed `Jul 17, 2025`; `~24.8k` FTEs (`82%` eng.) |
| **`Cadence`** (`cadence`, `CIK 0000813672`) | `chipmaker` | `1988` | `US` | `Dec 31` | `US$` | **FY25 10-K**: `$5,296.8M` (`$1,492.0M` OP, `$7.8B` RPO, `13%` China). **Q3 2026 10-Q**: `$1,633.3M` (`69%` Core EDA / `15%` IP / `16%` SD&A; `$8.2B` RPO; `16%` China) | Public (`NASDAQ`); `~13.8k` FTEs |
| **`Siemens EDA`** (`siemens-eda`) | `chipmaker` | `1981`* | `DE` | `Sep 30` | `€` | Inside Siemens DI Software (`€7.2B` FY26 total; standalone EDA undisclosed) | Ex-Mentor Graphics (acq. `2017`); US-origin EAR IP |
| **`Coherent`** (`coherent`, `CIK 0000820318`) | `chipmaker` | `1971` | `US` | `Jun 30` | `US$` | **FY26 10-K**: `$7,118M` (`DC & Comms $5,275M` `+40%`; excl. Industrial `$1,844M`). **Q1 FY27 10-Q**: `$2,370.3M` (`DC & Comms $1,951.7M`) | Legacy `iivi-*.htm` SEC files; `~51.5k` FTEs (`5.85M sq ft` CN) |
| **`Lumentum`** (`lumentum`, `CIK 0001633978`) | `chipmaker` | `2015` | `US` | `Jun 27` | `US$` | **FY26 10-K**: `$3,014.0M` (`+83.2%`, `41.7%` GM; Components `$2,005.6M` / Systems `$1,008.4M`). **Q1 FY27 10-Q**: **`$1,262.6M`** (`2.37×` YoY, `51.0%` GM) | Public (`NASDAQ`); `~13.8k` FTEs; US/TH/CN/UK/JP |
| **`Zhongji Innolight`** (`innolight`) | `chipmaker` | `2008` | `CN` | `Dec 31` | `CNY` | **FY25**: `~CNY 38.2B` (`~+60%` YoY; 800G/1.6T optical transceiver leader; Thailand export ramp) | SZ/HK listed; website JS anti-bot (honest `null` SHA) |
| **`SCR-Sibelco`** (`sibelco`) | `industrial_supplier` | `1872` | `BE` | `Dec 31` | `€` | Private/family-controlled; Spruce Pine HPQ segment undisclosed standalone | Belgian owner of US Spruce Pine mine |
| **`The Quartz Corp`** (`the-quartz-corp`) | `industrial_supplier` | `2011` | `NO` | `Dec 31` | `US$`/`€` | Private `50/50` JV (`Imerys` / `Norsk Mineral`); Spruce Pine mine + Drag, Norway refining | Norwegian-domiciled JV of US deposit |
| **`GE Vernova`** (`ge-vernova`, `CIK 0001996810`) | `industrial_supplier` | `2024`* | `US` | `Dec 31` | `US$` | **FY25 10-K**: `$38,068M` (`Power $19,767M` / `Electrification $9,642M`; **excl. Wind `$9,110M` / `-$598M` EBITDA**). **9M 2026 10-Q**: `$33,084M`, **`$196.72B` RPO** (`Power $130.85B`, `Electrification $46.15B`) | Spin-off `Apr 2024`; `Prolec GE` acq. (`$5.0B` RPO); `~75k` FTEs |
| **`Siemens Energy / Omterra`** (`siemens-energy`) | `industrial_supplier` | `2020` | `DE` | `Sep 30` | `€` | **FY26 Q4 Release**: `€44.2B` rev, `€68.1B` orders (`1.54` b2b), **`€164B` backlog** (`Gas Services` & `Grid Tech` records; `Siemens Gamesa` wind hit breakeven) | **Rebranding to `Omterra`** (`omterra.com`, announced `Jul 2026`) |
| **`MHI`** (`mitsubishi-heavy-industries`) | `industrial_supplier` | `1884` | `JP` | `Mar 31` | `¥` | **FY25 Energy Systems**: `35` large-frame GTCC (`16 GW` orders), `35 GW` backlog; **1H FY26**: `19` units (`8 GW`), **`~37 GW` backlog** | Public (`TSE`); Takasago JP + Savannah GA |
| **`Hitachi Energy`** (`hitachi-energy`) | `industrial_supplier` | `2020` | `CH` | `Mar 31` | `US$`/`CHF` | Inside parent `Hitachi`; `$9B` global investment plan (`$457M` South Boston VA LPT plant broke ground `Jun 29, 2026` + `$528M` MS) | Ex-Hitachi ABB Power Grids (`2020`) |
| **`HD Hyundai Electric`** (`hd-hyundai-electric`) | `industrial_supplier` | `2017` | `KR` | `Dec 31` | `KRW` | **FY25**: `KRW 4.08T` rev (`KRW 995B` OP); `#1` US `765 kV` UHV transformer share (`~25.7%`); mid-2026 backlog `~$8.5B` | Spun off `2017`; Ulsan KR + Alabama US |
| **`Nippon Steel`** (`nippon-steel`) | `industrial_supplier` | `1950` | `JP` | `Mar 31` | `¥` | Japan GOES steel leader; integrated `U.S. Steel` (`$11B` CapEx roadmap incl. planned Big River GOES facility) | Public (`TSE`); Yawata/Hirohata JP + US |
| **`Cleveland-Cliffs`** (`cleveland-cliffs`, `CIK 0000764065`) | `industrial_supplier` | `1847` | `US` | `Dec 31` | `US$` | **FY25 10-K**: `$18,610M` (`Steelmaking $18,063M`, `-$1,428M` net loss; `~25k` FTEs); **excl. auto/commodity flat steel** | Sole integrated US GOES producer (`Butler PA`/`Zanesville OH`) |
| **`Vertiv`** (`vertiv`, `CIK 0001674101`) | `industrial_supplier` | `2016`* | `US` | `Dec 31` | `US$` | **FY25 10-K**: `$10,229.9M` (`$1,829.7M` OP, `$1,332.8M` NI, **`$15.0B` backlog** `2.08×` YoY). **9M 2026 10-Q**: `$10,236.6M` (`Q3 $4,312.8M` `+61.2%` YoY) | Ex-Emerson Network Power / Liebert (`~34k` FTEs); `PurgeRite` acq. |
| **`Schneider Electric`** (`schneider-electric`) | `industrial_supplier` | `1836` | `FR` | `Dec 31` | `€` | Energy Management consolidates **`75%` `Motivair` stake** (`Feb 2025`, `$850M` EV, EU CDU doubling); excl. Industrial Automation | SHA-256 verified in Wave 2 `2539a54` (`14e849279d03...`) |
| **`Eaton`** (`eaton`, `CIK 0001551182`) | `industrial_supplier` | `1911` | `IE` | `Dec 31` | `US$` | **FY25 10-K**: `$27,448M` (`Elec. Americas $13,276M` `29.9%` OPM + `Global $6,815M`; **excl. Aerospace `$4,249M` / Vehicle `$2,505M`**). **9M26 10-Q**: `$24,929M`, **`$26.2B` backlog** | **Irish domicile (`IE`)**, US HQ; **`$9.55B` `Boyd Thermal` acq. (`Mar 12, 2026`)** |
| **`Delta Electronics`** (`delta-electronics`) | `industrial_supplier` | `1971` | `TW` | `Dec 31` | `NT$` | **11M 2026**: **`NT$686,293M` (`+36.9%` YoY)**; Nov `NT$71,959M` (`Power Electronics 53%`, `Infrastructure 34%`, excl. Mobility `5%`/Auto `8%`) | Public (`TWSE`); `3 MW`-class CDU & AI server power |

*\*Founding-year conventions: `siemens-eda` = Mentor Graphics (`1981`), `ge-vernova` = standalone spin-off (`Apr 2024`), `vertiv` = Emerson Network Power carve-out (`2016`, Liebert heritage).*

### Canonical DAG Summary (`v_supply_chokepoints_dag` — `6` Newly Audited Nodes, `13/19` Total Audited)

| DAG Node ID | Top-Country Conc. | Upstream → Downstream | Diversify (`low / mid / high`) | Halt (`low / mid / high`) | Sources | Sites | Sub-Tiers |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`us-eda-software`** | `80%` (`US` + EAR) | `0 → 2` | `5 / 7 / 12 yr` | `12 / 24 / 36 mo` | `3` | `3` | `3` |
| **`spruce-pine-quartz`** | `80%` (`US` mine) | `0 → 1` | `4 / 6 / 10 yr` | `6 / 12 / 24 mo` | `2` | `2` | `3` |
| **`nvidia-broadcom-optical`** | `85%` (`US`/CN/TH) | `4 → 0` | `3 / 5 / 8 yr` | `12 / 24 / 36 mo` | `8` | `5` | `4` |
| **`heavy-duty-gas-turbines`** | `75%` (triopoly)* | `1 → 0` | `3 / 5 / 8 yr` | `12 / 24 / 36 mo` | `4` | `3` | `3` |
| **`grid-transformers`** | `45%` (OEMs) | `1 → 0` | `3 / 4 / 7 yr` | `12 / 24 / 36 mo` | `5` | `4` | `3` |
| **`liquid-cooling-power-gear`** | `60%` (`US`/FR/TW) | `2 → 0` | `1 / 2 / 4 yr` | `6 / 12 / 18 mo` | `6` | `4` | `3` |

*\*Allied H/J-class triopoly combined share (`US` `GE Vernova`, `DE` `Siemens Energy / Omterra`, `JP` `MHI`), NOT single-country US share.*

---

## 2. Spruce Pine UHPQ Crucibles (`spruce-pine-quartz`) & Two-Tier Hurricane Helene Base Rate

Every `300 mm` monocrystalline silicon ingot pulled by `Shin-Etsu Chemical` and `SUMCO` (`P4.06`) melts polysilicon inside single-use fused quartz crucibles fabricated predominantly from **one Appalachian alaskite pegmatite deposit in Spruce Pine, Mitchell County, North Carolina** (`~80%+` global semiconductor UHPQ sand).

- **European Ownership of a US Geological Chokepoint**: Both operators are European-domiciled: **`SCR-Sibelco NV`** (`BE`, founded `1872`, private/family-controlled) and **`The Quartz Corp`** (`NO`, founded `2011` as an `Imerys` / `Norsk Mineral` JV, mining in Spruce Pine and performing high-purity chemical refining in **Drag, Nordland, Norway**).
- **Two-Tier Disruption Model (Hurricane Helene Base Rate)**:
  1. **Tier 1 — Operational Weather Event (`~0.5–1 mo`, `Sep 2024` Precedent)**: Hurricane Helene halted mining on **`September 26, 2024`** (`src-sibelco-helene-spruce-pine-2024`, SHA-256 `020940a0e20f...`). **`Sibelco`** restarted production and shipments on **`October 10, 2024`** (`14 days`), and **`The Quartz Corp`** announced phased restart on **`October 23, 2024`** (`src-tqc-spruce-pine-reopen-2024`, SHA-256 `2f70334d839d...`), confirming **zero expected downstream supply disruption** thanks to post-pandemic European feedstock and `~3–6 mo` wafer-maker crucible buffers.
  2. **Tier 2 — Prolonged Mine / Refining Loss (`6 / 12 / 24 mo` halt; `4 / 6 / 10 yr` diversification)**: Structural loss exhausting downstream crucible buffers would halt global `300 mm` ingot pulling across `Shin-Etsu` and `SUMCO`, cascading straight into `TSMC` and `HBM` DRAM.

---

## 3. US EDA Triopoly (`us-eda-software`), `Ansys` Consolidation & 2025 BIS Controls

Sub-`5 nm` AI accelerator tape-outs require foundry-certified PDKs and physical verification rule decks controlled by **`Synopsys`**, **`Cadence Design Systems`**, and **`Siemens EDA`** (`>90%` leading-edge share):

- **`Synopsys` (`FY2026` ended `Oct 31, 2026`, `src-synopsys-10k-fy2026`)**: Completed its **`$34.86B` (`$33.93B` net of cash) acquisition of `Ansys` on `July 17, 2025`**, creating a silicon-to-systems multiphysics platform. FY26 consolidated revenue hit **`$9,774.0M`** (`Design Automation $7,915.6M` [`81%`], `Design IP $1,858.4M` [`19%`]; `73.2%` GAAP GM; China `$979.6M` / `10.0%`; `~24,800` FTEs, `82%` engineers, `77%` outside the US).
- **`Cadence Design Systems` (`FY2025` + `Q3 2026`)**: FY25 revenue **`$5,296.8M`** (`+14%` YoY, `$1,492.0M` OP, `$7.8B` RPO, `13%` China, `~13,800` FTEs). Q3 2026 accelerated to **`$1,633.3M`** (`+22%` YoY; `69%` Core EDA, `15%` Semiconductor IP, `16%` SD&A), **`$8.2B` RPO**, and `16%` China (`src-cadence-10q-q3-2026`).
- **`Siemens EDA` (ex-Mentor Graphics, Wilsonville OR / Munich DE)**: Integrated inside Siemens Digital Industries Software (`€7.2B` FY26 total; standalone EDA undisclosed). Crucially, because core Mentor Graphics IP is US-origin, it falls under **US Export Administration Regulations (EAR)**.
- **Legal Chokepoint Precedent (`May → Jul 2025` BIS Cycle)**: Unlike physical fabs, EDA code is cloud-replicated — the binding chokepoint is **US export-control law**. In late May 2025, US BIS sent "is informed" letters restricting EDA software/support to China (`ECCN 3D991/3E991`) across all three firms, then rescinded the broad restrictions on `July 2–3, 2025` following London trade talks (`Entity List` bans remained).

---

## 4. Accelerators, Custom ASICs, Switching & Optical Interconnects (`nvidia-broadcom-optical`)

This composite node separates **US chip/IP/software design concentration** from **Asian high-speed optical module assembly**:

- **`NVIDIA` (`FY2026` + `Q3 FY2027`, `CIK 0001045810`)**:
  - **FY26 (`ended Jan 25, 2026`, `src-nvidia-10k-fy2026`)**: **`$215,938M` revenue (`+65%` YoY)**, **`71.1%` GM**, **`60.4%` OPM (`$130,387M` OP)**, **`$120,067M` net income (`55.6%` NM)**, `$18,497M` R&D (`8.6%`), `$6,042M` CapEx, **`$13,000M` cash outflow for a non-exclusive IP license agreement with `Groq, Inc.`** (Dec 2025), and **`~42,000` FTEs (`~6,000` in Israel** supporting NVLink/InfiniBand/Ethernet networking — flagged as an active-military-duty/conflict risk!). **`Data Center` hit `$193,737M`** (`Compute $162,361M` `+59%` + **`Networking $31,376M` `+142%` YoY** on GB200/GB300 NVLink fabric).
  - **Q3 FY27 (`ended Oct 25, 2026`, `src-nvidia-10q-q3-fy2027`)**: **`$115,844M` in a single quarter (`+103%` YoY; `Data Center $107.6B`, `+110%`)** on `Rubin` ("fastest architecture ramp ever"), `Vera` CPUs, and `Blackwell Ultra` (`$2.4B` China Hopper). **`9M FY27` = `$293,681M` (`74.9%` GM, `$194.8B` OP, `$183.3B` NI)**.
  - **`ASC 280` Buyer Concentration**: FY26 top-2 direct customers = **`36%`** (`22% + 14%`); Q3 FY27 top-3 direct = `36%` (`14% + 11% + 11%`); **9M FY27 top-4 direct = `48%`** (`13% + 12% + 12% + 11%`).
- **`Broadcom` (`FY2026` ended `Nov 1, 2026`, `src-broadcom-10k-fy2026`)**: **`$106,531M` revenue (`+67%` YoY vs. `$63,887M` FY25)**, `$54,742M` OP, **`$45,466M` net income**. Segment isolation is mandatory: **`Semiconductor Solutions` (`custom AI XPUs + Tomahawk/Jericho Ethernet switches/PHYs/optics`) doubled `+103%` YoY to `$74,897M` (`70%` share, `61%` OPM)**, separate from VMware `Infrastructure Software` (`$31,634M`, `+17%`, `81%` OPM). **Concentration surged sharply**: **one distributor = `49%` of FY26 revenue** (vs. `32%` FY25), and **top-5 end customers = `~50%`** (vs. `40%` FY25).
- **800G–1.6T Optical Transceivers & InP/GaAs Lasers (`Coherent`, `Lumentum`, `InnoLight`)**:
  - **`Coherent` (`CIK 0000820318`, legacy `iivi-*.htm` filenames)**: FY26 (`Jun 30, 2026`) **`$7,118M`** (`Datacenter & Communications $5,275M` `+40%` vs. Industrial `$1,844M`), **`51,478` FTEs** (`44,582` APAC; **`5.85M sq ft` manufacturing in China** vs. `1.16M sq ft` Malaysia & `700k sq ft` Sherman, TX). Q1 FY27 jumped to **`$2,370.3M` (`+49.9%` YoY; `DC & Comms $1,951.7M`)**.
  - **`Lumentum` (`CIK 0001633978`)**: FY26 (`Jun 27, 2026`) **`$3,014.0M` (`+83.2%` YoY; GM jumped `18.5% → 28.0% → 41.7%`)**, `Components $2,005.6M` (`66.5%` — EML/InP lasers, OCS, CPO assemblies), `13,757` FTEs. Q1 FY27 surged **`2.37×` YoY to `$1,262.6M` (`51.0%` GM)**.
  - **`Zhongji Innolight` (`CN`)**: `~CNY 38.2B` FY25 (`~+60%` YoY), dominant global `800G/1.6T` optical module assembler scaling **Thailand** facilities to serve US hyperscalers. (Website serves an anti-bot JS challenge; honest `null` SHA-256.)

---

## 5. Heavy-Duty Gas Turbine Triopoly (`heavy-duty-gas-turbines`)

Hyperscalers bypassing `3–7 yr` utility interconnection queues have pushed the allied H/J-class heavy-duty gas turbine triopoly (**`GE Vernova`**, **`Siemens Energy / Omterra`**, **`Mitsubishi Heavy Industries`** — `~75%+` combined global share) into **`2029–2031+` sold-out slot queues**:

- **`GE Vernova` (`CIK 0001996810`)**: FY25 (`src-ge-vernova-10k-fy2025`) `$38,068M` rev (`75,000` FTEs, `91` facilities); **Power** `$19,767M` (`29.8 GW` gas orders: `110` HDGT + `63` aeroderivatives; `15.3 GW` sales; `$94.4B` RPO), **Electrification** `$9,642M`, vs. **Wind** `-$598M` EBITDA loss. **9M 2026 (`src-ge-vernova-10q-q3-2026`)**: `$33,084M` rev (**Power `$16,516M` / `$3,139M` EBITDA, `36.7 GW` gas orders [`135` HDGT + `127` aero], `12.8 GW` sales, `$130.9B` RPO**; **total RPO `$196.72B`**, incl. `$5.0B` `Prolec GE` acquisition).
- **`Siemens Energy AG` (Rebranding to `Omterra`, `omterra.com`)**: Announced its independent **Omterra** brand in July 2026 as the post-2020 Siemens license expires. FY26 Q4 release (`2026-11-11`, `src-siemens-energy-omterra-q4-fy2026`, SHA-256 `2837b332c071...`): **`€44.2B` revenue (`+15.5%` comp.)**, **`€68.1B` orders (`1.54` book-to-bill)**, **`€164B` record backlog**, `€5,486M` Profit before Special items (`2.33×` FY25), **`€8,799M` pre-tax FCF**, with `Siemens Gamesa` reaching breakeven. Mid-2026 gas-turbine backlog stood at `~60 GW` (slots booked through FY28–30).
- **`Mitsubishi Heavy Industries` (`MHI`, `JP`)**: FY25 (`src-mhi-fy2025-4q-qa`, SHA-256 `19a386044118...`) booked `35` large-frame GTCC units (`16 GW`, `35 GW` backlog); **1H FY26** added `19` units (`8 GW`), lifting backlog to `83` units (**`~37 GW`**).
- **Hidden Sub-Tier Chokepoint**: Hot-section single-crystal **nickel-superalloy turbine blade investment casting** (`Precision Castparts` / `Howmet Aerospace`) and large steel rotor forgings constrain annualized turbine ramp even faster than final assembly floors.

---

## 6. Large Power Transformers, HVDC & GOES Steel (`grid-transformers`)

Even once generation is contracted, energizing gigawatt AI campuses hits **`120–210+ week`** utility-scale transformer queues (`2.5–4 yr` leads) driven by skilled winding labor, high-voltage test bays, condenser bushings, and **high-permeability grain-oriented electrical steel (hi-B GOES)**:

- **`Hitachi Energy` (`CH`)**: Executing a **`$9B+` global investment program**, breaking ground `June 29, 2026` on a **`$457M` South Boston, VA large power transformer plant** (`src-hitachi-energy-south-boston-va-2026`, SHA-256 `4244e0419062...`) alongside `$528M` Mississippi expansion (small power transformers, `2029` ramp) and Ludvika/Vaasa/Thailand upgrades.
- **`GE Vernova` `Electrification` & `Siemens Energy / Omterra` `Grid Technologies`**: `GEV` Electrification hit `$10,459M` (`$1,939M` EBITDA, **`$46.15B` RPO** incl. `$5.0B` `Prolec GE`) in 9M 2026; `Omterra` Grid Technologies posted record FY26 revenue (`~€51B` segment backlog).
- **`HD Hyundai Electric` (`KR`)**: FY25 `KRW 4.08T` revenue (`#1` US `765 kV` UHV share, expanding Ulsan KR & Alabama US).
- **GOES Steel (`Cleveland-Cliffs` & `Nippon Steel`)**: **`Cleveland-Cliffs` (`CIK 0000764065`, FY25 `$18,610M`, `-$1,428M` net loss, `~25k` FTEs)** remains the **sole integrated domestic US GOES producer** (`Butler, PA` / `Zanesville, OH`; `src-cleveland-cliffs-10k-fy2025`). **`Nippon Steel`** (`JP`) leads global hi-B GOES and committed an `$11B` `U.S. Steel` modernization roadmap (`src-nippon-steel-uss-electrical-steel-2026`, SHA-256 `f4af058a785a...`), including planned GOES capacity at Big River Steel, AR.

---

## 7. Liquid Cooling CDUs, High-Density Power & the `P4.03` Visibility Reconciliation (`liquid-cooling-power-gear`)

Rack thermal density jumping from `~15 kW` to **`120–600 kW+` (`Blackwell`/`Rubin`)** turned closed-loop direct-to-chip CDUs, QDCs, and MV switchgear into the fastest-consolidating AI infra tier — triggering **`$10.4B+` in 2025–2026 M&A**:

- **`Vertiv` (`CIK 0001674101`)**: FY25 (`src-vertiv-10k-fy2025`) `$10,229.9M` (`$1,829.7M` OP, `$1,332.8M` NI, **`$15.0B` backlog — `2.08×` YoY vs. `$7.2B`!**; `PurgeRite` fluid-conditioning acq. `Dec 2025`; `~34k` FTEs). **Q3 2026** surged **`+61.2%` YoY to `$4,312.8M`** (`$983.8M` OP, `$764.5M` NI; 9M `$10,236.6M`).
- **`Eaton` (`CIK 0001551182`, `IE` legal domicile)**: FY25 (`src-eaton-10k-fy2025`) `$27,448M` (`Electrical Americas $13,276M` `29.9%` OPM + `Electrical Global $6,815M`, excl. Aerospace `$4,249M` / Vehicle `$2,505M`; `97k` FTEs). On **`March 12, 2026`**, Eaton acquired **`Boyd Thermal` for `$9.55B` net of cash** (`>6,000` FTEs, `$7,142M` intangibles, liquid cooling & cold-plate systems inside `Electrical Global`; `src-eaton-10q-q3-2026`) plus `Fibrebond` modular power enclosures; **Q3 2026 backlog hit `$26.2B`** (vs. `$19.8B` YE25).
- **`Schneider Electric` (`FR`) & `Delta Electronics` (`TW`)**: Schneider closed its `75%` **`Motivair`** stake (`Feb 2025`, `$850M` EV; **Wave 2 `2539a54` SHA-256 verified `14e849279d03...`** via `content/sources/digests/schneider-motivair-acquisition-2025.md`, lifting `P4.07` `24→25` SHA-verified / `2→1` honest `null`-SHA host). Taiwan's **`Delta Electronics`** (`src-delta-nov-2026-revenue`, SHA-256 `d5963b3048a7...`) grew 11M 2026 revenue **`+36.9%` YoY to `NT$686,293M`** (`Nov NT$71,959M`: `Power Electronics 53%`, `Infrastructure 34%`, `3 MW`-class CDUs).
- **Resolving `P4.03`'s `0/101` `liquid_direct_to_chip` Satellite Artifact**: Live `data_centers` SQLite rows show **`0/101` `liquid_direct_to_chip`** tags and `71/101` (`40.738 GW`) blank cooling tags — *not* because GB200/Rubin sites lack liquid cooling, but because **Epoch AI's satellite imagery only observes outdoor plant heat rejection** (`cooling_tower_evaporative`: `20` sites / `7.795 GW`, `air_cooled_chiller`: `7` / `2.706 GW`, hybrid `air+dry`: `1` / `2.395 GW`, `air+evap`: `1` / `0.442 GW`, `dry_cooling_condenser`: `1` / `0.389 GW`) rather than indoor white-space rack CDUs.

---

## 8. Live `P4.03`/`P4.04` SQLite Cross-Reconciliation, Counter-Evidence & Bidirectional Falsification

### Live `P4.04` `2026-Q2` Complete 6-Vendor Panel (`31.6538M H100e` / `$492.52B` Priced Spend)

| Vendor (`chip_supply` `2026-Q2`) | Cumulative `H100e` (M) | Share of Global `H100e` | Priced Spend (`$B`) | Share of Spend | Key `P4.07` / Upstream Bottleneck |
| :--- | ---: | ---: | ---: | ---: | :--- |
| **`nvidia`** | `20.9748` | **`66.26%`** | `$399.60` | **`81.13%`** | CUDA/NVLink/InfiniBand + EDA + `TSMC` + `HBM` + `Spruce Pine` |
| **`alphabet`** *(Broadcom TPU)* | `6.2411` | `19.72%` | `$36.69` | `7.45%` | Custom ASIC / `AVGO` + **same** EDA/`TSMC`/`HBM`/`Spruce Pine` |
| **`amazon`** *(Trainium)* | `1.5313` | `4.84%` | `$7.96` | `1.62%` | Custom ASIC + **same** EDA/`TSMC`/`HBM`/`Spruce Pine` |
| **`amd`** | `1.7318` | `5.47%` | `$17.71` | `3.60%` | Merchant GPU + **same** EDA/`TSMC`/`HBM`/`Spruce Pine` |
| **`huawei` + `cambricon`** | `1.1748` | `3.71%` | `$30.56`* | `6.20%` | Domestic `SMIC` DUV (`2.94×` density penalty) |
| **Custom ASIC Subtotal (`alphabet` + `amazon`)** | **`7.7724`** | **`24.55%`** | **`$44.65`** | **`9.07%`** | **Breaks CUDA pricing monopoly, NOT silicon/quartz funnel** |

*\*`cambricon` carries `null` priced spend in Epoch's `2026-Q2` panel (`$30.56B` = `huawei` only).*

### Live `P4.03` Power-Mix Reconciliation (`101` Satellite Campuses, `54.465 GW` Planned / `+33.217 GW` Unbuilt)

| `power_source_mix` (`data_centers`) | Sites | Planned Facility GW | Share of All `54.465 GW` | Share of Disclosed `30.297 GW` |
| :--- | ---: | ---: | ---: | ---: |
| `[]` *(Undisclosed)* | `64` | `24.168` | `44.4%` | — |
| `["grid"]` | `23` | `17.110` | `31.4%` | `56.5%` |
| **All `natural_gas` combos** (`grid+gas`: `5` / `8.753 GW`, `gas+renew`: `1` / `2.450 GW`, `grid+gas+renew`: `1` / `0.442 GW`, `gas` only: `1` / `0.179 GW`) | **`8`** | **`11.824`** | **`21.7%`** | **`39.0%`** |
| `["grid","renewables"]` + `["renewables"]` | `5` | `1.152` | `2.1%` | `3.8%` |
| `["nuclear_ppa"]` | `1` | `0.212` | `0.4%` | `0.7%` |

### Steelmanned Counter-Evidence & Bidirectional Falsification Triggers

1. **Hurricane Helene `14-Day` Recovery & Synthetic Quartz**: Rapid restarts (`Oct 10`/`Oct 23, 2024`) plus European HPQ buffers prevented wafer outages; synthetic fused quartz R&D (`Heraeus`/`Tosoh`/`Shin-Etsu`) offers long-run backstop potential despite cost gaps.
2. **Software Portability & Mature-Node EDA Alternatives**: Hyperscaler custom ASICs (`24.55%` `H100e`), PyTorch/`Triton` compilers, Ultra Ethernet Consortium (`UEC`) vs. InfiniBand, co-packaged optics (`CPO`) + Thailand/Malaysia assembly, and China's `Empyrean`/`OpenROAD` erode single-vendor lock-in gradually.
3. **Power-Queue Workarounds & OEM CapEx Waves**: Aero-derivative turbines (`GEV` `127` 9M26 orders), `Bloom Energy` solid-oxide fuel cells, BESS/solar hybrids, nuclear restarts, amorphous-metal transformer cores, and record CapEx (`Hitachi Energy` `$9B`, `GEV` `20→30 GW/yr`, `U.S. Steel` Big River GOES) ease bottlenecks post-2028; liquid cooling already diversifies in **`1–4 years`**.

- **Chokepoint-Erosion (Bear on `P4.07` SPOF Severity)**: Hyperscaler custom ASICs exceed **`>= 40%` of global `H100e`** using certified non-US-EAR EDA toolchains before `2030`, **OR** synthetic quartz supplies **`>= 25%` of `300 mm` Czochralski crucibles**, **OR** heavy-duty gas turbine and UHV LPT lead times fall **`< 18 months`** while planned AI capacity exceeds `2×` the 2026 baseline.
- **Structural-Lock Confirmation (Bull on `P4.07` SPOF Severity)**: `US`-EAR EDA retains `>85%` of sub-`5 nm` tape-outs, `Spruce Pine` stays `>70%` of semiconductor crucible sand, `GEV`/`Omterra`/`MHI` sustain **`>= 3-year` slot backlogs** and `UHV LPT` leads stay `>= 120 weeks` through `2029`.
