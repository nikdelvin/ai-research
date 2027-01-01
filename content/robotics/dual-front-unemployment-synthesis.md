# Dual-Front Automation Shock: White-Collar Cognitive Agents + Blue-Collar Physical Robotics → Unemployment, Demographics & OECD Fiscal Equilibrium (`P5.08`)

> [!IMPORTANT]
> **Academic Non-Investment-Advice Notice**: All macro-labor simulations, reallocation pincer elasticities, `2030–2040` unemployment paths, and OECD fiscal-shock tables in this dossier are strictly academic economic research anchored in audited public filings (`SEC EDGAR`), official statistical series (`FRED`/`BEA`/`BLS`/`Eurostat`/`ILOSTAT`/`World Bank`/`OECD`/`IFR`), and peer-reviewed literature. Nothing herein constitutes investment, trading, policy, or financial advice. **Zero subjective Brier probabilities** are assigned in `P5.08` (`forecasts.jsonl` stays untouched at `56` rows until `P5.09`).

- **Step / Ring / Paper**: `P5.08` (`[THEORY]`) · Ring 2B × Rings 1A/2/3 · Paper VI (*Embodied AI, Robotics Scaling, Unemployment Dynamics & Repetitive-Workspace Labor Replacement*)
- **Date**: `2026-12-27`
- **Canonical Engine & View**: `packages/cli/src/dual-front-equilibrium.ts` (`bun run analyze:dual-front [--json]`) · SQLite View `#56 v_dual_front_exposure_summary` (`9` strictly non-pooled sector rows; `57` SQL views / `58` JSON exports post-`P5.09`)
- **Living Ledger Anchors**: `blk/macro-demand-fiscal-shock` (kept at **`3/5`**, `7` tracking indicators, **`34` cited sources** post-Wave 2 [`22` Phase 4 untouched + `12` Phase 5] preserving Domain-K lock `0 / 7,856`), `mech-dual-front-displacement-fiscal-contraction`, Paper X Finding `#75` (`find-dual-front-automation-pincer-demographic-divergence-and-oecd-labor-tax-cliff-2026`)
- **Primary `P5.08` Additions**: `4` SHA-256-verified `metadata_only` sources (`src-p508-wb-pop-1564-proj-2025-2040`, `src-p508-wb-old-age-dep-2015-2025`, `src-p508-oecd-rev-comp-s13-2022`, `src-p508-autor-dorn-2013-aer`; reusing existing `src-p506-acemoglu-restrepo-2022-restud`, `dup_urls = 4`), `1` PRISMA log (`119 → 120`, `paper_6`), `demographics_fiscal` untouched (`0`, owned by `P7.02`), `analysis/robotics_labor.py` untouched (`P10.07`).

---

## 1. Executive Verdict, Non-Pooling & Evidence Boundaries

Coupling **white-collar cognitive displacement (`P4.23`)** with **blue-collar physical repetitive-workspace replacement (`P5.07`)**, **6-economy comparative labor baselines (`P5.04`)**, and **causal robot-employment econometrics (`P5.06`)** exposes a sharp cross-ring asymmetry rather than a uniform global collapse:

1. **Pre-equilibrium `2026` resilience holds**: U.S. `UNRATE` sits at `4.0%` (`2026-11`; `2026` YTD mean `4.21%`, `U-6 7.89%`), prime-age `25–54` EPOP sits at `80.7%` (`80.62%` `P5.04` YTD), `0/16` `v_automation_demand_signals` collapse triggers have fired (`8/16` amber, `6/16` resilient, `2/16` CapEx surge), and global commercial humanoid volume remains `~38k` units/yr (`0/27` embodied models disclosing continuous autonomous production post-Wave 1). `blk/macro-demand-fiscal-shock` therefore stays calibrated at **`3/5`**.
2. **Simultaneous dual-front compression breaks single-front reallocation ("Pincer Compression")**: Under `S2_Central_Jagged_Pincer`, when entry-level cognitive hiring and routine manual sinks contract together, effective task-reabsorption drops from single-front `rho_base = 78.0%` to **`54.7%` (`2035`)** and **`34.5%` (`2040`)**. Even after imposing `P5.03`'s **Layer-6 SPOF supply cap (`1.5×` global IFR `2025` flow = `904,961 units/yr`, scaling `2035` U.S. implied builds by `0.495×`)**, uncushioned U.S. `U-3` rises from `4.21%` to **`6.03%` (`2035`)** and **`7.73%` (`2040`)** (`U-6 11.02% / 13.95%`; unconstrained `7.04% / 11.15%`).
3. **Working-age demographics split unemployment risk from fiscal solvency**: By `2040` (World Bank `source=40`), U.S. `15–64` population **grows `+1.98%`** (zero demographic cushion), whereas `EUU` (`-10.38%`), `DEU` (`-11.09%`), `CHN` (`-13.23%`), `JPN` (`-16.49%`), and `KOR` (`-20.95%`) contract sharply. Aging `JP` (`3.03%` `S2 2040` `U-3`) and `DE` (`5.08%`) stay near full employment — yet **still face `-12.39%` to `-13.65%` Double-Squeeze revenue cliffs** because OECD `DF_RSOECD` `S13` corporate income tax (`6.16%–16.82%`) recaptures only **`9.5%–35.9%`** of lost narrow labor taxes (`46.39%–67.22%`) as working-age contributors shrink.

