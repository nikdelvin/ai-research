# Transmission Interconnection Queues, Hub-State Electricity Tariffs & Data-Center Grid Share (2010–2035)

> **Ring 2 Empirical Dossier (`P4.18`, `macro_labor_series`)** · **Date**: `2026-12-26` · **Adapter**: `#40 energy-grid` (`2,823` validated `append_only` rows, `8` new SHA-256-verified `PrimarySource`s + `2` reused `src-doe-energy-lbnl-dc-report-2024` / `src-cso-ie-dc-electricity-2025` anchors) · **SQL Views**: `#37 v_grid_interconnection_queues`, `#38 v_electricity_prices_and_dc_load` · **Academic Non-Investment-Advice Notice**: Strictly empirical energy-systems and industrial-economics research anchored in U.S. DOE/OSTI Public-Domain reports, U.S. EIA Form 861M, IEA public datasets, and CSO Ireland metered statistics.

---

## 1. Executive Summary & The Grid-to-Silicon Lead-Time Gap

Frontier AI hardware iterates on a **1.5–2.0 year** accelerator generation cadence (midpoint `1.75 yr`), whereas U.S. utility transmission interconnection queues — measured from **Interconnection Request (IR)** to **Commercial Operations Date (COD)** — reached a national median of **`61 months` (`5.08 years`)** for plants completed in `2025` (down slightly from `~63 mo` / `5.25 yr` in `2024`, up **`2.77×`** from `~22 mo` / `1.83 yr` in `2008`, per LBNL *Queued Up: 2026 Edition*, DOE OSTI `3376147`, Slide 51).

| Region / Metric | Period | Median Wait (yr) | `grid_to_gpu_cycle_ratio` (÷ `1.75 yr`) | Basis / Evidence Tier |
| :--- | :---: | :---: | :---: | :--- |
| **U.S. National IR→COD** | `2008` | `1.83` (`~22 mo`) | **`1.05×`** | Chart-read Slide 51 (`E2`, consistent w/ `<2 yr` 2004–2008) |
| **U.S. National IR→COD** | `2015` | `3.17` (`~38 mo`) | **`1.81×`** | Chart-read Slide 51 (`E2`) |
| **U.S. National IR→COD** | `2020` | `3.83` (`~46 mo`) | **`2.19×`** | Chart-read Slide 51 (`E2`) |
| **U.S. National IR→COD** | `2024` | `5.25` (`~63 mo`) | **`3.00×`** | Chart-read Slide 51 (`E2`) |
| **U.S. National IR→COD** | **`2025`** | **`5.08` (`61 mo`)** | **`2.90×`** (`2.54×–3.39×`) | **Printed headline Slide 51 (`E1`, `n=3,310` since 2005)** |
| **U.S. National IR→IA** (study only) | `2025` | `3.75` (`45 mo`) | **`2.14×`** | Printed headline Slide 55 (`E1`) |
| **CAISO** IR→COD | `2025` / `2018–2025` | `9.17` / `6.67` | **`5.24×` / `3.81×`** | Chart-read Slide 52 (`E2`) |
| **PJM** IR→COD | `2025` / `2018–2025` | `6.92` / `4.83` | **`3.95×` / `2.76×`** | Chart-read Slide 52 (`E2`) |
| **SPP** IR→COD | `2025` / `2018–2025` | `4.67` / `4.25` | **`2.67×` / `2.43×`** | Chart-read Slide 52 (`E2`) |
| **Southeast** IR→COD | `2025` / `2018–2025` | `4.50` / `3.92` | **`2.57×` / `2.24×`** | Chart-read Slide 52 (`E2`) |
| **ERCOT** IR→COD | `2025` / `2018–2025` | `4.00` / `3.75` | **`2.29×` / `2.14×`** | Chart-read Slide 52 (`E2`) |
| **West (non-ISO)** IR→COD | `2025` / `2018–2025` | `3.17` / `3.08` | **`1.81×` / `1.76×`** | Chart-read Slide 52 (`E2`, small `2025` sample) |

