# Geopolitical Tensions, Export Controls & Conflict Scenarios Across the AI Supply Chain (`2020–2026`)

> **Epistemic Status**: `[EVIDENCE]` · Step `P4.09` (Ring 2/3/4) · Snapshot Date: `2026-12-26` *(Wave 1/2 sync: repaired USGS bash-`$` title/description corruptions, backfilled `linked_org_ids`, current repo `1,828` `100%` local `.md` sources)*  
> **Primary SQLite View**: `v_geopolitical_export_controls` (`33` `infrastructure_non_ip` rows across `4` bilateral theaters; `v_copyright_litigation_timeline` strictly isolated at `46` Ring 1B rows)  
> **Academic Research & Non-Investment-Advice Notice**: Strictly academic geopolitical, export-control, and industrial-policy research anchored in official Federal Register notices, government releases, and public filings; not financial or investment advice.  
> **Scope Boundary**: Statutory export controls, retaliatory mineral regimes, allied licensing friction, and military/gray-zone escalation scenarios only. Natural/climate hazards (`Hualien M7.4`, `Hurricane Helene`, `Taiwan 2021 drought`, `freshwater-arid-hubs`) were completed in [`P4.10`](./supply-chain-disasters-and-climate.md); cascading DAG blast-radius modeling (`blockers.yaml`) in [`P4.11`](./ai-supply-chain-spof-fragility.md); Brier-scored conflict probabilities (`forecasts.jsonl`, `56` rows) in [`P4.32`](../audits/preregistered-forecasts-v1.md).

---

## 1. Executive Summary & 4-Theater Master Ledger

Between May 2020 and December 2026, sovereign intervention shifted the binding constraint on global AI compute from pure physics and capital expenditure to **mutually asymmetric chokepoint weaponization** spanning four interlocking theaters. Querying `v_geopolitical_export_controls` in `dist/ai-research.sqlite` (`79` total `policy_social_events`: `46` Ring 1B copyright/music-labor events + **`33` `infrastructure_non_ip` geopolitical/export-control events**) yields the following distribution:

| Bilateral Theater | `export_control` | `geopolitical_escalation` | Total | Dominant State Lever |
| :--- | ---: | ---: | ---: | :--- |
| **`us_china`** | `15` | `0` | **`15`** | US BIS FDPR/ECCN/remote-access rules vs. China MOFCOM mineral bans & rolling truces |
| **`us_allies_nl_jp_de`** | `5` | `2` | **`7`** | US–NL–JP trilateral controls, FDPR exemptions & Dec 2026 S. 6088 MATCH Act (`150`-day clock) |
| **`china_taiwan`** | `0` | `6` | **`6`** | PLA encirclement drills (`2022–2025`), maritime quarantine vs. LNG cliff & ASML remote disablement |
| **`korean_peninsula`** | `3` | `2` | **`5`** | BIS PRC VEU waiver grant (`2023`) → revocation (`2025`), ROK HBM alignment & DPRK–Russia pact |
| **Total (`v_geopolitical_export_controls`)** | **`23`** | **`10`** | **`33`** | **All `33` locked to `content_modality: "infrastructure_non_ip"`** |

> *Deviation Transparency Note*: `runs/phase_4_step_09/plan.md` estimated `11–13` `us_china` rows (`28–34` total). Keeping `2026-01-15` H200 case-by-case loosening (`91 FR 1684`, `mixed`) un-conflated from `2026-11-19` remote-access tightening (`91 FR 74970`, `constraining`) and `2026-12-15` quantum/Cryo-ECAD (`91 FR 82664`, `constraining`) places `us_china` at `15` rows while total appended events (`33`) and total `policy_social_events` (`79`) land squarely inside `plan.md`'s `28–34` / `74–80` target bands.

