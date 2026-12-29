# Ring 2 Master Index — Physical Infrastructure, SPOF DAG, Capital Markets & Macro Demand (`content/macro/`)

> **Academic Research & Non-Investment-Advice Notice**: Every dossier in `content/macro/` constitutes strictly reproducible academic economic, industrial-organization, and physical-infrastructure research anchored to public filings (`SEC EDGAR`), government statistical agencies (`FRED`, `BLS`, `BEA`, `USGS`, `LBNL`, `EIA`), central-bank stability reports (`BIS`, `Federal Reserve`), and `CC-BY-4.0` datasets (`Epoch AI`). Nothing in this directory is financial, legal, or investment advice.  
> **Live Canonical Snapshot**: `21` Ring 2 monographs (`P4.03`–`P4.23`, `0` retired files) · `22` Ring 2 SQL views (`dist/ai-research.sqlite`) · **`19/19` `supply_chokepoints` audited** (`16` Ring 2 + `3` Layer-6 Ring 2B robotics completed in `P5.03`) · `8/8` `historical_bubbles` · **`2,286`** repository `PrimarySource` records (`100.0%` local `.md`).

---

## 1. Complete Ring 2 Monograph Index (`P4.03`–`P4.23`, `21` Files)

| Step | Monograph Dossier | Primary SQLite View(s) | Core Empirical Scope |
| :---: | :--- | :--- | :--- |
| `P4.03` | [Epoch AI Frontier Data Centers](./epoch-frontier-datacenters-2026.md) | `v_datacenter_pipeline` | `101` satellite-verified campuses, `625` timelines, `21.248 → 54.465 GW` |
| `P4.04` | [Epoch AI Chip Sales & Compute Supply](./epoch-ai-chip-sales-2026.md) | `v_chip_supply_quarterly` | `277` quarterly panel rows (`2022-Q1..2026-Q4`), `6` designers, `29` lines |
| `P4.05` | [European EUV Lithography Monopolies](./spof-europe-euv-monopolies.md) | `v_supply_chokepoints_dag` | `ASML`, `Carl Zeiss SMT`, `TRUMPF` (`3` DAG nodes; `9/11` SHA post-W2) |
| `P4.06` | [East-Asian Foundry, Substrate & HBM Monopolies](./spof-east-asia-silicon-hbm.md) | `v_supply_chokepoints_dag` | `TSMC` (`96.29%` H100e), `Ajinomoto`, Japan wafers/resists, `HBM` (`4` nodes) |
| `P4.07` | [US Design, Quartz & Power Equipment](./spof-us-design-power-quartz.md) | `v_supply_chokepoints_dag` | `NVIDIA`/`Broadcom`, EDA, Spruce Pine, turbines, LPTs, cooling (`6` nodes; `25/26` SHA post-W2) |
| `P4.08` | [Country Geography, Corridors & Critical Minerals](./supply-chain-country-geography.md) | `v_supply_chokepoints_dag` | `15/19` nodes audited, `19/19` transport-mapped, USGS MCS 2026 minerals |
| `P4.09` | [Geopolitical Tensions & Export Controls](./supply-chain-geopolitical-tensions.md) | `v_geopolitical_export_controls` | `33` non-IP events across `4` theaters (`us_china`, allies, TW, KR) |
| `P4.10` | [Supply-Chain Disasters, Water & Climate Hazards](./supply-chain-disasters-and-climate.md) | `v_supply_chain_disasters` | `21` hazard events; `16/19` Ring 2 nodes audited (`19/19` hazard-rated) |
| `P4.11` | [End-to-End AI Supply-Chain SPOF Fragility](./ai-supply-chain-spof-fragility.md) | `v_spof_blast_radius` | `19`-node / `24`-edge DAG, `HBM4 → TSMC` sensitivity, Poisson shock envelopes |
| `P4.12` | [SEC EDGAR AI CapEx, Debt & Concentration](./sec-edgar-ai-capex-debt-concentration-2026.md) | `v_corporate_financials_panel` | Audited 10-K/10-Q panel across hyperscalers, neoclouds & chipmakers |
| `P4.13` | [Equity Valuation Cycles & Investor Patience](./equity-valuation-cycles-and-investor-patience-2026.md) | `v_equity_valuation_cycles`, `v_investor_patience_thermometer` | `1,752` Shiller months (`1881–2026`), `n=22` post-earnings CapEx reactions |
| `P4.14` | [Forensic SPVs, Circular Financing & Concentration](./forensic-spvs-circular-financing-concentration.md) | `v_structured_financing_audit` | `ASC 810/842` SPVs (*Project Beignet*), `ASC 606` loops, `ASC 280` exposure |
| `P4.15` | [Empirical GPU Spot-Rental Salvage Decay](./gpu-spot-depreciation-empirical.md) | `v_gpu_spot_depreciation` | `A100`/`H100`/`H200`/`B200` spot decay & CRF/WACC breakeven tests |
| `P4.16` | [Private Credit & Shadow-Banking Contagion](./private-credit-shadow-banking-contagion.md) | `v_private_credit_contagion` | `BIS 143`, `Fed FSR`, NBFI/insurer exposure (`2001` vs `2008` test) |
| `P4.17` | [Governance Forensics, Reverse-Acquihires & SBC](./governance-acquihires-sbc-insiders.md) | `v_governance_forensics_sbc`, `v_antitrust_acquihire_rulings` | Reverse-acquihire goodwill, SBC-adjusted FCF, dual-class wedges & Form 4 |
| `P4.18` | [Grid Interconnection Queues & Electricity Reality](./grid-queues-and-electricity-reality-2026.md) | `v_grid_interconnection_queues`, `v_electricity_prices_and_dc_load` | `LBNL Queued Up`, `EIA Form 861M`, `IEA`, `CSO Ireland` (`2,823` rows) |
| `P4.19` | [Grid, Land-Use Laws, Zoning & Sovereign Deals](./grid-land-zoning-reality.md) | `v_grid_land_zoning_policy` | `36` policy/tariff/PPA events; `11/101` constrained vs. `1/101` Epoch flag |
| `P4.20` | [FRED/BLS Macro Labor, Investment & Grad Cliff](./fred-bls-macro-labor-and-investment-2026.md) | `v_macro_capex_and_labor_share`, `v_white_collar_and_apprenticeship_cliff` | `BEA` COE/GDP `49.754%`, `ICT 5.382%`, NY Fed & BLS NAICS 51/54 series |
| `P4.21` | [GPU Depreciation, Debt Reconsolidation & Capstone](./gpu-depreciation-and-ai-debt.md) | `v_macro_debt_reconsolidation` | `$709.807B` True-TTM CapEx, `T1..T4` leverage, `$1,014–1,862B/yr` hurdle |
| `P4.22` | [Historical Tech-Bubble Cliometrics (1840–2026)](./historical-tech-bubbles-cliometrics.md) | `v_historical_bubble_cliometrics` | `n=7` completed bubbles vs. right-censored AI (`16` qtrs, `#2 CAPE 41.09`) |
| `P4.23` | [Automation Labor-Displacement & Demand Paradox](./automation-demand-paradox.md) | `v_automation_demand_signals` | `16` live indicators, Acemoglu–Restrepo/Jevons/Kalecki, `0/16` collapse triggers |

