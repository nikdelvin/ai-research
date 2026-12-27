# Robot-FTE Unit-Economics Breakeven & Repetitive-Workspace Replacement S-Curves (`2026–2040+`)

> **Epistemic Scope & Disclaimer (`P5.07` · Paper VI · Ring 2B)**: All unit-economics breakeven figures and `2030`/`2035`/`2040` replacement trajectories below are **`E5_STRUCTURAL_ESTIMATE`** academic industrial-economics scenarios anchored to live canonical SQLite tables (`occupation_exposure`, `v_robotics_tco_replacement_curves`, `macro_labor_series`, `robot_platforms`, `embodied_models`, `robotics_deployments`, `supply_chokepoints`) and BLS ECEC Q3 2026 (`USDL-26-1860`). **Gross task-FTE physical replacement curves are NOT net aggregate unemployment forecasts** (deferred to `P5.08`) and **NOT investment advice**. Per repository anti-pooling rules, there is **zero cross-sector pooled grand mean** and **zero cross-region pooled average**.

---

## 1. Executive Verdict & Key Findings

Evaluating bare OEM humanoid sticker prices (`$16k–$50k` ASP) against raw hourly wages dramatically overstates robotic payback. Once integration, Capital Recovery Factor (CRF) depreciation over `3–5 yr` lifetimes, actuator/hand wear maintenance, software stack licensing, battery/uptime losses, speed deficits, and `1:N` human teleoperation supervision are priced honestly against empirically burdened employer wages:

1. **Utilization & `1:N` teleoperation dominate bare ASP (`H1`: Supported)**: Under central 2030 humanoid parameters (`$40k` ASP + `$10k` integration, `4 yr` life, `10%` discount rate, `18%` maintenance of ASP/yr, `$4.8k/yr` software, `5.0 MWh/yr` @ `$50/MWh`, `75%` uptime, `0.80` speed, `1:8` teleop @ `$80k` loaded supervisor wage), annual unit TCO is **`$38,024/yr`**, yielding **`$31,686/yr` per FTE on 2-shift operations** (`automotive_assembly`, `warehousing_logistics`) versus **`$63,373/yr` on 1-shift operations** (`construction_trades`, `agriculture_harvesting`) — a **`2.00×` shift-amortization spread**. Moving from optimistic `1:20` teleop (`$21,224/yr` 1-shift) to conservative `1:3` teleop (`$214,678/yr` 1-shift) swings robot-FTE cost **`10.1×`**. Mature specialized baselines remain far cheaper today: **`amazon-proteus-amr`** (`$7,459/yr` 2-shift FTE) and **`fanuc-industrial-6axis-ref`** (`$8,984/yr` 2-shift FTE) undercut central 2030 humanoids by **`3.5×–4.2×`**.
2. **Sharp 4-region arbitrage (`H2`: Supported)**: Two-shift central 2030 robot-FTE cost (`$25.9k–$33.5k/yr` locally adjusted) beats **German manufacturing** (`$97,948/yr` un-multiplied Eurostat total cost, **`0.3419×`** ratio, `$218,353` breakeven CapEx*), **U.S. manufacturing** (`$73,815/yr`, **`0.4293×`** single-SOC proxy / **`0.4326×`** sector-weighted), **EU-27 manufacturing** (`$69,248/yr`, **`0.4460×`**), **Korean manufacturing** (`$48,872/yr`, **`0.6120×`**), and **Japanese manufacturing** (`$38,047/yr`, **`0.7642×`**), yet fails to clear **Chinese manufacturing** (`$12,497/yr` loaded): Western ASP sits at **`2.0747×`** Chinese wages (`$14,923` breakeven CapEx*), while domestic Chinese `$22k+$5k` hardware compresses the ratio to **`1.3748×`**. Applying `P5.06` institutional haircuts flips adoption order: **aging `JP`/`KR` (`1.10×`) surpass `DE`/`EU` (`0.65×`)** in `2035–2040` despite lower USD wages.
3. **Structured indoor beachheads diverge sharply from Moravec-bound & licensed sectors**: In U.S. `2035` mid scenarios, **`automotive_assembly` (`33.53%`)** and **`warehousing_logistics` (`26.10%`)** lead **`retail_stocking` (`15.43%`)**, **`commercial_cleaning` (`15.40%`)**, and **`food_prep_qsr` (`14.94%`)**, while **`agriculture_harvesting` (`4.20%`)**, **`construction_trades` (`3.72%`)**, and **`eldercare_support` (`3.23%`)** lag steeply. **`white_collar_reference`** physical-only replacement stays strictly quarantined at **`0.15%` (`2030` mid)** and **`1.58%` (`2040` mid; `3.37%` high <= `5.0%` cap)**.
4. **Layer-6 SPOF supply feasibility flags `2035–2040` bottlenecks (`H3`: Mixed/Conditional)**: Implied U.S. steady-state annual build requirements across the 8 physical sectors equal **`409.9k units/yr` (`67.9%` of 2025 global IFR `603,307` installs)** in `2030` mid — feasible only with rapid capacity expansion — but **`682.5k/yr` (`113.1%`)** in `2030` high and **`1,828.3k/yr` (`303.0%`**, `5,485 t/yr` NdFeB, `71.30M` actuators/yr, `80.45M` hand DoFs/yr) in `2035` mid, colliding squarely with `P5.03` hardware chokepoints unless wheeled/low-DoF designs carry the bulk of deployment or post-2028 supply scales dramatically.