*Note*: `MISO` (`2018–2025`: `4.42 yr`, `2.53×`) and `NYISO` (`2018–2025`: `5.00 yr`, `2.86×`) had **zero completed `2025` projects** in LBNL's Slide 52 sample and are intentionally omitted from `2025` annual bars rather than imputed.

This **`2.9×` national mismatch** (reaching **`3.95×` in PJM** and **`5.24×` in CAISO**) means roughly **two to three GPU generations** elapse during a single conventional transmission interconnection cycle — structurally reinforcing `P4.03`'s finding that `11.824 GW` of unbuilt AI campuses pursue behind-the-meter natural gas and `blk/energy-grid-zoning-ceilings` stays calibrated at **`4/5`**.

---

## 2. LBNL *Queued Up* (`2025` & `2026` Editions) & IEA Global Queues

At year-end `2025`, **>8,200 proposed U.S. plants** waited in active transmission interconnection queues — **`1,312 GW` generation + `749 GW` storage = `2,061 GW`** (`1.50×` the entire `1,374 GW` installed U.S. generating fleet, Slide 18), representing a **`-10%` YoY contraction** from `2,290 GW` at year-end `2024` (`1,400 GW` gen + `890 GW` storage; `OSTI 3008763`).

- **Fuel Mix Reversal (Gas Surge vs. Renewables Contraction)**: Active **natural gas** queue capacity jumped **`+72%` in `2024` (`136 GW`)** and **`+86%` in `2025` (`253 GW`)**, while **solar** fell `-19%` to `773 GW`, **storage** `-16%` to `749 GW`, and **wind** `-19%` to `220 GW` (`~10 GW` nuclear and `~5 GW` geothermal remain active; Slide 55).
- **Regional U.S. Active Queue Concentration (`2025`, Slide 18; sum = `2,060 GW` rounded)**: `West 567 GW`, `ERCOT 408 GW`, `MISO 382 GW`, `CAISO 191 GW`, `SPP 171 GW`, `Southeast 153 GW`, `PJM 144 GW`, `NYISO 29 GW`, `ISO-NE 15 GW`. Texas alone accounts for `20%–22%` of active gas, wind, solar, and storage capacity nationwide.
- **Draft/Executed IA Backlog**: **`549 GW`** already hold a draft or executed interconnection agreement yet remain non-operational (`256 GW` solar, `161 GW` storage, `76 GW` wind, `45 GW` gas; up from `408 GW` at end-`2024`).
- **Historical Attrition Rate (`2000–2020` cohort)**: Only **`13%` of capacity** (`19%` of project count) seeking interconnection from `2000–2020` had reached COD by end-`2025`; **`75%` was withdrawn** and **`10%` remained active** (vs. `13%` operational / **`77%` withdrawn** / `10%` active for `2000–2019` in the `2025 Edition`).
- **IEA Global Queue Cross-Check (`Electricity 2026: Grids`, Chart 1)**: Globally, **`2,323 GW`** of renewables (`599 GW` late-stage + `1,074 GW` under review = `1,673 GW`) and utility-scale batteries (`253 GW` late-stage + `397 GW` under review = `650 GW`) were stalled in grid queues in `2025`.

---

## 3. U.S. EIA Form 861M Hub-State Tariff & Load Divergence (`19` Geos, `2010–2026-YTD10`)

Using live Form EIA-861M `sales_revenue.xlsx` (skipping stale `avgprice_annual.xlsx`, which freezes at `2020`), `v_electricity_prices_and_dc_load` joins national **`US` + `16` top `P4.03` AI hub states + `OR`/`CA`** (`19` geos) with `P4.03` satellite-verified data-center capacity. Partial-year **`2026-YTD10`** (`Jan–Oct 2026` `Preliminary`) is isolated strictly as `ytd` / `actual_preliminary` with **`0` rows leaking into annual `electricity_retail_sales_twh`** (verified via SQLite leak query).