---

## 2. Complete `19`-Node Hardware SPOF DAG Registry (`v_spof_blast_radius`)

Live topology: **`19` nodes (`19/19` audited: `16` Ring 2 + `3` Layer-6 Ring 2B robotics completed in `P5.03`, `0` deferred), `24` edges, `1` connected component, `0` cycles, max depth `4`**. Verified 1:1 with `bun run analyze:spof --json`.

| Node ID | Subsystem | Top-Country Share | Depth | Anc / Desc | Diversify (yr) | Mid Halt (mo) | Audited | Linked Events | Owning Dossier |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `gallium-germanium` | `cross_bridge_minerals` | `85%` | `0` | `0 / 9` | `5` | `9` | `yes` | `7` | [`P4.08`](./supply-chain-country-geography.md) |
| `freshwater-arid-hubs` | `cross_bridge_water` | `35%` | `0` | `0 / 3` | `3` | `6` | `yes` | `9` | [`P4.10`](./supply-chain-disasters-and-climate.md) |
| `copper-supply` | `power_grid_cooling` | `45%` | `0` | `0 / 3` | `12` | `18` | `yes` | `0` | [`P4.08`](./supply-chain-country-geography.md) |
| `grid-transformers` | `power_grid_cooling` | `45%` | `1` | `1 / 0` | `4` | `24` | `yes` | `3` | [`P4.07`](./spof-us-design-power-quartz.md) |
| `heavy-duty-gas-turbines` | `power_grid_cooling` | `75%` | `1` | `1 / 0` | `5` | `24` | `yes` | `4` | [`P4.07`](./spof-us-design-power-quartz.md) |
| `liquid-cooling-power-gear` | `power_grid_cooling` | `60%` | `1` | `2 / 0` | `2` | `12` | `yes` | `2` | [`P4.07`](./spof-us-design-power-quartz.md) |
| `dexterous-tactile-hands` | `robotics` | `55%` | `3` | `3 / 0` | `4` | `12` | `yes` | `0` | [`P5.03`](../robotics/humanoid-scaling-and-optimus-audit.md) |
| `ndfeb-rare-earth-magnets` | `robotics` | `90%` | `1` | `1 / 2` | `7` | `24` | `yes` | `2` | [`P5.03`](../robotics/humanoid-scaling-and-optimus-audit.md) |
| `precision-robot-actuators` | `robotics` | `65%` | `2` | `2 / 1` | `4` | `12` | `yes` | `0` | [`P5.03`](../robotics/humanoid-scaling-and-optimus-audit.md) |
| `ajinomoto-abf-substrate` | `silicon_euv_stack` | `95%` | `0` | `0 / 2` | `5` | `24` | `yes` | `4` | [`P4.06`](./spof-east-asia-silicon-hbm.md) |
| `asml-euv` | `silicon_euv_stack` | `100%` | `2` | `3 / 3` | `10` | `48` | `yes` | `10` | [`P4.05`](./spof-europe-euv-monopolies.md) |
| `hbm-memory` | `silicon_euv_stack` | `80%` | `3` | `6 / 1` | `4` | `24` | `yes` | `10` | [`P4.06`](./spof-east-asia-silicon-hbm.md) |
| `japan-wafers-photoresists` | `silicon_euv_stack` | `85%` | `1` | `2 / 3` | `6` | `18` | `yes` | `7` | [`P4.06`](./spof-east-asia-silicon-hbm.md) |
| `nvidia-broadcom-optical` | `silicon_euv_stack` | `85%` | `4` | `11 / 0` | `5` | `24` | `yes` | `7` | [`P4.07`](./spof-us-design-power-quartz.md) |
| `spruce-pine-quartz` | `silicon_euv_stack` | `80%` | `0` | `0 / 4` | `6` | `12` | `yes` | `2` | [`P4.07`](./spof-us-design-power-quartz.md) |
| `trumpf-lasertec-euv-subsystems` | `silicon_euv_stack` | `100%` | `1` | `1 / 4` | `8` | `36` | `yes` | `4` | [`P4.05`](./spof-europe-euv-monopolies.md) |
| `tsmc-advanced-node` | `silicon_euv_stack` | `90%` | `3` | `9 / 1` | `7` | `60` | `yes` | `21` | [`P4.06`](./spof-east-asia-silicon-hbm.md) |
| `us-eda-software` | `silicon_euv_stack` | `80%` | `0` | `0 / 2` | `7` | `24` | `yes` | `4` | [`P4.07`](./spof-us-design-power-quartz.md) |
| `zeiss-euv-mirrors` | `silicon_euv_stack` | `100%` | `0` | `0 / 4` | `12` | `48` | `yes` | `6` | [`P4.05`](./spof-europe-euv-monopolies.md) |