---

## 2. First-Principles Robot-FTE TCO Equation & BLS ECEC Burden Table

### 2.1 Closed-Form Capital Recovery Factor (CRF) Model

Shared identically between `packages/pipeline/src/adapters/robotics-tco.ts` and `packages/cli/src/robotics-tco-scurves.ts` (`bun run analyze:robotics-tco`):

$$
\text{CRF}(r, L) = \frac{r(1+r)^L}{(1+r)^L - 1}
$$

$$
\text{TCO}_{\text{unit}} = (\text{ASP} + \text{Integration})\,\text{CRF}(r, L) + m_{\text{maint}}\,\text{ASP} + C_{\text{sw}} + E_{\text{MWh}}\,P_{\text{elec}} + \frac{W_{\text{sup}}}{N_{\text{teleop}}}
$$

$$
\text{FTE}_{\text{eff}} = \min(\text{shifts}_{\text{sector}}, \text{shifts}_{\max}) \cdot u_{\text{uptime}} \cdot \eta_{\text{speed}}, \qquad \text{TCO}_{\text{FTE}} = \frac{\text{TCO}_{\text{unit}}}{\text{FTE}_{\text{eff}}}
$$

Solving $\text{TCO}_{\text{FTE}} = W_{\text{loaded}}$ for installed CapEx ($\text{ASP} + \text{Integration}$) with $\theta_{\text{asp}} = \text{ASP} / (\text{ASP} + \text{Integration})$ yields:

$$
\text{CapEx}^* = \frac{W_{\text{loaded}}\,\text{FTE}_{\text{eff}} - \left(C_{\text{sw}} + E_{\text{MWh}}\,P_{\text{elec}} + \frac{W_{\text{sup}}}{N_{\text{teleop}}}\right)}{\text{CRF}(r, L) + m_{\text{maint}}\,\theta_{\text{asp}}}
$$

When non-CapEx annual OPEX already equals or exceeds $W_{\text{loaded}}\,\text{FTE}_{\text{eff}}$, `computeBreakevenCapexUsd()` returns `null` (no positive CapEx achieves parity).

### 2.2 U.S. Hardware Regimes vs. Specialized Non-Humanoid Baselines (`2030` Anchor, `$50/MWh` IEA US Elec, `$80k` Loaded `W_sup`)