| Geo | `P4.03` Planned GW (Active) | `2020` → `2025` Ind. (¢/kWh) | `2020` → `2025` Com. (¢/kWh) | `2020` → `2025` Res. (¢/kWh) | `2020` → `2025` Com. TWh (`Δ%`) | `2020` → `2025` Ind. TWh (`Δ%`) | `2026-YTD10` Ind / Com / Res (¢) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`US`** | `45.891` (`17.376`) | `6.67 → 8.51` (`+27.6%`) | `10.59 → 13.37` (`+26.2%`) | `13.15 → 17.23` (`+31.0%`) | `1,287.4 → 1,503.3` (`+16.8%`) | `959.1 → 1,050.1` (`+9.5%`) | `9.14 / 14.07 / 18.22` |
| **`TX`** | `9.174` (`2.477`) | `5.07 → 6.35` (`+25.4%`) | `7.60 → 8.56` (`+12.7%`) | `11.71 → 15.40` (`+31.4%`) | `145.2 → 174.7` (`+20.3%`) | **`125.1 → 188.1` (`+50.4%`)** | `6.83 / 8.70 / 16.03` |
| **`OH`** | `4.151` (`2.266`) | `6.16 → 8.39` (`+36.3%`) | `9.53 → 11.58` (`+21.6%`) | `12.29 → 16.90` (`+37.6%`) | **`43.2 → 57.7` (`+33.6%`)** | `46.8 → 50.1` (`+7.1%`) | **`10.24 / 13.46 / 18.91`** |
| **`WI`** | `4.116` (`0.442`) | `7.29 → 8.94` (`+22.6%`) | `10.75 → 13.06` (`+21.5%`) | `14.32 → 18.08` (`+26.2%`) | `22.4 → 23.7` (`+5.8%`) | `22.2 → 23.2` (`+4.9%`) | `9.59 / 13.67 / 19.08` |
| **`IN`** | `3.586` (`1.692`) | `6.98 → 8.66` (`+24.1%`) | `11.21 → 13.70` (`+22.3%`) | `12.83 → 15.96` (`+24.4%`) | `22.0 → 25.6` (`+16.6%`) | `42.3 → 43.1` (`+2.1%`) | `9.22 / 13.89 / 17.13` |
| **`LA`** | `3.116` (`0.000`) | `4.88 → 6.18` (`+26.5%`) | `8.85 → 11.19` (`+26.4%`) | `9.67 → 12.52` (`+29.5%`) | `22.4 → 24.0` (`+7.1%`) | `36.3 → 41.6` (`+14.6%`) | — *(in SQL view)* |
| **`TN`** | `2.951` (`2.219`) | `5.33 → 6.59` (`+23.6%`) | `10.56 → 12.87` (`+21.9%`) | `10.76 → 13.22` (`+22.9%`) | `33.5 → 36.5` (`+9.0%`) | `20.4 → 25.3` (`+23.6%`) | — *(in SQL view)* |
| **`IA`** | `2.797` (`0.512`) | `6.43 → 7.15` (`+11.3%`) | `9.96 → 10.84` (`+8.9%`) | `12.46 → 13.62` (`+9.4%`) | `11.6 → 13.6` (`+17.4%`) | `24.5 → 30.2` (`+23.6%`) | — *(in SQL view)* |
| **`NM`** | `2.723` (`0.147`) | `5.58 → 5.85` (`+4.8%`) | `10.28 → 11.01` (`+7.1%`) | `12.94 → 14.85` (`+14.8%`) | `8.4 → 9.4` (`+11.6%`) | `9.1 → 14.9` (`+63.8%`) | — *(in SQL view)* |
| **`VA`** | `1.984` (`1.398`) | `6.28 → 9.49` (`+51.2%`) | **`7.63 → 9.95` (`+30.3%`)** | `12.03 → 15.28` (`+27.1%`) | **`53.5 → 86.6` (`+61.8%`)** | `17.5 → 13.5` (`-22.8%`) | **`10.07 / 11.30 / 17.09`** |
| **`NE`** | `1.202` (`0.843`) | `7.38 → 8.05` (`+9.0%`) | `8.89 → 8.50` (`-4.3%`) | `10.80 → 12.05` (`+11.6%`) | **`9.1 → 15.0` (`+64.8%`)** | `11.6 → 11.9` (`+2.8%`) | `8.54 / 9.03 / 13.08` |
| **`GA`** | `0.923` (`0.923`) | `5.77 → 7.88` (`+36.5%`) | `10.08 → 11.53` (`+14.4%`) | `12.02 → 14.74` (`+22.7%`) | `44.3 → 57.1` (`+28.9%`) | `30.8 → 33.0` (`+7.0%`) | `8.53 / 11.96 / 15.54` |
| **`OR`** | `0.428` (`0.428`) | `5.70 → 8.20` (`+44.0%`) | `9.00 → 9.80` (`+8.8%`) | `11.17 → 15.46` (`+38.5%`) | **`15.7 → 29.8` (`+89.0%`)** | `15.6 → 12.1` (`-22.4%`) | `8.40 / 10.42 / 15.56` |
| **`CA`** | — | `14.27 → 20.96` (`+46.9%`) | `17.53 → 26.16` (`+49.3%`) | `20.45 → 31.35` (`+53.3%`) | `107.0 → 114.2` (`+6.7%`) | `47.6 → 43.0` (`-9.8%`) | `21.61 / 27.41 / 32.40` |