---

## 3. Complete `8`-Cycle Historical Tech-Bubble Registry (`v_historical_bubble_cliometrics`)

| Cycle ID | Era | CapEx % GDP (`[low, high]`) | Useful Life (yr) | Equity Drawdown | Patience Qtrs | Peak CAPE | Perez Classification |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| `uk-railways-1840s` | `1844–1847` | `4–6%` | `50` | `-66%` | `16` | — | `installation_frenzy_to_crash` |
| `electrification-1890s` | `1890–1929` | `1–2%` | `35` | `-80%` | `24` | `32.56` | `deployment_boom_crash` |
| `radio-rca-1920s` | `1922–1929` | `0.3–0.6%` | `12` | `-95%` | `20` | `32.56` | `installation_frenzy_to_crash` |
| `dotcom-telecom-1995` | `1995–2000` | `1.2–1.6%` | `25` | `-85%` | `18` | `44.20` | `installation_frenzy_to_crash` |
| `genomics-biotech-2000` | `1999–2000` | `0.1–0.3%` | `15` | `-80%` | `10` | `44.20` | `sector_subcycle_within_wave` |
| `cleantech-solar-2008` | `2006–2008` | `0.3–0.7%` | `25` | `-75%` | `14` | `27.42` | `sector_subcycle_within_wave` |
| `av-hype-2015` | `2015–2021` | `0.1–0.2%` | `4` | `-70%` | `26` | `38.58` | `sector_subcycle_within_wave` |
| `ai-cycle-2022-present` | `2022–present` | `1.55–2.82%` | `4.5` | *ongoing* | `16` *(elapsed)* | `41.09` | `ongoing_installation_test` |

---

## 4. Reproducible Ring 2 Analytical CLI Suites