**Strict Evidence & Non-Pooling Lock**: Live public-agency and SEC series carry `E1_DISCLOSED_EXACT` (`ILO` modelled series carry `E5_STRUCTURAL_ESTIMATE`). Every dual-front trajectory, pincer parameter, and OECD fiscal-shock cell carries **`E5_STRUCTURAL_ESTIMATE`**. Cross-sector and cross-country grand means are mechanically prohibited (`pooledCrossCountryMean: null`, `pooledCrossSectorMean: null`). National broad-slack columns (`US U-6`, `EU/DE Eurostat SLACK`, `JP/KR/CN ILO LU2`) and `CN 25+` vs. `25–54` EPOP are never pooled or cross-subtracted.

---

## 2. Dual-Front Occupation & Wage-Bill Overlap (`v_dual_front_exposure_summary`)

Live SQLite View `#56 v_dual_front_exposure_summary` covers all **`64` canonical US SOC-2018 rows (`62,664.14k` workers = `40.30%` of `155.50M` May 2025 OEWS)**. The **`52` physical-sector SOCs** total **`51,803.50k` workers** and **`$3,175.69B`** in BLS ECEC-loaded annual compensation (**`19.30%`** of `2026-Q3` U.S. `COE` = `$16,452.489B`). The **`12` `white_collar_reference` control SOCs** add `10,860.64k` workers and `$1,231.09B` (`7.483%` of `COE`).

| Sector Group | SOCs | Emp (`k`) | Loaded Wage Bill (`$B`) | `%` of `2026-Q3` U.S. `COE` | Wtd Cog. Exp. | Wtd Eloundou `β` | Wtd Phys. Exp. | Wtd Moravec | Dual-Exposed SOCs (`Emp k`) | Gross Phys. Disp. `2030` Mid (`$B`) | `2035` Mid (`$B`) | `2040` Mid (`$B`) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `warehousing_logistics` | 7 | 10,980.54 | 702.66 | 4.271% | 0.1542 | 0.1872 | 0.4932 | 3.53 | 1 (`816.87`) | 49.96 | 175.25 | 253.71 |
| `automotive_assembly` | 8 | 3,345.64 | 246.96 | 1.501% | 0.0975 | 0.2231 | 0.4666 | 3.02 | 0 (`0.00`) | 24.51 | 82.48 | 120.93 |
| `retail_stocking` | 5 | 8,779.95 | 406.66 | 2.472% | 0.3779 | 0.3225 | 0.2231 | 2.03 | 0 (`0.00`) | 8.19 | 63.06 | 108.56 |
| `food_prep_qsr` | 7 | 9,616.92 | 401.30 | 2.439% | 0.1061 | 0.0857 | 0.3087 | 2.91 | 0 (`0.00`) | 8.53 | 60.73 | 113.16 |
| `commercial_cleaning` | 6 | 3,930.28 | 190.02 | 1.155% | 0.0486 | 0.0292 | 0.3760 | 2.78 | 0 (`0.00`) | 3.60 | 29.22 | 58.05 |
| `eldercare_support` | 5 | 10,004.75 | 848.28 | 5.156% | 0.2401 | 0.2211 | 0.3411 | 3.01 | 1 (`3,379.72`) | 6.39 | 26.10 | 59.61 |
| `construction_trades` | 8 | 3,812.83 | 312.47 | 1.899% | 0.0754 | 0.0979 | 0.4897 | 4.05 | 0 (`0.00`) | 2.35 | 11.84 | 29.35 |
| `white_collar_reference` | 12 | 10,860.64 | 1,231.09 | 7.483% | 0.5323 | 0.6496 | 0.1207 | 1.25 | 1 (`2,595.75`) | 2.08 | 8.65 | 19.45 |
| `agriculture_harvesting` | 6 | 1,332.59 | 67.34 | 0.409% | 0.0378 | 0.0552 | 0.2175 | 3.22 | 0 (`0.00`) | 0.32 | 2.86 | 7.05 |

