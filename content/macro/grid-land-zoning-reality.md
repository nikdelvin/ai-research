# Land-Use Laws, Zoning Moratoriums, Ratepayer Tariffs, PPAs & Sovereign Campus Deals (`P4.19`)

> **Ring 2 Empirical Dossier (`Paper III` / `Paper IV`)** · **Date**: `2026-12-26` · **SQLite View**: `v_grid_land_zoning_policy` (`36` canonical `append_only` rows; `E1=7`, `E2=12`, `E3=17`, `0` nulls) · **Parent Fleet**: `101` Epoch AI frontier campuses (`21.248 GW` active → `54.465 GW` planned, `P4.03`) · **Coupled Grid/Tariff Panel**: `2,823` `P4.18` rows (`LBNL`, `EIA Form 861M`, `IEA`, `CSO Ireland`).
>
> **Academic Research & Non-Investment-Advice Notice**: Strictly academic energy-systems, land-use, and industrial-policy research anchored in audited SEC EDGAR filings, Federal Register records, regulatory dockets, and verified public press releases. Zero investment advice, zero anti-bot/WAF bypassing (`content_sha256: null` recorded honestly on `6` WAF-403/timeout hosts).

---

## 1. Executive Verdict & The `P4.03` `1/101` `zoning_friction_flag` Blind Spot

Physical AI scaling collides with a **multi-horizon temporal mismatch** across local politics, utility ratemaking, generation construction, and sovereign ambition:

- **The `1/101` Satellite Blind Spot**: In `P4.03`, only **`1 / 101`** satellite-tracked campuses (`dc-colossus-1`, `0.442 GW` = **`0.81%`** of `54.465 GW` planned global fleet) carried `zoning_friction_flag = 1`. Coupling `v_grid_land_zoning_policy` directly to `data_centers` via `json_each(linked_facility_ids)` reveals:
  - **`19 / 101` campuses** (**`20.329 GW`** planned = **`37.3%`** of global planned; **`8.524 GW`** active = **`40.1%`**) are directly linked to `P4.19`'s `36` policy, tariff, opposition, PPA, and sovereign-buildout records.
  - **`11 / 101` campuses** (**`13.048 GW`** planned = **`24.0%`**; **`6.369 GW`** active = **`30.0%`**) sit directly inside **constraining** `zoning_moratorium`, `community_opposition`, or `grid_tariff_ruling` events — a **`29.5×`** expansion in exposed planned GW versus Epoch's `0.442 GW` flag alone.
- **Cross-View Isolation Preserved**: All `36` rows set `content_modality = 'infrastructure_non_ip'`, `bilateral_theater = NULL`, and `hazard_class = NULL`, mechanically locking all four pre-existing `policy_social_events` views exact (`v_copyright_litigation_timeline = 46`, `v_geopolitical_export_controls = 33`, `v_supply_chain_disasters = 21`, `v_antitrust_acquihire_rulings = 10`).

| `P4.19` Category | Rows (`n`) | `E1` | `E2` | `E3` | Sum `capacity_mw` | Sum `monetary_impact_usd_m` | Dominant Friction Horizon |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **`zoning_moratorium`** | `7` | `0` | `1` | `6` | `70` *(NL threshold)* | `$3,600M` *(Tucson rejected)* | **`2024–2030`** (binding now) |
| **`community_opposition`** | `6` | `0` | `2` | `4` | `—` | `—` | **`2025–2026`** (active litigation) |
| **`grid_tariff_ruling`** | `7` | `3` | `1` | `3` | `605` *(thresholds/ISA)* | `$14,687M` *(PJM 25/26 RPM)* | **`2024–2027`** (immediate bills) |
| **`energy_ppa_deal`** | `8` | `4` | `3` | `1` | **`15,447`** *(ex-SMR 2030+)* | `—` | **`2025–2039`** (split horizons) |
| **`sovereign_subsidy`** | `8` | `0` | `5` | `3` | **`7,100`** *(targets + EO)* | **`$819,506M`** *(E2 pledges)* | **`2025–2035`** (pledge ≠ GW) |
| **Total (`v_grid_land_zoning_policy`)** | **`36`** | **`7`** | **`12`** | **`17`** | — | — | **Zero null `friction_domain` / `evidence_tier`** |

