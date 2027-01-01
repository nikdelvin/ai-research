# Global Industrial Robotics, Amazon AMR Fleet & Independent Humanoid Shipment Trackers (`2015–2026+`)

> **Academic Research & Non-Investment-Advice Notice**: Strictly reproducible academic industrial-organization and robotics-deployment research grounded in published `IFR` World Robotics releases, `SEC Form 10-K` filings, and independent trackers (`Omdia`, `Counterpoint`). Nothing in this dossier constitutes financial, securities, or investment advice.
- **Step**: `P5.01` (`Ring 2B` — *Paper VI: Embodied AI, Robotics Scaling & Repetitive-Workspace Replacement*)
- **Recorded**: `2026-12-27` (Wave 3 synced `2026-12-28`)
- **Canonical Sources**: `33` new live SHA-256-verified `metadata_only` primaries (`src-rob-*`, `0` `null` SHAs) + reused `src-amazon-10k-fy2025` and `src-tesla-optimus-20k-week-2026`
- **SQLite Anchor**: `robotics_deployments` (**`107` total rows** post-`P5.04`, `80` from `P5.01` across `8` isolated `tracker_methodology` values), `robot_platforms` (**`15` cited platforms** post-Wave 1; `10` originally seeded in `P5.01`), View `#49 v_robotics_deployments_panel` (`57` SQL views / **`58` JSON exports** repo-wide)

> **Epistemic Integrity Rule**: Incompatible humanoid trackers (`IFR` commercial-only `>140 cm` vs. `Omdia` vs. `Counterpoint Research`) and pre/post-census China robot-density series are **never pooled or spliced without `methodology_break_flag = 1`**.

---

## 1. Executive Summary & Global Industrial Scale (`2015–2025` + `2026–2029` Outlook)

Industrial robotics crossed two historic thresholds in **2025** according to the International Federation of Robotics (*World Robotics 2026*, released `2026-09-24`; exact totals corroborated verbatim via `src-rob-reliamag-wr2026-summary`):

- **Annual global installations**: **`603,307` units** (`+11%` YoY; first year above `600,000`, `~$18.6B` hardware value).
- **Global operational stock**: **`5,079,078` units** (`+9%` YoY; more than double seven years prior).
- **China dominance**: **`354,000` installations** (`+20%` YoY, **`59%`** of global deployments; domestic Chinese OEMs captured `55%` share at `195,000` units; electronics `96,400`, automotive `78,900`).
- **United States overtakes Japan for #2**: **`38,400` US installations** (`+12%` YoY per IFR WR 2026 USA PDF; automotive `13,000`, food & beverage `2,900` `+30%`) surpassed Japan's **`36,219`** (`-19%` YoY), ahead of South Korea (`30,000`, `-1%`), Germany (`<25,000`, `-8%`, `41%` of EU-27; EU-27 operational stock `712,000`), and India (`~10,500`, `+15%`, `27%` 2020–2025 CAGR).
- **Official IFR forecast**: **`655,000`** installations in `2026` (`+9%`) and **`806,000`** in `2029`.

| Period | Tracker Methodology | Annual Installations | Operational Stock | Global Density (per 10k) | Break Flag | Primary Anchor |
| :---: | :--- | ---: | ---: | ---: | :---: | :--- |
| `2015` | `ifr_industrial_final` | `254,000` | — | — | `0` | `src-rob-ifr-wr2016-global` |
| `2017` | `ifr_industrial_final` | `381,000` | — | — | `0` | `src-rob-ifr-wr2018-global` |
| `2019` | `ifr_industrial_final` | `373,000` | `2,700,000` | — | `0` | `src-rob-ifr-wr2020-global` |
| `2020` | `ifr_industrial_final` | `384,000` | `3,000,000` | — | `0` | `src-rob-ifr-wr2021-global` |
| `2021` | `ifr_industrial_final` | `517,385` | `3,500,000` | — | `0` | `src-rob-ifr-wr2022-exec-pdf` |
| `2022` | `ifr_industrial_final` | `552,946` | — | — | `0` | `src-rob-ifr-wr2024-global` |
| `2023` | `ifr_industrial_final` | `541,302` | `4,281,585` | `162` | `1` | `src-rob-ifr-wr2024-global` |
| `2024` | `ifr_industrial_final` | `542,076` | `4,664,000` | — | `0` | `src-rob-ifr-wr2025-exec-pdf` |
| `2025` | `ifr_industrial_final` | `603,307` | `5,079,078` | `152` | `1` | `src-rob-reliamag-wr2026-summary` |
| `2026` | `ifr_industrial_forecast` | `655,000` | — | — | `0` | `src-rob-ifr-wr2026-global` |
| `2029` | `ifr_industrial_forecast` | `806,000` | — | — | `0` | `src-rob-ifr-wr2026-global` |