- **Physical 8-Sector Subtotal (`52` SOCs, excluding `white_collar_reference`)**: **`$103.85B`** (`2030`), **`$451.54B`** (`2035`), and **`$750.42B`** (`2040`) in gross mid displaced loaded wages (sum of rounded sector cells in `v_dual_front_exposure_summary`). Note that summing unrounded SOC rows in `P5.07` differed by `$0.01B–$0.02B` (`$103.84B`/`$451.52B`), well inside rounding precision.
- **Exact Inclusion-Exclusion Partition (`g_dual = g_cog + g_phys - g_cog × g_phys`)**: Linearly adding cognitive and physical displacement double-counts workers simultaneously exposed on both fronts. At threshold `cognitive >= 0.30 AND physical >= 0.25`, **`3` dual-exposed SOCs (`6,792.34k` workers)** sit in the overlap zone:
  1. `43-5071` *Shipping, Receiving, and Inventory Clerks* (`warehousing_logistics`, `816.87k`, `$65,876` loaded, `cog 0.3571`, `phys 0.4131`, Eloundou `β 0.5000`).
  2. `29-1141` *Registered Nurses* (`eldercare_support`, `3,379.72k`, `$147,535` loaded, `cog 0.3810`, `phys 0.3844`, Eloundou `β 0.3333`) — heavily protected in practice by licensing, malpractice liability, and bedside acuity despite numeric task overlap.
  3. `43-4051` *Customer Service Representatives* (`white_collar_reference`, `2,595.75k`, `$65,230` loaded, `cog 0.7045`, `phys 0.2606`, Eloundou `β 0.5682`).

---

## 3. Reallocation Dead-End ("Pincer Compression") & Licensed Baumol Sinks

Historically, routine displacement was cushioned by lateral absorption into low-skill manual/interpersonal services (**Autor & Dorn, *AER* 2013**, `5,648` OpenAlex citations) — warehouse fulfillment, food service, retail stocking, and clerical support. The dual-front regime introduces a distinct structural risk: **both rungs compress simultaneously**.

In `dual-front-equilibrium.ts`, effective reabsorption is modeled as:

$$\rho_{\text{dual}} = \operatorname{clip}\!\left(\rho_{\text{base}} - \lambda_{\text{pincer}}\left[0.65\max(0,\, g_{\text{cog}} + g_{\text{phys}} - \theta_{\text{sink}}) + 0.35\sqrt{g_{\text{cog}}\,g_{\text{phys}}}\right],\; 0.20,\; \rho_{\text{base}}\right)$$

- **Scenario Calibration (`E5_STRUCTURAL_ESTIMATE`)**:
  - `S1_Reinstatement_Demographic_Absorption`: cognitive `2% / 5% / 10%`, physical `0.55×`, `rho_base = 0.85`, `lambda = 0.35`, `phi_u3 = 0.50`, `d_sL = -2.0 pp`.
  - `S2_Central_Jagged_Pincer`: cognitive `5% / 14% / 25%`, physical `1.00×`, `rho_base = 0.78`, `lambda = 1.15`, `phi_u3 = 0.58`, `d_sL = -4.5 pp`. Under `S2`, **`rho_dual` drops `-3.34 pp` (`2030`: `74.7%`), `-23.27 pp` (`2035`: `54.7%`), and `-43.47 pp` (`2040`: `34.5%`)**.
  - `S3_Severe_Dual_Front_Shock`: cognitive `8% / 22% / 38%`, physical `1.45×`, `rho_base = 0.70`, `lambda = 1.65`, `phi_u3 = 0.65`, `d_sL = -8.5 pp`.
- **Licensed / High-Moravec Baumol Sinks**: When retail (`15.43%` `2035` mid physical replacement), warehousing (`26.10%`), food prep (`14.94%`), and entry-level clerical/software roles tighten concurrently (`NY Fed` recent-grad `5.227%`, `Indeed SW Dev 81.972`, `CPS 11b 20–24 CSR -191 bps`), displaced labor funnels toward **`eldercare_support`** (`3.23%` `2035` physical replacement, Moravec `3.01`, licensed RNs), **`construction_trades`** (`3.72%`, Moravec **`4.05`**), and **`agriculture_harvesting`** (`4.20%`, seasonal/geographically rigid) — all characterized by training lags, credentialing walls, or Baumol wage dispersion.

---

## 4. Six-Economy `2030–2040` `U-3` & Native Broad-Slack Trajectories

All paths anchor directly to live `P5.04` **`2026`** baselines (`v_comparative_labor_and_robot_density`, `period = '2026'`), preserve each economy's **native broad-slack metric** (`BLS U-6`, `Eurostat SLACK`, `ILO LU2`), apply `P5.06` institutional pass-through (`psi_inst`: `US 1.00`, `EU 0.68`, `CN 0.65`, `DE 0.58`, `KR 0.55`, `JP 0.45`), and report **both** unconstrained and **Layer-6 SPOF supply-capped (`1.5×` global IFR `2025` = `904,960.5 units/yr`; `2035` scale `0.4950×`)** results.