*Note*: `P4.10` `natural_disaster_climate` events (`pse-us-tx-sb6-large-load-2025`, `pse-us-tx-ercot-91gw-peak-batch-zero-2026`, `pse-ie-cso-dc-electricity-2024/2025`, `pse-nl-delta-programme-fund-gap-2026`, `pse-us-sw-usbr-colorado-24mo-2026`) are cross-referenced here without duplication.

---

## 2. Municipal & National Zoning Moratoriums (`US`, `IE`, `NL`)

The strictest siting freezes have struck the exact primary hubs where fiber density, hyperscaler cloud clusters, and power demand historically concentrated:

| `event_id` | Date | Geo | Docket / Statute | Core Constraint | Linked `data_centers` (GW) | Tier |
| :--- | :---: | :---: | :--- | :--- | :--- | :---: |
| `pse-nl-national-hyperscale-limit-2024` | `2024-01-01` | `NL` | `STB-2023-492-BKL-5-161BA` | National ban on `>=70 MW` **AND** `>10 ha` hyperscales outside Eemshaven & Agriport A7/Middenmeer (`Staatsblad 2023, 492`, effective `2024-01-01`) | `0` | `E3` |
| `pse-us-ga-atlanta-beltline-ban-2024` | `2024-09-03` | `US` | `ATL-ORD-24-O-1218-24-O-1222` | Prohibits new data centers inside BeltLine Overlay District and within `2,640 ft` (`0.5 mi`) of MARTA transit stations | `1` (`0.859`) | `E3` |
| `pse-us-va-loudoun-by-right-end-2025` | `2025-03-18` | `US` | `LOUDOUN-CPAM-ZOAM-DC-PHASE-1-2025` | Ends administrative by-right zoning across "Data Center Alley"; mandates legislative Special Exception (SPEX) review | `1` (`0.093`) | `E3` |
| `pse-nl-amsterdam-dc-ban-2030-2025` | `2025-04-18` | `NL` | `AMS-VESTIGINGSBELEID-DATACENTERS-2030` | Blocks new/expanding facilities (`>2,000 m²` / `>5 MVA`) through at least `2030` to reserve grid power for housing & electrification | `0` | `E2` |
| `pse-us-az-tucson-project-blue-reject-2025` | `2025-08-06` | `US` | `TUCSON-COUNCIL-PROJECT-BLUE-2025-08-06` | Unanimous council rejection of annexation & city water for `$3.6B` Beale/Blue Owl Project Blue campus (initially AWS-linked) | `0` *(rejected)* | `E3` |
| `pse-ie-eirgrid-cru-dublin-moratorium-2024` | `2025-12-12` | `IE` | `CRU/2025236` | Greater Dublin stays constrained; `>=10 MVA` must bring onsite/proximate dispatchable gen/storage; `>=1 MVA` requires `80%` new Irish renewables (`6-yr` glide) | `0` | `E3` |
| `pse-us-va-loudoun-pause-2026` | `2026-11-17` | `US` | `LOUDOUN-BOS-PAUSE-DC-SUBSTATION-2026` | `7-1-1` vote imposing `10–12 mo` pause (retroactive `2026-09-15`) on final Board votes for data centers **and** electrical substations pending Phase 2 rules | `1` (`0.093`) | `E3` |

*Key Structural Pattern*: **Amsterdam** and **Dublin** (`23%` metered national electricity share in `2025`, `P4.10`/`P4.18`) effectively converted informal congestion queues into binding statutory rationing, while **Loudoun County** progressed in `20 months` from ending by-right approvals (`Mar 2025`) to pausing utility substation votes (`Nov 2026`). Note also the Dutch statutory loophole under Parliamentary scrutiny: `Bkl Art. 5.161ba` requires **both** `>=70 MW` and `>10 ha` built footprint, allowing vertical multi-story designs to avoid the national exclusion rule while still facing municipal congestion blocks.

