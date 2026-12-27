# Comparative Labor Markets, Repetitive-Sector Employment & Industrial Robot Density (`US / CN / EU / DE / JP / KR`, `2015–2026`)

> **Ring 2B · Paper VI · Step `P5.04` (`[DATA]`)** · Built directly from canonical SQLite (`dist/ai-research.sqlite`, `66,966` rows post-W3, `57` SQL views / `58` JSON exports, View `#52 v_comparative_labor_and_robot_density`, Adapter `#46 labor-unemployment`).
> **Non-Investment-Advice & Academic Scope**: All labor, wage, and robotics deployment figures are derived from public statistical agencies (`FRED`, `BLS`, `Eurostat`, `OECD`, `ILOSTAT`, `World Bank`) and published `IFR` World Robotics press releases. Zero pooled cross-country grand means are reported.

---

## 1. Executive Summary & Cross-Country Non-Pooling Rules

Across **`5,038`** new Ring 2B `macro_labor_series` rows (`3,105` `labor-unemployment-comparative`, `1,073` `eurostat-labor`, `860` `ilostat`), **`27`** new collision-free `robotics_deployments` rows (`107` total), and **`36`** SHA-256-verified `src-labor-*` primary sources (`0` duplicate URLs added; repo-wide `dup_urls = 4` unchanged), `P5.04` aligns six major industrial economies (**`US`**, **`CN`**, **`EU`**, **`DE`**, **`JP`**, **`KR`**) across `2015–2026` alongside country-level **IFR industrial robot density per 10,000 manufacturing workers**.

Four hard comparability rules govern every number below (enforced mechanically by `validator.ts` Pass `4aa` and SQLite View `#52`):

1. **Broad Slack Is Not Interchangeable**: U.S. BLS **`U-6`** (`%` of civilian labor force + marginally attached), Eurostat **`SLACK`** (`lfsi_sla_q` `%` of extended labor force, ages `15–74`), ILO national **`LU3`/`LU4`**, and ILO modelled **`LU2`** (unemployment + time-related underemployment only) measure different denominators and margins. **Never pool or subtract them directly.**
2. **Age Bands Are Never Spliced**: Prime-age **`25–54` EPOP** exists natively for `US`, `EU`, `DE`, `JP`, and `KR` — it is **`NULL` for `CN`** in `v_comparative_labor_and_robot_density`. China's ILO modelled **`25+`** EPOP (`ILO_MODEL_EMP_2WAP_YGE25`) is stored strictly in its own column (`cn_epop_25plus_ilo_modelled_pct`) and never relabeled `25–54`.
3. **National Survey Actuals vs. ILO Modelled Estimates**: Every `ILO_MODEL_*` and `WB_ILO_*` series is mechanically restricted to `observation_kind = 'estimate'` and `evidence_tier = 'E5_STRUCTURAL_ESTIMATE'` with a hard `<= 2026` ceiling (`bad_ilo = 0`).
4. **Denominator Breaks & Lagged Series Are Flagged Explicitly**: China's `2024p–2025` IFR density (`166 → 193`) carries `ifr_methodology_break_flag = 1` following the shift to NBS 5th National Economic Census denominators; Japan's `2024–2026` manufacturing headcount falls back from national `ILO_NAT_EMP_TEMP_ISIC4_C` (`9,758.4k` in `2023`) to modelled `ILO_MODEL_EMP_2EMP_ISIC4_C` (`10,551.2k` in `2024`, flagged `manufacturing_emp_is_modelled = 1`) — **do not read that `~+800k` scope jump as a real factory hiring surge.**

---

## 2. Six-Economy Comparative Panel (`v_comparative_labor_and_robot_density`)

Values are annual (native annual or simple mean of monthly/quarterly observations within the calendar year; `2026` reflects latest available YTD observations through `2026-11` / `2026-Q3` / `2026-10`). Format for unemployment shows `national / ILO modelled`; `!` flags China's NBS census break (`ifr_methodology_break_flag = 1`); `*` flags modelled manufacturing headcount.