> **Steady-State Fleet Physics**: At a `4-year` average robot lifespan and `1.5×` shift-coverage factor, capping *annual manufacturing flow* at `904.96k units/yr` caps *steady-state active U.S. fleet stock* at a constant ceiling (`2035` and `2040` SPOF-capped `gPhys` therefore flatten at `2.57%` for `US` in `S2`), demonstrating how `P5.03` NdFeB magnet and actuator supply limits dampen acute hardware-driven spikes unless recycling, BOM expansion, or alternative chemistries scale dramatically.

### `S2_Central_Jagged_Pincer` — `2030` / `2035` / `2040` (`E5_STRUCTURAL_ESTIMATE`, Non-Pooled)

| Economy | Native Slack Metric | `2026` Base `U-3` / Slack | Yr | `gDual` Cap (`%`) | `rho_eff` | Demo Offset (`pp`) | `U-3` SPOF-Cap (`Uncon.`) | Native Slack SPOF-Cap (`Uncon.`) | Hidden EPOP Drag (`pp`) | `CN` `15–24` Stress |
| :--- | :--- | :---: | :---: | ---: | ---: | ---: | :---: | :---: | ---: | :---: |
| `US` | `BLS_U6` | `4.21%` / `7.89%` | 2030 | 3.19% | 74.7% | 0.00 | `4.68%` (`4.68%`) | `8.70%` (`8.70%`) | 0.34 | — |
| `US` | `BLS_U6` | `4.21%` / `7.89%` | 2035 | 8.30% | 54.7% | 0.00 | **`6.03%`** (`7.04%`) | **`11.02%`** (`12.76%`) | 1.32 | — |
| `US` | `BLS_U6` | `4.21%` / `7.89%` | 2040 | 12.80% | 34.5% | 0.00 | **`7.73%`** (`11.15%`) | **`13.95%`** (`19.85%`) | 2.55 | — |
| `CN` | `ILO_LU2` | `4.70%` / `8.60%` | 2030 | 2.53% | 74.7% | 0.31 | `4.83%` (`4.83%`) | `8.82%` (`8.82%`) | 0.09 | `15.91%` |
| `CN` | `ILO_LU2` | `4.70%` / `8.60%` | 2035 | 6.41% | 54.7% | 1.22 | `5.15%` (`5.82%`) | `9.38%` (`10.53%`) | 0.33 | **`16.39%`** |
| `CN` | `ILO_LU2` | `4.70%` / `8.60%` | 2040 | 9.18% | 34.5% | 2.68 | `5.33%` (`7.53%`) | `9.69%` (`13.49%`) | 0.46 | **`16.64%`** |
| `EU` | `EUROSTAT_SLACK` | `6.14%` / `11.87%` | 2030 | 3.03% | 74.7% | 0.62 | `6.20%` (`6.20%`) | `11.97%` (`11.97%`) | 0.04 | — |
| `EU` | `EUROSTAT_SLACK` | `6.14%` / `11.87%` | 2035 | 7.82% | 54.7% | 1.33 | `6.78%` (`7.47%`) | `12.97%` (`14.16%`) | 0.46 | — |
| `EU` | `EUROSTAT_SLACK` | `6.14%` / `11.87%` | 2040 | 11.89% | 34.5% | 2.10 | `7.53%` (`9.85%`) | `14.27%` (`18.27%`) | 1.01 | — |
| `DE` | `EUROSTAT_SLACK` | `3.98%` / `8.03%` | 2030 | 3.03% | 74.7% | 1.06 | `3.98%` (`3.98%`) | `8.03%` (`8.03%`) | 0.00 | — |
| `DE` | `EUROSTAT_SLACK` | `3.98%` / `8.03%` | 2035 | 7.77% | 54.7% | 1.86 | `4.34%` (`4.96%`) | `8.66%` (`9.72%`) | 0.26 | — |
| `DE` | `EUROSTAT_SLACK` | `3.98%` / `8.03%` | 2040 | 11.61% | 34.5% | 2.25 | `5.08%` (`7.15%`) | `9.92%` (`13.50%`) | 0.79 | — |
| `JP` | `ILO_LU2` | `2.52%` / `5.10%` | 2030 | 2.96% | 74.7% | 0.77 | `2.52%` (`2.52%`) | `5.10%` (`5.10%`) | 0.00 | — |
| `JP` | `ILO_LU2` | `2.52%` / `5.10%` | 2035 | 7.57% | 54.7% | 1.83 | `2.79%` (`3.27%`) | `5.56%` (`6.40%`) | 0.19 | — |
| `JP` | `ILO_LU2` | `2.52%` / `5.10%` | 2040 | 11.20% | 34.5% | 3.34 | **`3.03%`** (`4.66%`) | `5.98%` (`8.79%`) | 0.37 | — |
| `KR` | `ILO_LU2` | `2.75%` / `5.35%` | 2030 | 3.15% | 74.7% | 1.10 | `2.75%` (`2.75%`) | `5.35%` (`5.35%`) | 0.00 | — |
| `KR` | `ILO_LU2` | `2.75%` / `5.35%` | 2035 | 8.05% | 54.7% | 2.53 | `2.91%` (`3.55%`) | `5.63%` (`6.73%`) | 0.12 | — |
| `KR` | `ILO_LU2` | `2.75%` / `5.35%` | 2040 | 11.96% | 34.5% | 4.24 | **`3.19%`** (`5.32%`) | `6.11%` (`9.77%`) | 0.32 | — |