| Platform / Regime | ASP + Int. | Life / `r` | Maint `%` | Teleop `1:N` | Uptime / Speed | Unit TCO/yr | 1-Shift `/FTE` | 1.5-Shift `/FTE` | 2-Shift `/FTE` |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Humanoid: Optimistic (`low_tco_optimistic`)** | `$25k + $5k` | `5 yr` / `8%` | `12%` | `1:20` | `85%` / `0.95` | `$17,139` | `$21,224` | `$14,150` | **`$10,612`** |
| **Humanoid: Central (`mid_central_2030`)** | `$40k + $10k` | `4 yr` / `10%` | `18%` | `1:8` | `75%` / `0.80` | `$38,024` | `$63,373` | `$42,248` | **`$31,686`** |
| **Humanoid: Conservative (`high_tco_conservative`)** | `$65k + $15k` | `3 yr` / `12%` | `25%` | `1:3` | `60%` / `0.65` | `$83,725` | `$214,678` | `$143,119` | **`$107,339`** |
| **Baseline: `amazon-proteus-amr`** | `$25k + $8k` | `6 yr` / `8%` | `8%` | `1:40` | `92%` / `0.95` | `$13,038` | `$14,918` | `$9,945` | **`$7,459`** |
| **Baseline: `fanuc-industrial-6axis-ref`** | `$55k + $35k` | `8 yr` / `8%` | `5%` | `1:80` | `95%` / `1.25` | `$21,336` | `$17,967` | `$11,978` | **`$8,984`** |

Central 2030 unit TCO (`$38,024/yr`) decomposes into: CRF capital recovery **`$15,774` (`41.5%`)**, `1:8` teleop supervision **`$10,000` (`26.3%`)**, actuator/hand wear maintenance **`$7,200` (`18.9%`)**, software licensing **`$4,800` (`12.6%`)**, and electricity **`$250` (`0.7%`)**.

### 2.3 Empirical BLS ECEC Q3 2026 Employer-Burden Multipliers (`USDL-26-1860`, `src-p507-bls-ecec-2026-q3`)

Parsed deterministically from cached `HTTP 200` Public-Domain `https://www.bls.gov/news.release/ecec.t04.htm` (`sha256: 07a6ad78201621c2...`):

| Sector / SOC Mapping | ECEC Table 4 Series | Total Comp/hr | Wages/hr | Benefit Share | Multiplier (`Total / Wages`) |
| :--- | :--- | :---: | :---: | :---: | :---: |
| `automotive_assembly` | Mfg Industry :: Production | `$39.51` | `$25.84` | `34.6%` | **`1.5290×`** |
| `eldercare_support` (`29-1141` RN) | Healthcare :: Registered Nurses | `$80.55` | `$53.26` | `33.9%` | **`1.5124×`** |
| `white_collar_reference` (non-`43-*`) | Private :: Mgmt/Prof/Related | `$79.78` | `$54.70` | `31.4%` | **`1.4585×`** |
| `white_collar_reference` (`43-*`) | Private :: Office/Admin Support | `$36.95` | `$25.36` | `31.4%` | **`1.4570×`** |
| `warehousing_logistics` | Private :: Transp/Mat Moving | `$36.62` | `$25.16` | `31.3%` | **`1.4555×`** |
| `construction_trades` | Construction Industry | `$52.39` | `$36.34` | `30.6%` | **`1.4417×`** |
| `eldercare_support` (non-RN) | Healthcare :: Service | `$27.78` | `$20.24` | `27.2%` | **`1.3725×`** |
| `commercial_cleaning` | Private :: Service | `$23.92` | `$18.37` | `23.2%` | **`1.3021×`** |
| `agriculture_harvesting` *(Footnote 2 proxy)* | Private :: Service | `$23.92` | `$18.37` | `23.2%` | **`1.3021×`** *(swept `1.15–1.45×`)* |
| `retail_stocking` | Retail Trade :: Sales/Related | `$23.98` | `$18.93` | `21.1%` | **`1.2668×`** |
| `food_prep_qsr` | Accommodation & Food Services | `$20.13` | `$16.24` | `19.3%` | **`1.2395×`** |

*Note (ECEC Footnote 2)*: Agriculture, forestry, farming, and hunting are explicitly excluded from BLS ECEC. Sweeping `45-2092` (`$35,660` median) across `1.15×` / `1.3021×` / `1.45×` shifts loaded wages from `$41,009` → `$46,433` → `$51,707` and single-shift `CapEx*` from **`$20,797` → `$27,879` → `$34,767`**.

---

## 3. Four-Region Comparative Wage & Breakeven Matrix (`US / DE / EU-27 / JP / KR / CN`)