| Economy | Year | U-3 `nat / ILO` (%) | Youth `15–24` `nat / ILO` (%) | Broad Slack (`note` §1) | ILO `LU2` (%) | `25–54` EPOP (%) | `CN 25+` ILO EPOP (%) | Mfg Emp (`k`) | Whse / Trans Emp (`k`) | IFR Density (`/10k`) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`US`** | `2015` | `5.28 / 5.28` | `11.62 / 11.63` | `10.45` (`U-6`) | `6.07` | `77.23` | `—` | `12,307.8` | `833.7` (`NAICS 493`) | `176` |
| **`US`** | `2019` | `3.68 / 3.67` | `8.39 / 8.38` | `7.15` (`U-6`) | `4.36` | `79.95` | `—` | `12,778.8` | `1,227.6` (`NAICS 493`) | `228` |
| **`US`** | `2022` | `3.65 / 3.65` | `8.11 / 8.11` | `6.88` (`U-6`) | `4.34` | `79.88` | `—` | `12,768.5` | `1,908.6` (`NAICS 493`) | `285` |
| **`US`** | `2025` | `4.26 / 4.28` | `9.95 / 9.96` | `7.99` (`U-6`) | `4.94` | `80.60` | `—` | `12,632.3` | `1,865.3` (`NAICS 493`) | `323` |
| **`US`** | `2026` | `4.21 / 4.18` | `9.19 / 9.74` | `7.89` (`U-6`) | `5.20` | `80.62` | `—` | `12,625.9` | `1,837.3` (`NAICS 493`) | `—` |
| **`CN`** | `2015` | `3.30 / 4.65` | `— / 10.73` | `—` | `8.98` | `—` | `71.21` | `146,057.8*` | `31,792.6` (`ISIC4 H`) | `49` |
| **`CN`** | `2019` | `5.15 / 4.56` | `11.83 / 10.75` | `—` | `8.76` | `—` | `67.72` | `142,667.2*` | `32,590.1` (`ISIC4 H`) | `—` |
| **`CN`** | `2022` | `4.57 / 4.98` | `— / 14.82` | `—` | `9.12` | `—` | `65.94` | `137,427.1*` | `32,611.7` (`ISIC4 H`) | `402!` |
| **`CN`** | `2023` | `— / 4.67` | `— / 15.72` | `—` | `8.70` | `—` | `66.27` | `139,105.1*` | `33,513.9` (`ISIC4 H`) | `470!` |
| **`CN`** | `2024` | `— / 4.59` | `— / 15.22` | `—` | `8.58` | `—` | `65.38` | `137,419.7*` | `33,522.9` (`ISIC4 H`) | `166!` (p) |
| **`CN`** | `2025` | `— / 4.65` | `— / 15.59` | `—` | `8.59` | `—` | `64.25` | `134,921.0*` | `33,389.0` (`ISIC4 H`) | `193!` |
| **`CN`** | `2026` | `— / 4.70` | `— / 15.73` | `—` | `8.60` | `—` | `63.45` | `133,091.0*` | `33,428.3` (`ISIC4 H`) | `—` |
| **`EU`** | `2015` | `10.19 / —` | `22.38 / 24.22` | `18.57` (`SLACK`) | `—` | `76.85` | `—` | `30,640.0` | `2,525.6` (`NACE H52`) | `—` |
| **`EU`** | `2019` | `6.82 / —` | `15.69 / 16.97` | `13.68` (`SLACK`) | `—` | `80.17` | `—` | `32,082.7` | `2,877.7` (`NACE H52`) | `—` |
| **`EU`** | `2022` | `6.20 / —` | `14.53 / 16.37` | `12.35` (`SLACK`) | `—` | `81.72` | `—` | `31,534.9` | `2,898.6` (`NACE H52`) | `208` |
| **`EU`** | `2023` | `6.07 / —` | `14.56 / 16.24` | `12.00` (`SLACK`) | `—` | `82.15` | `—` | `31,308.0` | `3,045.9` (`NACE H52`) | `219` |
| **`EU`** | `2025` | `6.00 / —` | `15.16 / 16.20` | `11.78` (`SLACK`) | `—` | `82.67` | `—` | `31,009.3` | `3,193.8` (`NACE H52`) | `240` |
| **`EU`** | `2026` | `6.14 / —` | `15.69 / —` | `11.87` (`SLACK`) | `—` | `82.87` | `—` | `—` | `—` | `—` |
| **`DE`** | `2015` | `4.35 / 4.61` | `7.54 / 7.33` | `8.97` (`SLACK`) | `8.73` | `82.72` | `—` | `7,645.6` | `966.4` (`NACE H52`) | `—` |
| **`DE`** | `2016` | `—` | `—` | `—` | `—` | `—` | `—` | `—` | `—` | `309` |
| **`DE`** | `2019` | `2.95 / 3.16` | `6.19 / 5.86` | `6.58` (`SLACK`) | `6.07` | `84.45` | `—` | `7,866.3` | `1,061.5` (`NACE H52`) | `346` |
| **`DE`** | `2022` | `3.13 / 3.10` | `5.88 / 5.99` | `6.97` (`SLACK`) | `4.44` | `85.30` | `—` | `7,795.7` | `926.9` (`NACE H52`) | `415` |
| **`DE`** | `2025` | `3.73 / 3.80` | `6.96 / 7.00` | `7.90` (`SLACK`) | `4.86` | `84.92` | `—` | `7,411.1` | `898.6` (`NACE H52`) | `469` |
| **`DE`** | `2026` | `3.98 / 3.95` | `7.59 / 7.00` | `8.03` (`SLACK`) | `4.97` | `85.53` | `—` | `7,183.4` | `999.5` (`NACE H52`) | `—` |
| **`JP`** | `2015` | `3.38 / 3.38` | `5.60 / 5.47` | `—` | `7.80` | `82.65` | `—` | `10,286.0` | `3,652.4` (`ISIC4 H`) | `—` |
| **`JP`** | `2016` | `—` | `—` | `—` | `—` | `—` | `—` | `—` | `—` | `303` |
| **`JP`** | `2019` | `2.36 / 2.35` | `3.78 / 3.94` | `—` | `5.01` | `85.98` | `—` | `9,807.0` | `3,723.1` (`ISIC4 H`) | `364` |
| **`JP`** | `2023` | `2.57 / 2.59` | `4.10 / 4.03` | `—` | `5.25` | `86.82` | `—` | `9,758.4` | `3,716.1` (`ISIC4 H`) | `419` |
| **`JP`** | `2024` | `2.54 / 2.50` | `3.97 / 3.93` | `—` | `5.17` | `87.31` | `—` | `10,551.2*` | `3,241.6` (`ISIC4 H`) | `446` (p) |
| **`JP`** | `2025` | `2.52 / 2.50` | `3.81 / 3.75` | `—` | `5.15` | `88.07` | `—` | `10,375.8*` | `3,226.9` (`ISIC4 H`) | `452` |
| **`JP`** | `2026` | `2.52 / 2.52` | `3.76 / 3.76` | `—` | `5.10` | `88.41` | `—` | `10,262.6*` | `3,217.8` (`ISIC4 H`) | `—` |
| **`KR`** | `2015` | `3.59 / 3.55` | `10.52 / 9.90` | `—` | `5.34` | `75.99` | `—` | `4,604.4` | `1,428.5` (`ISIC4 H`) | `—` |
| **`KR`** | `2016` | `—` | `—` | `—` | `—` | `—` | `—` | `—` | `—` | `631` |
| **`KR`** | `2019` | `3.76 / 3.75` | `10.44 / 9.83` | `4.84` (`LU3`) | `6.34` | `76.38` | `—` | `4,429.1` | `1,431.4` (`ISIC4 H`) | `868` |
| **`KR`** | `2022` | `2.88 / 2.86` | `7.05 / 6.64` | `—` | `5.65` | `77.00` | `—` | `4,503.2` | `1,655.2` (`ISIC4 H`) | `1,012` |
| **`KR`** | `2025` | `2.79 / 2.79` | `6.44 / 5.67` | `—` | `5.23` | `78.79` | `—` | `4,382.3` | `1,716.9` (`ISIC4 H`) | `1,066` |
| **`KR`** | `2026` | `2.75 / 2.81` | `6.59 / 5.59` | `—` | `5.35` | `79.14` | `—` | `4,367.7*` | `1,731.9` (`ISIC4 H`) | `—` |