### Scenario Envelope (`S1` vs. `S3`, `2035` / `2040` SPOF-Capped `U-3` & Native Slack)

- **`S1_Reinstatement_Demographic_Absorption`**: High task reinstatement (`rho_base = 0.85`) and demographic backfill keep `CN` (`4.70%`), `EU` (`6.14%`), `DE` (`3.98%`), `JP` (`2.52%`), and `KR` (`2.75%`) flat at their `2026` baselines through `2040`, while uncushioned `US` rises modestly from `4.21%` to **`4.49%` (`2035`)** and **`4.69%` (`2040`)** (`4.63% / 5.09%` unconstrained; `U-6` `8.44% / 8.84%`).
- **`S3_Severe_Dual_Front_Shock` (`2035` / `2040` SPOF-capped `U-3`, unconstrained in parens)**:
  - `US`: `9.95% / 14.14%` (`12.57% / 18.01%`), `U-6` `16.73% / 23.16%`
  - `EU`: `9.36% / 11.68%` (`11.15% / 14.45%`), `SLACK` `16.82% / 20.40%`
  - `DE`: `6.54% / 8.53%` (`8.16% / 11.11%`), `SLACK` `11.97% / 15.03%`
  - `CN`: `7.15% / 8.43%` (`8.91% / 11.45%`), `LU2` `12.37% / 14.33%`, **`15–24` youth `19.29% / 21.13%`**
  - `KR`: `5.09% / 6.62%` (`6.76% / 9.32%`), `LU2` `8.95% / 11.30%`
  - `JP`: `4.44% / 5.65%` (`5.72% / 7.73%`), `LU2` `8.06% / 9.92%`

---

## 5. Working-Age Demographic Divergence & Cohort Mismatch

Verified live from **World Bank Population Estimates & Projections (`source=40`, `SP.POP.1564.TO`, `lastupdated 2026-07-01`)** and **WDI (`SP.POP.DPND.OL`, `lastupdated 2026-12-16`)**:

| Economy (`WB`) | `15–64` `2025` | `15–64` `2030` (`Δ%`) | `15–64` `2035` (`Δ%`) | `15–64` `2040` (`Δ%`) | Old-Age Dep. `2015 → 2020 → 2025` (`Δ pp`) |
| :--- | ---: | ---: | ---: | ---: | :---: |
| `US` (`USA`) | `220,498,172` | `221,394,098` (`+0.41%`) | `223,065,886` (`+1.16%`) | `224,871,884` (`+1.98%`) | `21.52 → 24.52 → 28.50` (`+6.98`) |
| `EU` (`EUU`) | `285,788,232` | `277,097,038` (`-3.04%`) | `267,008,519` (`-6.57%`) | `256,128,511` (`-10.38%`) | `29.27 → 32.15 → 35.43` (`+6.16`) |
| `DE` (`DEU`) | `52,107,640` | `49,379,318` (`-5.24%`) | `47,333,630` (`-9.16%`) | `46,327,885` (`-11.09%`) | `32.03 → 33.92 → 37.98` (`+5.95`) |
| `CN` (`CHN`) | `980,126,399` | `965,098,887` (`-1.53%`) | `921,323,083` (`-6.00%`) | `850,430,792` (`-13.23%`) | `14.04 → 18.22 → 21.40` (`+7.36`) |
| `JP` (`JPN`) | `72,499,552` | `69,739,165` (`-3.81%`) | `65,936,152` (`-9.05%`) | `60,542,934` (`-16.49%`) | `44.70 → 49.13 → 51.04` (`+6.34`) |
| `KR` (`KOR`) | `35,902,741` | `33,946,796` (`-5.45%`) | `31,420,782` (`-12.48%`) | `28,381,136` (`-20.95%`) | `17.68 → 21.96 → 29.27` (`+11.59`) |

