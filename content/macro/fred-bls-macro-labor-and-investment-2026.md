# U.S. Macro-Labor, AI CapEx-to-GDP & the Apprenticeship Cliff (FRED, BLS, Census C30 & NY Fed, 1990–2026)

> **Epistemic Scope & Non-Investment-Advice Notice**: This Ring 2 empirical dossier (`P4.20`, Paper III / IV / VI / VIII bridge) documents audited U.S. federal public-domain (BEA/BLS/Census), CC-BY-4.0 (Indeed via FRED), and regional Reserve Bank (NY Fed, All-Rights-Reserved) macroeconomic, construction, labor-share, wage, job-posting, and occupational-age datasets ingested via zero-auth Adapter #41 (`fred-bls`). Every figure below is queried directly from `dist/ai-research.sqlite` (`60,691` canonical rows; `v_macro_capex_and_labor_share` and `v_white_collar_and_apprenticeship_cliff`). All economic and capital-cycle observations constitute strictly academic research, **not** financial, legal, or investment advice.

- **Date**: `2026-12-26`
- **Canonical Additions**: `+11,054` `macro_labor_series` rows (`94` series across `10` active `PrimarySource` records; `11` total incl. `CPIAUCSL` deflator; `0`-diff offline replay; `2,823` `P4.18` rows untouched), `+124` `sociology_indicators` rows (`entry_level_white_collar_hiring_share_pct`, `2019–2025`, `0` `2019` `software_developers` rows), `+1` PRISMA log (`71 → 72`; `20,938` identified → `9,760` excluded [`9,692` daily Indeed rows averaged into `332` monthly means, `60` non-target NY Fed majors, `8` Census C30 footnote/blank rows] → `11,178` included). *(Note: Initial planning estimated ~`5.5k–7k` rows; full quarterly `1990-Q1..2026-Q3` NIPA levels+ratios, `2017–2026` BLS API v1 nominal+real wages, and `1990–2016` annual baselines yielded `11,054` strictly non-redundant rows with zero daily noise.)*
- **SQLite Views & Guards**: `#40 v_macro_capex_and_labor_share`, `#41 v_white_collar_and_apprenticeship_cliff` (`42` JSON exports incl. `summary.json`), FTS5 indexing wired on `sociology_indicators`, hardened **Pass `4aa`** (`quarterly` regex, canonical unit/domain bounds, required `fred-bls` metadata) and **Pass `4k`** (composite uniqueness).

---

## 1. Executive Summary & Three-Layer AI CapEx-to-GDP Breakout

Broad ICT spending broke decisively above its Dot-Com peak in late 2025 and reached **`5.382%` of nominal U.S. GDP (`$1,779.695B` SAAR)** in **`2026-Q3`**, **`+0.921 pp`** above the **`2000-Q4` peak (`4.461%` GDP, `$465.497B` SAAR)**. However, equating all broad BEA ICT equipment and software investment with "pure AI CapEx" overstates hyperscaler infrastructure outlays by roughly `3×`. We therefore report an explicit **three-tier attribution ladder** from `v_macro_capex_and_labor_share`:

| Period | Nominal GDP ($B SAAR) | **Tier 1:** `B935` Computers & Peripherals ($B / % GDP) | Census C30 Data Center ($B / % GDP) | **Tier 2:** `B935 + C30 DC` ($B / % GDP) | **Tier 3:** Broad `A679` ICT ($B / % GDP) | `A679` vs. `2000-Q4` (pp) | Info Proc. Equip. `Y034` (% GDP) | Software `B985` (% GDP) | IPP `Y001` (% GDP) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `1990-Q1` | `5,872.701` | `$40.949` (`0.697%`) | — | — | `$176.747` (`3.010%`) | `-1.451` | `2.250%` | `0.760%` | `2.730%` |
| `2000-Q3` | `10,318.165` | `$105.786` (`1.025%`) | — | — | `$455.602` (`4.416%`) | `-0.045` | `2.892%` | `1.524%` | `4.019%` |
| `2000-Q4` | `10,435.744` | `$104.486` (`1.001%`) | — | — | `$465.497` (`4.461%`) | `0.000` | `2.912%` | `1.549%` | `4.042%` |
| `2014-Q1` | `17,197.738` | `$99.772` (`0.580%`) | `$1.686` (`0.010%`) | `$101.458` (`0.590%`) | `$640.370` (`3.724%`) | `-0.737` | `2.006%` | `1.718%` | `4.176%` |
| `2019-Q4` | `21,933.217` | `$117.920` (`0.538%`) | `$8.884` (`0.041%`) | `$126.804` (`0.578%`) | `$857.419` (`3.909%`) | `-0.552` | `1.804%` | `2.105%` | `5.039%` |
| `2022-Q4` | `26,774.117` | `$155.868` (`0.582%`) | `$13.638` (`0.051%`) | `$169.506` (`0.633%`) | `$1,094.706` (`4.089%`) | `-0.372` | `1.774%` | `2.315%` | `5.479%` |
| `2024-Q4` | `29,929.552` | `$186.495` (`0.623%`) | `$41.901` (`0.140%`) | `$228.396` (`0.763%`) | `$1,235.805` (`4.129%`) | `-0.332` | `1.772%` | `2.357%` | `5.486%` |
| `2025-Q4` | `31,462.523` | `$339.515` (`1.079%`) | `$54.255` (`0.172%`) | `$393.770` (`1.252%`) | `$1,494.995` (`4.752%`) | `+0.291` | `2.289%` | `2.463%` | `5.687%` |
| `2026-Q1` | `31,906.274` | `$399.615` (`1.252%`) | `$57.231` (`0.179%`) | `$456.846` (`1.432%`) | `$1,586.328` (`4.972%`) | `+0.511` | `2.493%` | `2.478%` | `5.754%` |
| `2026-Q2` | `32,563.030` | `$420.074` (`1.290%`) | `$66.747` (`0.205%`) | `$486.821` (`1.495%`) | `$1,645.684` (`5.054%`) | `+0.593` | `2.569%` | `2.485%` | `5.771%` |
| **`2026-Q3`** | **`33,067.806`** | **`$513.200` (`1.552%`)** | **`$89.285` (`0.270%`)** | **`$602.485` (`1.822%`)** | **`$1,779.695` (`5.382%`)** | **`+0.921`** | **`2.844%`** | **`2.538%`** | **`5.833%`** |

### Triangulation vs. `P4.12` Hyperscaler Filings & `historical-bubbles.yaml`
- **Horizon-matched Tier 2 (`2026-Q3`)**: Combining Q3 `B935` (`$513.200B`) with Q3 mean Census C30 Data Center Construction (`$89.285B`, NOT the later single-month `Oct-26p` `$105.186B` reading) produces **`$602.485B` SAAR (`1.822%` GDP)** — eliminating mixed-horizon contamination.
- **Reconciliation to `P4.12` Audited CapEx (`corporate_financials`)**: The five U.S. hyperscalers (`AMZN $131.819B`, `GOOGL $91.447B`, `META $69.691B`, `MSFT $64.551B` FY25, `ORCL $21.215B` FY25) totaled **`$378.723B`** in FY2025 global cash CapEx (`$464.568B` including `MSFT FY26 $115.948B` & `ORCL FY26 $55.663B`), rising to `$930.99B` annualized in their latest standalone `10-Q` quarters (`P4.12`). Because hyperscaler global outlays include non-U.S. campuses, land, and non-BEA-IT items while U.S. BEA `B935` captures domestic enterprise + neocloud + sovereign servers, U.S. Tier 2 (`$602.485B` SAAR) reconciles coherently in both level and growth trajectory.
- **Historical Tech-Bubble Benchmark (`historical-bubbles.yaml`, previewing `P4.22`)**: U.S. Tier 2 (`1.822%` GDP) now exceeds the **`dotcom-telecom-1995`** telecom/fiber buildout band (`1.2%–1.6%` GDP) and sits inside the `ai-cycle-2022-present` prior (`1.0%–2.5%` GDP), while broad `A679` (`5.382%` GDP) enters the **`uk-railways-1840s`** macro-absorption band (`4.0%–6.0%` GDP) — with **far shorter `3–6 yr` GPU economic lives** than `25–50 yr` fiber/rail assets.

---

## 2. Census C30 Physical Data-Center Construction Surge (`2014–Oct 2026p`)