*Key Tariff-Class Discovery*: Tracking **only** industrial electricity prices misses the primary hyperscale billing class in PJM/Pacific Northwest hubs. In **Virginia**, Commercial load surged **`+61.8%`** (`53.5 → 86.6 TWh`, now **`58.7%`** of all `147.6 TWh` state electricity) while Industrial fell `-22.8%`; **Oregon** Commercial jumped **`+89.0%`** (`48.4%` of state load); **Nebraska** Commercial grew **`+64.8%`** (with Com. prices actually dipping `-4.3%` below Industrial at `8.50¢/kWh` `2025`); and **Ohio** saw **PJM capacity-auction pass-through hit `2026-YTD10`** with Industrial jumping **`+22.0%`** (`8.39 → 10.24¢`), Commercial **`+16.2%`** (`11.58 → 13.46¢`), and Residential **`+11.9%`** (`16.90 → 18.91¢`) — feeding directly into `P4.19`'s residential electricity-bill politics audit.

---

## 4. International Large-Industrial Electricity Price Gap (IEA *Electricity 2026*)

To avoid conflating **EIA all-industrial retail averages** (`8.51¢/kWh` = `$85.1/MWh` US `2025`) with **IEA large-industrial energy-intensive net rates**, `macro_labor_series` stores IEA rates strictly under `unit: 'usd_per_mwh'` and `region_or_segment: 'large_industrial_energy_intensive'`.

| Country / Region | `2019` ($/MWh) | `2022` ($/MWh) | `2024` ($/MWh) | **`2025` ($/MWh)** | `2025` Multiple vs. `US` |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Norway (`NO`)** | `42` | `57` | `37` | **`36`** | `0.72×` |
| **United States (`US`)** | `45` | `46` | `49` | **`50`** | **`1.00×`** |
| **China (`CN`)** | `56` | `70` | `71` | **`68`** | `1.36×` |
| **India (`IN`)** | `74` | `66` | `73` | **`70`** | `1.40×` |
| **European Union (`EU`)** | `67` | `160` | `99` | **`107`** | **`2.14×`** |
| **Japan (`JP`)** | `113` | `131` | `122` | **`123`** | **`2.46×`** |