- **U.S. Uncushioned Supply**: Unlike East Asia and Europe, the United States adds `+4.37M` working-age adults between `2025` and `2040` (`+1.98%`), denying the U.S. economy automatic retirement backfill against dual-front displacement.
- **China Youth-Cohort Bifurcation**: China loses `-129.70M` working-age adults (`-13.23%`) by `2040`, yet **ILO `15–24` youth unemployment sits at `15.73%` (`2026`)** alongside `25+` EPOP `63.45%` (never spliced onto `25–54`). Because factory-floor automation replaces older/migrant routine tasks while LLM tools compress graduate entry rungs, youth mismatch can escalate (`16.39%–16.64%` `S2`; `19.29%–21.13%` `S3`) *even inside a shrinking total workforce*.

---

## 6. OECD Labor-Tax Fiscal Cliffs, Partial CIT Recapture & Aging Full-Employment Solvency Trap

Verified live from **OECD Revenue Statistics SDMX (`DSD_REV_COMP_OECD@DF_RSOECD` v1.0, `S13` General Government)** — note that **`JPN` `2022` omits `_T`, `T_2000`, and `PT_OTR_SECTOR` on v1.0**, so **`JPN` `2021` (latest complete `S13` year)** is used honestly with zero imputation.

### Tax Structure (`S13` `%` of Total Tax & `%` of GDP)

| Country | Tax Year | Total Tax / GDP | `PIT` (`T_1100`) | `SSC` (`T_2000`) | Payroll (`T_3000`) | Narrow Labor (`PIT+SSC+Pay`) | `CIT` (`T_1200`) | `VAT` (`T_5111`) | Broad Household (`+VAT`) |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `USA` | 2022 | `27.656%` | `45.282%` | `21.885%` | `0.048%` | **`67.215%`** | `6.508%` | `0.000%` | `67.215%` |
| `DEU` | 2022 | `39.314%` | `27.096%` | `37.192%` | `0.000%` | **`64.288%`** | `6.162%` | `18.764%` | `83.052%` |
| `JPN` | 2021 | `34.075%` | `18.860%` | `39.176%` | `0.000%` | **`58.036%`** | `13.074%` | `14.933%` | `72.969%` |
| `KOR` | 2022 | `31.976%` | `20.532%` | `25.569%` | `0.287%` | **`46.388%`** | `16.820%` | `15.270%` | `61.658%` |

- **U.S. Federal vs. General-Government Reconciliation**: U.S. Treasury MTS Table 4 (`FY25–FY26`, **federal-only**) puts individual income + social insurance at **`84.14%–86.19%`**. State/local property taxes and general sales taxes (which sit outside federal MTS and carry `0%` federal `T_5111` VAT classification) dilute `USA` general-government `S13` narrow labor share down to **`67.215%`**.

### Net Fiscal Revenue Shock With Partial CIT Recapture (`d_sL ∈ {-2.0, -4.5, -8.5 pp}`, `sL0 = 49.754%`)

Formula: $\frac{\Delta R}{R} = \tau_{\text{labor},c}\frac{\Delta s_L}{s_{L0}} + \tau_{\text{CIT},c}\frac{-\Delta s_L}{1 - s_{L0}}$.

| Country (`Yr`) | `Δs_L` (`pp`) | Gross Labor-Tax Shock | Partial `CIT` Recapture | Net Revenue Shock | Net Shock (`% GDP`) | `CIT` Recapture Ratio | Broad Household Shock | `2035` Double Squeeze | `2040` Double Squeeze | Aging Trap Flag |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :---: |
| `USA` (`2022`) | -2.0 | -2.70% | +0.26% | -2.44% | -0.68% | 9.6% | -2.44% | -2.44% | -2.44% | `false` |
| `USA` (`2022`) | **-4.5** | **-6.08%** | **+0.58%** | **-5.50%** | **-1.52%** | **9.6%** | -5.50% | -5.50% | -5.50% | `false` |
| `USA` (`2022`) | -8.5 | -11.48% | +1.10% | -10.38% | -2.87% | 9.6% | -10.38% | -10.38% | -10.38% | `false` |
| `DEU` (`2022`) | -2.0 | -2.58% | +0.25% | -2.34% | -0.92% | 9.5% | -3.09% | -8.23% | -9.47% | **`true`** |
| `DEU` (`2022`) | **-4.5** | **-5.81%** | **+0.55%** | **-5.26%** | **-2.07%** | **9.5%** | -6.96% | **-11.15%** | **-12.39%** | **`true`** |
| `DEU` (`2022`) | -8.5 | -10.98% | +1.04% | -9.94% | -3.91% | 9.5% | -13.15% | -15.83% | -17.07% | **`true`** |
| `JPN` (`2021`) | -2.0 | -2.33% | +0.52% | -1.81% | -0.62% | 22.3% | -2.41% | -7.06% | -11.38% | **`true`** |
| `JPN` (`2021`) | **-4.5** | **-5.25%** | **+1.17%** | **-4.08%** | **-1.39%** | **22.3%** | -5.43% | **-9.33%** | **-13.65%** | **`true`** |
| `JPN` (`2021`) | -8.5 | -9.91% | +2.21% | -7.70% | -2.62% | 22.3% | -10.25% | -12.96% | -17.27% | **`true`** |
| `KOR` (`2022`) | -2.0 | -1.86% | +0.67% | -1.20% | -0.38% | 35.9% | -1.81% | -6.98% | -10.91% | **`true`** |
| `KOR` (`2022`) | **-4.5** | **-4.20%** | **+1.51%** | **-2.69%** | **-0.86%** | **35.9%** | -4.07% | **-8.48%** | **-12.41%** | **`true`** |
| `KOR` (`2022`) | -8.5 | -7.92% | +2.85% | -5.08% | -1.62% | 35.9% | -7.69% | -10.87% | -14.80% | **`true`** |