**Chokepoint Event Exposure (`json_each(linked_chokepoint_ids)`)**: Across the `19`-node `supply_chokepoints` DAG (`15/19` audited, unchanged from `P4.08`), `11` nodes carry direct statutory or escalation links: `tsmc-advanced-node` (`15`), `hbm-memory` (`9`), `asml-euv` (`8`), `nvidia-broadcom-optical` (`7`), `gallium-germanium` (`7`), `zeiss-euv-mirrors` (`4`), `us-eda-software` (`4`), `trumpf-lasertec-euv-subsystems` (`4`), `ndfeb-rare-earth-magnets` (`2`), `ajinomoto-abf-substrate` (`2`), and `japan-wafers-photoresists` (`1`).

---

## 2. US–China Asymmetric Chokepoint Ledger (`2020–2026`)

Washington and Beijing do **not** contest the same layer of the DAG. The United States leverages **design/EDA/tool/foundry extraterritoriality** (FDPR + Entity List + `2026` remote-access controls), while China leverages **refining/mineral dominance** paired with reversible **rolling-truce suspensions**.

### 2.1 U.S. BIS Statutory Ladder (`14` Live-Cached Federal Register Rules)

| Date | Citation (FR Doc) | Rule Scope & Key Mechanism | Direction | Source |
| :--- | :--- | :--- | :--- | :--- |
| `2020-05-19` | `85 FR 29849` (`2020-10856`) + `85 FR 51596` (`2020-18213`) | Expanded General Prohibition Three (FDPR) + 38 non-US Huawei affiliates; cut HiSilicon from TSMC | `constraining` | `src-bis-fr-2020-10856-huawei-fdpr` |
| `2022-08-15` | `87 FR 49979` (`2022-17125`) | Wassenaar Sec. 1758 ECAD software controls for GAAFET (`3nm`-class) ICs & ultra-wide-bandgap substrates | `constraining` | `src-bis-fr-2022-17125-ecad-gaafet` |
| `2022-10-13` | `87 FR 62186` (`2022-21658`) | Oct 7 IFR: ECCN `3A090` A100/H100 thresholds, US-person servicing ban, `<16/14nm` / `<=18nm` DRAM / `>=128L` NAND caps | `constraining` | `src-bis-fr-2022-21658-oct7-ac-sme` |
| `2023-10-25` | `88 FR 73458` (`2023-23055`) + `88 FR 73424` (`2023-23049`) | Replaced interconnect cap with TPP/performance density (blocked A800/H800); tightened DUV/SME & Macau/D:1/D:4/D:5 | `constraining` | `src-bis-fr-2023-23055-ac-update` |
| `2024-12-05` | `89 FR 96790` (`2024-28270`) | Dec 2 IFR: ECCN `3A090.c` HBM bandwidth-density controls, 24 SME categories, ~140 PRC entities, 2 FDPRs | `constraining` | `src-bis-fr-2024-28270-hbm-fdpr` |
| `2025-01-15` | `90 FR 4544` (`2025-00636`) + `90 FR 5298` (`2025-00711`) | Biden 3-tier global AI Diffusion IFR + closed-weight controls; **never enforced** — May 13, 2025 BIS rescission + Huawei Ascend `910B/C/D` GP10 warning | `mixed` | `src-bis-fr-2025-00636-ai-diffusion` |
| `2026-01-15` | `91 FR 1684` (`2026-00789`) | **Policy oscillation**: shifted Nvidia H200 / equivalent exports to China & Macau from presumption of denial to case-by-case review (US supply/non-diversion certs) | `mixed` | `src-bis-fr-2026-00789-h200-review` |
| `2026-11-19` | `91 FR 74970` (`2026-23529`) | Overseas data-center remote-access limits (D:5/Macau SI training), diversion-hub licensing (`ID`, `MY`, `SG`, `TH`, `BR`), tighter foundry/packager presumptions, **codified AI Diffusion rescission** | `constraining` | `src-bis-fr-2026-23529-remote-access-16nm` |
| `2026-12-15` | `91 FR 82664` (`2026-25447`) | 4 new / 4 revised CCL ECCNs: worldwide licensing on helium refrigeration, Cryo-ECAD, resonator cavities & backside power delivery (BSPD) | `constraining` | `src-bis-fr-2026-25447-quantum-cryo-ecad` |