Eurostat `lc_lci_lev` **already measures total employer hourly labor cost** (`1.00×` applied — zero double-counting of payroll taxes; annualized at `1,750 hr/yr`). Regional `W_sup` scales locally (`US $80k`, `DE $95k`, `EU $70k`, `KR $60k`, `JP $52k/$42k`, `CN $24k`), electricity reads live IEA 2025 industrial tariffs (`US $50`, `EU $107`, `JP/KR proxy $123`, `CN $68/MWh`), and `P5.06` institutional multipliers apply (`US 1.00×`, `EU/DE 0.65×`, `JP/KR 1.10×`, `CN 0.85×`).

| Region & Pricing | Sector | Series (Period) | Mult. | Loaded Wage/yr | Robot TCO/yr | TCO/Wage | Breakeven CapEx* | `2030` Mid | `2035` Mid | `2040` Mid |
| :--- | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **US** (Global ASP) | Mfg | OEWS × ECEC | `1.529×` | `$73,815` | `$31,686` | `0.4293×` | `$160,028` | `10.43%` | `34.91%` | `51.09%` |
| **US** (Global ASP) | Whse | OEWS × ECEC | `1.456×` | `$63,992` | `$31,686` | `0.4952×` | `$134,373` | `6.58%` | `23.57%` | `35.18%` |
| **DE** (Global ASP) | Mfg | Eurostat `lc_lci_lev` (`2025`) | **`1.00×`** | `$97,948` | `$33,486` | **`0.3419×`** | `$218,353` | `6.88%` | `22.69%` | `33.21%` |
| **DE** (Global ASP) | Whse | Eurostat `lc_lci_lev` (`2025`) | **`1.00×`** | `$70,840` | `$33,486` | `0.4727×` | `$147,557` | `4.33%` | `15.32%` | `22.87%` |
| **EU-27** (Global ASP) | Mfg | Eurostat `lc_lci_lev` (`2025`) | **`1.00×`** | `$69,248` | `$30,882` | `0.4460×` | `$150,199` | `6.74%` | `22.69%` | `33.21%` |
| **EU-27** (Global ASP) | Whse | Eurostat `lc_lci_lev` (`2025`) | **`1.00×`** | `$60,550` | `$30,882` | `0.5100×` | `$127,484` | `4.24%` | `15.32%` | `22.87%` |
| **JP** (Global ASP) | Mfg | ILOSTAT (`2021`) | `1.18×` | `$38,047` | `$29,074` | `0.7642×` | `$73,434` | `8.37%` | **`38.12%`** | **`56.16%`** |
| **JP** (Weak Yen `-20%`) | Whse | ILOSTAT `0.80×` FX | `1.18×` | `$28,745` | `$28,032` | `0.9752×` | `$51,861` | `3.94%` | `24.90%` | `38.45%` |
| **KR** (Global ASP) | Mfg | ILOSTAT (`2022`) | `1.20×` | `$48,872` | `$29,907` | `0.6120×` | `$99,530` | `10.16%` | **`38.36%`** | **`56.20%`** |
| **KR** (Global ASP) | Whse | ILOSTAT (`2022`) | `1.20×` | `$42,427` | `$29,907` | `0.7049×` | `$82,698` | `5.90%` | `25.83%` | `38.69%` |
| **CN** (Western ASP) | Mfg | ILOSTAT (`2022`) | `1.25×` | `$12,497` | `$25,928` | **`2.0747×`** | `$14,923` | `1.58%` | `14.13%` | `29.24%` |
| **CN** (Domestic `$22k+$5k`) | Mfg | ILOSTAT (`2022`) | `1.25×` | `$12,497` | `$17,181` | **`1.3748×`** | `$14,837`* | `2.76%` | `14.92%` | `29.24%` |
| **CN** (Domestic `$22k+$5k`) | Whse | ILOSTAT (`2022`) | `1.25×` | `$12,257` | `$17,181` | `1.4018×` | `$14,212` | `1.74%` | `9.78%` | `19.66%` |

*\*Note on rounding & `θ_asp`*: Single-SOC US proxy rows (`51-2090`/`53-7062`) differ marginally from SQLite's 8-SOC/7-SOC employment-weighted ratios (`0.4293×` vs. `0.4326×`, `$160,028` vs. `$160,029`). Under `CN` domestic `$22k+$5k` pricing, `θ_asp` rises from `0.8000` (`40/50`) to `0.8148` (`22/27`), slightly lowering `CapEx*` (`$14,923 → $14,837`) even as annual TCO falls `33.7%` (`$25,928 → $17,181`).

