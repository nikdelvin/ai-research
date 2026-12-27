# Epoch AI Frontier Data Centers (2018–2030): Power-Basis Reconciliation, Buildout Pipeline & Transparency Limits

- **Step / Ring**: `P4.03` · Ring 2 (`Paper III` — Physical AI Infrastructure)
- **Snapshot Date**: `2026-12-26` (`src-epoch-data-centers-2026-12-26`, `CC-BY-4.0`)
- **Upstream Archive**: [`data_centers.zip`](https://epoch.ai/data/data_centers/data_centers.zip) (`129,218 B`, SHA-256 `6cace0392b62847e2eaa4add138c1744776b11ba9144d6cda5b45639786f8650`)
- **Canonical SQLite Surface**: `data_centers` (`101` campuses), `v_datacenter_pipeline` (`23`rd SQL view / `24` JSON exports), enforced by `validator.ts` Pass `4s`
- **Academic Research & Non-Investment-Advice Notice**: Infrastructure economics research derived strictly from public satellite-verified datasets and public regulatory/utility disclosures; not financial or investment advice.

---

## 1. Executive Summary & Power-Basis Reconciliation

A critical upstream measurement trap sits inside Epoch AI's ZIP bundle: **`data_centers.csv` `"Current power (MW)"` (`16.489 GW`) equals IT compute power (`"IT power (MW)"` in `data_center_timelines.csv`) on `81/81` (`100.0%`) active campuses**, NOT total facility grid power (`"Power (MW)"`, which adds cooling and facility overhead / PUE). Comparing `16.489 GW` current IT power directly against `54.465 GW` peak planned total facility power fabricates a **`3.30×`** buildout multiple — a **`+0.74×` PUE-mixing distortion**.

Reconciled apples-to-apples across all **`101` satellite-verified campuses** (`625` timeline milestones spanning `2018-12-18` through projected `2030-03-30`):

| Metric (Fleet Sum, `N = 101`) | Operational (`81` Sites) | Under Construction (`20` Sites) | Total Current (`2026-12-26`) | Peak Planned (`≤ 2030-03-30`) | Buildout Multiple |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **IT Compute Power (GW)** | `16.489` | `0.000` (`13.299` planned) | **`16.489 GW`** | **`41.556 GW`** | **`2.52×`** |
| **Total Facility Grid Power (GW)** | `21.248` | `0.000` (`18.246` planned) | **`21.248 GW`** | **`54.465 GW`** | **`2.56×`** |
| **Implied Fleet PUE** (`Facility / IT`) | `1.289` | `1.372` (planned) | **`1.289`** *(mean `1.306`, range `1.000–1.515`)* | **`1.311`** | `+0.022` |
| **Compute Stock (`M H100-eq`)** | `17.513` | `0.000` (`35.080` planned) | **`17.513 M`** | **`74.086 M`** | **`4.23×`** |
| **Total Capital Cost (`2025 USD B`)** | `$624.62B` | `$0.00B` (`$503.79B` planned) | **`$624.62B`** | **`$1,574.24B`** | **`2.52×`** |
| **CapEx Intensity (`2025 USD M / MW`)** | `$29.40M/MW` | `$27.61M/MW` (planned) | **`$29.40M/MW`** | **`$28.90M/MW`** | `-1.7%` |

Compute stock scales **`4.23×`** (`17.513M → 74.086M H100-eq`) while total facility power scales **`2.56×`** (`21.248 → 54.465 GW`), reflecting planned silicon-generation density transitions (H100 → B200/GB200/GB300/Rubin) inside multi-gigawatt campuses.

---

## 2. Operational vs. Planned Decomposition & Top-15 Campuses

Of the **`33.217 GW`** unbuilt total facility gap (`54.465 - 21.248 GW`), less than half sits on existing active sites:

| Buildout Cohort | Sites | Current IT (GW) | Planned IT (GW) | Current Facility (GW) | Planned Facility (GW) | Unbuilt Expansion (GW) | Share of Gap | Planned CapEx (`2025 USD B`) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Operational — Steady State** | `44` | `7.958` | `7.958` | `10.415` | `10.415` | `0.000` | `0.0%` | `$301.47B` |
| **Operational — With Expansion** | `37` | `8.531` | `20.299` | `10.833` | `25.804` | `14.971` | `45.1%` | `$768.98B` |
| **Greenfield — Under Construction** | `20` | `0.000` | `13.299` | `0.000` | `18.246` | `18.246` | `54.9%` | `$503.79B` |
| **Permitted / Announced / Cancelled** | `0` | `0.000` | `0.000` | `0.000` | `0.000` | `0.000` | *Omitted by filter* | `$0.00B` |
| **Total Fleet** | **`101`** | **`16.489`** | **`41.556`** | **`21.248`** | **`54.465`** | **`33.217`** | **`100.0%`** | **`$1,574.24B`** |

Named flagship programs recorded in Epoch's `Project` column cluster **`24.603 GW`** (`45.2%` of planned capacity): **`Stargate`** (`8` sites, `1.434` active / `11.147` planned GW, `$300.59B`), **`Project Rainier`** (`4` sites, `1.997` / `4.349` GW, `$137.02B`), **`Microsoft AI WAN`** (`2` sites, `1.301` / `3.675` GW, `$113.00B`), **`Hyperion`** (`1` site, `0` / `2.786` GW, `$78.19B`), **`Prometheus`** (`1` site, `1.083` / `1.848` GW, `$53.83B`), and **`10 GW Hyperscale 2.0`** (`1` site, `0.252` / `0.798` GW, `$26.52B`).

### Top-15 Campuses by Peak Planned Total Facility Power (`v_datacenter_pipeline`)

| Rank | Campus | Owner (`Confidence`) | Loc | Status | Active MW | Planned MW | PUE | Planned CapEx (`$B`) | Planned `H100e (M)` | Water (`M gal/yr`) | Target Online |
| ---: | :--- | :--- | :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| 1 | Microsoft Fairwater Wisconsin | `microsoft` (`confident`) | US-WI | `operational` | `442` | `2,816` | `1.198` | `$88.91` | `7.12` | `2.81` | `2030-03-30` |
| 2 | Meta Hyperion | `meta-ai` (`confident`) | US-LA | `under_construction` | `0` | `2,786` | `1.350` | `$78.19` | `5.24` | `—` | `2028-12-31` |
| 3 | OpenAI Stargate New Mexico | `oracle` (`confident`) | US-NM | `under_construction` | `0` | `2,450` | `1.400` | `$66.29` | `5.10` | `7.30` | `2028-12-31` |
| 4 | Colossus 2 | `xai` (`confident`) | US-TN | `operational` | `1,680` | `2,395` | `1.348` | `$67.28` | `2.12` | `—` | `2027-03-05` |
| 5 | Anthropic-Amazon New Carlisle | `amazon` (`confident`) | US-IN | `operational` | `1,244` | `2,310` | `1.200` | `$72.92` | `1.75` | `7,665.00` | `2028-03-17` |
| 6 | OpenAI Stargate Shackelford | `oracle` (`confident`) | US-TX | `under_construction` | `0` | `1,960` | `1.400` | `$53.03` | `4.56` | `—` | `2027-08-15` |
| 7 | Meta Prometheus | `meta-ai` (`confident`) | US-OH | `operational` | `1,083` | `1,848` | `1.300` | `$53.83` | `2.23` | `—` | `2027-09-30` |
| 8 | QTS Cedar Rapids | `meta-ai` (`speculative`) | US-IA | `under_construction` | `0` | `1,587` | `1.401` | `$42.92` | `2.25` | `—` | `2026-12-31` |
| 9 | OpenAI Stargate UAE | `g42` (`likely`) | AE-Abu Dhabi | `operational` | `280` | `1,400` | `1.400` | `$37.88` | `2.02` | `—` | `2028-01-01` |
| 10 | OpenAI Stargate Michigan | `oracle` (`confident`) | US-MI | `under_construction` | `0` | `1,383` | `1.400` | `$37.43` | `2.88` | `—` | `2028-12-31` |
| 11 | OpenAI Stargate Wisconsin | `oracle` (`confident`) | US-WI | `under_construction` | `0` | `1,300` | `1.441` | `$34.17` | `2.63` | `—` | `2028-12-31` |
| 12 | Goodnight | `alphabet` (`speculative`) | US-TX | `under_construction` | `0` | `1,294.1` | `1.286` | `$38.11` | `2.28` | `—` | `2027-03-15` |
| 13 | OpenAI Stargate Milam | `softbank` (`confident`) | US-TX | `under_construction` | `0` | `1,200` | `1.400` | `$32.46` | `2.50` | `—` | `2028-12-31` |
| 14 | OpenAI Stargate Abilene | `oracle` (`confident`) | US-TX | `operational` | `1,154` | `1,154` | `1.400` | `$31.21` | `1.02` | `—` | `—` |
| 15 | Google Fort Wayne | `alphabet` (`confident`) | US-IN | `operational` | `207` | `1,035` | `1.197` | `$32.69` | `2.94` | `—` | `2028-06-23` |

---

## 3. Geography, Owner Concentration & Colocation Opacity

The United States accounts for **`79/101` (`78.2%`)** of tracked campuses, **`17.376 GW` (`81.8%`)** of active facility power, and **`45.891 GW` (`84.3%`)** of planned facility power across `13` countries:

| Country | Sites | Active Facility (GW) | Planned Facility (GW) | Share of Planned |
| :--- | ---: | ---: | ---: | ---: |
| **US** (United States) | `79` | `17.376` | `45.891` | `84.3%` |
| **CN** (China) | `7` | `1.359` | `4.163` | `7.6%` |
| **MY** (Malaysia) | `4` | `1.722` | `1.956` | `3.6%` |
| **AE** (United Arab Emirates) | `1` | `0.280` | `1.400` | `2.6%` |
| **PT** (Portugal) | `1` | `0.040` | `0.280` | `0.5%` |
| **FI** (Finland) | `1` | `0.090` | `0.196` | `0.4%` |
| **NO** (Norway) | `2` | `0.055` | `0.179` | `0.3%` |
| **GB** (United Kingdom) | `1` | `0.124` | `0.124` | `0.2%` |
| **ID** (Indonesia) | `1` | `0.094` | `0.094` | `0.2%` |
| **SE** (Sweden) | `1` | `0.000` | `0.067` | `0.1%` |
| **AU** (Australia) | `1` | `0.057` | `0.057` | `0.1%` |
| **FR** (France) | `1` | `0.044` | `0.044` | `0.1%` |
| **IS** (Iceland) | `1` | `0.007` | `0.013` | `<0.1%` |

- **Owner Concentration**: Five named corporate allocators hold **`36.107 GW` (`66.3%`)** of total planned capacity — `meta-ai` (`18` sites, `10.107 GW`, `$286.69B`), `oracle` (`6` sites, `8.341 GW`, `$224.87B`), `alphabet` (`20` sites, `7.626 GW`, `$235.97B`), `microsoft` (`7` sites, `5.279 GW`, `$157.93B`), and `amazon` (`5` sites, `4.754 GW`, `$149.82B`). Owner attribution confidence breaks down to `81` `confident`, `6` `likely`, `4` `speculative`, and `10` `unreported`.
- **10 Blank-Owner Colocation Campuses (`4.108 GW`, `7.5%`, `$113.75B`)**: Epoch tracks *compute owners*, leaving `10` operational wholesale/colocation campuses with blank `Owner` and `Users` — mapped honestly to `other-industry` (`owner_confidence: 'unreported'`): `DayOne Nusajaya` (`MY`, `662 MW`), `Envision Galaxy Ulanqab` (`CN`, `153 → 612 MW`), `DayOne Kempas` (`MY`, `590.4 MW`), `STACK Infrastructure NVA02` (`US-VA`, `118 → 487 MW`), `YTL Johor` (`MY`, `155 → 389 MW`), `QTS Richmond 3` (`US-VA`, `202 → 336 MW`), `QTS Richmond 1` (`US-VA`, `333 MW`), `Stream Phoenix` (`US-AZ`, `77 → 267 MW`), `QTS Richmond 2` (`US-VA`, `252 MW`), and `Vantage TX1` (`US-TX`, `44.8 → 179.2 MW`).
- **Power-Source Evidence & Zoning Friction**: `37/101` sites carry explicit power-source evidence (`23` `grid` only, `5` `grid+natural_gas`, `3` `grid+renewables`, `2` `renewables` only, `1` `nuclear_ppa` [`AWS Berwick`], `1` `natural_gas` [`Meta Eagle Mountain`], `1` `natural_gas+renewables` [`OpenAI Stargate New Mexico`], `1` `grid+natural_gas+renewables` [`Colossus 1`]; `64/101` unreported). Only **`1/101`** (`Colossus 1`) triggers `zoning_friction_flag` via explicit source evidence (*Southern Environmental Law Center / NAACP Gas Permit Appeal*, July 2025) — illustrating Epoch's minimal regulatory-dispute tagging relative to dedicated permitting trackers queued for `P4.19`.

---

## 4. Cooling Architecture, `670`-SKU Reference Library & Water Transparency Cliff

- **Timeline Cooling Disclosures**: `67/101` campuses contain cooling-equipment observations in `data_center_timelines.csv`, and **`30/101`** name an explicit technology class: **`21`** `cooling_tower_evaporative`, **`9`** `air_cooled_chiller`, **`2`** `dry_cooling_condenser` (`Colossus 2`, `Google Storey County`), **`0`** explicit `water_cooled_chiller`, and **`0`** explicit `liquid_direct_to_chip` (satellite imagery cannot observe interior rack cold-plates/CDUs).
- **Bundled `670`-SKU HVAC Reference Library** *(summarized from ZIP, excluded from campus SQL aggregations)*:
  - `data_center_chillers.csv`: **`143` SKUs** (`88` air-cooled, `55` water-cooled; rated cooling capacity **`12.5–14,067.4 kW`**).
  - `data_center_cooling_towers.csv`: **`527` SKUs** (central estimated cooling capacity **`400–22,310 kW`**).
  - `chip_types.csv`: **`32` accelerator specifications** used by Epoch for H100-equivalent and TDP mapping.
- **Water Transparency Cliff (`90.1%` Unreported)**: Only **`10/101` (`9.9%`)** campuses report `Water use (MGD)` in `data_center_timelines.csv`, summing to **`8,997.96 M gal/yr`** (`24.65 MGD` peak sum). **`Anthropic-Amazon New Carlisle` alone accounts for `7,665.00 M gal/yr` (`21.0 MGD`, `85.2%` of disclosed water)**, followed by `Google Pryor (North)` (`833.20 M gal/yr`, `2.28 MGD`), `Google New Albany` (`352.59 M gal/yr`, `0.97 MGD`), `AWS Berwick` (`47.09 M gal/yr`), `Google Omaha` & `Google Papillion` (`32.12 M gal/yr` each), `Meta Kuna` (`25.55 M gal/yr`), `OpenAI Stargate New Mexico` (`7.30 M gal/yr`), `Microsoft Fairwater Wisconsin` (`2.81 M gal/yr`), and `Google Storey County` (`0.18 M gal/yr`). The remaining `91/101` campuses disclose zero water telemetry.

---

## 5. Independent Triangulation, Steelmanned Counter-Evidence & Limits

### Triangulation Against IEA *Energy and AI* Global Baseline
According to the International Energy Agency (*Energy and AI* special report), total **global** data-centre electricity demand stood at **`~415 TWh`** in 2024 (~`47.37 GW` continuous average draw, ~`1.5%` of world electricity) and projects to **`~945 TWh`** by 2030 (~`107.88 GW` continuous average draw, `+15%/yr`). Converting Epoch's frontier-AI-only subset as an upper bound:
- Active **`21.248 GW`** facility capacity = `186.1 TWh/yr` at `100%` load factor (`130–149 TWh/yr` at `70–80%` load factor → ~`31–36%` of IEA's 2024 baseline, consistent with post-2024 frontier expansion).
- Planned **`54.465 GW`** capacity through `2030-03-30` = `477.1 TWh/yr` at `100%` load factor (`334–382 TWh/yr` at `70–80%` load factor → ~`35–40%` of IEA's `945 TWh` 2030 base case), leaving headroom for general enterprise cloud, legacy IT, and untracked non-Western capacity.
- **Direct Next-Step Reconciliation**: `P4.04` (Epoch AI Chip Sales) will cross-check `17.513M` operational `H100-eq` and `21.248 GW` against cumulative global accelerator shipments and TDP draw.

### Steelmanned Counter-Evidence & Epistemic Limits
1. **Severe Satellite Survivorship Bias (`0` Pre-Groundbreaking or Cancelled Sites)**: Epoch requires observable earthworks, buildings, or primary permits before adding a campus, producing **`0` `permitted`, `0` `announced`, and `0` `delayed_or_cancelled` rows**. True announced-to-operational hype ratios (including utility queue dropouts and moratorium cancellations) are strictly *larger* than Epoch's `2.56×` multiple — deferred to **`P4.18`** (*LBNL Queued Up*) and **`P4.19`** (moratoriums & PPAs).
2. **US/Western Visibility Asymmetry**: China shows only `7/101` campuses (`4.163 GW`, `7.6%`) — likely under-representing state-affiliated domestic clusters where Epoch explicitly notes withheld sources (*"available to researchers on request"* on `China Unicom Hohhot`).
3. **Modeled vs. Utility-Metered PUE & Power**: Implied PUE (`1.000–1.515`, fleet `1.289`) is inferred from satellite-visible chiller/tower footprint calibrated against the `670`-SKU HVAC catalog rather than audited utility meter data; interior liquid cooling shifts could change real PUE without changing exterior rooftop footprints.
4. **Water & Queue Blind Spots**: `91/101` missing water disclosures prohibit extrapolating `New Carlisle`'s `3.32 M gal/yr/MW` rate onto air-cooled or dry-cooled campuses (`Fairwater Wisconsin`, `Colossus 2`). `announced_date` and `grid_queue_wait_years` remain honestly `null` until utility filings are linked in `P4.18`.
5. **Execution Slippage Risk**: Reaching `54.465 GW` requires completing `$949.62B` in incremental CapEx (`$1,574.24B - $624.62B`) and `33.217 GW` of incremental grid/on-site power by `2030-03-30`, directly colliding with `3–7 yr` transmission queues and transformer/turbine bottlenecks (`blk/energy-grid-zoning-ceilings`, `blk/capex-depreciation-patience`).