**2025–2026 Policy Oscillation**: Comparing `90 FR 4544` (Jan 2025 broad global quotas), May 2025 non-enforcement + GP10 Huawei Ascend warning, `91 FR 1684` (Jan 2026 conditional H200 case-by-case opening), and `91 FR 74970` (Nov 2026 remote-access + 5-country diversion-hub tightening) shows US semiconductor policy oscillating between allied-tier deregulation, transactional hardware sales, and targeted cloud/foundry choke-point closure.

### 2.2 China MOFCOM Retaliation & USGS MCS 2026 Empirical Price/Volume Shocks

| Date | Instrument | Target Minerals / Mechanism | Audited USGS MCS 2026 Market Impact | Status (Dec 2026) |
| :--- | :--- | :--- | :--- | :--- |
| `2023-07-03` | `MOFCOM/GAC Ann. 2023 No. 23` (eff. Aug 1) | Gallium & Germanium | CN **`99%`** primary Ga (`900t/yr`, US `0` since 1987); CN Jan–Sep Ge exports fell `36,656 kg` (`2023`) → `7,520 kg` (`2025`); EU Ge doubled `$1,991→$4,100/kg` (peak `$5,380/kg` Oct 2025) | Licensing active |
| `2023-10-20` | `MOFCOM/GAC Ann. 2023 No. 39` (eff. Dec 1) | High-purity natural & synthetic graphite | CN **`1.40Mt / 1.80Mt` (`77.8%`)** natural mine; US **`100%`** net import reliance (`46%` CN 2021–24) | Licensing active (stricter US review) |
| `2024-08-15` | `MOFCOM/GAC Ann. 2024 No. 33` (eff. Sep 15) | Antimony ore, metal, oxide & tech | CN `40kt / 110kt` (`36.4%` mine; `66%` US oxide imports); US price jumped `$9.80` (Aug 2024) → `$18.10` (Dec) → **`$27.50/lb`** (Jun 2025); US reliance `86%→91%` | Licensing active |
| `2024-12-03` | `MOFCOM Ann. 2024 No. 46` (Dual-Use Regs) | US military dual-use ban + in-principle US ban on Ga, Ge, Sb, superhard | Paired with unified Dual-Use Regs (eff. Dec 1, 2024); US Ge metal imports dropped **`-67%`** (`21t→7t`) | Temporary suspension post-Busan (military ban stands) |
| `2025-02-04` / `2025-04-04` | `MOFCOM 2025 Ann. 10 & Ann. 18` | W, Te, Bi, Mo, In (Feb); **7 medium/heavy REEs** (`Sm, Gd, Tb, Dy, Lu, Sc, Y`) + NdFeB/SmCo magnets (Apr) | CN tungsten **`67kt / 85kt` (`78.8%`)**; Rotterdam 65% conc. `$266→$551/mtu` (`+107%`), APT **`$331→$675/mtu` (`+104%`)**; REE mine CN `69.2%` | **Baseline licensing active throughout 2026** |
| `2025-10-09` → `2025-11-07` | `MOFCOM 2025 Ann. 61 & Ann. 70` | **Mirror-FDPR `0.1%` extraterritorial de minimis** on foreign rare-earth items | Issued pre-APEC; after Oct 30, 2025 Xi–Trump **Busan Summit**, Ann. 70 suspended Ann. 61/57 for 1 yr (rolled toward early 2027) | **Rolling temporary suspension** (bargaining overhang) |