---

## 3. Water, Air Emissions & Community Backlash

Six active community/environmental-justice disputes directly hit `7` satellite-verified campuses totaling **`10.036 GW` planned capacity** (across `IN`, `TN`, `MS`, `VA`, `WI`, plus the rejected `AZ` site):

| `event_id` | Date | Geo | Friction Domain | Docket / Action | Linked `data_centers` (GW) | Tier |
| :--- | :---: | :---: | :--- | :--- | :--- | :---: |
| `pse-us-in-new-carlisle-water-backlash-2025` | `2025-05-08` | `US` | `water_aquifer` | `IDEM-NEW-CARLISLE-WETLANDS-2025` — `~10 acres` wetlands / Kankakee watershed hearing (`350-acre` site; `dc-anthropic-amazon-new-carlisle` = `85.2%` of disclosed `P4.03` water use) | `1` (`2.310`) | `E2` |
| `pse-us-tn-xai-colossus-turbines-caa-2025` | `2025-06-17` | `US` | `air_emissions_noise` | `SELC-NAACP-XAI-MEMPHIS-CAA-NOI-2025` — 60-day Clean Air Act NOI over unpermitted portable methane gas turbines in South Memphis | `1` (`0.442`) | `E3` |
| `pse-us-wi-southeast-dc-opposition-2025` | `2025-12-01` | `US` | `zoning_land_use` | `WI-DNR-MEA-SE-WI-DC-2025` — Port Washington DNR EIS suit (cumulative reviews) + 7th Cir. ozone rule cutting Mount Pleasant `3 MW` diesel gens `146 → 50` | `2` (`4.116`) | `E2` |
| `pse-us-ms-xai-southaven-permit-2026` | `2026-04-14` | `US` | `air_emissions_noise` | `NAACP-V-XAI-NDMS-CAA-2026` — Appeal of MDEQ `41`-turbine permit (`2026-04-09`, rejected `Nov 2026`) + N.D. Miss. federal CAA suit vs. xAI/MZX Tech (`Colossus 2`) | `1` (`2.395`) | `E3` |
| `pse-us-az-tucson-water-revocation-2026` | `2026-05-04` | `US` | `water_aquifer` | `TUCSON-WATER-PROJECT-BLUE-REVOCATION-2026` — Construction meter revoked after `~2 acre-feet` unauthorized city water hauled off-service-area | `0` | `E3` |
| `pse-us-va-pwc-digital-gateway-suit-2024` | `2026-07-02` | `US` | `zoning_land_use` | `VA-COA-PWC-DIGITAL-GATEWAY-VOID-2026` — Circuit Court voiding (`Aug 2025`) & Court of Appeals *void ab initio* (`2026-03-31`); QTS withdrew final appeal (`2026-07-02`) | `2` (`0.773`) | `E3` |