**Core Fiscal Result**: Corporate income tax (`CIT`) does **not** self-heal labor-share erosion. At baseline shares, `DEU` (`6.162%` `CIT`) and `USA` (`6.508%` `CIT`) recapture under **`10%`** (`9.5%–9.6%`) of lost narrow labor taxes; even `KOR` (`16.820%` `CIT`) recaptures only **`35.9%`**. When compounded with `2025–2040` working-age contributor shrinkage, **full-employment aging economies (`DE`, `JP`, `KR`) enter `-12.39%` to `-13.65%` Double-Squeeze revenue cliffs at `-4.5 pp` labor share** (`-14.80%` to `-17.27%` at `-8.5 pp`) precisely as pension/healthcare dependency peaks.

### Four Neutral Fiscal-Redesign Channels

| Channel | Revenue Mechanism | Administrative Feasibility | Key Tradeoff / Risk |
| :--- | :--- | :--- | :--- |
| **Capital, Corporate & Rent Base Broadening** | Minimum effective CIT, expensing sunsets, land/spectrum/rent surcharges | High (reuses CIT / OECD Pillar Two) | Cross-border profit shifting; lower domestic greenfield investment |
| **Broad-Based VAT / Consumption Shift** | Shift payroll (`T_2000`) toward consumption (`T_5111`) with refundable rebates | High in `DE`/`JP`/`KR` (`14.9%–18.8%`); harder in `US` (`0%` federal) | Regressive first-round incidence without targeted credits |
| **Compute / Automation Capital Excise** | Per-FLOP / per-unit / depreciation excise on labor-replacing capital | Low-to-Moderate (tool vs. agent arbitrage) | Capital flight, offshoring, and slower TFP catch-up |
| **Sovereign Equity / Public Wealth Dividends** | Publicly held index/sovereign stakes recycling capital gains | Moderate (long build-up horizon; GPFG precedent) | Governance politicization, bubble-reset sequence risk, lag |

---

## 7. Coupling Back to `P4.21` CapEx-Demand Paradox & `blk/macro-demand-fiscal-shock` (`3/5`)

Extending `P4.23`'s Kaleckian consumption identity ($\Delta C = \Delta\text{MPC} \times Y \times \Delta s_L$, live `2026-Q3` `GDP = $33,067.806B`, `P4.21` 5-hyperscaler steady-state AI revenue hurdle **`$1,014.01B–$1,861.98B/yr`**):

| Dual-Front `Δs_L` (`pp`) | `ΔMPC = 0.35` (`$B/yr`) | `ΔMPC = 0.50` (`$B/yr`) | `ΔMPC = 0.65` (`$B/yr`) | Ratio vs. `$1,014.01B` Low Hurdle (`0.50`) | Ratio vs. `$1,861.98B` High Hurdle (`0.50`) |
| ---: | ---: | ---: | ---: | ---: | ---: |
| `-2.0` (`S1`) | `-$231.47B` | `-$330.68B` | `-$429.88B` | `0.326×` | `0.178×` |
| **`-4.5` (`S2`)** | `-$520.82B` | **`-$744.03B`** | `-$967.23B` | **`0.734×`** | **`0.400×`** |
| **`-8.5` (`S3`)** | `-$983.77B` | **`-$1,405.38B`** | `-$1,827.00B` | **`1.386×`** | **`0.755×`** |

At `S2` (`-4.5 pp`, `ΔMPC = 0.50`), dual-front labor-share compression removes **`-$744.03B/yr`** of household consumption demand — **`0.734×`** of the entire low-bound AI CapEx monetization hurdle. At `S3` (`-8.5 pp`), lost household demand (`-$1,405.38B/yr` at `0.50`, `-$1,827.00B/yr` at `0.65`) **exceeds `1.0×` of the low hurdle and nears the entire `$1,861.98B/yr` high hurdle**. Because `2026` empirical indicators remain pre-equilibrium (`0/16` collapse triggers, `4.0%` `U-3`, `~38k` humanoids), `blk/macro-demand-fiscal-shock` remains calibrated at **`3/5`**, preserving all `22` Phase 4 `source_ids` byte-for-byte untouched so `phase4-inventory` Domain K stays locked at `0 / 7,856`.