**Structural Insight — Reversible Truce Leverage**: Whereas US Federal Register restrictions tend to ratchet statutory baseline controls across years, Beijing proved in `2025–2026` it can pair active baseline licensing (`Apr 2025 Ann. 18`) with **suspendable extraterritorial threats** (`Oct 2025 Ann. 61` `0.1%` rule), preserving coercive optionality for summit negotiations without permanently sacrificing foreign-customer share.

---

## 3. US–Netherlands–Japan–Germany Allied Licensing Friction

The European EUV triopoly (`ASML`, `Carl Zeiss SMT`, `TRUMPF`) and Japanese WFE/material incumbents (`Tokyo Electron`, `Lasertec`, `Shin-Etsu`, `SUMCO`, `JSR`, `TOK`) sit at the fault line between US national-security extraterritoriality and allied export sovereignty:

1. **Undisclosed Trilateral Alignment (`2023-01-27`)**: Washington, The Hague, and Tokyo agreed on an unpublished framework so Dutch/Japanese capitals could implement country-neutral domestic rules (`METI` 23 SME items `2023-05-23`, eff. `2023-07-23`; Dutch `NXT:2000i+` order `2023-06-30`, eff. `2023-09-01`) without formally invoking US EAR jurisdiction.
2. **Mid-Contract Revocations & Sovereignty Reassertion (`2024`)**: The Hague partially revoked `NXT:2050i`/`2100i` licenses (`2024-01-01`), then expanded national licensing on `2024-09-06` (`NXT:1970i`/`1980i`) specifically to reclaim licensing review from US EAR extraterritoriality.
3. **Asymmetric FDPR Exemptions (`2024-12-05`)**: `89 FR 96790` exempted aligned partners (`NL`, `JP`) from selected FDPR rules while leaving German optical/laser/EDA sub-tier champions (`Carl Zeiss SMT`, `TRUMPF`, `Siemens EDA`) exposed to secondary US licensing and aftermarket servicing disputes.
4. **The December 2026 Legislative Showdown (`S. 6088` ENR — *Export Controls Modernization Act / MATCH Act*)**: Cached verbatim from `govinfo.gov` (`BILLS-119s6088enr.htm`), `S. 6088` passed the Senate by unanimous consent (`2026-12-20`) and the House `331–0` (`2026-12-21`).
   - **`Sec. 2`**: Statutory license requirement (no general license) for covered/restricted ICs to countries of concern, plus `15`-day Congressional pre-approval certification.
   - **`Sec. 3` (MATCH Act)**: Gives allied supplier countries (`NL`, `JP`) **`150 days`** post-enactment to harmonize chokepoint SME controls **and aftermarket servicing licenses** for covered PRC facilities — otherwise mandating **unilateral US extraterritorial jurisdiction** (`Sec. 3(c)(2)`) over foreign-produced equipment unless waived.
   - **`Sec. 4` & `Sec. 6`**: Chip-security tracking provisions and measures blocking large-scale adversarial model distillation.
   - **Allied Pushback**: Dutch PM **Rob Jetten** condemned the bill as *"unnecessary and unwise"*, EU Council President **António Costa** rejected extraterritorial overreach against allies, Japan voiced sovereignty concerns, and **ASML** (`2026-12-22`, `src-asml-match-act-statement-2026`, WAF-403 honest `null` SHA) warned that severing China servicing obligations risks IP leakage, supply-chain disruption, and accelerated indigenous substitution.

---

## 4. China–Taiwan 4-Tier Escalation Ladder, "Silicon Shield" & Remote EUV Disablement