Europe (`$107/MWh`, **`2.14×` U.S.**) and Japan (`$123/MWh`, **`2.46×` U.S.**) face a structural power-cost disadvantage relative to U.S. energy-intensive hyperscale rates (`$50/MWh`) and Nordic hydro (`$36/MWh`), while China (`$68/MWh`) remains `36%` above the U.S. large-industrial net benchmark (note IEA `electricity-2026/prices` Chart 2–3 also document negative-price hours surging by `2025` to **`6.5%`** in Germany/Netherlands, **`5.9%`** Spain, **`5.8%`** France, **`10.9%–11.1%`** Central/Southern California, and **`7.3%`** West Texas — highlighting renewable curtailment/co-location opportunities).

---

## 5. National & Global Data-Center Electricity Share Triangulation

| Source / Series | Geography | `2015` | `2023` | `2024` | `2025` | `2028` | **`2030`** | `2035` |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **DOE/LBNL 2024 Report** (`LBNL-2001637`) | U.S. | — | `176 TWh` (`4.4%`) | — | — | `325–580 TWh` (`6.7%–12.0%`) | — | — |
| **LBNL 2025 Update** (`LBNL-2001758`, Table 2) | U.S. | — | — | **`192 TWh` (`4.7%`)** | — | `464 TWh` | **`649 TWh` (`11.8%`)** [`521–843`, `9.5%–15.3%`] | — |
| **IEA *Energy and AI*** (Base Case CSV) | U.S. | — | `154.07 TWh` | `182.61 TWh` | `224.35 TWh` | `350.04 TWh` | **`425.73 TWh`** | — |
| **IEA *Energy and AI*** (Global Base CSV) | Global | — | `361 TWh` | **`416 TWh` (`1.5%`)** | `485 TWh` | `773 TWh` | **`946 TWh` (`~3.0%`)** | `1,193 TWh` |
| **IEA *Energy and AI*** (Sensitivity CSV) | Global | — | — | `416 TWh` | `465–509 TWh` | `622–945 TWh` | `669–1,264 TWh` | **`707–1,719 TWh`** (`<2%–4.4%`) |
| **CSO Ireland Table 1** (metered) | Ireland | `1.24 TWh` (`5%`) | `6.34 TWh` (`21%`) | `6.97 TWh` (`22%`) | **`7.66 TWh` (`23%`)** | — | — | — |

**Cross-Ring Reconciliation**:
1. **LBNL `2025 Update` vs. IEA *Energy and AI* (`+52.4%` U.S. `2030` Gap)**: Both agree tightly on **`2024` U.S. actuals (`192 TWh` vs. `182.61 TWh`, `+5.1%`)**, yet diverge by **`+223 TWh` (`+52.4%`) by `2030` (`649 TWh` vs. `425.73 TWh`)**. LBNL Table 2 explicitly attributes sensitivity above `521 TWh` to **AI inference idle/utilization energy (`High Inference`: `782 TWh`, `14.2%`, `+20.6%`)**, whereas IEA's Base Case assumes stronger efficiency/grid-delay dampening (its `Lift-Off` global case reaches `1,264 TWh` in `2030`, `+33.6%` above Base).
2. **`P4.04` Chip TDP vs. `P4.03` Campus Power vs. `2024` Metered TWh**: Live SQLite `chip_supply` cumulative latest chip TDP totals **`22.456 GW`** (`P4.04`), which at `P4.03`'s `1.29` fleet PUE plus system-level host/network overhead implies `~40.5–46.3 GW` facility capacity — reconciling cleanly against `P4.03`'s **`21.248 GW` active → `54.465 GW` planned** global footprint (`17.376 → 45.891 GW` in the U.S.) and implying `180–210 TWh/yr` annualized U.S./global AI+cloud draw on newly added racks.
3. **Local Saturation vs. Global Share**: Ireland's metered **`23%` (`7.663 TWh` out of `32.986 TWh`, `+584%` Q1 2015→Q4 2025)** proves that **national grids saturate sharply** when hyperscale hubs cluster (`VA` `58.7%` Commercial share, `TX` `+50.4%` Industrial volume) — even when **global** data-center share remains only **`1.5%` (`2024`) → `~3.0%` (`2030` Base)**.