*Empirical Insight*: Because `P4.03` campuses bypass multi-year transmission queues via **behind-the-meter natural-gas turbines** (`dc-colossus-1`, `dc-colossus-2`), friction migrates immediately from zoning boards to **Clean Air Act Title V/NSR citizen suits** — while procedural defects (Prince William Digital Gateway's defective newspaper notice) can erase multi-gigawatt entitled corridors outright years after initial board votes.

---

## 4. Grid Tariffs, Co-Location Rules & Residential Ratepayer Politics

Between July `2024` and December `2025`, PJM capacity inflation and state-level ratepayer politics transformed transmission cost allocation into a front-line regulatory battle — directly explaining the hub-state tariff spikes measured in **`P4.18` (`EIA Form 861M`)**:

| `event_id` | Date | Docket | Core Ruling / Metric | `P4.18` EIA Form 861M Anchor (`v_electricity_prices_and_dc_load`) | Tier |
| :--- | :---: | :--- | :--- | :--- | :---: |
| `pse-us-pjm-bra-2025-2026-spike-2024` | `2024-07-30` | `PJM-RPM-BRA-2025-2026` | Rest-of-RTO clearing price jumped `$28.92 → $269.92/MW-day` (`~9.3×`); **`$14.687B`** total RPM revenues (`IMM Part A 2024-09-20`) | Feeds PJM retail pass-through in `OH`, `VA`, `PA` | `E1` |
| `pse-us-ferc-er24-2172-talen-aws-2024` | `2024-11-01` | `FERC-ER24-2172` | `2–1` rejection of Susquehanna co-located load ISA expansion (`300 → 480 MW`) for AWS (`dc-aws-berwick`, `0.212 GW`) | Triggered restructuring to FTM grid-tariffed PPA | `E3` |
| `pse-us-va-jlarc-ratepayer-audit-2024` | `2024-12-09` | `VA-JLARC-REPORT-598-2024` | `~74,000` jobs / `$9.1B` GDP / `~1/3` Loudoun property tax vs. `+$14–$37/mo` residential bill risk & near-tripling load by `2040` | **`VA` `2025 → 2026-YTD10`**: Ind. `9.49→10.07¢`, Com. `9.95→11.30¢`, Res. `15.28→17.09¢` (`+11.8%` Res.; `P4.18`: Com. `+61.8%` TWh = `58.7%` state load) | `E1` |
| `pse-us-ga-psc-large-load-rule-2025` | `2025-01-23` | `GA-PSC-LARGE-LOAD-100MW-2025` | `>=100 MW` custom Georgia Power contracts (`<=15 yr`), min bills, financial guarantees, `30-day` PSC review (eff. `2025-02-01`) | `dc-microsoft-fairwater-atlanta` (`0.859 GW`) | `E2` |
| `pse-us-oh-puco-24-0508-aep-dct-2025` | `2025-07-09` | `PUCO-24-0508-EL-ATA` | AEP Ohio **Schedule DCT** (`>=25 MW`): `<=12-yr` term (`4-yr` ramp), **`>=85%` min billing**, collateral & exit fees (approved per AEP FY25 `10-K`; appeal pending) | **`OH` `2025 → 2026-YTD10`**: Ind. `8.39→10.24¢` (**`+22.0%`**), Com. `11.58→13.46¢` (**`+16.2%`**), Res. `16.90→18.91¢` (**`+11.9%`**) | `E3` |
| `pse-us-pjm-bra-2026-2027-collar-2025` | `2025-07-22` | `FERC-EL25-46-PJM-BRA-2026-2027` | First RPM VRR price collar (PA Gov. Shapiro complaint `EL25-46-000`) hit **`$329.17/MW-day` UCAP cap** (derived from `$325/MW-day` settlement) | Compounds `OH`/`VA` `2026–2027` capacity bills | `E1` |
| `pse-us-ferc-el25-49-colocated-load-2025` | `2025-12-18` | `FERC-EL25-49-000` | Sec. 206 order finds PJM co-location tariff unjust/unreasonable; mandates defined configurations & compliance filing (`2026-02-23` per Talen FY25 `10-K`) | Establishes uniform federal cost-sharing baseline | `E3` |

*Compare PJM vs. ERCOT*: By contrast, Texas (`TX`) held `2025 → 2026-YTD10` tariffs far flatter in `P4.18` (Ind. `6.35→6.83¢/kWh`, Com. `8.56→8.70¢/kWh`, Res. `15.40→16.03¢/kWh`), confirming why capital continues migrating toward ERCOT despite `P4.10`'s SB 6 curtailment and `91.1 GW` peak-heatwave risks.

---

## 5. Nuclear vs. Natural-Gas PPA Delivery-Horizon Stratification

Treating all announced megawatts equally commits a **category error across four incompatible physical delivery windows**. `v_grid_land_zoning_policy` strictly separates **`15,447 MW`** of structured capacity across `8` deals — and deliberately excludes `3,990 MW` of `2030+` advanced-reactor options inside Meta's Jan 9, 2026 headline package (`6,599 MW ≈ 6.6 GW` total) so unproven SMRs never inflate near-term `nuclear_existing_uprate` supply:

| `power_source_type` | Deals (`n`) | Structured `capacity_mw` | Share of Structured | Representative Deals & Primary Filing Anchors | Verified Energization Window |
| :--- | :---: | :---: | :---: | :--- | :--- |
| **`natural_gas_btm`** | `1` | **`1,200`** | `7.8%` | Crusoe/Stargate Abilene TX (`ERCOT` + GE Vernova SCR gas turbines; exact onsite MW undisclosed) | **`2025–2026`** *(live initial phase)* |
| **`nuclear_existing_uprate`** | `3` | **`5,650`** | `36.6%` | Talen/AWS Susquehanna FTM (`1,920 MW` thru `2042`, `TLN 10-K`), Meta/Constellation Clinton IL (`1,121 MW`, `Jun 2027`), Meta/Vistra Perry + Davis-Besse + uprates (`2,609 MW`, `VST 8-K`) | **`2026–2028`** *(re-contracted / uprated existing reactors)* |
| **`nuclear_restart`** | `1` | **`835`** | `5.4%` | Microsoft/Constellation Crane Clean Energy Center / TMI-1 (`20-yr` PPA, `CEG 8-K 2024-09-20`) | **`2027–2028`** *(subject to NRC approval)* |
| **`natural_gas_grid`** | `1` | **`2,262`** | `14.6%` | Entergy Louisiana LPSC `U-37425` (`3 × 754 MW` CCS-enabled CCGTs for Meta Hyperion, `ETR 10-K`) | **`2028–2029`** *(Franklin Farms 1–2: `2028`; Waterford 5: `2029`!)* |
| **`nuclear_smr`** | `2` | **`5,500`** | `35.6%` | Google/Kairos Power (`500 MW`, first `2030`→`2035`), Amazon/X-energy (`>5,000 MW` mfg target) *(+ excluded Meta Jan 2026 options: Oklo `1,200 MW` OH + TerraPower `2,790 MW` Natrium `2032–2035`)* | **`2030–2039`** *(zero `2026` energized MW; **2–5+ GPU cycles late**)* |
| **Total Structured (`energy_ppa_deal`)** | **`8`** | **`15,447 MW`** | **`100.0%`** | *(+ `3,990 MW` excluded Oklo/TerraPower = **`19,437 MW`** headline)* | **Multi-horizon gap** |

*Critical Primary-Source Correction*: Pre-verification shorthand often assumes *all* natural-gas deals bridge `2025–2027`. Entergy Corporation's audited FY2025 Form `10-K` directly refutes that generalization for utility-scale CCGTs: even after August `2025` LPSC approval, **Franklin Farms Units 1–2 (`1,508 MW`) do not enter service until `2028`, and Waterford 5 (`754 MW`) waits until `2029`** — converging with `P4.07`'s sold-out `2029–2031+` heavy-duty gas turbine backlogs (`GE Vernova $196.7B RPO`, `Omterra/Siemens Energy €164B`). Meanwhile, **`9,490 MW`** of announced SMR/advanced-fission commitments (`5,500 MW` structured + `3,990 MW` excluded Meta `2026` options) deliver **`0 MW` in `2026`** and arrive **`2–5` accelerator generations** (`1.75 yr` midpoint) behind frontier cluster buildouts.

---

## 6. Six-Region Sovereign Campus Deal Matrix (`US`, `EU`, `UAE`, `SA`, `CN`, `UK`) & Realization-Gap Audit

Comparing **`$819.506B`** of `E2_DISCLOSED_QUALITATIVE` headline capital pledges and **`7,100 MW`** of sovereign capacity/threshold announcements against **`P4.03`'s satellite-verified campuses** and **`P4.18`'s IEA large-industrial net electricity prices (`2025`)** exposes wide regional execution and energy-cost divergence:

| Region / `country_iso2` | `event_id` | Tier | Headline Pledge / Statute | `linked_facility_planned_gw` (`P4.03`) | `P4.18` IEA Large-Ind. Net (`2025`) | Realization-Gap Audit |
| :--- | :--- | :---: | :--- | :---: | :---: | :--- |
| **`US`** (Private/Sovereign) | `pse-us-stargate-500b-announcement-2025` | `E2` | **`$500.0B`** (`$100B` initial) over `4 yr` | `1.154 GW` *(Abilene)* | **`$50/MWh`** | Unbinding private-JV headline vs. `1.154 GW` active flagship |
| **`US`** (Federal EO) | `pse-us-wh-eo-dc-permitting-2025` | `E3` | **EO 14318** (`90 FR 35385`, `>100 MW` FAST-41) | `0` *(national rule)* | **`$50/MWh`** | Accelerates federal lands/NEPA, does **not** preempt municipal zoning |
| **`EU`** (`BE` HQ) | `pse-eu-investai-gigafactories-2025` | `E2` | **`€200B`** (`$206.92B` @ `1.0346`) / **`€20B`** Gigafactories | `0` *(EU-wide)* | **`$107/MWh`** (`2.14×` US) | High-level mobilization target faces `2.14×` power cost & `IE`/`NL` bans |
| **`FR`** (EU Member) | `pse-fr-paris-ai-summit-109b-2025` | `E2` | **`€109B`** (`$112.59B` @ `1.0329`) Summit pledge | `0.044 GW` *(Mistral)* | `EU $107` *(FR nuclear lower)* | Strong nuclear grid narrative vs. `0.044 GW` Epoch-verified campus |
| **`UAE`** (`AE`) | `pse-ae-stargate-uae-campus-2025` | `E2` | **`1 GW` cluster / `5 GW` campus** (`G42`/OpenAI) | **`1.400 GW`** (`0.280 GW` active) | — *(subsidized gas/solar)* | Largest non-U.S. sovereign campus in `P4.03` (`20%` built; U.S. export-control gated) |
| **`Saudi Arabia`** (`SA`) | `pse-sa-pif-humain-launch-2025` | `E2` | **`1.9 GW` (`2030`) / `6.6 GW` (`2034`)** HUMAIN | **`0.000 GW`** | — *(grid/gas buildout)* | Zero satellite-verified Saudi campuses yet in `101`-campus Epoch fleet |
| **`UK`** (`GB`) | `pse-gb-ai-growth-zones-culham-2025` | `E3` | **AI Growth Zones** (Culham `100→500 MW`, `20×` compute) | `0.124 GW` *(Waltham Cross)* | — *(above US; ~EU)* | Formal planning fast-track paired with `2030` grid queue constraints |
| **`China`** (`CN`) | `pse-cn-ndrc-east-data-west-computing` | `E3` | **8 hubs / 10 clusters**, `PUE <= 1.25` (`<=1.2` hub), `>=80%` green | **`1.773 GW`** (`3` campuses) | **`$68/MWh`** (`1.36×` US) | State-directed western siting bypasses municipal veto; omits unverified RMB totals |

*Note on FX Conversions*: EUR pledges are converted using live FRED H.10 `DEXUSEU` rates (`2025-02-11` = `1.0346` for InvestAI; `2025-02-07` = `1.0329` for France's Sunday `2025-02-09` announcement).

---

## 7. Steelmanned Counter-Evidence, Bidirectional Falsification Thresholds & Scope Deferrals

### Steelmanned Permitting-Abundance / Adaptation Case
1. **Top-Down Fast-Tracking**: White House **EO 14318** (`>100 MW`, FAST-41 + federal lands), UK **AI Growth Zones** (Culham `100–500 MW`), and China's state-directed **East Data, West Computing** western clusters actively bypass local NIMBYism by co-siting compute with low-density energy corridors.
2. **Ratepayer-Shield Tariffs Can Unlock Utility Capital**: Ohio's **Schedule DCT** (`>=85%` min billing, `12-yr` term, exit fees) and Georgia PSC's `15-yr` custom large-load rules *de-risk* utility transmission investment — shifting stranded-asset liability back onto investment-grade hyperscalers rather than stopping construction.
3. **Existing Nuclear Life-Extensions & Efficiency**: `5,650 MW` of existing/uprated nuclear PPAs plus `835 MW` Crane/TMI-1 restart keep zero-carbon baseload online that would otherwise retire prematurely, while `1.75 yr` GPU generations and closed-loop dry cooling lower water and energy per FLOP over time.
4. **Local Property-Tax Incentives**: Virginia JLARC Report 598 confirms data centers generate **`$9.1B` annual state GDP** and **~one-third of Loudoun County property tax revenue**, giving counties powerful fiscal incentives to negotiate conditional approvals rather than permanent total bans.

### Steelmanned Binding Social / Grid-Friction Case
1. **Core Hubs Are Shutting Down**: Loudoun County (`SPEX` + `Nov 2026` substation pause), Amsterdam (`2030` ban), Netherlands national `Bkl Art. 5.161ba`, Dublin (`CRU/2025236` mandatory bring-your-own-generation), and Tucson's unanimous rejection constrain the highest-value, lowest-latency markets simultaneously.
2. **Ratepayer Backlash Tracks Real Retail Bills**: PJM's `$28.92 → $269.92 → $329.17/MW-day` capacity price shock coincides directly with **`OH 2026-YTD10` `+22.0%` Ind. / `+11.9%` Res.** and **`VA` `+11.8%` Res.** (`P4.18` EIA 861M), creating durable electoral resistance across swing-state PUCs and legislatures.
3. **Zero Behind-the-Meter Free Lunch**: FERC `ER24-2172` and `EL25-49` block bypass of transmission cost-sharing, while `xAI` gas-turbine deployments trigger federal **Clean Air Act** lawsuits (`SELC`/`NAACP`) in both Memphis and Southaven — forcing gas bridges toward slower permitted CCGTs (`2028–2029` per Entergy `10-K`).
4. **Sovereign Pledge ≠ Energized GW**: Across **`$819.5B`** in `E2` pledges (`US`, `EU`, `FR`), **`5 GW` UAE**, and **`1.9–6.6 GW` Saudi**, only **`2.598 GW` planned** (`US` Abilene + `AE` + `FR`, excluding `CN`'s pre-existing `1.773 GW` and `UK`'s `0.124 GW`) appears in Epoch's satellite-verified fleet as of `2026-12-26`, and **`9,490 MW`** of announced SMR/advanced nuclear deals produce **`0 MW` in `2026`**.

### Bidirectional Falsification Thresholds (`blk/energy-grid-zoning-ceilings`, Severity `4/5`)
- **Bear Confirmation**: `>30%` of announced GW campuses (or `>40%` of `P4.03`'s `+33.217 GW` unbuilt expansion) suffer multi-year zoning, substation, water, Clean Air Act, or turbine delays/cancellations; Loudoun/Amsterdam/Dublin-style moratoriums spread to Texas/Ohio/Indiana; or `2030+` SMR FOAK schedules slip past `2033`.
- **Bull Falsification**: Federal fast-tracks (`EO 14318`), UK AIGZs, `Schedule DCT`-style take-or-pay tariffs, dry-cooling retrofits, and permitted BTM/aeroderivative/nuclear restarts keep `>80%` of `P4.03`'s unbuilt GW on schedule while residential electricity inflation stays below CPI through `2029` and first commercial SMRs deliver grid power by `2030`.

### Explicit Scope Deferrals
- **Macroeconomic Labor, Wages & ICT CapEx % GDP**: Deferred to **`P4.20`** (`FRED` / `BLS`).
- **Consolidated Off-Balance-Sheet SPV Leverage vs. Sovereign Financing**: Cross-linked to **`P4.14`/`P4.16`** and synthesized in **`P4.21`**.
- **Long-Term Sovereign Defense Floor & China Silicon Substitution**: Synthesized further in Phase 7 (`Paper IV`, `P7.03`–`P7.04`).