> **Regional notes (non-ISO2 aggregates kept out of `country_iso2`)**: Per IFR `2026-11-12` (`src-rob-ifr-density-2026`), 2025 regional manufacturing robot density stood at **`EU-27`: `240`** (`+35%` 2020–2025), **North America: `214`** (`+24%`), and **Asia: `144`** (`+47%`).

---

## 2. Country Robot Density & the China NBS 5th National Economic Census Break

IFR's `2026-06-18` preliminary release (`src-rob-ifr-us-prelim-2026`) and `2026-11-12` final density release (`src-rob-ifr-density-2026`) introduced a major **denominator break** for China after switching manufacturing employment counts to China's **National Bureau of Statistics (NBS) 5th National Economic Census**:

| Economy | `2022` Pre-Revision | `2023` Pre-Revision | `2024` Prelim (Post-Census) | `2025` Final (Post-Census) | Notes |
| :---: | ---: | ---: | ---: | ---: | :--- |
| **KR** | — | `1,012` | `1,220` | **`1,066`** | #1 globally (electronics & auto) |
| **SG** | — | `770` | — | **`873`** | #2 globally (small mfg workforce) |
| **DE** | — | `429` | `449` | **`469`** | #3 globally |
| **JP** | — | `419` | `446` | **`452`** | #4 globally |
| **US** | — | `295` | `307` | **`323`** | #8 globally |
| **CA** | — | — | — | **`242`** | — |
| **CN** | `402` (`break=1`) | **`470`** (`break=1`) | **`166`** (`break=1`) | **`193`** (`break=1`) | **NBS 5th Census break**: #19 globally; `+147%` 2020–2025 on harmonized series |
| **MX** | — | — | — | **`64`** | — |
| **GLOBAL** | — | **`162`** (`break=1`) | — | **`152`** (`break=1`) | Global average fell `162 → 152` solely from CN denominator expansion |

**Analytical warning for `P5.04`/`P5.07`**: Naive differencing (`470 → 166`, `-64.7%`) would hallucinate de-automation in China during the exact two-year period China expanded factory installations by `+28%` (`276,288 → 354,000`). Both series are retained with `methodology_break_flag = 1`.

---

## 3. Amazon Robotics AMR Fleet vs. Audited SEC Form 10-K Headcount (`2020–2025`)

Non-humanoid mobile automation already operates at **million-unit industrial scale** inside a single company. Amazon Robotics milestones (`aboutamazon.com`) paired directly with Item 1 `full-time and part-time employees` parsed live from SEC Form 10-K HTML (`FY2020–FY2025`, `CIK 0001018724`) yield exact `robots_per_10k_headcount_check` parity in `v_robotics_deployments_panel`:

| Period | AMR Operational Stock | SEC 10-K Global Employees | Robots per 10k Employees | SQL Check Column | Source Anchor |
| :---: | ---: | ---: | ---: | ---: | :--- |
| `2020` | — | `1,298,000` | — | — | `src-rob-amzn-10k-fy2020` |
| `2021` | — | `1,608,000` | — | — | `src-rob-amzn-10k-fy2021` |
| `2022` | `520,000` | `1,541,000` | **`3,374.4`** | `3,374.4` | `src-rob-amzn-520k-2022` / `fy2022` |
| `2023` | `750,000` | `1,525,000` | **`4,918.0`** | `4,918.0` | `src-rob-amzn-750k-2023` / `fy2023` |
| `2024` | — | `1,556,000` | — | — | `src-rob-amzn-10k-fy2024` |
| `2025` | **`1,000,000`** | `1,576,000` | **`6,345.2`** | `6,345.2` | `src-rob-amzn-1m-2025` / `src-amazon-10k-fy2025` |

Between `2022` and `2025`, Amazon nearly **doubled** its mobile robot density per 10,000 total employees (`+88.0%`, `3,374.4 → 6,345.2`) across `>300` facilities while deploying tactile picking (`Vulcan`, `2025-05-07`) and `DeepFleet` (`+10%` fleet travel efficiency) — yet total global corporate headcount stayed flat-to-slightly-higher (`1.541M → 1.576M`, `+2.3%`). **Denominator caveat**: SEC 10-K headcount includes AWS, corporate, and retail staff alongside fulfillment workers, so `P5.06` must pair this baseline with fulfillment-specific labor-per-package evidence.

---

## 4. Independent Humanoid Shipment Trackers — Strict Taxonomy Isolation

In `2025`, independent estimates of global humanoid volume diverge by **`2.29×` inside our canonical database (`7,000` vs. `16,000`)** — and up to **`2.57×`** including secondary trade estimates (`IDC ~18,000`, noted outside canonical rows) — purely due to scope definitions:

| Period | Tracker Methodology | Scope Definition | Global Units | Top Vendor Breakdown |
| :---: | :--- | :--- | ---: | :--- |
| `2025` | `ifr_humanoid_commercial_gt140cm` | Commercial/professional full-size `>140 cm`, **excl. R&D & entertainment** | **`~7,000`** | — |
| `2025` | `omdia_humanoid_all` | All-purpose embodied humanoids (via `agibot.com` & `scmp.com`) | **`13,317`** | AgiBot `5,168` (`39%`), Unitree `4,200` (`32%`) |
| `2025` | `counterpoint_humanoid_all` | Broad incl. R&D, education, data collection & entertainment | **`~16,000`** | Top 5 = `73%` (China `>80%`): AgiBot `32%`, Unitree `27%`, UBTECH `5%`, Leju `5%`, Tesla `5%` |
| `2026-H1` | `counterpoint_humanoid_all` | Broad (`+~300%` YoY) | **`>22,000`** | Top 5 = `86%`: AgiBot `9,700` (`43%`), Unitree `7,000` (`31%`), Galbot `1,100` (`5%`), UBTECH `1,000` (`4.4%`), Leju `650` (`2.9%`) |
| `2026-Q3` | `counterpoint_humanoid_all` | Broad | **`>16,000`** | Top 5 = `85%`: AgiBot `28.8%`, Unitree `26.1%`, UBTECH `19.8%`, Booster `5.3%`, Galbot `5.0%` |
| `2026-9M` | `counterpoint_humanoid_all` | Cumulative 2026 through Q3 | **`>38,000`** | Service/guidance supplied most Q3 incremental volume |

Separately, **IFR Service Robots `2026-09-30`** recorded `~250,000` professional service robots (`+24%` YoY), led by **`117,500` transportation & logistics robots (`47%` share)**, alongside `8,400` surgical robots (`+57%`) and `34.2M` consumer service robots (`+37%`).

**Platform citation registry (`robot_platforms`, `15` rows post-Wave 1)**: All `15` canonical platforms now carry verified `source_ids` (incl. `ubtech-walker-s` at `19.8%` Q3 2026 share and Wave 1 additions `galbot-g1`, `leju-kuavo`, `booster-t1`, `fourier-gr1`, `apptronik-apollo`). Full `Δ_hype` forensics against Tesla Optimus's `20,000/week` (`1.04M/yr`) target are completed in **[`P5.03` Humanoid Scaling & Optimus Audit](./humanoid-scaling-and-optimus-audit.md)** and **[Robot Platforms Catalog (`15/15`)](./robot-platforms-catalog.md)**.

---

## 5. Steelmanned Counter-Evidence & Methodological Limits

1. **Industrial base-rate reality**: Even the broadest `2026-9M` humanoid count (`>38,000`) equals only **`6.3%`** of `2025` single-year industrial robot installations (`603,307`) and **`<0.75%`** of the `5,079,078` operational industrial stock; IFR's strict commercial-only `2025` figure (`~7,000`) is **`1.16%`** of annual industrial flow and **`0.14%`** of stock.
2. **Non-industrial humanoid application skew**: Counterpoint H1 2026 explicitly finds **`>60%`** of shipped humanoids serve entertainment, performances, R&D, and data-production rather than unsupervised factory replacement (`~19%` service/guidance, **`13%`** intelligent manufacturing, **`5%`** warehousing/logistics).
3. **`2.29×–2.57×` tracker taxonomy divergence**: Citing "humanoid shipments" without stating tracker methodology (`IFR >140 cm` vs. `Omdia` vs. `Counterpoint` vs. `IDC ~18k`) introduces over `2×` measurement error.
4. **China NBS denominator break**: Splicing pre-revision `2023 = 470` with census-revised `2024 = 166` / `2025 = 193` creates a spurious `-64.7%` drop; all China and global density series carry `methodology_break_flag = 1`.
5. **Amazon corporate-wide denominator & rounded IFR press-release country figures**: Amazon's SEC 10-K headcount blends AWS, corporate, and fulfillment employees. Several IFR WR 2026 press-release country counts (`DE <25,000`, `IN ~10,500`, `IT ~7,800`, `FR ~4,500`, `ES ~4,300`, `MX <5,200`, `CA ~4,000`, `BR ~4,300`) are rounded headline ceilings; exact proprietary report tables remain paywalled behind VDMA/IFR.
6. **Steelmanned bull counter-argument**: Chinese humanoid supply-chain scaling (`>80%` share, top-5 concentration `73% → 86% → 85%`, Unitree SSE STAR listing, Counterpoint projecting `>50,000` in 2026 and `>100,000` cumulative by 2027) and Amazon's `1M` mobile-robot milestone demonstrate real industrial learning curves and falling actuator costs.