---

## 6. Steelmanned Counter-Evidence & Bidirectional Falsification

1. **Speculative Queue Inflation & Attrition**: `75%–77%` of historical `2000–2020` queued capacity withdrew, and active U.S. queue volume already **contracted `-10%` YoY (`2,290 → 2,061 GW`)** in `2025` as deposit/milestone rules weeded out duplicate speculative requests. Raw queued GW overstates genuine buildable shortfall.
2. **Grid-Enhancing Technologies (GETs) & Reform Pipeline**: IEA *Electricity 2026: Grids* estimates **`1,200–1,600 GW`** of global advanced-stage queue capacity can be unlocked without building greenfield transmission towers — **`750–900 GW`** via conditional non-firm connections and **`450–700 GW`** via GETs/reconductoring/voltage uprating. FERC Order 2023, PJM TC1–TC2, and MISO ERAS reforms are actively rolling out (though LBNL Slide 55 notes it is *"too early to measure and assess their full impact"*).
3. **Behind-the-Meter & Connect-and-Manage Speed**: ERCOT (`4.00 yr` median IR→COD) and non-ISO West (`3.17 yr`) operate markedly faster than CAISO (`9.17 yr`) and PJM (`6.92 yr`), while behind-the-meter natural gas (`+86%` queued gas), nuclear restarts, and BESS let gigawatt AI campuses bypass traditional study bottlenecks.
4. **Hardware & Inference Efficiency Downside**: IEA's `High Efficiency` (`972 TWh`, `2.6%` in `2035`) and `Headwinds` (`707 TWh`, `<2%` in `2035`) cases, plus LBNL's `Consolidated Deployment` (`578 TWh`, `10.5%`) and `Low Accelerator Lifetime` (`590 TWh`, `10.7%`), show that faster algorithmic/inference-efficiency gains or slower AI monetization could erase `200–486 TWh` of projected `2030–2035` demand.

**Bidirectional Falsification (`blk/energy-grid-zoning-ceilings`)**:
- **Bull Falsification**: Median U.S. IR→COD falls below `3.0 yr` (`<1.7×` GPU cycle) by `2029`, behind-the-meter power + GETs unlock keeps `>80%` of `P4.03`'s `+33.217 GW` unbuilt expansion on schedule, and residential tariff inflation moderates below CPI without moratoria.
- **Bear Confirmation**: National IR→COD stays `>= 5.0 yr` (`>= 2.9×` GPU cycle) through `2028`, `OH`/`VA`-style double-digit retail spikes trigger binding state moratoriums, and `>30%` of announced gigawatt campuses slip `>= 2 yr` past target online date.

---

## 7. Methodology, Upstream Quirks & Non-Investment-Advice Note

- **Zero Cloudflare/WAF Bypass**: `emp.lbl.gov/queues` and `escholarship.org` return Cloudflare Managed Challenge `HTTP 403` and were never bypassed. All LBNL data are anchored to Public-Domain **DOE OSTI API v1** (`Accept: application/json`) + live-cached PURL PDFs (`3376147`, `3374245`, `timeoutMs: 120_000`) with exact SHA-256 hashes.
- **Temporal & Unit Hygiene (`validator.ts` Pass `4aa`)**: `2026-YTD10` (`Jan–Oct` preliminary) is isolated from annual TWh volume series (`0` leaks verified); `US` monthly series come from `US-YTD` (skipping `MONTH='.'` rollups) because `Monthly-States` omits `US`; IEA `;` and `,` embedded `data-chart-csv` tables decode numeric HTML entities (`&#10;`) and trim stray `\t`/`null` tokens; and IEA `usd_per_mwh` net rates are kept strictly separate from EIA `cents_per_kwh` retail averages.
- **Non-Investment-Advice**: All tariff, queue, and energy-demand comparisons constitute academic open-science research anchored in public government and intergovernmental records.