| Command | Owning Engine | Scope |
| :--- | :--- | :--- |
| `bun run analyze:spof [--json]` | [`spof-dag-analysis.ts`](../../packages/cli/src/spof-dag-analysis.ts) | `19`-node / `24`-edge DAG, SQL view parity, `HBM4 → TSMC` sensitivity, Poisson compound shocks |
| `bun run macro-audit [--json]` | [`macro-debt-analysis.ts`](../../packages/cli/src/macro-debt-analysis.ts) | `T1..T4` leverage, True-TTM flows, GPU spot CRF/WACC, `ASC 280`/`2001 vs. 2008`, Investor Patience tests |
| `bun run analyze:bubbles [--json]` | [`bubble-cliometrics.ts`](../../packages/cli/src/bubble-cliometrics.ts) | `145`-yr Shiller percentiles, BEA `Y034`/`B985` CapEx ladder, `n=7` completed vs. right-censored AI |
| `bun run analyze:demand [--json]` | [`automation-demand.ts`](../../packages/cli/src/automation-demand.ts) | `16` live indicators, Acemoglu–Restrepo CES / Hulten, Jevons, Kaleckian MPC & fiscal shock |

- **Cross-Ring Indexes**: [Ring 2B Robotics & Labor](../robotics/README.md) · [Ring 3B Figures Behind](../people/README.md) · [Ring 4 Audits & Blockers/Regimes](../audits/README.md) · [Tier-1 Model Dossiers](../models/README.md) · [Structural Blockers & Regimes](../audits/structural-blockers-and-regimes.md) · [`SPEC.md` §8](../../SPEC.md)

---

## 5. Ring 3A Monographs & Analytical CLI Suites (`P7.01`–`P7.06`, `6` Files)

| Step | Ring 3A Monograph Dossier | Primary SQLite View(s) | Core Empirical Scope |
| :---: | :--- | :--- | :--- |
| `P7.01` | [Sovereign Debt & Fiscal Headroom (`1870–2026`)](./sovereign-debt-fiscal-headroom-1870-2026.md) | `v_sovereign_macro_headroom` | `3,144` rows across `21` economies (`18` JST + `CN, KR, IN`); `US` headroom `+6.18%→-3.23%` |
| `P7.02` | [Demographics & Labor-Tax Collision (`1950–2100`)](./demographics-labor-tax-collision-1950-2100.md) | `v_demographics_fiscal_stress` | `5,346` rows across `36` entities (`UN WPP 2024` + `OECD S13`); `OECD 2024` narrow `51.07%` vs. narrow+VAT `71.42%` |
| `P7.03` | [Sovereign Defense Floor (`1949–2026`)](./sovereign-defense-floor-1949-2026.md) | `v_sovereign_defense_floor` | `1,702` rows across `26` entities (`SIPRI v1.2` + `WB EUU/WLD`); `$2,886.57B` headline vs. `2.61%` US AI floor |
| `P7.04` | [China Sovereign Silicon & Open-Weight Weapon](./china-sovereign-silicon-open-weight-weapon.md) | `v_china_parallel_stack_audit` | `19/19` SPOFs audited; `2026-Q2` `25.99×` domestic scaling (`3.71%` global / `75.00%` CN), `8.77×–40.32×` squeeze |
| `P7.05` | [Metascience TFP & Critical Minerals (`1950–2026`)](./metascience-tfp-and-critical-minerals-1950-2026.md) | `v_metascience_tfp_and_minerals` | `1,668` rows (`1,660` coalesced, `25` entities); `PWT 11.0`, `BLS +1.1%/yr`, `FDA 2026=61`, `USGS MCS 2026` |
| **`P7.06`** | **[Long-Durée Cycles, Geopolitics, China Stack, Apprenticeship Cliff & Metascience TFP](./long-duree-geopolitics-and-metascience.md)** | **`v_long_duree_ring3_synthesis`** | **Ring 3A capstone (`26` entities, `H1–H6`, `pooledLongDureeStressScore: null`, `P8.04` handoff, Finding `#88`)** |

| Command | Owning Engine | Scope |
| :--- | :--- | :--- |
| `bun run analyze:china-stack [--json]` | [`china-stack-analysis.ts`](../../packages/cli/src/china-stack-analysis.ts) | `19/19` SPOFs, complete `<= 2026-Q2` 6-vendor chip panel, paid API squeeze, `L2→L1` license audit |
| `bun run analyze:long-duree [--json]` | [`long-duree-synthesis.ts`](../../packages/cli/src/long-duree-synthesis.ts) | `26`-entity Ring 3A scoreboard, `6` prerequisite analyzers read-only, `H1–H6` & `2030/2040` Regime `A–E` coupling |
