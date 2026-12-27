# End-to-End AI Supply-Chain SPOF Fragility, Compound Shock Modeling & Regime Transmission (`P4.11`)

> **Ring 2 Capstone Synthesis (`[THEORY]`)** · **Date**: `2026-12-26` · **Canonical Engine**: `bun run analyze:spof [--json]` (`packages/cli/src/spof-dag-analysis.ts`) · **SQLite View**: `v_spof_blast_radius` (#28 of `48` current views / `49` JSON exports) · **Evidence Tier**: `E4` empirical topology + `E5_STRUCTURAL_ESTIMATE` parametric shock envelopes (`forecasts.jsonl` subsequently populated with `56` rows in [`P4.32`](../audits/preregistered-forecasts-v1.md)).
> **Academic Research & Non-Investment-Advice Notice**: Strictly academic supply-chain topology, industrial-concentration, and risk-engineering research anchored to public filings and government datasets; not financial or investment advice.
>
> **Companion Audited Dossiers**: [Epoch Data Centers (`P4.03`)](./epoch-frontier-datacenters-2026.md) · [Epoch Chip Sales (`P4.04`)](./epoch-ai-chip-sales-2026.md) · [Europe EUV Triopoly (`P4.05`)](./spof-europe-euv-monopolies.md) · [East-Asia Silicon & HBM (`P4.06`)](./spof-east-asia-silicon-hbm.md) · [US Design, Quartz & Power (`P4.07`)](./spof-us-design-power-quartz.md) · [Country Geography & Corridors (`P4.08`)](./supply-chain-country-geography.md) · [Geopolitical Tensions (`P4.09`)](./supply-chain-geopolitical-tensions.md) · [Disasters & Climate (`P4.10`)](./supply-chain-disasters-and-climate.md)

---

## 1. Executive Summary & End-to-End `19`-Node, `24`-Edge DAG Topology

Across `P4.05`–`P4.10`, every Ring 2 physical chokepoint in the frontier AI supply chain was audited down to named science parks, fiscal-aligned corporate filings, maritime/air corridors, export-control dockets, and USGS/NOAA/HERP hazard records (`16/19` audited nodes = `100%` of Ring 2; `3` Ring 2B robotics nodes stay `last_audited_at: null` pending `P5.03`). Running `bun run analyze:spof --json` against live `dist/ai-research.sqlite` verifies **`viewParityVerified: true`** (`0` mismatches vs. recursive SQLite view `v_spof_blast_radius`) across:

- **`19` nodes, `24` directed edges, `1` weakly connected component, `0` cycles, max DAG depth `4`**.
- **Subsystem partition**: `10` pure `silicon_euv_stack`, `4` `power_grid_cooling`, `1` `cross_bridge_minerals` (`gallium-germanium` linking Silicon + Robotics), `1` `cross_bridge_water` (`freshwater-arid-hubs` linking Silicon + Cooling), and `3` `robotics` (deferred to `P5.03`).
- **`7` roots**: `ajinomoto-abf-substrate`, `copper-supply`, `freshwater-arid-hubs`, `gallium-germanium`, `spruce-pine-quartz`, `us-eda-software`, `zeiss-euv-mirrors`.
- **`5` terminal sinks**: `nvidia-broadcom-optical` (depth `4`, `11` transitive ancestors), `dexterous-tactile-hands` (depth `3`, `3` transitive ancestors), `grid-transformers`, `heavy-duty-gas-turbines`, `liquid-cooling-power-gear`.
- **Tied depth-4 critical paths (`5` nodes)**: `gallium-germanium -> trumpf-lasertec-euv-subsystems -> asml-euv -> hbm-memory -> nvidia-broadcom-optical` (selected alphabetically by Kahn tie-breaker) and the co-equal path through `tsmc-advanced-node` instead of `hbm-memory`.
- **Linked empirical event ledgers**: `v_geopolitical_export_controls` (`33` events), `v_supply_chain_disasters` (`21` events), while `v_copyright_litigation_timeline` remains strictly isolated at `46` rows.

```mermaid
flowchart LR
  subgraph Roots["Roots & Raw Inputs (Depth 0)"]
    ga["gallium-germanium (CN 99% Ga)"]
    spq["spruce-pine-quartz (US UHPQ)"]
    zeiss["zeiss-euv-mirrors (DE 100%)"]
    abf["ajinomoto-abf-substrate (JP/TW 95%)"]
    eda["us-eda-software (US/DE 80%)"]
    h2o["freshwater-arid-hubs (TW/US/IE/AE)"]
    cu["copper-supply (CL/PE mine, CN 48% ref)"]
  end

  subgraph Mid["EUV, Chemical & Foundry Funnel (Depth 1-3)"]
    trumpf["trumpf-lasertec-euv-subsystems (DE/JP 100%)"]
    jw["japan-wafers-photoresists (JP 85%)"]
    asml["asml-euv (NL 100%)"]
    hbm["hbm-memory (KR/US 80%)"]
    tsmc["tsmc-advanced-node (TW 90% / 96.3% H100e)"]
  end

  subgraph Sinks["AI Compute & Power Sinks"]
    nv["nvidia-broadcom-optical (Sink, d=4)"]
    gt["heavy-duty-gas-turbines (Sink, d=1)"]
    lpt["grid-transformers (Sink, d=1)"]
    dlc["liquid-cooling-power-gear (Sink, d=1)"]
  end

  subgraph Rob["Ring 2B Robotics (Deferred P5.03)"]
    mag["ndfeb-rare-earth-magnets (CN 90%)"]
    act["precision-robot-actuators (JP/DE 65%)"]
    hand["dexterous-tactile-hands (Sink, d=3)"]
  end

  ga --> trumpf
  ga --> jw
  ga --> nv
  ga --> mag
  spq --> jw
  zeiss --> asml
  trumpf --> asml
  asml --> hbm
  asml --> tsmc
  jw --> hbm
  jw --> tsmc
  abf --> tsmc
  eda --> tsmc
  eda --> nv
  h2o --> tsmc
  h2o --> dlc
  tsmc --> nv
  hbm --> nv
  cu --> gt
  cu --> lpt
  cu --> dlc
  mag --> act
  mag --> hand
  act --> hand
```

### Complete `19`-Node `v_spof_blast_radius` Matrix (Live SQLite)

| Node ID | Subsystem | Depth | Direct Up | Trans Anc | Direct Down | Trans Desc | Lead Time (L–M–H yr) | Halt (L–M–H mo) | Top Conc. % | Geo / Dis / Tot Ev | Risk (K / N) | Audited |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `gallium-germanium` | `cross_bridge_minerals` | `0` | `0` | `0` | `4` | **`9`** | `3–5–9` | `6–9–18` | `85%` | `7 / 0 / 7` | `critical / medium` | Yes |
| `zeiss-euv-mirrors` | `silicon_euv_stack` | `0` | `0` | `0` | `1` | `4` | `10–12–18` | `24–48–60` | `100%` | `4 / 2 / 6` | `critical / low` | Yes |
| `trumpf-lasertec-euv-subsystems` | `silicon_euv_stack` | `1` | `1` | `1` | `1` | `4` | `6–8–12` | `18–36–48` | `100%` | `4 / 0 / 4` | `high / high` | Yes |
| `spruce-pine-quartz` | `silicon_euv_stack` | `0` | `0` | `0` | `1` | `4` | `4–6–10` | `6–12–24` | `80%` | `0 / 2 / 2` | `medium / high` | Yes |
| `asml-euv` | `silicon_euv_stack` | `2` | `2` | `3` | `2` | `3` | `8–10–15` | `24–48–60` | `100%` | `8 / 2 / 10` | `critical / medium` | Yes |
| `copper-supply` | `power_grid_cooling` | `0` | `0` | `0` | `3` | `3` | `8–12–18` | `12–18–30` | `45%` | `0 / 0 / 0` | `medium / high` | Yes |
| `japan-wafers-photoresists` | `silicon_euv_stack` | `1` | `2` | `2` | `2` | `3` | `4–6–10` | `9–18–30` | `85%` | `1 / 6 / 7` | `high / critical` | Yes |
| `freshwater-arid-hubs` | `cross_bridge_water` | `0` | `0` | `0` | `2` | `3` | `2–3–6` | `1–6–12` | `35%` | `0 / 9 / 9` | `medium / high` | Yes |
| `ajinomoto-abf-substrate` | `silicon_euv_stack` | `0` | `0` | `0` | `1` | `2` | `3–5–8` | `12–24–36` | `95%` | `2 / 2 / 4` | `high / critical` | Yes |
| `ndfeb-rare-earth-magnets` | `robotics` | `1` | `1` | `1` | `2` | `2` | `n/a–7–n/a` | `n/a–24–n/a` | `90%` | `2 / 0 / 2` | `critical / medium` | Deferred (`P5.03`) |
| `us-eda-software` | `silicon_euv_stack` | `0` | `0` | `0` | `2` | `2` | `5–7–12` | `12–24–36` | `80%` | `4 / 0 / 4` | `high / low` | Yes |
| `tsmc-advanced-node` | `silicon_euv_stack` | `3` | **`5`** | `9` | `1` | `1` | `5–7–12` | **`24–60–84`** | `90%` | **`15 / 6 / 21`** | **`critical / critical`** | Yes |
| `hbm-memory` | `silicon_euv_stack` | `3` | `2` | `6` | `1` | `1` | `3–4–7` | `12–24–36` | `80%` | `9 / 1 / 10` | `high / high` | Yes |
| `precision-robot-actuators` | `robotics` | `2` | `1` | `2` | `1` | `1` | `n/a–4–n/a` | `n/a–12–n/a` | `65%` | `0 / 0 / 0` | `high / high` | Deferred (`P5.03`) |
| `grid-transformers` | `power_grid_cooling` | `1` | `1` | `1` | `0` | `0` | `3–4–7` | `12–24–36` | `45%` | `0 / 3 / 3` | `medium / high` | Yes |
| `heavy-duty-gas-turbines` | `power_grid_cooling` | `1` | `1` | `1` | `0` | `0` | `3–5–8` | `12–24–36` | `75%` | `0 / 4 / 4` | `low / medium` | Yes |
| `nvidia-broadcom-optical` | `silicon_euv_stack` | **`4`** | `4` | **`11`** | `0` | `0` | `3–5–8` | `12–24–36` | `85%` | `7 / 0 / 7` | `high / medium` | Yes |
| `dexterous-tactile-hands` | `robotics` | `3` | `2` | `3` | `0` | `0` | `n/a–4–n/a` | `n/a–12–n/a` | `55%` | `0 / 0 / 0` | `medium / low` | Deferred (`P5.03`) |
| `liquid-cooling-power-gear` | `power_grid_cooling` | `1` | `2` | `2` | `0` | `0` | `1–2–4` | `6–12–18` | `60%` | `0 / 2 / 2` | `low / medium` | Yes |

*(Note: `countryNodeCounts` from `analyze:spof`: `US` `12`, `DE` `8`, `JP` `8`, `CN` `7`, `TW` `6`, `KR` `2`, plus `10` single-node countries `AE/CH/CL/ES/FR/IE/NL/PE/QA/UA`. Top maritime corridors: `trans_pacific` `15`, `east_china_sea_korea_strait` `9`, `south_china_sea` `9`, `taiwan_strait` `7`, `trans_atlantic` `7`, `malacca_strait` / `north_sea_english_channel` / `suez_red_sea` `6` each.)*

---

## 2. Four-Axis Blast-Radius Decomposition & `HBM4 -> TSMC` Sensitivity

Ranking nodes strictly by descendant count severely misprices systemic fragility. `gallium-germanium` reaches **`9` transitive descendants** (`10/19 = 52.6%` of the DAG incl. self), whereas `tsmc-advanced-node` has **`1` transitive descendant** yet represents the dominant single-point failure (`60 mo` mid halt, `21` linked real-world events, and the sole node rated `critical` on **both** kinetic and natural-hazard axes). To preserve the exact `19`-node, `24`-edge canonical DAG (without inventing a synthetic 20th `ai-datacenter` sink), `spof-dag-analysis.ts` decomposes every node across **4 orthogonal axes**:

1. **Topological Reach**: `dag_depth`, `direct_upstream_count`, `transitive_ancestor_count`, `direct_downstream_count`, `transitive_descendant_count`, and cross-subsystem bridging (`gallium-germanium` bridges Silicon + Robotics; `freshwater-arid-hubs` bridges Silicon + Cooling).
2. **Temporal Severity Envelope**: `halt_months_{low,mid,high}` crossed with `lead_time_years_{low,mid,high}`. Notice the `10–18 yr` EU EUV / copper tails vs. `1–4 yr` liquid cooling (`liquid-cooling-power-gear` diversifies fastest).
3. **Live Stock-vs.-Flow Compute & GW Exposure (`P4.03`/`P4.04` SQLite Join)**:
   - Using the complete 6-vendor panel **`2026-Q2`** (`31.6538M H100e`, `18.9248 GW` chip TDP, `$492.5167B` priced spend):
     - **Flow-Stop Bottlenecks** (`tsmc-advanced-node`, `hbm-memory`, `japan-wafers-photoresists`, `ajinomoto-abf-substrate`, `nvidia-broadcom-optical`, `spruce-pine-quartz`): `TSMC` fabricates **`30.4791M H100e` (`96.29%`)** vs. SMIC **`1.1747M H100e` (`3.71%`)**. `NVIDIA` represents **`20.9748M H100e` (`66.26%`, `81.13%` priced spend)** vs. custom ASICs (Alphabet TPU + AWS Trainium) **`7.7724M H100e` (`24.55%`, `9.07%` priced spend)** — yet **both** funnel through the same `EDA + TSMC + HBM + Spruce Pine` stack.
     - **Expansion-Freeze Bottlenecks** (`asml-euv`, `zeiss-euv-mirrors`, `trumpf-lasertec-euv-subsystems`, `us-eda-software`): gate **`30.0874M H100e` (`95.05%`)** non-China EUV-dependent compute (China market = `1.5664M H100e`, `4.95%`). A catastrophic loss freezes **new tool/node expansion** for `24–60 mo` while installed fabs continue producing until spares/software cutoffs bite (`3–12 mo`).
     - **Campus-Expansion `AND`-Gate** (`copper-supply`, `heavy-duty-gas-turbines`, `grid-transformers`, `liquid-cooling-power-gear`, `freshwater-arid-hubs`): jointly gate `P4.03`'s **`101` satellite-verified campuses**, which must expand from `21.2481 GW` active (`$624.62B`) to `54.4655 GW` planned (`$1,574.24B`) — **`+33.2173 GW` / `+$949.62B` unbuilt expansion**. Texas (`15` sites, `9.1743 GW`) + US Southwest (`AZ/NM/NV/UT`: `8` sites, `4.4690 GW`) concentrate **`23` sites / `13.6433 GW` (`25.05%` of planned global GW)** inside extreme-heat and arid-water basins.
4. **Two-Tier Buffer-Absorption Split**: Tier-1 fast-bypass / days-buffer nodes (`freshwater-arid-hubs`, `spruce-pine-quartz`), Tier-2 months-stockpile-then-cliff nodes (`tsmc-advanced-node`, `hbm-memory`, `japan-wafers-photoresists`, `ajinomoto-abf-substrate`, `gallium-germanium`, `nvidia-broadcom-optical`, `liquid-cooling-power-gear`, plus `3` robotics nodes), and Tier-3 structural multi-year CapEx-freeze nodes (`asml-euv`, `zeiss-euv-mirrors`, `trumpf-lasertec-euv-subsystems`, `copper-supply`, `grid-transformers`, `heavy-duty-gas-turbines`, `us-eda-software`).

### Sub-Tier Sensitivity Edge: `SK hynix HBM4 -> TSMC` Logic Base Die

Cloning the DAG and adding the emerging `tsmc-advanced-node -> hbm-memory` edge (modeling the SK hynix–TSMC HBM4 MOU outsourcing 2,048-bit logic base dies to TSMC Taiwan) produces an exact structural tightening without mutating `P4.06`'s canonical edge list:

| Metric | Canonical DAG (`24` edges) | HBM4 Sensitivity (`25` edges) | Delta |
| :--- | :---: | :---: | :---: |
| `edgeCount` | `24` | `25` | `+1` |
| `maxDagDepth` | `4` | `5` | `+1` |
| `tsmc-advanced-node` transitive descendants | `1` | `2` (`hbm-memory` + `nvidia-broadcom-optical`) | **`+1` (doubled)** |
| `hbm-memory` DAG depth | `3` | `4` | `+1` |
| `hbm-memory` transitive ancestors | `6` | `10` | **`+4` (+66.7%)** |
| `nvidia-broadcom-optical` DAG depth | `4` | `5` | `+1` |
| Unique Longest Critical Path | Tied (`hbm-memory` / `tsmc-advanced-node`) | `gallium-germanium -> trumpf-lasertec-euv-subsystems -> asml-euv -> tsmc-advanced-node -> hbm-memory -> nvidia-broadcom-optical` | Unique `6`-node chain |

---

## 3. The Two-Tier Buffer-Absorption Paradox

Why did **`0` multi-month global AI accelerator halts** occur between `2020` and `2026` despite `7+` headline physical and geopolitical shocks (`2021` Taiwan drought, `2022` ASML Berlin fire, `2022` Ukraine neon shock, `2023–2026` Red Sea/Suez container detour, `2024` Hualien `Mw 7.4` quake, `2024` Hurricane Helene Spruce Pine flooding, `2025` Dapu/Yujing `Mw 6.0` quake)?

- **Tier-1 shocks (`< 1–6 mo`, localized / bypassable) stay invisible to headline shipment totals**:
  - `9/19` nodes move via `air_freight_dominant` rather than container ships, sidestepping Red Sea detours (Suez `-44.3%`, Cape `+46.8%` EIA `1H25`).
  - `Hualien Mw 7.4` (`40 km`) achieved `>70%` tool recovery in `10h` (`~NT$3B` Q2 2024 loss), while `Helene` restarted Sibelco in `14d` / TQC in `27d` (`0` wafer halts thanks to `3–6 mo` European HPQ/crucible buffers).
  - By contrast, fault proximity matters more than energy: the `2025-01-20 UTC` Dapu/Yujing `Mw 6.0` (`16 km`, `~125.9×` less seismic energy than Hualien) inflicted **`~NT$5.3B` loss (`1.77×` Hualien)**.
- **Tier-2/3 cliffs (`>= 12–60 mo`, common-mode / prolonged) exhaust buffers discontinuously**:
  - Taiwan imports `>94%` of its energy (`2024`), closed its final nuclear reactor in `2025`, and holds just **`10–11 days` of LNG storage** (`1,013 Bcf/yr` regas capacity) — meaning even a non-kinetic law-enforcement quarantine cuts grid power for `96.29%` of global `H100e` well before fab raw-material inventories deplete.
  - Installed-base buffer survival (`3–6 mo` crucibles/photoresists/ABF, `3–12 mo` EUV spares) creates a **false sense of linear elasticity** until buffers hit zero and `24–84 mo` rebuild times bind abruptly.

---

## 4. Compound Shock Probability Modeling (`E5_STRUCTURAL_ESTIMATE`)

> **Epistemic Tag**: Every rate below is a **parametric sensitivity envelope (`E5_STRUCTURAL_ESTIMATE`)**, NOT a pre-registered Brier-scored forecast (`data/audits/forecasts.jsonl` stays at `0` rows until `P4.32`). Continuous-time Poisson hazard math: $\lambda = -\ln(1 - P_{T_0}) / T_0$, $P(T) = 1 - e^{-\lambda T}$.

### Exact HERP Nankai Trough `30`-Year Dual-Model Conversions

| HERP Basis | `30`-yr Probability | Implied $\lambda$ (/yr) | Conditional Severe Fab Weight (`L / M / H`) | Effective $\lambda$ (/yr) |
| :--- | :---: | :---: | :---: | :---: |
| Model B Low | `20%` | `0.007438` | `0.15` (low) | **`0.001116`** |
| Model B High | `50%` | `0.023105` | `0.35` (mid blend of B-high & A-low) | **`0.009388`** |
| Model A Low | `60%` | `0.030543` | *(averaged w/ Model B high above)* | — |
| Model A High | `90%` | `0.076753` | `0.60` (high) | **`0.046052`** |

### Five Correlated Common-Mode Shock Clusters (vs. Naive Independent Series)

| Cluster ID | Impact Class | Annual $\lambda$ (`L / M / H`) | Coupled Nodes | Empirical Anchor (`P4.08`–`P4.10`) |
| :--- | :--- | :---: | :---: | :--- |
| `taiwan_strait_blockade_kinetic` | `severe_silicon_halt` | `0.010 / 0.030 / 0.060` | `8` (`TW` ∪ `taiwan_strait`) | `10–11d` LNG buffer (EIA) + `8` post-2022 PLA drills |
| `japan_nankai_multicorridor_quake` | `severe_silicon_halt` | `0.001116 / 0.009388 / 0.046052` | `8` (`JP` nodes) | HERP 30-yr `20–50%` vs `60–90%` × fab weight |
| `taiwan_shallow_fab_quake` | `severe_silicon_halt` | `0.005 / 0.015 / 0.030` | `3` (`tsmc`, `hbm`, `abf`) | Yujing `Mw 6.0` `16 km` proximity inversion (`1.77×`) |
| `export_control_mineral_retaliation` | `growth_throttle` | `0.030 / 0.080 / 0.150` | `12` (`CN` ∪ `ga` desc.) | `33` 4-theater events, `S. 6088`, `99%` CN Ga / `Ann. 70` |
| `multi_hub_weather_grid_water_stress` | `growth_throttle` | `0.040 / 0.100 / 0.200` | `7` (power/water/SPQ/ASML) | `TX + US SW` `25.05%` planned GW, `IE 23%`, `€12B` NL gap |

### Cumulative Probabilities Across Horizons & Envelopes (`4 / 9 / 14 yr`)

| Horizon (`T`) | Env | TW Blockade | Nankai | TW Quake | Export/Min | Weather/Grid | $\ge 1$ Severe Halt | $\ge 1$ Throttle | $\ge 1$ Any | Dual Overlap | Naive `19`-Node | Naive `12`-Si |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `2027-2030` (`4y`) | `low` | `3.92%` | `0.45%` | `1.98%` | `11.31%` | `14.79%` | **`6.24%`** | `24.42%` | `29.14%` | `1.52%` | `31.61%` | `19.75%` |
| `2027-2030` (`4y`) | `mid` | `11.31%` | `3.69%` | `5.82%` | `27.39%` | `32.97%` | **`19.55%`** | `51.32%` | `60.84%` | `10.03%` | `68.02%` | `48.31%` |
| `2027-2030` (`4y`) | `high` | `21.34%` | `16.82%` | `11.31%` | `45.12%` | `55.07%` | **`41.97%`** | `75.34%` | `85.69%` | `31.62%` | `89.77%` | `73.29%` |
| `2027-2035` (`9y`) | `low` | `8.61%` | `1.00%` | `4.40%` | `23.66%` | `30.23%` | **`13.50%`** | `46.74%` | `53.93%` | `6.31%` | `57.47%` | `39.04%` |
| `2027-2035` (`9y`) | `mid` | `23.66%` | `8.10%` | `12.63%` | `51.32%` | `59.34%` | **`38.71%`** | `80.21%` | `87.87%` | `31.05%` | `92.31%` | `77.35%` |
| `2027-2035` (`9y`) | `high` | `41.73%` | `33.93%` | `23.66%` | `74.08%` | `83.47%` | **`70.61%`** | `95.71%` | `98.74%` | `67.58%` | `99.41%` | `94.87%` |
| `2027-2040` (`14y`) | `low` | `13.06%` | `1.55%` | `6.76%` | `34.30%` | `42.88%` | **`20.20%`** | `62.47%` | `70.05%` | `12.62%` | `73.55%` | `53.70%` |
| `2027-2040` (`14y`) | `mid` | `34.30%` | `12.32%` | `18.94%` | `67.37%` | `75.34%` | **`53.30%`** | `91.95%` | `96.24%` | `49.01%` | `98.15%` | `90.07%` |
| `2027-2040` (`14y`) | `high` | `56.83%` | `47.52%` | `34.30%` | `87.75%` | `93.92%` | **`85.11%`** | `99.26%` | `99.89%` | `84.48%` | `99.97%` | `99.01%` |

**Key Structural Insight (Why Naive Series Fails)**: Comparing naive `19`-node independence (`68.0%` mid at `4y`, `92.3%` at `9y`) against the `5`-cluster model (`60.8%` any cluster / `19.6%` severe halt at `4y`; `87.9%` / `38.7%` at `9y`) exposes a **two-sided correlation distortion**: naive independent multiplication slightly *overstates* isolated single-node nuisance hits while *drastically understating* simultaneous multi-node collapse risk (a single Taiwan Strait or Nankai event simultaneously strikes **`8` DAG nodes** instead of `1`).

---

## 5. Asymmetric Regime `A`–`E` Transmission & Sovereign Defense Floor

Supply-chain fragility is **not** uniformly bearish across our five multi-decade regimes (`data/registries/regimes.yaml`):

| Regime | Polarity | Primary Transmission Channels | Key Gating Nodes | Falsification Signal |
| :--- | :--- | :--- | :--- | :--- |
| **`A` — Fast RSI (`2027–2033`)** | `strongly_opposes` | Requires uninterrupted exponential compute doubling, yet ASML warns 2027–2028 EUV supply < demand, mid `2027–2035` severe silicon halt probability reaches **`38.7%`**, and the campus `AND`-gate throttles `+33.2173 GW` unbuilt power. | `tsmc-advanced-node`, `asml-euv`, `zeiss-euv-mirrors`, `hbm-memory`, `heavy-duty-gas-turbines` | Uninterrupted multi-GW buildout through `2030` + `>=10×` algorithmic efficiency gains avoiding physical doubling |
| **`B` — Jagged Tool-AI (`2026–2038`)** | `mixed_efficiency_spur` | Moderate EUV/power scarcity pushes labs toward smaller FP8 MoEs, custom ASICs (`24.55%` `H100e`), and RLVR focused on high-ROI verifiable domains; installed hardware sustains margins `3–12+ mo`. | `nvidia-broadcom-optical`, `tsmc-advanced-node`, `us-eda-software`, `liquid-cooling-power-gear` | Multi-year hardware freeze erodes enterprise refresh cycles before software ROI covers `5`-yr depreciation |
| **`C` — Multi-Wave S-Curves (`2026–2045+`)** | `mixed_scarcity_and_capex_stress` | Chronic export/mineral friction (**`51.3%`** mid `2027–2030` growth-throttle probability; `gallium-germanium` reaches `9` descendants) and China's `2.94×` density penalty spur algorithmic efficiency (`DeepSeek-V3/R1` precedent) & post-Transformer waves. | `gallium-germanium`, `asml-euv`, `japan-wafers-photoresists`, `ndfeb-rare-earth-magnets` | Smooth frictionless Transformer scaling continues uninterrupted through `2030` |
| **`D` — Physical Saturation (`2026–2040+`)** | `strongly_favors` | Multi-year lead times (`6–18 yr` EU EUV, `8–18 yr` Cu, `5–12 yr` TSMC, sold-out `2029–2031+` turbines/LPTs) plus TX/SW heat & drought, NL `€12B` Delta gap, and Taiwan proximity quakes decouple benchmark IQ from macro TFP. | `tsmc-advanced-node`, `heavy-duty-gas-turbines`, `grid-transformers`, `copper-supply`, `freshwater-arid-hubs` | Non-Taiwan `<5nm+CoWoS >= 25%` `H100e` & turbine/LPT leads `<18 mo` while multi-GW builds stay on schedule |
| **`E` — Bubble Reset (`2026–2035`)** | `asymmetric_defense_floor` | Over-ordered turbine/LPT/HBM bottlenecks inflate CapEx while abrupt export shocks (`S. 6088` / remote-access bans) strand regional revenue — **yet the Sovereign Defense Floor cushions downside** via state compute underwriting. | `asml-euv`, `tsmc-advanced-node`, `hbm-memory`, `nvidia-broadcom-optical`, `heavy-duty-gas-turbines` | No multi-year CapEx contraction or sovereign-backed distress despite cost inflation and depreciation traps |

---

## 6. Steelmanned Counter-Evidence & Bidirectional Falsification Triggers

Any rigorous fragility thesis must steelman the mechanisms that could neutralize SPOF risk:

1. **Geographic Diversification Progress**: `TSMC` Arizona (`N4` live, `N3` `H2 2027`), `Amkor` Peoria packaging (`H1 2028`), `Rapidus` `2nm` pilot (`Apr 2025` → `H2 FY27`), `Micron` Boise/Clay/Hiroshima, and `SK hynix` West Lafayette (`H2 2029`) progressively chip away at East-Asian concentration — though ECA SR `12/2025` (`11.7%` vs. `20%` EU 2030 goal) and `Intel`'s Magdeburg exit show reshoring slips by `1–2` process nodes.
2. **Silicon & Cooling Architectural Workarounds**: Hyperscaler custom ASICs already deliver **`24.55%`** of `2026-Q2` `H100e` at `9.07%` of priced spend (plus `PyTorch`/`Triton`/UEC Ethernet). High-temperature **`40–45°C` direct-to-chip liquid cooling** with dry condensers eliminates evaporative water dependence, while aero-derivatives, Bloom SOFCs, BESS, and nuclear restarts bypass heavy-duty gas turbine queues post-`2028`.
3. **Algorithmic Efficiency as a Physical Multiplier**: Wave B's `11.5×` FLOP inversion (`DeepSeek-V3` vs. `Llama 3.1 405B`) and `<1%` RLVR compute uplift (`DeepSeek-R1`) prove algorithmic innovation can substitute for physical wafer growth — partially mitigating Regimes `A`/`B`/`C` scarcity.
4. **Reverse Silicon Shield & Rolling Truces**: Mutual economic self-harm deters kinetic strikes on Taiwan; `Busan / Ann. 70` rolling mineral truces paused China's `0.1%` mirror-FDPR; new non-China antimony/tungsten/graphite mines (Idaho, Montana, Kazakhstan, Tanzania) and `30%` US copper scrap gradually erode mineral monopolies.
5. **Engineering Resilience Precedents**: Zero multi-month global AI halts occurred across `2020–2026` (`Hualien` `10h`, `Helene` `14d/27d`, `Berlin` `1–6 mo`, Red Sea Cape rerouting).

- **Bull Falsification (Fragility Solved)**: Non-Taiwan `<5nm + CoWoS >= 25%` global `H100e`, Taiwan `>= 30d` LNG stock (or nuclear restart), non-China primary Ga / Cu refining `>= 25% / >= 65%`, and turbine/LPT lead times `< 18 mo` before `2031`.
- **Bear Confirmation (Fragility Materialized)**: `>= 7`-day CCG LNG quarantine around Taiwan, `Ann. 70` termination / unilateral `S. 6088` FDPR rupture, compound Taiwan/Nankai seismic hit cutting frontier accelerator flow `> 40%`, or `> 40%` of the `+33.2173 GW` unbuilt campus pipeline slipping past `2032`.

---

## 7. Calibrated `blockers.yaml` Governance Summary

We preserve the exact **`13`-blocker constitution** (`SPEC.md` §10.1, `order: 1..13`) and keep both SPOF-linked blockers calibrated at **`4/5`** (chronic ceiling + severe tail fragility — deliberately avoiding alarmist `5/5` inflation given `0` multi-month global halts in `2020–2026`):

- **`blk/energy-grid-zoning-ceilings` (`order: 8`, severity `4/5`)**: Now linked via typed FKs (`Pass 4v` enforced) to **`5` chokepoints** (`copper-supply`, `freshwater-arid-hubs`, `heavy-duty-gas-turbines`, `grid-transformers`, `liquid-cooling-power-gear`) and **`13` verified primary `source_ids`**, indexing `ERCOT 177.4 GW` / `SB 6` in FTS5 while reserving LBNL *Queued Up* queues & municipal moratoriums for `P4.18`/`P4.19`.
- **`blk/geopolitical-chokepoint-shock` (`order: 12`, severity `4/5`)**: Linked to **`14` chokepoints** (silicon, EUV, quartz, mineral, water, and `2` robotics nodes) and **`23` verified primary `source_ids`** spanning `P4.05`–`P4.10`.

---

## 8. Methodology, Assumptions & Downstream Handoffs

- **Sources & Integrity**: `sources.jsonl` held **`1,388`** rows at `P4.11` and now holds **`1,828` verified `100.0%` local `.md` rows** post-Wave-2 `2539a54` (`13/13` blockers cited; `0` fabricated citations). All DAG metrics reconcile 1:1 with `v_spof_blast_radius` (`viewParityVerified: true`) and `v_chip_supply_quarterly` (`2026-Q2` complete 6-vendor panel).
- **Key Parametric Limits**: Annual cluster hazards in §4 assume time-homogeneous Poisson arrivals (`memoryless` — ignoring cyclical tension escalation or Nankai stress accumulation post-last rupture) and treat severe silicon halts and growth throttles as independent when multiplying the dual-shock overlap term (a *lower bound* if geopolitical escalation coincides with infrastructure strain).
- **Downstream Handoffs**:
  - **`P4.12` (SEC EDGAR XBRL Financials)**: Tests hyperscaler CapEx, depreciation, and `ASC 280` customer concentration against these physical bottlenecks (`+33.2173 GW` / `+$949.62B` unbuilt).
  - **`P4.18`–`P4.19` (LBNL *Queued Up* & Permitting)**: Expanded `blk/energy-grid-zoning-ceilings` with queue-time and moratorium datasets (`37` total cited sources post-W1).
  - **`P4.32` (Pre-Registered Brier-Scored Forecasts)**: Completed — [`preregistered-forecasts-v1.md`](../audits/preregistered-forecasts-v1.md) registers **`56`** timestamped, git-anchored rows inside `data/audits/forecasts.jsonl`.
  - **`P5.03` (Ring 2B Robotics Chokepoint Audit)**: Completes the remaining `3` unaudited nodes (`ndfeb-rare-earth-magnets`, `precision-robot-actuators`, `dexterous-tactile-hands`), lifting DAG coverage from `16/19` to `19/19`.
