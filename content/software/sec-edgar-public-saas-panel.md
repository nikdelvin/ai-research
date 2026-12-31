# Audited `SEC EDGAR` Public SaaS Financial Panel (`2019–2026+`, `40` Bellwethers)

> **Academic Research & Non-Investment-Advice Notice**: This dossier is strictly reproducible academic economic and accounting research produced from audited `Public-Domain` `SEC EDGAR` XBRL `companyfacts` filings (`10-K`/`20-F`/`10-Q`) and `FRED EXUSEU` H.10 FX rates (`v_saas_market_panel`, `src-p1101-*`). Nothing in this document constitutes financial, trading, or portfolio advice; it contains zero valuation targets, trade calls, or recommendations.

---

## 1. Executive Summary & Headline Findings

Across **`40` stratified public software and SaaS issuers** (`283` audited annual `10-K`/`20-F` rows covering `FY2019–FY2026`, plus `101` standalone `2026` `10-Q` quarterly bridge rows across `34` active US-GAAP filers; **`384` total rows** in `v_saas_market_panel`, **`0` duplicate `(org_id, period, period_kind)` tuples**), audited GAAP financials refute both simplistic "AI killed SaaS gross margins" claims and naive "ZIRP SaaS growth endures indefinitely" baselines:

1. **Sharp Growth Deceleration, Resilient Gross Margins**: Among `b2b_web_saas` issuers, median annual YoY revenue growth fell **`-22.22 pp`** from **`41.42%`** (`IQR 25.45%..57.92%`, `pre_ai`, `n=128`) to **`19.20%`** (`IQR 9.51%..26.07%`, `ai_era`, `n=96`), and **`-25.26 pp`** within the balanced `35`-issuer `FY2021 → FY2025` panel. Yet **median gross margin did NOT collapse** — it rose **`+2.00 pp`** (`74.87% → 76.87%`; balanced `FY2021 → FY2025` median **`+1.09 pp`**, `n=33`; `2026` `10-Q` median **`77.35%`**).
2. **Operating Leverage via S&M Compression, Buffered by Persistent SBC**: Median `b2b_web_saas` sales-and-marketing (`S&M`) intensity fell **`-13.19 pp`** (`48.17% → 34.98%`; balanced `FY2021 → FY2025` median **`-5.37 pp`**), driving median GAAP operating margin up **`+13.28 pp`** (`-14.57% → -1.29%`, crossing positive at **`+0.91%`** in `FY2025` and **`+7.32%`** in `2026` `10-Q`s). Free-cash-flow (`FCF`) margin surged **`+18.72 pp`** (`7.69% → 26.41%`; `ai_era` mean **`22.80%`** incl. Figma's FY2023 merger-breakup fee, **`20.76%`** excl. Figma FY2023). Crucially, **median SBC stayed elevated (`17.37% → 19.85%`, peaking at `25.16%` in `spanning`)**, maintaining a **`+25.10 pp` median `FCF − GAAP OpM` wedge** (`IQR 19.91..34.90 pp`; vs. **`6.16 pp`** on `desktop_creative_os_devtools` controls).
3. **Zero Grand Mean — Severe Cross-Sectional Bifurcation**: Pure `per_seat` models lost Rule-of-40 pass breadth fastest (**`84.4% → 52.6%`**, median YoY **`33.05% → 12.89%`**) while `hybrid_seat_usage` held pass rates flat (**`69.1% → 69.0%`**, YoY **`32.63% → 20.28%`**). Direct GenAI/commoditized substitutes contracted sharply (`Chegg` FY2025 **`-38.97%`**, `2026-Q3` **`-40.23%`**; `C3.ai` FY2026 **`-35.67%`**, OpM **`-199.19%`**), whereas AI-platform/security/commerce leaders expanded (`Palantir` FY2025 **`+56.18%`**, R40 **`103.12`**; `Duolingo` **`+38.71%`**, R40 **`74.34`**; `Shopify` **`+30.14%`**; `Cloudflare` **`+29.85%`**; `CrowdStrike` **`+29.39%`**).
4. **Macro Tightening Confounds Pure-AI Causality**: Real 10-year U.S. Treasury yields (`equity_valuations` `SP500` series) jumped **`+390 bps`** from **`-1.04%` (`2021-12`)** to **`+2.86%` (`2026-12`; `+1.58%` by `2022-12`, `+2.46%` in `2023-10`)**. The single largest annual median `b2b_web_saas` growth drop occurred immediately in **`FY2023` (`36.30% → 23.89%`, `-12.41 pp`)**, prior to widespread enterprise AI-agent deployment.

---

## 2. Stratified Panel Design (`40` Issuers Across `5` Strata) & Anti-Survivorship Controls

Hyperscalers (`Microsoft`, `Alphabet`, `Amazon`, `Oracle`, `Meta`) are intentionally excluded to avoid duplicating `P4.12` `companyfacts` URLs and confounding pure-play software economics with physical AI-data-center CapEx. All `15/15` roadmap-named bellwethers (`CRM`, `ADBE`, `WDAY`, `NOW`, `TEAM`, `HUBS`, `SNOW`, `DDOG`, `SHOP`, `ZM`, `DOCU`, `ASAN`, `GTLB`, `DUOL`, `CHGG`) are included alongside **`5` acquired/taken-private/deregistered exits** (`4` pre-specified Stratum 5 controls plus **`Confluent`**, acquired by IBM on March 17, 2026 per SEC Form `8-K`, `25-NSE`, and `15-12G`):

| Stratum | Count | `segment` | Issuers (`ticker`) |
| :--- | ---: | :--- | :--- |
| 1. Core Enterprise Systems-of-Record & Platform | `9` | `b2b_web_saas` | `CRM`, `NOW`, `WDAY`, `INTU`, `SAP` (`20-F` `EUR`), `HUBS`, `TEAM`, `VEEV`, `PLTR` |
| 2. Cloud Infra, Consumption, Observability & Security | `10` | `b2b_web_saas` | `SNOW`, `DDOG`, `NET`, `MDB`, `TWLO`, `ESTC`, `OKTA`, `CRWD`, `ZS`, `CFLT`* |
| 3. Per-Seat Workflow, Collaboration, Commerce, DevOps & EdTech | `13` | `b2b_web_saas` | `SHOP`, `ZM`, `DOCU`, `ASAN`, `GTLB`, `DUOL`, `CHGG`, `DBX`, `BOX`, `FRSH`, `ZI`, `AI`, `FIG` |
| 4. Desktop-to-Cloud Creative, CAD, Game Engine & EDA Controls | `4` | `desktop_creative_os_devtools` | `ADBE`, `ADSK`, `U`, `SNPS` |
| 5. Anti-Survivorship Exited / Acquired / Take-Private Controls | `4` | `b2b_web_saas` | `HCP` (IBM Feb 2025), `SPLK` (Cisco Mar 2024), `NEWR` (Nov 2023), `ZEN` (Nov 2022) |

*\*Note: `Confluent` (`CFLT`) was originally sampled in Stratum 2 and ceased standalone `10-Q` filings after closing its merger with IBM on March 17, 2026; `v_saas_market_panel.is_exited_control_flag = 1` therefore marks all `5` verified exits (`hashicorp`, `splunk`, `new-relic`, `zendesk`, `confluent`).*

---

## 3. Pre-AI vs. Spanning vs. AI-Era Stratified Distributions (`v_saas_market_panel`)

Fiscal-window `era_class` is anchored to `2023-01-01` (`period_end_date < '2023-01-01'` = `pre_ai`; `period_start_date >= '2023-01-01'` = `ai_era`; else `spanning`) so non-December `FY2023` years (e.g., Feb 2022–Jan 2023) do not contaminate `ai_era`. **No pooled cross-issuer grand mean is computed.**

### 3.1 Annual Medians `[IQR]` by `segment × era_class`

| `segment` | `era_class` | `n` (Orgs) | YoY Growth % | Gross Margin % | S&M % Rev | R&D % Rev | GAAP OpM % | FCF Margin % | SBC % Rev | `FCF − OpM` Wedge (pp) | Rule-of-40 | R40 `>= 40` % |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `b2b_web_saas` | `pre_ai` | `136` (`35`) | `41.42` `[25.45..57.92]` | `74.87` `[70.84..78.97]` | `48.17` `[28.56..57.40]` | `27.20` `[22.37..38.36]` | `-14.57` `[-35.45..1.87]` | `7.69` `[-9.22..21.57]` | `17.37` `[11.74..23.12]` | `24.91` `[15.48..33.33]` | `49.56` `[33.82..65.72]` | `72.5%` |
| `b2b_web_saas` | `spanning` | `20` (`20`) | `25.04` `[16.44..46.95]` | `73.94` `[72.25..77.67]` | `45.74` `[33.45..57.37]` | `29.53` `[21.69..36.80]` | `-12.14` `[-43.70..-3.50]` | `17.06` `[-1.57..23.83]` | `25.16` `[18.73..29.71]` | `25.84` `[21.42..39.09]` | `42.89` `[30.56..48.28]` | `57.9%` |
| `b2b_web_saas` | `ai_era` | `97` (`33`) | `19.20` `[9.51..26.07]` | `76.87` `[72.95..81.36]` | `34.98` `[26.48..46.11]` | `26.61` `[20.65..34.63]` | `-1.29` `[-14.55..12.11]` | `26.41` `[13.26..31.09]` | `19.85` `[14.72..24.52]` | `25.10` `[19.91..34.90]` | `42.03` `[34.69..48.94]` | `60.0%` |
| `desktop_creative_os_devtools` | `pre_ai` | `16` (`4`) | `19.21` `[11.54..25.26]` | `82.78` `[77.69..88.18]` | `28.63` `[18.83..35.80]` | `31.02` `[17.28..35.79]` | `16.04` `[-27.81..24.89]` | `33.45` `[-2.62..36.05]` | `8.96` `[6.77..11.07]` | `11.66` `[6.84..19.54]` | `45.93` `[29.96..53.55]` | `56.3%` |
| `desktop_creative_os_devtools` | `spanning` | `3` (`3`) | `14.11` | `87.87` | `27.57` | `24.36` | `23.94` | `35.77` | `10.59` | `4.52` | `46.01` | `100.0%` |
| `desktop_creative_os_devtools` | `ai_era` | `11` (`4`) | `11.53` `[9.83..15.22]` | `79.68` `[73.48..89.27]` | `32.62` `[15.98..33.16]` | `29.09` `[22.80..35.15]` | `20.52` `[-25.90..22.08]` | `23.32` `[19.13..31.06]` | `11.30` `[9.67..12.79]` | `6.16` `[3.48..20.55]` | `37.09` `[33.15..50.96]` | `45.5%` |

### 3.2 Annual Medians by `pricing_model_type × era_class` & Year-by-Year `b2b_web_saas`

| `pricing_model_type` | Era | `n` (Orgs) | YoY % | GM % | S&M % | R&D % | OpM % | FCF % | SBC % | R40 | R40 `>= 40` % |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `per_seat` | `pre_ai` → `ai_era` | `54`→`42` (`14`) | `33.05 → 12.89` | `77.50 → 79.08` | `33.22 → 32.78` | `26.51 → 26.86` | `-4.00 → +5.01` | `18.28 → 29.07` | `16.76 → 18.31` | `56.25 → 41.82` | `84.4% → 52.6%` |
| `hybrid_seat_usage` | `pre_ai` → `ai_era` | `58`→`42` (`15`) | `32.63 → 20.28` | `77.65 → 77.53` | `44.55 → 37.13` | `24.05 → 23.40` | `-5.85 → +4.14` | `13.35 → 22.74` | `12.32 → 17.69` | `46.70 → 42.29` | `69.1% → 69.0%` |
| `usage_consumption` | `pre_ai` → `ai_era` | `36`→`21` (`9→7`) | `55.30 → 22.79` | `71.30 → 71.75` | `54.10 → 44.03` | `35.41 → 42.05` | `-34.06 → -13.89` | `-7.85 → +14.56` | `20.68 → 24.62` | `46.62 → 35.22` | `59.4% → 38.9%` |
| `outcome_based` (`PLTR` only) | `pre_ai` → `ai_era` | `4`→`3` (`1`) | `32.91 → 28.79` | `72.86 → 80.62` | `50.24 → 30.98` | `33.14 → 17.72` | `-52.14 → +10.83` | `-7.18 → +39.83` | `41.53 → 21.39` | `26.07 → 68.62` | `25.0% → 100.0%` |

Year-by-year `b2b_web_saas` medians (`FY2019–FY2026` annual + `2026` standalone `10-Q` bridge):
- `FY2019` (`n=32`): YoY `36.35%`, GM `73.29%`, S&M `50.90%`, R&D `26.73%`, OpM `-15.17%`, FCF `6.59%`, SBC `14.25%`, R40 `47.93`.
- `FY2020` (`n=35`): YoY `45.81%`, GM `75.24%`, S&M `51.20%`, R&D `27.72%`, OpM `-15.14%`, FCF `5.86%`, SBC `17.34%`, R40 `50.30`.
- `FY2021` (`n=35`): YoY `42.48%`, GM `74.95%`, S&M `45.52%`, R&D `26.71%`, OpM `-12.45%`, FCF `12.66%`, SBC `17.12%`, R40 `55.11`.
- `FY2022` (`n=34`): YoY `36.30%`, GM `74.27%`, S&M `43.61%`, R&D `27.71%`, OpM `-12.25%`, FCF `11.33%`, SBC `20.23%`, R40 `45.72`.
- `FY2023` (`n=35`): YoY **`23.89%`** (`-12.41 pp`), GM `74.95%`, S&M `40.35%`, R&D `27.62%`, OpM `-9.45%`, FCF `20.14%`, SBC `21.13%`, R40 `42.33`.
- `FY2024` (`n=33`): YoY `21.07%`, GM `76.19%`, S&M `36.94%`, R&D `26.98%`, OpM `-1.20%`, FCF `25.08%`, SBC `21.23%`, R40 `41.82`.
- `FY2025` (`n=32`): YoY `18.11%`, GM `76.60%`, S&M `34.92%`, R&D `24.98%`, OpM **`+0.91%`**, FCF **`27.68%`**, SBC `18.97%`, R40 `42.06`.
- `FY2026` (`n=17`, Jan–Jul FYEs): YoY `13.90%`, GM `77.02%`, S&M `37.39%`, R&D `26.95%`, OpM `+0.16%`, FCF `26.33%`, SBC `19.85%`, R40 `43.49`.
- `2026 10-Q` Bridge (`b2b_web_saas`, `n=89`, `30` orgs): YoY `17.53%`, GM `77.35%`, S&M `33.38%`, R&D `23.88%`, OpM **`+7.32%`**, FCF `23.43%`, SBC `15.80%`, R40 `43.73`.
- `2026 10-Q` Bridge (`desktop_creative_os_devtools`, `n=12`, `4` orgs): YoY `17.63%`, GM `85.32%`, S&M `26.87%`, R&D `26.08%`, OpM `20.85%`, FCF `32.97%`, SBC `9.17%`, R40 `59.26`.

---

## 4. Divergent Trajectories & Independent Triangulation

- **AI-Era Accelerators / Platform Winners**: `Palantir` (`FY2025` `$4,475.45M`, YoY **`+56.18%`**, OpM `31.59%`, FCF `46.94%`, R40 `103.12`; `2026-Q3` YoY `+95.87%`), `Duolingo` (`FY2025` `$1,037.59M`, YoY **`+38.71%`**, FCF `35.63%`, R40 `74.34`), `Shopify` (`FY2025` `$11,556.00M`, YoY **`+30.14%`**, SBC `3.89%`), `Cloudflare` (`FY2025` `$2,167.94M`, YoY **`+29.85%`**), `CrowdStrike` (`FY2026` `$4,812.01M`, YoY `+21.71%`, FCF `27.23%`), `Datadog` (`FY2025` `$3,427.16M`, YoY `+27.68%`, `2026-Q3` `+35.16%`), `Figma` (`FY2025` `$1,055.79M`, YoY `+40.96%`, SBC `129.21%` post-IPO RSU vesting).
- **Regulated & Core System-of-Record Moats**: `ServiceNow` (`FY2025` `$13,278.00M`, YoY `+20.88%`, FCF `34.46%`), `SAP` (`FY2025` `$41,581.92M`, YoY `+7.68%`, OpM `26.13%`, SBC `4.61%`), `Veeva` (`FY2026` `$3,195.31M`, YoY `+16.34%`, OpM `28.68%`), `Intuit` (`FY2026` `$21,448.00M`, YoY `+13.90%`, OpM `27.43%`, FCF `40.39%`), `Salesforce` (`FY2026` `$41,525.00M`, YoY `+9.58%`, OpM `20.06%`, FCF `34.68%`), `Workday` (`FY2026` `$9,552.00M`, YoY `+13.09%`, FCF `29.07%`).
- **Contracting / Commoditized / Mature Seat Cases**: `Chegg` (`FY2025` `$376.91M`, YoY **`-38.97%`**, OpM `-31.00%`, FCF `-3.35%`; `2026-Q3` YoY **`-40.23%`**), `C3.ai` (`FY2026` `$250.27M`, YoY **`-35.67%`**, GM `30.92%`, OpM `-199.19%`, SBC `105.37%`), `Dropbox` (`FY2025` `$2,521.00M`, YoY `-1.07%`, FCF `36.92%`), `ZoomInfo` (`FY2025` `$1,249.50M`, YoY `+2.90%`, `2026-Q3` `-2.89%`), `Zoom` (`FY2026` `$4,868.77M`, YoY `+4.36%`, FCF `39.52%`), `Asana` (`FY2026` `$790.81M`, YoY `+9.25%`, OpM `-24.95%`), `Unity` (`FY2025` `$1,849.65M`, YoY `+2.01%`, OpM `-25.90%`).
- **Exited Anti-Survivorship Controls (`5/40`)**: `HashiCorp` (`FY2024` `$583.14M`, OpM `-43.61%`, IBM Feb 2025), `Splunk` (`FY2023` `$3,653.71M`, Cisco Mar 2024), `New Relic` (`FY2023` `$925.63M`, OpM `-20.01%`, Nov 2023), `Zendesk` (`FY2021` `$1,338.60M`, Nov 2022), `Confluent` (`FY2025` `$1,166.75M`, OpM `-32.58%`, IBM Mar 2026).
- **Independent Triangulation vs. `P10.06` `10-K` Filings**: `Adobe` `FY2025` revenue **`$23,769.00M`** (`OpM 36.63%`, matching `P10.06` `$23,769M` / `$8,706M` OpInc with `0` drift); `Autodesk` `FY2026` revenue **`$7,206.00M`** (`OpM 21.90%`, matching `P10.06` `$7,206M` / `$1,578M` OpInc with `0` drift). `Synopsys` `FY2026` revenue jumped `+38.56%` (`$7,054.18M → $9,773.96M`), reflecting M&A consolidation rather than purely organic seat demand.

---

## 5. Honest Missingness, XBRL Tag-Switch Ledger & Schema Deviations

| Anomaly / Quirk | Affected Rows | Handling & Audit Rule |
| :--- | :--- | :--- |
| `Workday` & `Intuit` missing consolidated `GrossProfit`/COGS | `16` annual + `6` quarterly | Left honestly **`null`** (never imputed via residual expense subtraction). |
| Missing standalone PP&E CapEx (`veeva`, `twilio`, `workday`, `box-inc`) | `15` annual + `6` quarterly | `fcf_margin_pct` & `rule_of_40_pct` left honestly **`null`** (`9` annual `yoy_growth_pct` also `null` for IPO base years). |
| **`Adobe` R&D tag** (`ResearchAndDevelopmentExpenseSoftwareExcludingAcquiredInProcessCost`) | `7` annual + `3` quarterly (`10` total) | Caught during live Stage 3 inspection; added to `RD_US_GAAP`, yielding **`0` `null` R&D rows panel-wide** (`FY2025` R&D `18.07%`). |
| **`Figma` `FY2023` FCF `+206.70%`** (`OCF $1,047M`, `CapEx $4M`, `Rev $504.87M`) | `1` annual (`saas-sec-figma-2023`) | Verified per `FIG` FY2025 `10-K`: reflects one-time Adobe abandoned-merger termination fee. **Schema deviation**: widened `SaasMarketPanelSchema.fcf_margin_pct` upper bound from `100` to `300` rather than censoring audited GAAP data. |
| **`SAP` IFRS `EUR` + specialized CapEx tag** | `7` annual (`20-F`) | All ratios computed in native `EUR` BEFORE `FRED EXUSEU` USD translation (`÷ eurPerUsd`); uses `PurchaseOfPropertyPlantAndEquipmentIntangibleAssetsOtherThanGoodwillInvestmentPropertyAndOtherNoncurrentAssets` (`FY2025`: `OCF €9,156M − CapEx €739M = €8,417M`). |
| Multi-tag revenue switches (`SHOP`, `CHGG`, `CRWD`, `ADBE`, `TEAM`) | `5` issuers | Per-period `us-gaap` → `ifrs-full` fallback bridges `SHOP` (`Excluding→Revenues`), `CHGG` (`Including→Excluding`), `CRWD` (`Including`), `ADBE` (`Revenues`), and `TEAM` (`ifrs-full 2019–2020 → us-gaap 2021–2026`). |
| Non-regression & `P11.02` contract | All `384` `saas-sec-*` rows | `net_dollar_retention_pct`, `cac_payback_months`, and `ev_ntm_revenue_multiple` stay strictly **`null`** on `saas-sec-*` rows; completed in `P11.02` via `295` append-only `saas-bench-*` rows ([`v_saas_benchmarks_and_pivots`](./saas-retention-valuation-and-pricing-pivots.md)). |

---

## 6. Steelmanned Counter-Evidence & Bidirectional Falsification Criteria

1. **ZIRP Normalization & Interest-Rate Macro Confounder**: Real 10Y Treasury yields jumped `+390 bps` (`-1.04%` `2021-12` → `+2.86%` `2026-12`), tightening enterprise IT budgets across `2022–2023` — matching the exact **`-12.41 pp` `FY2023` median YoY cliff** *before* enterprise AI-agent deployment scaled. A substantial share of the `2021 → 2025` slowdown is macro/base-rate normalization plus law-of-large-numbers scale maturation rather than AI substitution.
2. **Gross-Margin Masking Risk**: Flat-to-rising median gross margins (`74.87% → 76.87%`) may reflect cloud-hosting optimization and mix shift toward high-margin legacy seats rather than low AI inference costs; vendor R&D/GPU-capex commitments or third-party API costs could compress marginal margins as agent adoption rises from `<10%` to `>50%` of active workloads.
3. **SBC Illusion in FCF Margins**: Headline FCF margins (`26.41%` median `ai_era`) look dramatically stronger than GAAP operating margins (`-1.29%`) primarily because **`19.85%` median SBC** is added back in operating cash flow while diluting shareholders — meaning "operating leverage" is partly cash-conversion optics rather than economic GAAP profitability.
4. **Regulated System-of-Record Resilience**: Durable growth at `ServiceNow`, `Veeva`, `Intuit`, `CrowdStrike`, `SAP`, and `Palantir` shows that compliance, auditability, liability transfer, and proprietary data gravity buffer enterprise incumbents against thin-wrapper code commoditization (matching `Paper X` Finding `#110`).

### Bidirectional Falsification Triggers (`2027–2031`)
- **Confirms Structural AI "SaaS Apocalypse"**: Balanced `b2b_web_saas` median annual YoY falls `< 8%` *while* real 10Y yields fall `< 1.0%`, gross margins compress `>= 5 pp` under inference COGS, and `>= 30%` of Stratum 1–3 `per_seat` vendors record negative real revenue growth.
- **Falsifies Structural AI "SaaS Apocalypse"**: Balanced `b2b_web_saas` median YoY re-accelerates `>= 22%` with `>= 75%` median gross margins, GAAP operating margins `>= +10%`, and `SBC <= 12%` of revenue via hybrid/outcome pricing expansion.

---

## 7. Post-Convergence (`W1–W3`) Provenance & Cross-Links

- **Wave 2 Local Digest Parity**: All **`41 / 41`** `src-p1101-*` sources carry verified `structured_digest_only` local digests under `content/sources/digests/p1101-*.md` (`4,177 / 4,177 = 100.0%` global local `.md`).
- **Waves 1 & 3 Cross-Ring Synthesis**: Canonical `orgs` reached **`586`** (`+11` W1 Ring 2D stewards), `milestones` reached **`163`** (`16` Ring 2D + `16` Ring 2C), Finding `#111` is graph-linked, and both Ring `2C→2D` mechanisms in `data/synthesis/mechanisms.yaml` were promoted to **`empirically_observed`** in Wave 3 (`36` sources each).
- **Navigation**: [Rings 2C–2D Master Index](./README.md) · [Public SaaS Panel (`46/46`) & Post-AI Archetypes (`9/9`) Catalog](./saas-panel-and-archetypes-catalog.md) · [P11.02 Retention, Valuation & Pivots](./saas-retention-valuation-and-pricing-pivots.md) · [P11.08 Equilibrium & Strategy](./post-ai-software-equilibrium-and-strategy.md)