Combining `P4.06` (`TSMC` fabricates **`96.29%`** of `2026-Q2` global `H100e`: `30.479M / 31.654M`), `P4.08` (**air-freight chips vs. Taiwan's `10–11 day` LNG buffer**, `>94%` imported energy, nuclear closed `2025`), and `CSIS` China Power Project studies yields a **4-tier escalation ladder** — *not* a binary peace-vs-invasion switch:

| Tier | Scenario Class | Historical / Empirical Anchors | Mechanism Hitting AI Silicon | Estimated Disruption Horizon (`P4.05`/`P4.06` Bounds) |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Gray-Zone Military Drills** | `Aug 2022` Pelosi live-fire; `Joint Sword-2024A` (May 2024), `2024B` (Oct 2024), `Strait Thunder-2025A` (Apr 1–2, 2025), `Justice Mission-2025` (Dec 29–30, 2025) — **`8` major drills post-2022** | Temporary airspace/sea-lane diversions; rising marine/aviation insurance premia; psychological pressure | Days to weeks; zero confirmed wafer halts to date |
| **2** | **CCG Law-Enforcement Quarantine** | `CSIS` (*How China Could Quarantine Taiwan*, Jun 2024) + `Joint Sword-2024B` CCG integration | Coast-guard "customs inspections" induce commercial shipper/insurer self-compliance **without formally declaring war**; targets bulk LNG tankers even while air cargo attempts rerouting | **Weeks to months**: depletes `10–11 day` LNG buffer unless US/allied escorts intervene |
| **3** | **Full PLA Military Blockade** | `Strait Thunder-2025A` (simulated LNG/port strikes), `Justice Mission-2025` (port blockade), `CSIS` (*Lights Out?*, 2025) | Severing Yung-An (`576 Bcf`), Taichung (`293 Bcf`), Taoyuan (`144 Bcf`) LNG (`1,013 Bcf/yr`) halts grid power to Hsinchu/Tainan/Kaohsiung fabs **even if silicon wafers fly** | **3–12+ months** acute grid/chemical halt; severe allied convoy battle risk |
| **4** | **Kinetic Invasion / Forced Seizure** | Cross-Strait amphibious/missile assault | Physical destruction of cleanrooms, power substations, and/or CoWoS/EUV bays + remote lockout | **`24–84 months`** global `<5nm` rebuild (`5–12 yr` diversification) |

**Factual Limits of ASML/TSMC Remote EUV Disablement (`2024-05-21`, `src-bloomberg-asml-remote-disable-2024`)**: Consultations disclosed that ASML can remotely disable installed EUV scanners (software update/diagnostics lockout). Analytical realism requires separating deterrence from myth:
- **What it CAN do**: Freeze automated calibration/updates and cut off `ASML`/Zeiss/TRUMPF proprietary spares and specialty chemicals (`Shin-Etsu`/`TOK`/`JSR`), degrading fab utilization toward failure within **`3–12 months`** (Tier 3 from `P4.05`).
- **What it CANNOT do**: It cannot reclaim chips already shipped to hyperscalers, stop offline DUV legacy fabs instantly, or substitute for physical power/water grid survival; conversely, PRC seizure of undamaged fabs would still yield near-zero sustainable `<5nm` production without the non-Chinese EUV consumables chain.

---

## 5. Korean Peninsula Second-Front HBM Exposure

Global AI compute faces a **correlated second East-Asian front** `40–90 km` south of the DMZ:

- **Physical Concentration (`P4.06`)**: South Korea (`SK hynix` Icheon/Cheongju + `Samsung` Pyeongtaek/Hwaseong) accounts for **`~77–82%`** of global HBM3E/HBM4 capacity amid the historic 2026 memory margin inversion (`SK hynix` 3Q26 `~80%` OPM, `Samsung` 3Q26 DS `~72%` OPM, `Micron` Q1 FY27 `86.7%` GM with `43.1%` long-lived assets in **Taiwan** — meaning Micron's Taichung HBM hub is co-exposed to the Taiwan theater!).
- **Conventional Escalation Signals (`2024`)**:
  - `2024-06-18`: **DPRK–Russia Treaty on Comprehensive Strategic Partnership** (*Art. 4* mutual-defense clause committing immediate military aid).
  - `2024-10-15`: **DPRK demolition of Gyeongui & Donghae inter-Korean roads/railways** north of the MDL following constitutional "hostile state" designation, highlighting artillery/ballistic-missile proximity to Seoul–Icheon–Pyeongtaek.
- **Regulatory Whipsaw (`2023–2025`)**:
  - `2023-10-17` (`88 FR 71478`, `2023-22873`): BIS converted temporary 1-year grace periods into **indefinite Validated End-User (VEU) waivers** for Samsung Xi'an and SK hynix Wuxi/Dalian (excluding EUV).
  - `2024-12`: BIS `89 FR 96790` added ECCN `3A090.c` HBM bandwidth-density controls; Seoul/MOTIE aligned screening (`SK hynix`/`Samsung` focused HBM3E/HBM4 on US hyperscalers).
  - `2025-09-02` (`90 FR 42321`, `2025-16735`, **eff. `2025-12-31`**): BIS **revoked** PRC VEU authorizations for **Samsung China, SK hynix China, and Intel Dalian**, snapping allied memory fabs inside China back to case-by-case US licensing.
- **HBM4 Cross-Theater Coupling (`P4.06`)**: `SK hynix`'s April 2024 MOU outsourcing **HBM4 `2,048`-bit logic base dies to TSMC** links both East-Asian theaters in series — a Taiwan Strait halt now throttles both `<5nm` logic AND HBM4 stacks simultaneously.

---

## 6. Live SQLite Cross-Reconciliation (`P4.03` × `P4.04` × `P4.08` × `P4.09`)

| Canonical Metric (Live SQLite `dist/ai-research.sqlite`) | Value | Geopolitical Implication |
| :--- | :--- | :--- |
| Global `2026-Q2` H100e stock (`chip_supply`) | **`31.6538M H100e`** | `96.29%` TSMC (`tsmc-advanced-node`, `15` events) vs. `3.71%` SMIC |
| China-market `2026-Q2` units vs. H100e (`chip_supply`) | **`14.57%` units / `4.95%` H100e** (`1.5664M`) | **`2.94×` compute-density penalty** empirically attributable to `2022–2026` export controls |
| NVIDIA `2026-Q2` H100e share (`chip_supply`) | **`20.9748M` (`66.26%`)** | Direct target of `89 FR 96790`, `91 FR 1684` (H200), `91 FR 74970` (remote access) |
| Planned AI campus power (`data_centers`, `101` sites) | **`54.465 GW`** (US **`45.891 GW` = `84.3%`**) | Overwhelmingly US-sited demand dependent on East-Asian wafers/HBM + Chinese minerals |
| `policy_social_events` partition | **`79` total (`46` Ring 1B / `33` `P4.09`)** | `v_copyright_litigation_timeline` remains exactly **`46` rows** (`0` cross-contamination) |

---

## 7. Steelmanned Counter-Evidence & Bidirectional Falsification

A rigorous audit must test the strongest arguments **against** catastrophic decoupling or imminent conflict:

1. **"Reverse Silicon Shield" (PRC Self-Harm Deterrence)**: China relies heavily on Taiwanese foundry chips and global markets for its own consumer electronics, EV, and industrial base. A blockade or invasion that destroys TSMC cleanrooms and triggers US/EU/JP mineral and financial sanctions would inflict acute domestic economic contraction on Beijing — creating strong mutual deterrence.
2. **Adaptation, Multi-Patterning & Algorithmic Compression**: Export controls have *slowed* rather than halted PRC AI capability. `SMIC` uses DUV SAQP multi-patterning (reaching `3.71%` of `2026-Q2` global H100e via `Ascend 910C`), `DeepSeek-V3` demonstrated an **`11.5×` training-FLOP reduction** vs. `Llama 3.1 405B` (`P4.02`), and BIS itself acknowledged active diversion via `ID`/`MY`/`SG`/`TH`/`BR` in `91 FR 74970`.
3. **Rolling Mineral Truces & Non-China Supply Response**: The Nov 2025 Busan APEC truce (`MOFCOM Ann. 70`) suspended `Ann. 61`'s `0.1%` rule for over a year. Meanwhile, USGS MCS 2026 documents real supply elasticity: an Idaho antimony mine (`$80M` DoW conditional award, broke ground Oct 2025), Montana Stibnite Hill restart (Nov 2025), Kazakhstan's Boguty tungsten ramp (`2,400 t` in 2025), Tanzania graphite doubling to `75,000 t`, and DoW/DOE gallium DPA Title III demos (`P4.08`).
4. **Allied Compromise Precedent (`2023–2024`)**: Despite harsh rhetoric over the Dec 2026 `MATCH Act`, Washington, The Hague, and Tokyo repeatedly found face-saving domestic-law compromises (`Jun 2023`, `Sep 2024`) rather than triggering full trade retaliation against each other.
5. **73-Year US–ROK Extended Deterrence**: Pyongyang has refrained from kinetic strikes on South Korean semiconductor hubs since the 1953 armistice; Seoul's KRW `622T` Yongin cluster and US/JP fab investments (`Micron` Boise/Clay/Hiroshima, `SK hynix` Indiana) gradually reduce single-corridor risk over `2028–2032`.

**Bidirectional Falsification Triggers** *(quantitative probabilities deferred to `P4.32`)*:
- **Escalation / Bear-Confirmation**: (a) Enactment of `S. 6088` triggers unilateral US FDPR invocation against NL/JP post-`150` days; (b) Beijing ends the `Ann. 70` suspension and enforces `0.1%` extraterritorial rare-earth licensing globally; or (c) any PLA/CCG exercise transitions to persistent (`>=7` day) LNG-tanker inspections or interceptions around Taiwan.
- **De-Escalation / Bull-Falsification**: (a) `S. 6088` is vetoed or resolved via bilateral servicing waiver preserving installed DUV uptime; (b) non-China primary gallium, refined antimony, and tungsten supply exceed `>=25%` global share while China's `Ann. 18` baseline restrictions soften; or (c) `>=25%` of frontier `<5nm` + CoWoS logic shifts off Taiwan before 2031 (`P4.06`/`P4.08` threshold).

---

## 8. Methodology, Provenance & Handoff (`P4.10`–`P4.11`)

- **Cache & Hash Verification**: All `31` `HTTP 200` primary payloads (`14` Federal Register API JSONs, `3` USGS MCS 2026 PDFs, `govinfo.gov` `S. 6088` enrolled bill HTML, `2` Georgetown CSET MOFCOM translations, `2` CSIS Taiwan analyses, `9` Wikipedia REST API summaries) are stored in gitignored `.cache/raw/geopolitical-tensions/2026-12-26/` with exact SHA-256 digests in `data/observations/sources.jsonl`.
- **Honest WAF-403 Handling**: `src-asml-match-act-statement-2026` (`investor.asml.com`, Akamai `403`) and `src-meti-sme-23-controls-2023` (`meti.go.jp`, WAF `403`) carry honest `content_sha256: null` with zero bypass attempts.
- **Federal Register HTML Bot-Gate Discovery**: `www.federalregister.gov/documents/...` HTML redirects automated fetches to `unblock.federalregister.gov`; `P4.09` anchors `canonical_url` directly to the official zero-auth JSON API (`https://www.federalregister.gov/api/v1/documents/<doc>.json`, `Public-Domain`) with the human HTML URL preserved in `wayback_url`.
- **Invalid Probe Rejected**: An initial IEA probe (`policies/26259`) resolved to an Ontario regulation (`<title>` check caught it immediately), was deleted from `.cache/`, and was **never** cited.
- **Next Steps**: `P4.10` audits seismic, typhoon, drought, flood, and extreme-weather hazards across all 19 nodes (completing `freshwater-arid-hubs`); `P4.11` runs end-to-end cascading DAG blast-radius modeling on `supply_chokepoints` and updates `data/registries/blockers.yaml`.