U.S. Census Bureau C30 `privsatime.xlsx` (`Private SA`, `USD billions SAAR`, with `Oct-26p` explicitly tagged `actual_preliminary`) reveals a structural inversion inside U.S. commercial real estate:

| Segment (`macro_labor_series`) | `2014` (Annual Mean) | `2019-12` | `2022-12` | `2024-12` | `2025-12` | `2026-09` (Final/Rev) | `2026-10p` (Prelim) | Change `2019-12 → 2026-10p` |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Data Center (`col_9`)** | `$1.794B` | `$7.920B` | `$14.244B` | `$44.703B` | `$55.461B` | `$97.392B` | **`$105.186B`** | **`+1,228.1%` (`13.3×`)** |
| General Office (`col_8`) | `$35.100B` | `$69.905B` | `$70.884B` | `$51.109B` | `$48.457B` | `$46.356B` | `$45.895B` | `-34.3%` |
| Total Private Office (`col_7`) | `$38.793B` | `$80.025B` | `$87.411B` | `$99.316B` | `$107.066B` | `$147.041B` | `$154.045B` | `+92.5%` |
| **Data Center % of Private Office** | `4.62%` | `9.90%` | `16.30%` | `45.01%` | `51.80%` | `66.23%` | **`68.28%`** | **`+58.38 pp`** |
| Computer/Elec/Electrical Mfg (`col_66`) | `$5.195B` | `$9.317B` | `$69.758B` | `$115.912B` | `$70.760B` | `$52.494B` | `$51.906B` | `+457.1%` (`-55.2%` vs. `2024-12` CHIPS peak) |

Physical data-center construction overtook General Office construction in late 2025/2026 and reached **`68.28%` of all U.S. Private Office construction** in `Oct-26p` (`58.6×` its `2014` annual average), while CHIPS-era semiconductor/electronic factory construction (`col_66`) cooled from its `$115.912B` `2024-12` peak to `$51.906B` (`Oct-26p`).

---

## 3. Secular vs. AI-Era Labor Share of GDP (`1990-Q1..2026-Q3`)

All labor-share measures remain **strictly unit-isolated** in canonical storage (`percent` for BEA `COE/GDP`, `COE/GDI`, and annual `W270RE1A156NBEA`; `index_2017_100` for BLS `PRS85006173` and `PRS84006173`):

- **Headline `2026-Q3` readings**: BEA `COE/GDP` crossed below `50%` to **`49.754%`** (`COE/GDI` **`49.476%`**; annual `W270RE1A156NBEA` `42.0%` in `2025` vs. `46.6%` in `2000`), and BLS Nonfarm Business labor share index (`PRS85006173`, `2017=100`) fell to **`93.279`**.
- **Pre-AI secular trend vs. post-2024 acceleration**:
  - `2000-Q3 → 2019-Q4` (pre-generative-AI): `COE/GDP` dropped **`-426 bps`** (`57.219% → 52.958%`), `COE/GDI` **`-324 bps`** (`56.538% → 53.298%`), and `PRS85006173` fell `-12.433` pts (`112.021 → 99.588`).
  - `2019-Q4 → 2024-Q4` (pandemic + early ChatGPT): `COE/GDP` fell **`-182 bps`** (`52.958% → 51.135%`).
  - `2024-Q4 → 2026-Q3` (7 quarters of rapid AI CapEx ramp): `COE/GDP` dropped **`-138 bps`** (`51.135% → 49.754%`), `COE/GDI` **`-176 bps`** (`51.236% → 49.476%`), and `PRS85006173` dropped **`-3.071` pts** (`96.350 → 93.279`).

Thus, **roughly `3×` more total `COE/GDP` compression occurred pre-2019 (`-426 bps`) than in `2024-Q4..2026-Q3` (`-138 bps`)**, consistent with long-run globalization, software intangible intensity, and capital-deepening trends — although the `2024-Q4..2026-Q3` pace (`~-79 bps/yr` annualized) warrants close tracking against `blk/macro-demand-fiscal-shock`.

---

## 4. White-Col Sector Employment & Nominal vs. Real Wages (`2017–2026-11`)

Combining FRED supersectors with zero-auth **BLS Public Data API v1** granular NAICS 51/54 series (deflating nominal wages via `CPIAUCSL`, base **`2022-11 = 298.786`**, `2026-10 = 337.476`, `2026-11 = 337.196`, **`+13.15%` cumulative CPI from `2022-10 = 298.007` to `2026-11`**) exposes sharp **intra-white-collar divergence**:

| Series / Sector | `2019-12` | `2022-10` | Latest Period | Latest Value | Change (`2022-10 → Latest`) |
| :--- | ---: | ---: | :---: | ---: | ---: |
| **Total Nonfarm (`PAYEMS`, k)** | `151,794` | `153,939` | `2026-11` | `159,209` | `+3.42%` |
| **U-3 / U-6 / Prime-Age EPOP (%)** | `3.6 / 6.8 / 80.4` | `3.6 / 6.7 / 79.9` | `2026-11` | **`4.0 / 7.5 / 80.7`** | `+0.4 / +0.8 / +0.8 pp` |
| Information (`USINFO`, k) | `2,891` | `3,100` | `2026-11` | `2,739` | **`-11.65%`** |
| Software Publishers (`5132`, k) | `488.3` | `657.4` | `2026-10p` | `655.9` | `-0.23%` |
| Computing Infra / Data Processing (`518`, k) | `355.8` | `481.7` | `2026-11p` | `453.8` | **`-5.79%`** |
| Computer Systems Design (`5415`, k) | `2,213.6` | `2,479.0` | `2026-11p` | `2,351.1` | **`-5.16%`** |
| Accounting & Tax (`5412`, k) | `1,025.2` | `1,130.8` | `2026-11p` | `1,129.9` | `-0.08%` |
| **Legal Services (`5411`, k)** | `1,157.8` | `1,180.2` | `2026-11p` | **`1,253.4`** | **`+6.20%`** |
| **Mgmt / Sci / Tech Consulting (`5416`, k)** | `1,562.9` | `1,812.4` | `2026-11p` | **`1,908.1`** | **`+5.28%`** |
| **Scientific R&D (`5417`, k)** | `755.3` | `907.7` | `2026-11p` | **`929.2`** | **`+2.37%`** |
| Prof., Sci. & Tech. Services (`54`, k) | `9,637.2` | `10,633.0` | `2026-11p` | **`10,894.4`** | **`+2.46%`** |
| Manufacturing (`MANEMP`, k) | `12,760` | `12,883` | `2026-11` | `12,697` | `-1.44%` |
| **Total Private Wage** (Nom / Real `2022-11` $/hr) | `$28.38 / $32.79` | `$32.70 / $32.79` | `2026-11` | `$38.10 / $33.76` | `+16.51%` nom / **`+2.96%` real** |
| **Information Wage** (Nom / Real $/hr) | `$42.69 / $49.32` | `$47.58 / $47.70` | `2026-11` | `$55.58 / $49.25` | `+16.81%` nom / **`+3.25%` real** |
| **Prof. & Biz. Services Wage** (Nom / Real $/hr) | `$34.27 / $39.59` | `$39.24 / $39.34` | `2026-11` | `$46.23 / $40.96` | `+17.81%` nom / **`+4.12%` real** |
| **Financial Activities Wage** (Nom / Real $/hr) | `$36.53 / $42.20` | `$42.03 / $42.14` | `2026-11` | `$49.92 / $44.23` | `+18.77%` nom / **`+4.96%` real** |
| Software Publishers `5132` Wage (Nom / Real $/hr) | `$56.43 / $65.19` | `$56.92 / $57.07` | `2026-10p` | `$66.63 / $58.99` | `+17.06%` nom / `+3.36%` real |
| Computing Infra `518` Wage (Nom / Real $/hr) | `$43.01 / $49.69` | `$52.18 / $52.32` | `2026-10p` | `$61.34 / $54.31` | `+17.55%` nom / `+3.80%` real |
| Computer Systems Design `5415` Wage (Nom / Real) | — | `$56.03 / $56.18` | `2026-10p` | `$63.60 / $56.31` | `+13.51%` nom / `+0.23%` real |