---

## 4. Eight-Sector (+ White-Collar Control) `2030–2040` Replacement S-Curves (Live `v_robotics_tco_replacement_curves`)

All rows carry `tco_model_evidence_tier = 'E5_STRUCTURAL_ESTIMATE'`, leaving `P5.05`'s empirical O*NET/OEWS `notes` and `secondary_source_ids` byte-for-byte intact.

| Sector Group (`SOCs`, `Emp k`) | Base Wage | ECEC Mult. | Loaded Wage | Breakeven CapEx* | 2030 TCO | TCO/Wage | `2030` L / **M** / H `%` | `2035` L / **M** / H `%` | `2040` L / **M** / H `%` | Displaced `2030` / `2035` / `2040` Mid (`k`) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`automotive_assembly`** (`8`, `3,345.6k`) | `$48,277` | `1.5290×` | `$73,815` | `$160,029` | `$31,686` | `0.4326×` | `0.99 / 9.96 / 20.53` | `9.30 / 33.53 / 54.51` | `25.70 / 49.16 / 64.69` | `333.1 / 1,121.8 / 1,644.7k` |
| **`warehousing_logistics`** (`7`, `10,980.5k`) | `$43,965` | `1.4555×` | `$63,992` | `$134,372` | `$31,686` | `0.5085×` | `0.52 / 7.44 / 17.65` | `5.23 / 26.10 / 44.28` | `17.21 / 37.63 / 54.31` | `817.0 / 2,865.7 / 4,132.5k` |
| **`retail_stocking`** (`5`, `8,780.0k`) | `$36,563` | `1.2668×` | `$46,317` | `$45,873` | `$48,748` | `1.0688×` | `0.20 / 1.95 / 7.22` | `1.41 / 15.43 / 23.81` | `7.14 / 26.64 / 32.35` | `171.6 / 1,354.4 / 2,338.8k` |
| **`commercial_cleaning`** (`6`, `3,930.3k`) | `$37,130` | `1.3021×` | `$48,347` | `$43,005` | `$52,810` | `1.0982×` | `0.18 / 1.89 / 7.74` | `1.22 / 15.40 / 27.98` | `6.26 / 30.60 / 41.34` | `74.1 / 605.5 / 1,202.8k` |
| **`food_prep_qsr`** (`7`, `9,616.9k`) | `$33,665` | `1.2395×` | `$41,728` | `$48,981` | `$42,248` | `1.0179×` | `0.18 / 2.08 / 7.69` | `1.28 / 14.94 / 26.72` | `6.48 / 27.88 / 37.16` | `200.3 / 1,436.5 / 2,681.4k` |
| **`agriculture_harvesting`** (`6`, `1,332.6k`) | `$38,807` | `1.3021×` | `$50,531` | `$33,231` | `$63,373` | `1.2612×` | `0.05 / 0.46 / 2.32` | `0.29 / 4.20 / 9.12` | `1.48 / 10.42 / 17.45` | `6.1 / 55.9 / 138.9k` |
| **`construction_trades`** (`8`, `3,812.8k`) | `$56,844` | `1.4417×` | `$81,952` | `$74,262` | `$63,373` | `0.7861×` | `0.05 / 0.73 / 1.99` | `0.39 / 3.72 / 7.69` | `2.26 / 9.24 / 17.61` | `27.7 / 141.8 / 352.2k` |
| **`eldercare_support`** (`5`, `10,004.8k`) | `$58,417` | `1.4198×` | `$84,788` | `$133,325` | `$42,248` | `0.6316×` | `0.11 / 0.71 / 1.53` | `0.65 / 3.23 / 5.73` | `2.45 / 7.41 / 10.91` | `71.5 / 323.1 / 740.9k` |
| **`white_collar_reference`** *(physical-only)* (`12`, `10,860.6k`) | `$77,745` | `1.4577×` | `$113,353` | `$115,267` | `$63,373` | `0.6932×` | `0.02 / 0.15 / 0.45` | `0.10 / 0.70 / 1.66` | `0.39 / 1.58 / 3.37` | `16.3 / 75.8 / 171.6k` |

