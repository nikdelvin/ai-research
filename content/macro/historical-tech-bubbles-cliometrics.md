# Historical Tech-Bubble & Equity-Cycle Cliometrics (`1840–2026` vs. `2027–2030` AI Cycle)

> **Academic Non-Investment-Advice Notice**: All comparative metrics, valuation percentiles, multi-axis similarity scores, and `2027–2030` cycle scenario templates in this dossier are strictly academic economic and cliometric research anchored in audited public filings (`SEC EDGAR`), Robert Shiller IE data (`1881–2026`), and official `FRED`/`BEA`/`Census`/`BIS` series. Nothing herein constitutes investment advice, valuation targets, or market-timing predictions. Zero subjective Brier-scored crash probabilities are assigned in `P4.22` (formally deferred to `P4.32`).

- **Roadmap Step**: `P4.22` (`[THEORY]`) · **Ring**: `2` (`Paper III`, cross-linked to `Paper IV` / `Paper V` / `Paper VIII`)
- **Reproducible Engines**: `bun run analyze:bubbles [--json]` ([bubble-cliometrics.ts](../../packages/cli/src/bubble-cliometrics.ts)) · SQLite View `#43 v_historical_bubble_cliometrics` · Validator Pass `4ab`
- **Evidence-Tier Discipline**: `E1_DISCLOSED_EXACT` for live SQLite series (`equity_valuations`, `macro_labor_series`, `corporate_financials`, `SEC` `10-K`/`10-Q`/`8-K`/enforcement releases); `E5_STRUCTURAL_ESTIMATE` for cross-cycle range blends, standardized multi-axis similarity distances, and neutral `2027–2030` scenario templates.
- **Canonical Data**: [historical-bubbles.yaml](../../data/registries/historical-bubbles.yaml) (`8` locked rows, `21` additive cliometric/FK fields, `12` new primary historical sources cached under `.cache/raw/cliometrics/2026-12-27/`, `1,572` total `sources`, `73` `prisma_logs`, `0` `forecasts`).

---

## 1. Executive Summary & The AI Cliometric Hybrid Anomaly

The `2022–2026` generative AI and frontier infrastructure supercycle **cannot be collapsed into a single historical bubble analog** — neither "identical to 2000 telecom" nor "not a bubble at all." When benchmarked empirically across seven canonical historical GPT/tech cycles (`1844–2023`) via `bun run analyze:bubbles`, the AI cycle presents a **multi-axis hybrid anomaly**:

| Cliometric Axis | `2022–2026` AI Observed Value | Closest Historical Analog | Verdict |
| :--- | :--- | :--- | :--- |
| **Core CapEx % GDP** | `1.552%` (`B935`) · `1.822%` (`B935+C30 DC`) · `2.15%–2.82%` global 5-hyperscaler / US GDP | `1890s` Electrification (`1.0%–2.0%`) / `1995–2002` Telecom (`1.2%–1.6%`) | Moderate-to-high domestic core; broad `A679 ICT` (`5.382%`) approaches `1840s` UK Railways (`4%–6%`) |
| **Core Asset Useful Life** | **`4.5 yr`** silicon (`3–6 yr`; `~11.5–15.5 yr` blended w/ shells) | **`2015–2023` AVs** (`4 yr`, `0.89×` ratio) | **Severe inversion** vs. `25–50 yr` fiber, grids, and rails (`5.56×–11.11×` longer) |
| **Peak Shiller CAPE** | **`41.09`** (`2026-08`, #2 all-time, `98.92nd` pctile, `z = +3.03`) | **`1999–2000` Dot-Com** (`44.20`, `-7.0%` gap) | Elevated even against `DFII10 2.44%–2.86%` (`ECY` `0.75%–0.96%` vs. `2021-11` `3.11%`) |
| **Vendor / Shadow Financing** | `high` (`$271.10B` net contingent + `$1.28T` uncommenced leases + `~$1.5T` BIS debt) | `1929` Insull pyramids (`high`), approaching `1999–2000` Lucent/Nortel (`extreme`) | GAAP-disclosed (unlike secret side-letters), yet opaque in non-US/private-credit channels |
| **Sponsor Cash-Flow Fortress** | **`$728.097B/yr`** 5-hyperscaler OCF; `NVDA` **`16.14×`** TTM P/E (`$226.26B` NI) | **Unprecedented** | Profitless `CLEC`s / scrip startups drove prior manias, not `$728B`-OCF monopolies |
| **Debt-Default Severity & Patience** | **`ongoing`** (right-censored; **`16`** elapsed qtrs `2022-Q4..2026-Q4`) | Unresolved (completed patience median **`18` qtrs** `[10–26]`) | Benign public credit (`HY OAS 355 bps`, `BAA10Y 158 bps`), **early equity fatigue** (`p_5d = 0.0083`) |

---

## 2. Full 8-Cycle Empirical Matrix (`v_historical_bubble_cliometrics`)

All post-1881 US broad-market CAPE/ECY/real-drawdown figures and `BAA10Y` spreads pull directly from live `equity_valuations` (`1,752` monthly `SP500` rows); historical cycles link strictly to Ring 3 `long_waves` (`wave-2..wave-6`) and verified `source_ids`.

| Cycle ID | Period (`Start–Peak–Trough`) | Long Wave | CapEx % GDP (`Low–High`, `Mid`) | Asset Life (`yr`, `vs. AI`) | Sector / Flagship Drawdown | S&P 500 Real Drawdown | Peak Shiller CAPE | `BAA10Y` Peak→Trough (`bps`) | Financing Regime (`Shadow Intensity`) | Patience (`Qtrs`) | Severity | Sources |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- | :---: | :---: | :---: |
| `uk-railways-1840s` | `1844–1847–1850` | Wave 2 | `4.0–6.0%` (`5.0%`) | `50` (`11.11×`) | `66%` (UK rail index) | `n/a` (pre-1881) | `n/a` | `n/a` | `equity_calls_and_debentures` (`moderate`) | `16` | `severe` | `3` |
| `electrification-1890s` | `1890–1929–1932` | Wave 3 | `1.0–2.0%` (`1.5%`) | `35` (`7.78×`) | `80%` (Insull pyramids) | `80.61%` | `32.56` | `n/a` | `pyramided_holding_debt_and_margin` (`high`) | `24` | `severe` | `4` |
| `radio-rca-1920s` | `1922–1929–1932` | Wave 4 | `0.3–0.6%` (`0.45%`) | `12` (`2.67×`) | `95%` (RCA equity) | `80.61%` | `32.56` | `n/a` | `retail_margin_equity` (`moderate`) | `20` | `moderate` | `3` |
| `dotcom-telecom-1995` | `1995–2000–2002` | Wave 5 | `1.2–1.6%` (`1.4%`) | `25` (`5.56×`) | `85%` (CLECs/Nasdaq) | `46.82%` | `44.20` | `173 → 382` | `vendor_financing_and_hy_telecom_debt` (`extreme`) | `18` | `severe` | `7` |
| `genomics-biotech-2000` | `1999–2000–2002` | Wave 5 | `0.1–0.3%` (`0.2%`) | `15` (`3.33×`) | `80%` (pure-play) | `46.82%` | `44.20` | `173 → 382` | `vc_and_public_biotech_equity` (`low`) | `10` | `low` | `3` |
| `cleantech-solar-2008` | `2006–2008–2012` | Wave 5 | `0.3–0.7%` (`0.5%`) | `25` (`5.56×`) | `75%` (Western solar) | `51.70%` | `27.42` | `159 → 582` | `vc_subsidy_and_manufacturing_debt` (`moderate`) | `14` | `moderate` | `6` |
| `av-hype-2015` | `2015–2021–2023` | Wave 6 | `0.1–0.2%` (`0.15%`) | `4` (`0.89×`) | `70%` (SPACs/OEMs) | `25.54%` | `38.58` | `181 → 228` | `corporate_rd_and_spac_equity` (`low`) | `26` | `low` | `5` |
| **`ai-cycle-2022-present`** | `2022–ongoing` | Wave 6 | `1.55–2.82%` (`2.185%`) | **`4.5`** (`1.00×`) | `null` (`-4.80%` YTD-pullback) | `null` (ongoing) | **`41.09`** | `159 → null` | `hyperscaler_ocf_spv_leases_and_private_credit` (`high`) | **`16` elapsed** | **`ongoing`** | `20` |

*Right-Censoring Invariant (Pass `4ab`)*: All completed-cycle summary statistics strictly exclude `ai-cycle-2022-present` (`n = 7` completed: CapEx % GDP mid median `0.50%` `[0.15%–5.00%]`, asset useful life median `25 yr` `[4–50]`, buildout-to-productivity lag median `12 yr` `[10–35]`, sector drawdown median `80%` `[66%–95%]`, US broad S&P 500 real drawdown `n = 4` median `49.26%` `[25.54%–80.61%]`, patience median **`18` qtrs** `[10–26]`).

---

## 3. 4-Tier CapEx % GDP Reconciliation (`2026-Q3` vs. `2000-Q4` & `1847` UK Railways)

Popular "AI vs. 2000 / 1847" charts routinely mix narrow domestic hardware, cross-border corporate CapEx, and broad economy-wide software. Reading `macro_labor_series` directly by official FRED `series_id` (`2026-Q3` nominal GDP **`$33,067.806B`**, `2000-Q4` **`$10,435.744B`**; `PNFI` `15.004%` vs. `14.614%`) resolves the exact denominator ladder:

| Tier | FRED / Source Series | Scope Note | `2000-Q4` (% GDP) | `2026-Q3` ($B SAAR) | `2026-Q3` (% GDP) | `Δ` vs. `2000-Q4` (`pp`) |
| :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| **Tier 1 (Domestic Narrow)** | `B935RC1Q027SBEA` | BEA Computers & Peripheral Equipment (excl. shells) | `1.001%` | `$513.200B` | **`1.552%`** | `+0.551 pp` |
| **Tier 2 (Domestic AI Core)** | `B935_PLUS_C30_DC` | BEA Computers + Census C30 DC construction | `n/a` | `$602.485B` | **`1.822%`** | `n/a` |
| **Tier 2B Memo (Global TTM)** | `SEC_5_HYPERSCALERS_TTM` | Cross-border 5-hyperscaler CapEx / US GDP (incl. non-US & Amazon retail) | `n/a` | `$709.807B` | **`2.147%`** | `n/a` |
| **Tier 2B Memo (Global Q-Ann.)** | `SEC_5_HYPERSCALERS_QANN` | Annualized latest-quarter run-rate / US GDP | `n/a` | `$930.992B` | **`2.815%`** | `n/a` |
| **Tier 3 (Domestic Broad ICT)** | `A679RC1Q027SBEA` | Broad Private ICT Equipment & Software (`Y034 + B985`) | `4.461%` | `$1,779.695B` | **`5.382%`** | **`+0.921 pp`** |
| *Sub-Series (Info Equip.)* | `Y034RC1Q027SBEA` | Official BEA *Information Processing Equipment* | `2.912%` | `$940.401B` | **`2.844%`** | **`-0.068 pp`** |
| *Sub-Series (Software IPP)* | `B985RC1Q027SBEA` | Official BEA *Private Fixed Investment: Software* | `1.549%` | `$839.294B` | **`2.538%`** | **`+0.989 pp`** |

- **Census C30 Preliminary Pulse**: `2026-10p` U.S. private data-center construction reached **`$105.186B` SAAR** (`0.318%` of `Q3` GDP).
- **Critical Upstream Alias Guard (Resolved in Phase 4 Red-Team R7)**: Historical `P4.20` `v_macro_capex_and_labor_share` previously aliased `Y034` and `B985` inversely (`software_pct_gdp` / `comm_equip_pct_gdp`). Phase 4 Red-Team R7 fixed both `fred-bls.ts` and `v_macro_capex_and_labor_share` (`info_proc_equip_*` / `software_*`) at root cause, so the adapter, view, `bubble-cliometrics.ts`, and this dossier all agree 1:1 on official FRED `series_id` labels: **physical Info Processing Equipment (`Y034`) remains `-0.068 pp` *below* `2000-Q4`**, while capitalized software (`B985`) explains the broad `A679` breakout.
- **Vs. `1847` British Railway Mania**: `1840s` UK Railways (`4.0%–6.0%` of UK GDP, Odlyzko 2010; Campbell & Turner 2012) still dwarfs narrow US domestic AI (`1.55%–1.82%`), though **broad `A679 ICT` (`5.382%`) sits squarely inside the Victorian railway band** — with one decisive difference: `1847` built `50-year` railbeds whereas `50%–70%` of AI CapEx funds `3–6 year` silicon.

---

## 4. 145-Year Shiller CAPE / ECY, Real Yields & `38.3%–40.7%` S&P 500 Concentration

Across `1,752` monthly `SP500` observations (`1881-01..2026-12`; `CAPE` mean **`17.83`**, SD **`7.67`**, `ECY` mean **`4.58%`**):

| Period | Anchor | `CAPE` | Strict Pctile (`<`) | `CAPE z` | `TR CAPE` | `ECY` (%) | `GS10` (%) | `DFII10` (%) | `BAA10Y` (`bps`) | `HY / IG OAS` (`bps`) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `1929-09` | 1929 Crash Peak | `32.56` | `94.29%` | `+1.92` | `39.50` | `-0.61%` | `3.39%` | `n/a` | `n/a` | `n/a` |
| `1999-12` | Dot-Com CAPE Peak (#1) | **`44.20`** | **`99.94%`** | **`+3.44`** | `48.11` | **`-1.09%`** | `6.28%` | `n/a` | `173` | `n/a` |
| `2007-06` | Pre-GFC / Cleantech Peak | `27.42` | `88.81%` | `+1.25` | `29.53` | `1.20%` | `5.10%` | `2.65%` | `159` | `n/a` |
| `2021-11` | ZIRP / AV Wave Peak | `38.58` | `97.89%` | `+2.71` | `42.05` | **`3.11%`** | `1.56%` | **`-1.07%`** | `181` | `n/a` |
| **`2026-08`** | **AI Cycle Peak-to-Date (#2)** | **`41.09`** | **`98.92%`** | **`+3.03`** | `43.83` | `1.11%` | `4.68%` | **`2.44%`** | `159` | `263 / 80` |
| `2026-10` | AI Tightest ECY Trough | `40.27` | `98.57%` | `+2.93` | `42.88` | **`0.75%`** | `5.13%` | `2.60%` | `153` | `344 / 94` |
| **`2026-12`** | **Latest Observed Month** | **`38.33`** | **`97.77%`** | **`+2.67`** | `40.78` | **`0.96%`** | `5.07%` | **`2.86%`** | **`158`** | **`355 / 96`** |

- **Real-Yield Valuation Squeeze**: Unlike `2021-11` (when `-1.07%` `DFII10` supported `CAPE 38.58` with a generous `3.11%` Excess CAPE Yield), `2026` sustains `CAPE 38.33–41.09` against **`+2.44%` to `+2.86%` real 10Y yields**, compressing `ECY` to **`0.75%–0.96%`** — tightest since the `1999–2000` peak (`-1.09%`), though still positive.
- **Unprecedented Passive-Index Concentration**: Live `VOO`/`SPY` issuer-merged S&P 500 top-10 concentration evolved `38.65%` (`2024-12`) → **`40.66%` (`2025-12` peak)** → `37.82%` (`2026-03`) → `37.87%` (`2026-06`) → `40.56%` (`2026-09`) → **`38.28%` (`2026-12`; `36.61%` unmerged)**. Six AI bellwethers (`NVDA`/`MSFT`/`GOOGL`/`AMZN`/`META`/`ORCL`) represent **`$15.74T`**, creating mechanical passive-index reflexivity in either direction.
- **Credit Spreads Remain Benign**: Because public FRED rolling 3Y OAS (`BAMLH0A0HYM2`, `BAMLC0A0CM`) truncates prior to late 2023, Moody's 41-year **`BAA10Y`** bridges across cycles: `2000–2002` widened `+209 bps` (`173→382`), `2007–2008` exploded `+423 bps` (`159→582`), `2021–2022` widened just `+47 bps` (`181→228`), while **`2026-12` sits flat at `158 bps`** (`HY OAS 355 bps`, `IG OAS 96 bps`).

---

## 5. Financing & Shadow-Credit Comparison (`1840s` → `1929` → `1999–2000` → `2008` → `2026`)

| Era | Dominant Financing Mechanism | Primary Empirical Evidence | Systemic Contagion Channel |
| :--- | :--- | :--- | :--- |
| **`1840s` UK Railways** | Partly-paid equity calls (scrip) + debentures; dividends paid from new issuance | Odlyzko (2010), Campbell & Turner (2012): **not** primarily naive retail investors — seasoned insiders lost equally | Personal & railway equity losses; limited banking-system collapse |
| **`1920s–1932` Electrification & Radio** | Holding-company debt pyramids (`Insull`) + retail call-money margin (`~90%` LTV) | `SEC` PUHCA `1935` (`49 Stat. 803`); White (1990 *JEP*) | Severe equity/margin unwind (`-80.61%` real S&P) amplified by bank runs & Great Depression |
| **`1995–2002` Telecom Dark Fiber** | Equipment-maker **vendor financing** to profitless `CLEC`s + HY telecom bonds + capitalization fraud | `SEC` Lucent (`2004-67`/`LR-18715`), Nortel (`LR-20333`), **WorldCom `$3.8B+` fraud** (`LR-17588`) | Telecom equity/HY wipeout (`BAA10Y` `382 bps`); broad S&P `-46.82%` real; banks largely survived |
| **`2008` GFC / Cleantech 1.0** | Short-maturity `ABCP`/CDO shadow-bank liquidity transformation + VC mismatch (`$25B+`) | `FEDS 2009-36` (**`-$350B` ABCP run in `5` mo**), Gaddy et al. (2017 *Energy Policy*) | Systemic G-SIB solvency & overnight funding panic (`BAA10Y` **`582 bps`**, real S&P `-51.70%`) |
| **`2015–2023` AV First Wave** | OEM R&D balance sheets + ZIRP SPAC equity | **Ford FY22 `10-K`** (`$2.7B` Argo AI pre-tax impairment); **GM FY24 `10-K`** (`$522M` Cruise net charges / `$173M` non-cash restructuring after `$529M` FY23) | Contained corporate write-downs; zero credit contagion (`BAA10Y` `228 bps`) |
| **`2022–2026` AI Supercycle** | **`$728.097B/yr` OCF** core + **`$1,278.752B` uncommenced leases** + **`$271.096B` net contingent off-BS** + neocloud DDTLs | `P4.21` (`PV70` **`2.60×`**, `$1,854.295B`; nominal **`3.14×`**, `$2,237.921B`; `NVDA` `+$178.0B` backstops), `CoreWeave` `$46.873B` (`$10.974B` `2027` wall), `BIS 143` **`~$1.5T`** AI debt (`94×` NAIC/Solvency II wedge) | **Bifurcated Hybrid**: `2001`-style insulated core (`OWL ~85%` perm. cap., `Athene 87%` surrender walls) vs. localized `2008`-style non-US/BDC/neocloud duration fragility |

---

## 6. The Asset-Life Inversion & Perez Survival Paradox

Carlota Perez's (2002) canonical installation→crash→deployment mechanism assumes that **long-lived physical infrastructure survives equity wipeouts** to subsidize the ensuing Golden Age: `50-year` British rails, `35-year` electrical grids (David 1990 *AER* documented a `30–40 yr` lag before unit-drive factory redesign), `25-year` telecom dark fiber, `25-year` solar PV (OWID module prices collapsed `$132.38/W` in `1975` → **`$0.12/W`** in `2025`), and NHGRI DNA sequencing plunging orders of magnitude faster than Moore's Law.

AI inverts this ratio:
- **Core Compute Silicon (`3–6 yr`, mid `4.5 yr`)**: Matches `2015–2023` AV sensor/compute rigs (`4 yr`, `0.89×` ratio) — **5.6× to 11.1× shorter** than dark fiber, utilities, and railways. Even though `A100` fleets still earn `$1.29–$1.72/hr` at `6.5` years (`P4.21`), high-WACC (`12%` DDTL) neoclouds face rapid economic obsolescence once newer chips undercut `$/H100e-hr` by `45%–55%`.
- **Blended Asset-Pool Decomposition**: Roughly `30%–50%` of hyperscaler campus CapEx funds `20–30 yr` powered shells, substations, cooling plants, and high-voltage grid interconnects, pulling the CapEx-weighted asset pool up to **`~11.5–15.5 yr`**.
- **Surviving Perez Deployment Assets**: In any future digestion or reset, *depreciated frontier GPUs are NOT AI's dark fiber*. The enduring deployment-phase public goods are **(1) energized powered shells & grid/substation interconnects, (2) optical/fiber networks, and (3) permissive open-weight models** whose marginal serving cost approaches electricity cost.

---

## 7. Investor Patience Clock (`16` vs. `18` Qtrs), Similarity Sensitivity & Neutral `2027–2030` Scenarios

### 7.1 The Right-Censored Patience Clock
Completed tech-bubble investor patience spans **`[10, 14, 16, 18, 20, 24, 26]` quarters (median `18`, mean `18.29`)**. Measured from `2022-Q4` (ChatGPT inflection), AI has now logged **`16` elapsed quarters** (`-2` vs. median, right-censored) — or **`12` quarters** from `2024-Q1` hyperscaler CapEx acceleration. Crucially, `P4.21` documented **statistically significant early equity-market patience fatigue without public credit stress**: in `2026`, CapEx raises (`n = 7`) averaged `-2.10%` 1d / `-5.28%` 5d vs. maintained guidance (`n = 3`) at `+5.88%` / `+10.99%` (exact 5d permutation **`p = 0.0083`**, though `META` accounts for `12/19` total raises).

### 7.2 Multi-Axis Similarity & Leave-One-Out Sensitivity (`E5`)
Standardized z-score Euclidean distance across 4 observed quantitative axes (`capex_gdp_mid`, `asset_useful_life_years`, `peak_shiller_cape`, `vendor_shadow_intensity`; debt severity excluded to prevent right-censoring circularity):
- **Equal-Weight Ranking**: #1 `dotcom-telecom-1995` (`d = 0.878`), #2 `radio-rca-1920s` (`d = 1.004`), #3 `av-hype-2015` (`d = 1.169`), #4 `electrification-1890s` (`d = 1.186`), #5 `genomics-biotech-2000` (`d = 1.216`), #6 `cleantech-solar-2008` (`d = 1.425`), #7 `uk-railways-1840s` (`d = 2.022`, `3` axes).
- **Leave-One-Out Instability Confirms Hybrid Status**: Dropping `capex_gdp_mid` or `asset_useful_life_years` keeps **`dotcom-telecom-1995`** #1 (`0.974`, `0.683`); dropping **`peak_shiller_cape`** flips #1 to **`radio-rca-1920s`** (`0.878` vs. `0.975`); dropping **`vendor_shadow_intensity`** flips #1 to **`av-hype-2015`** (`0.760` vs. `0.846`). No single historical era dominates every dimension.

### 7.3 Neutral `2027–2030` Cycle Scenarios (Non-Probabilistic; Mapped to Regimes `A–E`)

| Scenario Template | Regime Mapping | Observable Quantitative Triggers | Equity & CapEx Profile | Surviving Perez Assets |
| :--- | :---: | :--- | :--- | :--- |
| **1. Soft-Landing Earnings Absorption** | `Regime A / B` | Incremental net AI gross profit overtakes `$1.01T–$1.86T/yr` end-user rev envelope; 5-hyperscaler FCF `>+$100B/yr` (`CapEx/OCF <75%`); `SDH100RT >=$2.50/hr`; `HY OAS <450 bps`; `CRWV` refis `<=8%` | CAPE cools via earnings growth; CapEx plateaus `1.5%–2.2%` GDP | Powered shells, interconnects, frontier workflows, incumbent distribution |
| **2. Prolonged Digestion & CapEx Moderation** | `Regime C / D` | Hyperscaler CapEx `-10%` to `+5%` YoY; `5.08 yr` grid queues/moratoriums slow `>25%` of GW; custom ASICs `>30%` `H100e`; `HY OAS 450–600 bps`; localized neocloud dilutions | `2001`-style equity re-rating buffered by `$728B` OCF; minimal G-SIB contagion | Energized shells, HV substations, nuclear/gas PPAs, open-weight models |
| **3. Credit Tightening & CapEx Reset** | `Regime E` | CapEx cuts `>20%` YoY; `>=$5B` RVG/`ASC 815` payouts; `SDH100RT <$1.50/hr` + `>=2` life cuts `<=4 yr`; BDC non-accruals `>4%` FV; `HY OAS >600 bps` (`BAA10Y >380 bps`) and/or acute SPOF shock | Reflexive broad-index drawdown (`38%–41%` top-10) + illiquid DC/GPU debt repricing | Distressed shells acquired cents-on-the-dollar + zero-marginal-cost open weights |

---

## 8. Steelmanned Bull Counter-Evidence, Bidirectional Falsification & Handoffs

### 8.1 Strongest Case That `2022–2026` Is *Not* a Classic Bubble Crash
1. **Self-Funded Monopoly Cash Flows**: Unlike cash-burning `1999` `CLEC`s or `1847` scrip-financed lines, the 5 hyperscalers generate **`$728.097B/yr` True-TTM OCF** (`$712.130B` EBITDA) with strong investment-grade balance sheets.
2. **Real Earnings Anchor Flagship Multiples**: `NVIDIA` trades at **`16.14×` trailing P/E** on **`$226.257B` TTM net income** — orders of magnitude below `Cisco >100×` or non-dividend `1929` `RCA`.
3. **Subdued Physical Equipment Share**: Domestic BEA Info Processing Equipment (`Y034`, `2.844%` GDP) remains **`-0.068 pp` *below*** `2000-Q4` (`2.912%`).
4. **Longer Live Silicon Tail & Long-Lived Shells**: `A100` clusters still generate `$1.29–$1.72/hr` at `6.5` years (`P4.21`), while `30%–50%` of campus CapEx funds `20–30 yr` shells/substations rather than perishable chips.
5. **Calm Public Credit & Sovereign Floor**: `2026-12` `HY OAS 355 bps`, `IG OAS 96 bps`, and `BAA10Y 158 bps` show zero systemic credit stress; `$819.5B` of `E2` sovereign compute pledges (`P4.19`) cushion commercial downside.
6. **Public-Good Open-Weight Diffusion**: Permissive frontier weights drop serving costs toward marginal electricity, expanding adoption even if API margins compress.

### 8.2 Bidirectional Falsification & Clean Step Handoffs
- **Bear / Reset Confirmation**: Hyperscaler CapEx cuts `>20%` YoY, `>=$5B` realized RVG/`ASC 815` payouts, `SDH100RT <$1.50/hr` with `>=2` server-life cuts `<=4 yr`, BDC non-accruals `>4%` FV, `HY OAS >600 bps`, and `BAA10Y >380 bps`.
- **Bull / Sustainable-Diffusion Falsification**: Audited incremental net AI gross profit overtakes `$1.01T–$1.86T/yr` end-user revenue envelope, 5-hyperscaler FCF rebounds `>+$100B/yr` (`CapEx/OCF <75%`), `SDH100RT >=$2.50/hr` through `2027`, `HY OAS <450 bps`, and `CoreWeave` refinances its `$10.974B` `2027` wall `<=8%` without equity dilution.
- **Deferred Handoffs**: Macroeconomic labor-displacement & aggregate-demand equilibria → `P4.23` (`automation-demand-paradox.md`); pre-registered Brier-scored `2027–2040+` probabilities → `P4.32` (`forecasts.jsonl` remains `0` rows); long-durée `JST`/`Maddison` macrohistory → `P7.01`; Python `uv` cliometric overlays/figures → `P7.11` (`analysis/bubble_cliometrics.py`).

### Primary Sources Anchored
- Live SQLite tables/views: `equity_valuations` (`src-shiller-ie-data-2026`, `src-fred-dfii10-2026`, `src-fred-baa10y-2026`, `src-fred-bamlh0a0hym2-2026`, `src-fred-bamlc0a0cm-2026`, `src-sec-voo-nport-top10-2026`, `src-ssga-spy-holdings-2026`), `macro_labor_series` (`src-fred-bea-nipa-capex-labor-2026`, `src-census-c30-privsatime-2026`), `corporate_financials` / `structured_financing_deals` (`src-bis-bulletin-143-2026`, `src-fed-fsr-2026-05-leverage`, `src-coreweave-10q-q3-2026`, hyperscaler `10-Q`s).
- New `P4.22` primary cliometric records: Odlyzko (`2010`, `W242582185`), Campbell & Turner (`2012`, *BHR* `86(1)`), David (`1990`, *AER* `80(2)`), SEC `PUHCA 1935` (`49 Stat. 803`), White (`1990`, *JEP* `4(2)`), SEC `WorldCom` `LR-17588`, NHGRI DNA Sequencing Costs, Gaddy et al. (`2017`, *Energy Policy* `102`), OWID Solar PV Prices (`1975–2025`), Ford FY2022 `10-K` (`0000037996-23-000012`), GM FY2024 `10-K` (`0001467858-25-000032`), and Perez (`2002`, `W2120036703`).
- Related dossiers: [gpu-depreciation-and-ai-debt.md](./gpu-depreciation-and-ai-debt.md) · [equity-valuation-cycles-and-investor-patience-2026.md](./equity-valuation-cycles-and-investor-patience-2026.md) · [private-credit-shadow-banking-contagion.md](./private-credit-shadow-banking-contagion.md) · [fred-bls-macro-labor-and-investment-2026.md](./fred-bls-macro-labor-and-investment-2026.md).