Incumbent wage-earners **beat CPI inflation** across every supersector (`+2.96%` to `+4.96%` real since `2022-10`), and high-credential client/regulatory sectors (`Legal +6.20%`, `Consulting +5.28%`, `Scientific R&D +2.37%`) expanded to **all-time payroll highs**, while tech-services/infra subsectors (`USINFO -11.65%`, `518 -5.79%`, `5415 -5.16%`) shed headcount from their late-2022/early-2023 peaks. *(Note: `5132` real wages remain `-9.5%` below `2019-12`'s `$65.19/hr` real peak.)*

---

## 5. The Apprenticeship Cliff — Flow-vs-Stock Paradox (`2019–2026`)

Pairing hiring **flow** indicators (Indeed postings, JOLTS hires, NY Fed recent-grad unemployment/underemployment/majors) with occupational age **stock** (BLS CPS Table 11b `2019–2025`) reveals a stark **Flow-vs-Stock Paradox**:

### A. Entry-Level Hiring Flow Distress
- **Indeed Hiring Lab (monthly arithmetic means, `Feb 2020 = 100`)**:
  - Total U.S. (`IHLIDXUS`): `160.418` (`2022-05` peak) → **`107.305`** (`2026-12`, `-33.1%`).
  - Software Development (`IHLIDXUSTPSOFTDEVE`): `229.202` (`2022-02` monthly-mean peak) → **`81.972`** (`2026-12`, **`-64.2%`**; recovered modestly from `67.418` in `2024-12`).
  - Marketing (`IHLIDXUSTPMARK`): `184.646` (`2022-03`) → **`80.005`** (`2026-12`, `-56.7%`).
  - Mathematics (`IHLIDXUSTPMATH`): `200.313` (`2022-03`) → **`62.453`** (`2026-12`, **`-68.8%`**).
- **JOLTS Hires Rates (`%`)**: Total Nonfarm `3.9%` (`2019-12`) → **`3.4%`** (`2026-10`); Prof. & Biz. Services `5.4%` → **`4.4%`** (`2026-10`); Information (`BLS API v1`) `3.3%` → `2.7%` (`2024-12`) → **`3.9%`** (`2026-10p`, rebounding above 2019!).
- **NY Fed College Labor Market (through `2026-09`)**:
  - Recent Graduates (`22–27`) unemployment: `3.600%` (`2019-12`) → `4.044%` (`2022-11`) → **`5.892%` peak (`2025-10`)** → **`5.227%`** (`2026-09`), widening to **`+2.46 pp`** above All College Graduates (`2.767%`, vs. `+1.54 pp` in `2019-12`).
  - Recent Graduates underemployment: `41.547%` (`2019-12`) → `38.993%` (`2022-11`) → **`42.455%`** (`2026-09`).
  - Real early-career Bachelor's median annual wage (constant 2025 USD): `$56,675` (`2019`) → **`$63,402` peak (`2023`)** → **`$60,000` (`2025`, `-5.37%` from peak)** vs. High School median `$40,000` (`2025`).
- **NY Fed Outcomes by Major (`2024` ACS release, `14`-major panel)**:

| Major | Unemployment (%) | Underemployment (%) | Early-Career Median (USD) | Mid-Career Median (USD) |
| :--- | ---: | ---: | ---: | ---: |
| **Computer Engineering** | **`7.783%`** | `15.835%` | `$90,000` | `$131,000` |
| **Computer Science** | **`6.992%`** | `19.127%` | `$87,000` | `$120,000` |
| Information Systems & Management | `5.979%` | `25.637%` | `$67,000` | `$100,000` |
| Mathematics | `5.767%` | `26.225%` | `$70,000` | `$100,000` |
| Mechanical Engineering | `4.364%` | `20.088%` | `$80,000` | `$120,000` |
| **Overall (All Majors)** | **`4.211%`** | **`39.350%`** | **`$58,000`** | **`$87,000`** |
| Communications | `3.856%` | `53.028%` | `$52,000` | `$88,000` |
| Liberal Arts | `3.836%` | `54.597%` | `$45,000` | `$75,000` |
| Economics | `3.524%` | `33.094%` | `$72,000` | `$115,000` |
| Electrical Engineering | `3.159%` | `21.106%` | `$82,000` | `$123,000` |
| Finance | `2.758%` | `27.758%` | `$70,000` | `$112,000` |
| Accounting | `2.553%` | `21.156%` | `$68,000` | `$97,000` |
| Civil Engineering | `2.256%` | `15.567%` | `$75,000` | `$115,000` |
| Aerospace Engineering | `2.176%` | `14.709%` | `$85,000` | `$130,000` |

### B. BLS CPS Table 11b Age `20–24` Employment Stock Stability (`2019–2025`)

| Occupation (`sociology_indicators` `entry_level_white_collar_hiring_share_pct`) | `2019` | `2020` | `2022` | `2024` | `2025` | `2025` Age `16–24` | Notes |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| **Total employed** | `9.00%` | `8.46%` | `8.70%` | `8.78%` | `8.78%` | `12.17%` | Stable baseline |
| Management, professional & related | `5.30%` | `4.96%` | `5.20%` | `5.38%` | `5.29%` | `6.08%` | Zero aggregate erosion |
| **Software developers** *(2018-SOC starts 2020)* | —* | `5.79%` | `6.38%` | `6.21%` | **`6.21%`** | `6.34%` | `129k/2,077k` → **`140k/2,254k`** |
| Computer & mathematical occupations | `6.61%` | `5.98%` | `6.13%` | `6.39%` | **`5.74%`** | `5.99%` | `-87 bps` vs. `2019` (`-65 bps` YoY) |
| **Customer service representatives** | `15.60%` | `15.52%` | `14.04%` | `14.63%` | **`13.69%`** | `22.12%` | **`-191 bps`** vs. `2019` (sharpest erosion) |
| Accountants & auditors | `4.63%` | `4.25%` | `5.45%` | `5.40%` | `4.64%` | `4.87%` | Flat vs. `2019` |
| Paralegals & legal assistants | `8.33%` | `9.62%` | `8.31%` | `8.18%` | `9.88%` | `10.08%` | Expanded vs. `2019` |
| Computer programmers *(small n)* | `4.19%` | `4.56%` | `4.60%` | `6.29%` | `6.82%` | `7.61%` | Noisy (`381k` total) |
| Web developers *(small n)* | `7.77%` | `9.62%` | `6.33%` | `9.26%` | `12.12%` | `12.12%` | Noisy (`66k` total) |

*\*`2019` CPS Table 11b used the legacy pre-2018-SOC row `"Software developers, applications and systems software"` (`111k/1,815k = 6.12%`), intentionally excluded from the homogeneous `software_developers` series (`bad_2019_swdev === 0`).*

**Synthesis**: Entry-level *flow* signals (NY Fed recent-grad/CS/CE unemployment, real early-career Bachelor's wages `-5.37%`, Indeed Software/Math postings `-64%` to `-69%`) flash clear yellow/amber warnings, **yet** `20–24` `software_developers` *stock* held flat at **`6.21%` (`140k` employed in `2025`, up from `129k` in `2024`)**, while broader `computer_and_mathematical` (`-87 bps`) and `customer_service_representatives` (`-191 bps`) dipped modestly. That divergence confirms a **Flow-vs-Stock Paradox** — *not yet* a macro-wide collapse in employed junior developer headcount.

---

## 6. Steelmanned Counter-Evidence & Bidirectional Falsification

Five independent non-AI confounders explain a substantial fraction of the 2023–2026 flow slowdown and secular labor-share drop:
1. **2021–2022 ZIRP Tech Over-Hiring Unwind**: Indeed Software Dev postings surged to `229.2` (`2.29×` Feb 2020) and `USINFO` expanded `+224k` (`2019-12 → 2022-11`) during near-zero rates (`DFII10 = -1.08%` in `2021-11`). Current postings (`82.0`) sit `-18%` below pre-pandemic `100`, not `-64%` below normal.
2. **Higher-for-Longer Real Yields (`DFII10`)**: `P4.13` verifies `DFII10` climbed **`+394 bps`** (`-1.08%` → **`2.86%`** in `2026-12`), raising software/R&D discount rates and tightening venture funding independent of LLM capability.
3. **CS/CE Degree Supply Surge**: Record 2020–2025 undergraduate cohorts entered Computer Science and Computer Engineering simultaneously with the rate-hike slowdown, elevating graduate unemployment (`CS 6.992%`, `CE 7.783%`) even though incumbent `CS`/`CE` early-career median pay remains `$87k–$90k` (well above `$58k` overall).
4. **Pre-2019 Secular Labor-Share Decline**: `COE/GDP` fell **`-426 bps`** in `2000-Q3..2019-Q4` (pre-GPT-3) vs. **`-138 bps`** in `2024-Q4..2026-Q3`, driven by globalization, superstar-firm markups, and intangible capital capitalization.
5. **Resilient Aggregate Labor Market & Credential Expansion**: `UNRATE = 4.0%`, `LNS12300060` prime-age EPOP = **`80.7%`** (above `2019-12` `80.4%`), `PAYEMS = 159.2M`, Information JOLTS hires rebounded to **`3.9%`**, and Legal (`+6.20%`), Consulting (`+5.28%`), and Scientific R&D (`+2.37%`) reached all-time highs.

**Bidirectional Falsification Triggers (Feeding `P4.23` Equilibria 1–3 & `blk/macro-demand-fiscal-shock`, severity kept at `3/5`)**:
- **Bear / Equilibrium 3 Confirmation**: `COE/GDP` breaks below `48.0%` by end-2028 alongside `BLS CPS 11b` `software_developers` Age `20–24` share dropping below `4.5%`, `NY Fed` recent-grad unemployment breaching `7.5%`, and `USPBS`/`5411`/`5416` payrolls contracting `>3%` YoY.
- **Bull / Equilibrium 1–2 Falsification**: `NY Fed` recent-grad unemployment falls back below `4.0%`, `IHLIDXUSTPSOFTDEVE` rebounds above `120`, `COE/GDP` stabilizes above `50.0%`, and `CPS 11b` `20–24` `software_developers` holds `>=6.0%` while real wages rise `>2%/yr`.

---

## 7. Methodology, Verified Upstream Quirks & Reproducibility

All `8` verified upstream quirks are mechanically handled in [`packages/pipeline/src/adapters/fred-bls.ts`](../../packages/pipeline/src/adapters/fred-bls.ts) and covered by [`packages/pipeline/test/fred-bls.test.ts`](../../packages/pipeline/test/fred-bls.test.ts):
1. **FRED `W209RC1Q027SBEA` is `DISCONTINUED`** → switched strictly to active `COE`.
2. **FRED `404`s granular NAICS 2022 series** (`CES5051320001/03`, `CES5051800003`, `JTS5100HIR`) → fetched via zero-auth **BLS Public Data API v1**.
3. **BLS retired `CES5051820001`** under NAICS 2022 → switched to 4-digit `CES5051800001/03`.
4. **Census C30 `privsatime.xlsx` (`Private SA`)** stores reverse-chronological rows with `p`/`r` suffixes and `NA` pre-2014 cells → dynamic header scan (`col_7`/`col_8`/`col_9`/`col_66`), `p` tagged `actual_preliminary`, USD millions ÷ `1,000`.
5. **NY Fed broken `.xlsx` & frozen legacy file** → read 4 live CSVs; JS bundle confirms `outcomes-by-major` reference year is **`2024` ACS** (`"Information Systems & Management"` exact label).
6. **BLS CPS Table 11b archive shift, AkamaiGHost UA & `2019→2020` SOC break** → `www.bls.gov` returns `HTTP 403` for `(+https://...)` UAs and `HTTP 200` for descriptive email `User-Agent: ai-research/0.1 (nikdelvin.dev@gmail.com)` (zero anti-bot bypass); archive paths map `2019–2022` (`/cps/aaYYYY/`), `2023–2024` (`/cps/data/aaYYYY/`), `2025` (`/cps/`); exact `"Software developers"` match honors `2020` SOC break (`0` rows for `2019`).
7. **Indeed Hiring Lab daily FRED bloat** → `9,692` daily rows deterministically aggregated to `332` monthly arithmetic means (`index_feb2020_100`).
8. **BLS API v1 unauthenticated quota** (`25` series / `10` yrs / `25` req/day) → packed all `17` `2017–2026` series into **1 batched `POST`** (`M13` skipped, `'P'` footnotes tagged `actual_preliminary`).

- **Reproducibility Check**: `bun run sync fred-bls --offline --dry-run` → `0` added / `0` updated / `0` conflicts across `sources` (`11`), `macro_labor_series` (`11,054`), and `sociology_indicators` (`124`).
- **Academic Scope**: Strictly public-record economic data (U.S. federal public-domain BEA/BLS/Census, CC-BY-4.0 Indeed, and NY Fed All-Rights-Reserved metadata/series) compiled for scientific meta-analysis; **not investment advice**.