### Cross-Source U-3 Triangulation (`FRED` vs. `OECD` vs. `Eurostat` vs. `ILOSTAT` vs. `World Bank`)

Across `2022`, `2024`, and `2025`, all five developed-market series (`US`, `DE`, `EU`, `JP`, `KR`) agree within **`<= 0.11 pp`** (`US 2022 & 2024: 0.00 pp`, `KR 2024: 0.01 pp`, `DE 2022 & 2024: 0.04 pp`, `JP 2022: 0.02 pp`, `EU 2022 & 2024: 0.05 pp`). The **sole `> 0.30 pp` divergence** is **`CN 2022` (`0.41 pp` spread)**: national reported `ILO_NAT_UNE_DEAP_YGE15` / `WB_NAT_SL_UEM_TOTL_NE = 4.57%` vs. ILO modelled `ILO_MODEL_UNE_2EAP_YGE15` / `WB_ILO_SL_UEM_TOTL = 4.98%` — the final year before ILOSTAT national Chinese unemployment data goes blank (`2023–2026 = null`).

---

## 3. China's Triple Measurement Gap & Direct-Portal Non-Bypass Audit

Direct programmatic queries against China NBS portals were blocked on `2026-12-27` (`data.stats.gov.cn` returned `HTTP 403`; `www.stats.gov.cn/english/` failed TLS certificate verification). **Zero WAF or TLS bypass was attempted.** China is anchored on zero-auth `ILOSTAT` (`CC-BY-4.0`), `World Bank API v2` (`CC-BY-4.0`), and live-cached `IFR` releases — which together expose three compounding measurement gaps:

1. **Urban Survey vs. Rural Hukou Migrants**: Headline Chinese national surveyed unemployment tracks urban residents only and structurally omits a large share of rural *hukou* migrant workers absorbed into informal services or agriculture during industrial slowdowns.
2. **2023–2024 Youth Unemployment Break**: National Chinese youth (`15–24`) reporting stopped in ILOSTAT after `2021` (`14.25%`), and NBS later redefined its youth series to exclude enrolled students; meanwhile, ILO modelled `15–24` unemployment rose from **`10.73%` (`2015`)** to **`15.59%` (`2025`) / `15.73%` (`2026`)**, diverging sharply from tight `JP` (`3.76%`) and `KR` (`5.59%`) youth cohorts.
3. **3.5×–3.9× Manufacturing Denominator Divergence**:
   - **Pre-2024 IFR / Above-Scale Enterprises**: IFR's WR2023 density release (Jan 10, 2024, `src-labor-ifr-density-2022`) explicitly cites *"roughly 38 million people in the manufacturing industry"* for China (`392` pre-revision; `402` revised WR2023; `470` in `2023`, `859.2%` above `2015`'s `49`).
   - **Post-2024 IFR (NBS 5th National Economic Census)**: Shifting to broader census manufacturing employment (~`105M` implied) drove China's reported density down overnight from **`470` (`2023`)** to **`166` (`2024p`) → `193` (`2025`, `+16.3%` YoY)** — a pure denominator correction, *not* de-automation (`methodology_break_flag = 1`).
   - **ILO Modelled Full-Economy `ISIC4 C` (`EMP_2EMP`)**: Captures formal + informal/rural manufacturing — **`146.06M` (`2015`) → `134.92M` (`2025`, `-7.62%`) → `133.09M` (`2026`, `-8.88%`, `-12.97M` workers)**.

---

## 4. Repetitive-Sector Headcount & Wage Benchmarks (`P5.07` Feeder Table)

All wage series retain their exact original scope (direct hourly wage vs. total employer hourly labour cost vs. monthly nominal earnings vs. OECD economy-wide annual constant PPP) to feed `P5.07` robot-FTE unit-economics breakevens without hidden conversion bias.