---

## 8. Symmetric Steelmanned Counter-Evidence

- **Steelmanned Case *Against* Dual-Front Collapse**:
  1. *Resilient `2026` macro reality*: U.S. `U-3` (`4.0%`), prime-age EPOP (`80.7%`), Legal (`+6.20%`) and Consulting (`+5.28%`) payroll highs, `JP` `2.52%`, `KR` `2.75%`, and `DE` `85.53%` EPOP show zero economy-wide displacement cliff.
  2. *Historical service-sink reinstatement*: **Autor & Dorn (*AER* 2013)** demonstrate sustained job absorption into interpersonal services; **Acemoglu & Restrepo (*REStud* 2022)** show aging societies adopt automation precisely to fill missing workers rather than displace surplus labor.
  3. *Physical & institutional friction*: `P5.03` NdFeB/actuator ceilings (`1.5×` IFR `2025` = `904.96k/yr`) throttle steady-state fleet growth; `0/27` embodied models disclose continuous production autonomy; German works councils and Japanese incumbent retention damp pass-through (`P5.06`).
  4. *Fiscal offset upside*: Strong automation-driven TFP could grow total real GDP faster than labor share declines, expanding corporate, equity, and `VAT` bases (`14.9%–18.8%` in `DE`/`JP`/`KR`) even at lower payroll shares.
- **Steelmanned Case *Against* Smooth Reinstatement & Demographic Absorption**:
  1. *Flow-vs.-stock pincer already visible*: Entry-level cognitive hiring (`NY Fed 5.227%`, `Indeed SW Dev 81.972`, `CSR 20–24 -191 bps`) and Chinese youth unemployment (`15.73%` despite `-13.23%` projected `15–64` decline) indicate young entrants bear concentrated adjustment costs even before mature-stock `U-3` moves.
  2. *Accelerating labor-share drift*: U.S. `COE/GDP` crossed below `50%` (`49.754%`) at **`3.57×`** its pre-2019 pace (`-78.9` vs. `-22.1 bps/yr`; `GDI` `5.99×`).
  3. *Uncushioned U.S. supply & Chinese BOM deflation*: `USA +1.98%` offers zero retirement cushion, while domestic Chinese actuator deflation and `1 kHz` control policies (`Helix 02`, `π*0.6`) could relax `P5.07`'s `2030` TCO/teleop constraints.
  4. *Arithmetic tax shortfall*: Baseline `CIT` shares (`6.16%–16.82%`) cannot mechanically replace `46.39%–67.22%` narrow labor taxes without explicit statutory tax-base redesign.

---

## 9. Bidirectional `2027–2030` Falsification Triggers & Handoff

- **Bull / Refutation Trigger (Favoring Smooth Absorption & Fiscal Resilience)**:
  - U.S. `COE/GDP` stabilizes `>50.0%`, `NY Fed` recent-grad unemployment `<4.0%`, `Indeed SW Dev >120`, `CPS 11b 20–24` software developers `>=6.0%`, warehousing/food/retail keep `U-3 <=4.5%` as robot density doubles, `CN 15–24` drops `<9%`, and OECD total tax/GDP holds within `±0.5 pp` across a `>=3 pp` labor-share decline without raising statutory VAT/payroll rates.
- **Bear / Confirmation Trigger (Favoring Dual-Front Pincer & Fiscal Cliff)**:
  - U.S. `COE/GDP` breaks `<48.0%`, `CPS 11b 20–24` software developers `<4.5%`, `NY Fed` recent-grad `>7.5%`, Legal/Consulting/`NAICS 54` payrolls contract `>3%` YoY **simultaneously** with warehousing/retail/food displacement lifting U.S. `U-3 >6.5%` / `U-6 >11.5%`, OR `DE`/`JP`/`KR` incur structural pension/healthcare deficits from `>=5%` combined contributor-base and labor-tax contraction.
- **Downstream Handoff**:
  - **`P5.09` (Completed — [`preregistered-robotics-forecasts.md`](./preregistered-robotics-forecasts.md))**: Registered `32` Git-SHA-anchored Brier-scored `2027–2040+` Ring 2B forecasts (`forecasts.jsonl: 56 → 88` total rows across `9` domains).
  - **`P7.02`**: Bulk-ingests multi-decade UN WPP & OECD Revenue panels into `data/history/demographics-fiscal.jsonl` (currently untouched at `0`).
  - **`P10.07`**: Replicates Monte Carlo robot-FTE TCO, 8-sector S-curves, and dual-front simulations in Python `analysis/robotics_labor.py` after `P10.01` `uv` bootstrapping.