**Flagship SOC Highlights** (`data/robotics/occupation-exposure.jsonl`):
- `51-4041` **Machinists** (`$89,829` loaded, `CapEx* $201,851`): `11.61%` (`2030` mid) → `38.27%` (`2035`) → `55.96%` (`2040`).
- `51-2090` **Assemblers/Fabricators** (`1,405.0k`, `$68,270` loaded, `CapEx* $145,546`): `10.69%` → `36.24%` → `53.04%`.
- `53-7065` **Stockers & Order Fillers** (`$54,334` loaded, `CapEx* $109,149`): `11.56%` → `39.84%` → `55.34%`.
- `35-2011` **Fast Food Cooks** (`$38,288` loaded, `CapEx* $42,243`, ratio `1.1034×`): `2.02%` → `16.49%` → `31.90%`.
- `45-2092` **Crop Farmworkers** (`$46,433` loaded, `CapEx* $27,879`, ratio `1.3648×`): `0.39%` → `4.30%` → `11.82%`.

---

## 5. Sensitivity Sweeps Around `mid_central_2030`

| Axis | Sweep Range | 2-Shift `/FTE` Range | 1-Shift `/FTE` Range | Elasticity Note |
| :--- | :--- | :---: | :---: | :--- |
| **OEM ASP** (`+$10k` int.) | `$20k → $65k` | `$23,428 → $42,009` | `$46,857 → $84,017` | `+79.3%` over `3.25×` ASP |
| **Useful Life** (`L`) | `3 → 5 yr` | `$35,296 → $29,533` | `$70,593 → $59,066` | `-16.3%` for `+2 yr` life |
| **Maintenance** (`%` ASP/yr) | `10% → 25%` | `$29,020 → $34,020` | `$58,039 → $68,039` | `+$5.0k/yr` (2-shift) |
| **Battery/Uptime** (`u`) | `55% → 90%` | `$43,209 → $26,405` | `$86,417 → $52,810` | `-38.9%` uptime lever |
| **Teleop Ratio** (`1:N`) | `1:2 → 1:30` | **`$56,686 → $25,575`** | **`$113,373 → $51,150`** | **`2.22×` single-axis swing!** |
| **Shift Utilization** | `1.0 → 2.5 shifts` | **`$63,373 → $25,349`** | — | **`2.50×` pure amortization** |

---

## 6. Layer-6 SPOF Physical Fleet Supply-Feasibility Check

Translating gross displaced U.S. physical-sector FTEs (`8` sectors; excluding `white_collar_reference`) into implied steady-state U.S. active robot units (`displaced_FTEs / FTE_eff`) and annual replacement builds (`active / L`), benchmarked against `P5.01` global IFR `2025` industrial flow (`603,307` units/yr) and `P5.03` hardware chokepoints:

| Horizon | Scenario | Gross Displaced FTE (`k`) | Active US Units (`k`) | Annual US Build (`k/yr`) | `%` of Global IFR 2025 Flow | Est. NdFeB (`t/yr`, `3 kg`) | Actuators (`M/yr`, `39`) | Hand DoFs (`M/yr`, `44`) | Exceeds 2025 IFR? |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`2030`** | `low` | `146.6k` | `222.0k` | `74.0k` | `12.3%` | `222 t` | `2.89M` | `3.26M` | No |
| **`2030`** | **`mid`** | `1,701.4k` | `1,639.6k` | **`409.9k`** | **`67.9%`** | `1,230 t` | `15.99M` | `18.04M` | No |
| **`2030`** | `high` | `4,562.6k` | `3,412.5k` | **`682.5k`** | **`113.1%`** | `2,048 t` | `26.62M` | `30.03M` | **YES** |
| **`2035`** | `low` | `1,264.0k` | `1,612.0k` | `537.3k` | `89.1%` | `1,612 t` | `20.96M` | `23.64M` | No |
| **`2035`** | **`mid`** | `7,904.6k` | `7,313.3k` | **`1,828.3k`** | **`303.0%`** | **`5,485 t`** | **`71.30M`** | **`80.45M`** | **YES (`3.03×`)** |
| **`2035`** | `high` | `13,434.2k` | `9,413.1k` | `1,882.6k` | `312.0%` | `5,648 t` | `73.42M` | `82.84M` | **YES (`3.12×`)** |
| **`2040`** | `low` | `4,596.2k` | `5,385.4k` | `1,795.1k` | `297.5%` | `5,385 t` | `70.01M` | `78.99M` | **YES (`2.98×`)** |
| **`2040`** | **`mid`** | `13,232.2k` | `11,328.8k` | **`2,832.2k`** | **`469.4%`** | **`8,497 t`** | **`110.46M`** | **`124.62M`** | **YES (`4.69×`)** |
| **`2040`** | `high` | `18,163.4k` | `11,897.4k` | `2,379.5k` | `394.4%` | `7,138 t` | `92.80M` | `104.70M` | **YES (`3.94×`)** |