| Economy | Metric / Scope | Series ID | Latest Period | Latest Value | Unit | Change vs. Base |
| :---: | :--- | :--- | :---: | :---: | :--- | :--- |
| **`US`** | Manufacturing avg hourly earnings (`NAICS 31-33`) | `CES3000000003` | `2026-11` | **`$37.33`** | `usd_per_hour` | `+49.5%` vs `2015-01` (`$24.97`) |
| **`US`** | Warehousing & storage avg hourly earnings (`NAICS 493`) | `CES4349300003` | `2026-10` | **`$27.02`** | `usd_per_hour` | `+38.3%` vs `2017-01` (`$19.54`) |
| **`US`** | Transportation & warehousing avg hourly (`NAICS 48-49`) | `CES4300000003` | `2026-11` | **`$32.77`** | `usd_per_hour` | `+39.5%` vs `2017-01` (`$23.49`) |
| **`US`** | Economy avg annual wage (constant `2025` PPP) | `OECD_AV_AN_WAGE_USD_PPP` | `2025` | **`$86,977`** | `usd_annual_ppp` | `+13.0%` vs `2015` (`$76,999`) |
| **`DE`** | Mfg total employer labour cost (`NACE C`, FX conv.) | `EUROSTAT_LC_LCI_LEV_C_EUR/USD` | `2025` | **`€49.50` / `$55.97`** | `eur/usd_per_hour` | `+29.6%` EUR vs `2016` (`€38.20`) |
| **`DE`** | Transport/storage total labour cost (`NACE H`, FX conv.) | `EUROSTAT_LC_LCI_LEV_H_EUR/USD` | `2025` | **`€35.80` / `$40.48`** | `eur/usd_per_hour` | `+33.1%` EUR vs `2016` (`€26.90`) |
| **`DE`** | Economy avg annual wage (constant `2025` PPP) | `OECD_AV_AN_WAGE_USD_PPP` | `2025` | **`$76,285`** | `usd_annual_ppp` | `+7.1%` vs `2015` (`$71,244`) |
| **`EU`** | Mfg total employer labour cost (`NACE C`, FX conv.) | `EUROSTAT_LC_LCI_LEV_C_EUR/USD` | `2025` | **`€35.00` / `$39.57`** | `eur/usd_per_hour` | `+35.1%` EUR vs `2016` (`€25.90`) |
| **`EU`** | Transport/storage total labour cost (`NACE H`, FX conv.) | `EUROSTAT_LC_LCI_LEV_H_EUR/USD` | `2025` | **`€30.60` / `$34.60`** | `eur/usd_per_hour` | `+33.0%` EUR vs `2016` (`€23.00`) |
| **`KR`** | Mfg monthly earnings (`ISIC4 C`, nominal USD / PPP) | `ILO_NAT_EAR_EMTA_C_USD/PPP` | `2022` | **`$3,394` / `$4,848`** | `usd(/ppp)_per_month` | `+7.5%` USD vs `2015` (`$3,156`) |
| **`KR`** | Economy avg annual wage (constant `2025` PPP) | `OECD_AV_AN_WAGE_USD_PPP` | `2025` | **`$61,259`** | `usd_annual_ppp` | `+18.3%` vs `2015` (`$51,769`) |
| **`JP`** | Mfg monthly earnings (`ISIC4 C`, nominal USD / PPP) | `ILO_NAT_EAR_EMTA_C_USD/PPP` | `2021` | **`$2,687` / `$2,695`** | `usd(/ppp)_per_month` | `+10.6%` USD vs `2015` (`$2,431`) |
| **`JP`** | Economy avg annual wage (constant `2025` PPP) | `OECD_AV_AN_WAGE_USD_PPP` | `2025` | **`$50,183`** | `usd_annual_ppp` | **`-1.7%`** vs `2015` (`$51,027`) |
| **`CN`** | Mfg monthly earnings (`ISIC4 C`, nominal USD / PPP) | `ILO_NAT_EAR_EMTA_C_USD/PPP` | `2022` | **`$833` / `$1,481`** | `usd(/ppp)_per_month` | `+59.9%` USD vs `2015` (`$521`) |
| **`CN`** | Transport/storage monthly earnings (`ISIC4 H`) | `ILO_NAT_EAR_EMTA_H_USD/PPP` | `2022` | **`$817` / `$1,453`** | `usd(/ppp)_per_month` | `+54.6%` vs `2015` (see SQLite) |

*Note*: Eurostat `lc_lci_lev` (`D1_D4_MD5`) measures **total employer hourly labour cost** (including social contributions and payroll taxes), NOT direct gross wages (`CES3000000003` / `CES4349300003`), explaining part of Germany's `$55.97/hr` vs. U.S. `$37.33/hr` gap. In constant PPP terms (`OECD_AV_AN_WAGE`), U.S. economy-wide annual wages (`$86,977`) exceed Japan (`$50,183`) by `1.73×`, South Korea (`$61,259`) by `1.42×`, and Germany (`$76,285`) by `1.14×`.

---

## 5. Steelmanned Counter-Evidence & Non-Causal Warning

**Do NOT infer "higher robot density causes mass unemployment" from this macro panel.** Live empirical data delivers three strong disconfirming facts against naive automation-doom claims:

1. **Record Density Coexists with Record Tightness in Aging Economies**:
   - **South Korea** (`1,066` robots/10k in `2025`, `+68.9%` vs `2016`) cut U-3 unemployment from `3.59%` (`2015`) to **`2.75%` (`2026`)** while raising prime-age `25–54` EPOP to **`79.14%`**.
   - **Japan** (`452` robots/10k, `+49.2%` vs `2016`) pushed prime-age `25–54` EPOP to a record **`88.41%` (`2026`)** with **`2.52%` U-3** and **`3.76%` youth unemployment** — consistent with severe **aging-workforce pull** substituting robots for missing workers rather than displacing willing labor.
   - **Germany** (`469` robots/10k, `+51.8%` vs `2016`) holds **`85.53%`** prime-age EPOP in `2026`, even as manufacturing headcount contracted `-8.7%` from its `2019` peak (`7,866.3k → 7,183.4k`) amid energy-price, auto-EV, and wage pressures (`€49.50/hr`).
2. **U.S. & EU Warehousing Headcount Expanded Massively Alongside AMR Rollouts**:
   - U.S. `NAICS 493` Warehousing & Storage employment surged **`+133.5%` (`786.4k` in `2015-01` → `1,836.4k` in `2026-11`)**, stabilizing only `-3.7%` off its `2022` annual peak (`1,908.6k → 1,837.3k`) right across Amazon's expansion to `1,000,000` wheeled mobile robots (AMRs; `P5.01`).
   - EU-27 `NACE H52` warehousing & transport-support employment likewise grew **`+29.9%` (`2,444.2k` in `2015-Q1` → `3,174.8k` in `2025-Q4`)**.
   - Only narrower U.S. Motor Vehicles & Parts (`CES3133600101`) cooled **`-6.1%`** from its `2022-12` post-pandemic peak (`1,030.5k → 967.6k`), while aggregate U.S. `MANEMP` (`12,625.9k` in `2026`) remains `+2.6%` above `2015` (`12,307.8k`).
3. **Observational Confounding**: Macro national panels cannot separate robot adoption from e-commerce demand surges, trade shocks, demographic shrinkage, or fiscal stimulus. **Causal local-labor-market identification is completed in [`P5.06` Empirical Causal Robot-Employment Studies](./empirical-robot-employment-studies.md)** (Bartik/IV exposure designs: Acemoglu–Restrepo, Dauth et al., Amazon facility panels).

---

## 6. Bidirectional Falsification Signals (`2027–2030`)

- **Displacement-Confirmation (Bear Labor) Trigger**: By `2029-12-31`, two or more high-density economies (`US`, `DE`, `JP`, `KR`) simultaneously exhibit manufacturing or `NAICS 493`/`H52` warehousing headcount **`>= 10%` below `2025`** alongside **`>= +1.5 pp` rise in U-3/youth unemployment** *and* flat-to-rising real industrial output — not explained by recession or offshoring.
- **Demographic-Absorption / Augmentation (Bull Labor) Trigger**: Through `2030-12-31`, U.S. `NAICS 493` stays **`>= 1.65M`**, EU `NACE H52` stays **`>= 3.0M`**, `JP`/`KR`/`DE` prime-age `25–54` EPOP remains within **`2 pp`** of `2025–2026` highs, and `US`/`DE` blue-collar nominal wages continue growing above inflation even as IFR robot density rises `>= 25%` above `2025`.