*Critical caveat*: These figures isolate the **U.S. alone** assuming humanoid-equivalent BOMs. Realizing the `2035` mid trajectory globally requires either a **`5×–10×` expansion of global actuator/NdFeB capacity** (beyond MP Materials Independence TX `3,000 t/yr` + `10X` `7,000 t/yr` and `3.62M` IFR industrial actuators/yr) OR substituting **wheeled/low-DoF task robots** (`0–2` hand DoFs, e.g., Amazon Proteus / Agility Digit paddles) for the majority of gross task-FTEs.

---

## 7. Steelmanned Counter-Evidence

- **Against rapid substitution (bear robotics / bull labor)**: `0/27` canonical embodied models (`P5.02` post-Wave 1) disclose continuous multi-shift production intervention rates; `22-DoF` tactile hands face severe wear/MTBF fatigue (`P5.03`); `1:3` conservative teleoperation explodes 1-shift TCO to `$214,678/yr`; `Park & Shin (ADB WPS 2025)` find zero joint AI+robot productivity synergy; works councils (`Dauth 2021`) dampen German displacement despite `$97.9k` wages; and Chinese `$12.5k` factory wages remain below domestic humanoid TCO (`1.3748×`).
- **Against slow substitution (bull robotics / bear labor)**: Chinese supply-chain deflation (`Unitree G1 $16k` ASP, `AgiBot $35k`, `50%–70%` actuator drop `2024–2026`) lowers hardware floors well beneath Western assumptions; `2.0–2.5`-shift plants amortize fixed costs to `$25.3k–$31.7k/yr` today; demographic contraction in `JP`/`KR`/`DE`/`CN` motivates capital deployment even when short-run wage payback is tight; and dual-system `1 kHz` VLAs (`Helix 02`, `π*0.6 RECAP`) could jump `N_teleop` past `1:25` sooner than central assumptions.

---

## 8. Bidirectional `2027–2030` Falsification Triggers & `P5.08` / `P5.09` Handoff

- **Bull Robotics / Bear Labor Falsifier (accelerates beyond `mid`)**: By `2029-12-31`, audited commercial multi-shift humanoid deployments disclose `<1%` human intervention (`>=1:25` teleop ratio) and `<10%` annual maintenance while Chinese domestic systems reach `<$12k` installed cost and global commercial-only IFR humanoids surpass `250,000 units/yr`.
- **Bear Robotics / Bull Labor Falsifier (stalls below `mid`)**: Through `2029-12-31`, `0` top-5 humanoid OEMs disclose audited multi-shift intervention rates `<2%`, `<=3-DoF` end-effectors keep `>80%` of paid industrial hours, commercial-only IFR humanoids stay `<60,000/yr`, and Tier-1 Moravec-3 U.S. OEWS SOCs (`51-2090`, `53-7065`, `53-7062`) stay within `±5%` of May 2025 headcount.
- **Downstream Contract (Completed)**: [`P5.08` Dual-Front Unemployment & Fiscal Equilibrium](./dual-front-unemployment-synthesis.md) couples these `8` physical replacement trajectories with `P4.23` cognitive displacement and `P5.06` reinstatement elasticities to evaluate net aggregate unemployment and OECD labor-tax cliffs; [`P5.09` Pre-Registered Robotics Forecasts](./preregistered-robotics-forecasts.md) registers Git-SHA-anchored Brier-scored forecasts (`2027–2040+`).
