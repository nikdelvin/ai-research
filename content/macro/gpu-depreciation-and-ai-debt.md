# GPU Depreciation Trap, Re-Consolidated Off-Balance-Sheet Leverage, Private-Credit Contagion & Investor Patience (`P4.21`)

> **Ring 2 Capstone Synthesis (`[THEORY]`)** · **Date**: `2026-12-26` · **Canonical Engine**: `bun run macro-audit [--json]` (`packages/cli/src/macro-debt-analysis.ts`) · **SQLite View**: `v_macro_debt_reconsolidation` (#42 of 42 SQL views / 43 JSON exports) · **Evidence Tier**: `E1_DISCLOSED_EXACT` balance sheets & market feeds + `E5_STRUCTURAL_ESTIMATE` sensitivity envelopes (`historical-bubbles.yaml` reserved for `P4.22`; `forecasts.jsonl` kept at `0` rows for `P4.32`).
>
> **ACADEMIC NON-INVESTMENT-ADVICE NOTICE**: This dossier constitutes strictly academic economic research anchored in audited public filings (`SEC EDGAR`, `FRED`, `Shiller`, `BIS`, `Federal Reserve`, `Epoch AI`). Nothing herein is investment advice, a credit rating, or a trading recommendation.
>
> **Companion Audited Dossiers**: [Epoch Data Centers (`P4.03`)](./epoch-frontier-datacenters-2026.md) · [Epoch Chip Sales (`P4.04`)](./epoch-ai-chip-sales-2026.md) · [SEC EDGAR Financials (`P4.12`)](./sec-edgar-ai-capex-debt-concentration-2026.md) · [Equity Cycles & Patience (`P4.13`)](./equity-valuation-cycles-and-investor-patience-2026.md) · [Forensic SPVs & Loops (`P4.14`)](./forensic-spvs-circular-financing-concentration.md) · [GPU Spot Depreciation (`P4.15`)](./gpu-spot-depreciation-empirical.md) · [Private-Credit Contagion (`P4.16`)](./private-credit-shadow-banking-contagion.md) · [Governance & SBC (`P4.17`)](./governance-acquihires-sbc-insiders.md) · [FRED/BLS Macro-Labor (`P4.20`)](./fred-bls-macro-labor-and-investment-2026.md)

---

## 1. Executive Summary & `SPEC.md` §8.5 Two-Way Scorecard

Reconciling all eight prerequisite Ring 2 datasets (`P4.04`, `P4.12`–`P4.17`, `P4.20`) inside `bun run macro-audit` and SQLite view #42 `v_macro_debt_reconsolidation` establishes a sharply **bifurcated financial-physical AI build-out** as of December 2026. Five U.S. hyperscalers (`Alphabet`, `Amazon`, `Meta`, `Microsoft`, `Oracle`) generate **`$728.097B` in True-TTM operating cash flow (`OCF`)** and **`$712.130B` in TTM EBITDA**, yet **`$709.807B` in True-TTM CapEx** (latest-Q annualized **`$930.992B`**) compresses True-TTM free cash flow (`FCF`) to **`+$18.290B`** (**`-$76.289B`** SBC-adjusted on `$94.579B` TTM SBC; latest-Q annualized **`-$203.376B`**). Simultaneously, off-balance-sheet leases and non-overlapping VIE/RVG obligations lift 5-hyperscaler leverage from **`0.79×` (Tier 1 financial debt) → `1.24×` (Tier 2 on-BS) → `2.60×` (Tier 3 PV70 reconsolidated) → `3.14×` (Tier 4 nominal undiscounted)**, while `CoreWeave` carries **`$46.873B`** of standalone debt against a **`$10.974B` `2027` maturity wall**.

Yet the data falsifies both caricatures. Neither Year-4 e-waste GPU panic (`6.5`-yr `A100` fleets still earn `$1.29–$1.72/hr`) nor an imminent 2008-style G-SIB panic (`HY OAS 355 bps`, `IG OAS 96 bps`, `BAA10Y 158 bps`) holds today. Instead, equity markets show **early Investor Patience fatigue without public credit-market stress**: across `n=22` HTML-verified SEC `8-K`/`6-K` guidance events, `2026` CapEx raises (`n=7`) averaged **`-2.10%` 1d / `-5.28%` 5d** vs. **`+5.88%` 1d / `+10.99%` 5d** for maintained budgets (`n=3`, exact 5d permutation `p = 0.0083`, Mann-Whitney U `p = 0.0167`, subject to `n=3` small-sample & `META 12/19` concentration caveats).

| `SPEC.md` §8.5 Dimension | Current Signal State | Live SQLite / `macro-audit` Evidence (`2026-12`) |
| :--- | :---: | :--- |
| **AI Unit Revenue vs. Depreciation** | Reset Warning | True TTM CapEx `$709.807B` (`3.77×` TTM D&A `$188.466B`; Q-ann `$930.992B` = `4.36×` Q-ann D&A `$213.304B` / `4.94×` TTM D&A). Sustaining `$709.81B–$930.99B/yr` demands `$1,014.0B–$1,862.0B/yr` incremental end-user AI revenue at `50%–70%` gross margins (`E5`). |
| **Balance-Sheet & Credit Markets** | Mixed / Bifurcated | 5-hyperscaler leverage steps `0.79× → 1.24× → 2.60× (PV70) → 3.14× (nominal)`; `ORCL 9.88× PV70`; `NVDA 0.13× → 1.19×` w/ backstops; `BIS 143` `$1.174T → ~$1.5T` AI debt (`94×` NAIC/Solvency II wedge) — yet public `HY OAS = 355 bps`, `IG OAS = 96 bps`. |
| **GPU Spot Yield vs. Useful Life** | Mixed / Bifurcated | `A100` (`6.5 yr`) holds `$1.29–$1.72/hr` (`$11.85k–$13.35k` resale), refuting Year-4 zero-salvage panic, while `AWS p5 -44%`, `AMZN 6→5 yr` (`+$1.4B/yr` D&A), and `CoreWeave -63.6%..-71.3%` OD→spot cliffs expose `12%–15%` WACC neoclouds. |
| **Equity Valuation & Investor Patience** | Reset Warning | `Shiller CAPE 38.33` (`41.09` `2026-08` peak), `TR CAPE 40.78`, `ECY 0.96%` (`DFII10 2.86%`), top-10 S&P 500 `38.28%–40.56%`; `2026` raised vs. maintained spread `-7.98 pp` 1d / `-16.27 pp` 5d (`p_5d = 0.0083`), while `META` drives `12/19` raises. |
| **Macro CapEx & Physical Pipeline** | Reset Warning / Physical Cap | `2026-Q3` BEA `B935` `1.552%` GDP, `B935+C30 DC` `1.822%`, broad `A679 ICT` `5.382%` (`+0.921 pp` above `2000-Q4` `4.461%`); `101` Epoch campuses scale `21.248 → 54.465 GW` (`+33.217 GW`, `$624.62B → $1,574.24B`). |

---

## 2. 4-Tier Re-Consolidated Adjusted Leverage & True-TTM Cash-Flow Inversion

### 2.1 Accounting Invariants (`v_macro_debt_reconsolidation`)

Two structural traps distort naive hyperscaler ratios and are eliminated mechanically inside `v_macro_debt_reconsolidation`:

1. **Missing-`Q4` `10-Q` TTM Trap**: `corporate_financials` stores annual `10-K`/`20-F` rows and standalone `Q1`–`Q3` `10-Q` rows (never fabricating standalone `Q4` rows). Summing the last four quarterly rows omits `Q4` and drops `~25%` of revenue and CapEx. Every TTM flow below is computed via the exact accounting identity **`latest_FY - SUM(matching_prior_FY_quarters) + SUM(post_FY_quarters)`** ordered strictly by `period_end_date DESC` (reconciling `ttm_revenue_usd_b` within `$0.002B` of `v_investor_patience_thermometer` across all 6 U.S. issuers).
2. **Zero Meta/Alphabet VIE Double-Count**: Meta's `$45.196B` (`Beignet $31.815B` + `Sopaipilla $13.381B`) and Alphabet's `$31.900B` unconsolidated VIE/RVG exposures already sit inside `corporate_financials.unconsolidated_vie_rvg_exposure_usd_b` (`$77.096B` combined). `structured_financing_deals` non-overlapping off-BS backstops are added **only to `NVIDIA` (`+$178.000B`)**, while `AMZN` (`$15.000B`) and `MSFT` (`$1.000B`) undrawn lab equity NPAs appear in a separate memo column. Exact pool check: **`$178.000B + $45.196B + $31.900B + $15.000B + $1.000B = $271.096B`** (`exactMatch: true` vs. `v_structured_financing_audit`).

### 2.2 Per-Issuer & 5-Hyperscaler Re-Consolidated Leverage Ladder

*All dollar figures in USD billions (`$B`). `PV70` discounts undiscounted `1–30 yr` uncommenced ASC 842 leases at `70%` (`PV50` and `PV85` brackets shown in `× EBITDA`).*

| Issuer (`Latest / Base`) | TTM Rev | TTM CapEx | TTM OCF | TTM FCF | TTM D&A | TTM SBC | TTM EBITDA | T1 Debt (`×`) | T2 On-BS (`×`) | Uncomm. Leases | VIE / RVG | T3 PV70 (`×` [50/85]) | T4 Nominal (`×`) | Backstops / Memo |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | :--- |
| **`oracle`** (`Q2-FY27 / FY26`) | `$77.807` | `$94.452` | `$51.281` | `-$43.171` | `$13.153` | `$4.798` | `$37.649` | `$134.851` (`3.58×`) | `$187.854` (`4.99×`) | `$263.000` | `$0.000` | `$371.954` (`9.88×` [`8.48`/`10.93`]) | `$450.854` (`11.98×`) | `$0` / `$0` |
| **`meta-ai`** (`Q3-FY26 / FY25`) | `$241.607` | `$104.438` | `$133.087` | `$28.649` | `$24.920` | `$26.943` | `$104.300` | `$83.669` (`0.80×`) | `$114.842` (`1.10×`) | `$355.730` | `$45.196` | `$409.049` (`3.92×` [`3.24`/`4.43`]) | `$515.768` (`4.95×`) | `$0` / `$0` |
| **`amazon`** (`Q3-FY26 / FY25`) | `$797.455` | `$215.192` | `$168.300` | `-$46.892` | `$79.353` | `$19.873` | `$183.719` | `$180.332` (`0.98×`) | `$295.115` (`1.61×`) | `$164.922` | `$0.000` | `$410.560` (`2.23×` [`2.06`/`2.37`]) | `$460.037` (`2.50×`) | `$0` / `$15.0` NPA |
| **`microsoft`** (`Q1-FY27 / FY26`) | `$346.445` | `$135.921` | `$195.878` | `$59.957` | `$42.500` | `$12.556` | `$201.491` | `$35.481` (`0.18×`) | `$133.931` (`0.66×`) | `$364.600` | `$0.000` | `$389.151` (`1.93×` [`1.57`/`2.20`]) | `$498.531` (`2.47×`) | `$0` / `$1.0` NPA |
| **`alphabet`** (`Q3-FY26 / FY25`) | `$471.097` | `$159.804` | `$179.551` | `$19.747` | `$28.540` | `$30.409` | `$184.971` | `$126.118` (`0.68×`) | `$150.331` (`0.81×`) | `$130.500` | `$31.900` | `$273.581` (`1.48×` [`1.34`/`1.58`]) | `$312.731` (`1.69×`) | `$0` / `$0` |
| **5-Hyperscaler Total** | **`$1,934.411`** | **`$709.807`** | **`$728.097`** | **`+$18.290`** | **`$188.466`** | **`$94.579`** | **`$712.130`** | **`$560.451` (`0.79×`)** | **`$882.073` (`1.24×`)** | **`$1,278.752`** | **`$77.096`** | **`$1,854.295` (`2.60×` [`2.24`/`2.87`])** | **`$2,237.921` (`3.14×`)** | **`$16.0` memo** |
| **`nvidia`** (`Q3-FY27 / FY26`) | `$361.807` | `$10.140` | `$158.863` | `$148.723` | `$4.190` | `$7.675` | `$243.280` | `$32.371` (`0.13×`) | `$38.713` (`0.16×`) | `$74.000` | `$0.000` | `$90.513` (`0.37×` [`0.31`/`0.42`]) | `$112.713` (`0.46×`) | **`+$178.0` (`1.19×` = `$290.713B`)** |
| **`tsmc`** (`FY2025`) | `$121.423` | `$40.561` | `$72.521` | `$31.960` | `$21.935` | `$0.040` | `$83.653` | `$32.929` (`0.39×`) | `$34.058` (`0.41×`) | `$0.000` | `$0.000` | `$34.058` (`0.41×`) | `$34.058` (`0.41×`) | `$0` / `$0` |
| **`asml`** (`FY2025`) | `$36.912` | `$1.778` | `$14.303` | `$12.525` | `$1.159` | `$0.229` | `$13.929` | `$4.961` (`0.36×`) | `$4.980` (`0.36×`) | `$0.000` | `$0.000` | `$4.980` (`0.36×`) | `$4.980` (`0.36×`) | `$0` / `$0` |

*Standalone Neocloud Benchmark (`CoreWeave`, Q3 2026 `10-Q`)*: **`$46.873B`** total debt (`$41.600B` recourse DDTL/OEM + `$5.273B` non-recourse DDTL4), **`$10.974B` `2027` maturity wall**, and **`$1.9B`** deferred revenue reclassified as cancellable customer liabilities — demonstrating an order-of-magnitude higher refinancing sensitivity than investment-grade hyperscalers. Note also the hyperscaler cash-flow cliff: True-TTM CapEx/D&A stands at **`3.77×`** (`$709.807B / $188.466B`), SBC-adjusted True-TTM FCF is already **`-$76.289B`**, and latest standalone quarters annualize to **`$930.992B` CapEx**, **`$213.304B` D&A (`4.36×`)**, and **`-$203.376B` FCF**.

---

## 3. Dual-Level GPU Depreciation Trap: Micro Spot CRF/WACC vs. Macro Breakeven

### 3.1 Micro Unit-Level Lifecycle & WACC-Bifurcation (`v_gpu_spot_depreciation`)

Using `P4.15`'s standardized unit-economics baseline (`75%` utilization = `6,570 hr/yr`, `$0.10/kWh`, `$0.30/gpu-hr` colocation, `1.40×` system CapEx over die cost), `macro-audit` computes the exact closed-form Capital Recovery Factor **`CRF(r, N) = r(1+r)^N / ((1+r)^N - 1)`**, NPV, and discounted payback across `N ∈ {3, 4, 5, 5.5, 6} yr`, `WACC ∈ {7%, 12%, 15%}`, and annual spot price decay `g ∈ {0%, -20%, -35%}`:

| GPU (`Silicon Data` `2026-12-25`) | `$/hr` (`$/H100e`) | System CapEx | Annual Gross | Annual OpEx | Net Cash | Simple Payback | `CRF` (`7%`, `6y`) | `NPV` (`7%`/`6y`/`0%`) | `NPV` (`12%`/`5y`/`-20%`) | `PB` (`12%`/`5y`/`-20%`) | `NPV` (`15%`/`4y`/`-35%`) |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **`A100`** (`blended`) | `$1.72` (`$5.455`) | `$16,800` | `$11,300` | `$2,234` | `$9,066` | `1.85 yr` | `$3,525` | `+$26,413` | `+$3,894` | `2.92 yr` | **`-$2,885`** |
| **`A100`** (`neocloud`) | `$1.29` (`$4.091`) | `$16,800` | `$8,475` | `$2,234` | `$6,241` | `2.69 yr` | `$3,525` | `+$12,948` | **`-$3,293`** | `never` | **`-$7,958`** |
| **`H100`** (`blended`) | `$3.12` (`$3.120`) | `$35,000` | `$20,498` | `$2,431` | `$18,067` | `1.94 yr` | `$7,343` | `+$51,117` | `+$8,383` | `3.02 yr` | **`-$5,129`** |
| **`H100`** (`neocloud`) | `$2.53` (`$2.530`) | `$35,000` | `$16,622` | `$2,431` | `$14,191` | `2.47 yr` | `$7,343` | `+$32,642` | **`-$1,478`** | `never` | **`-$12,089`** |
| **`H200`** (`blended`) | `$3.70` (`$3.700`) | `$35,000` | `$24,309` | `$2,431` | `$21,878` | `1.60 yr` | `$7,343` | `+$69,282` | `+$18,078` | `2.20 yr` | `+$1,716` |
| **`H200`** (`neocloud`) | `$3.10` (`$3.100`) | `$35,000` | `$20,367` | `$2,431` | `$17,936` | `1.95 yr` | `$7,343` | `+$50,493` | `+$8,050` | `3.08 yr` | **`-$5,364`** |
| **`B200`** (`blended`) | `$7.34` (`$2.905`) | `$51,800` | `$48,224` | `$2,759` | `$45,465` | `1.14 yr` | `$10,867` | `+$164,911` | `+$60,934` | `1.39 yr` | `+$26,927` |
| **`B200`** (`neocloud`) | `$5.45` (`$2.157`) | `$51,800` | `$35,807` | `$2,759` | `$33,048` | `1.57 yr` | `$10,867` | `+$105,725` | `+$29,346` | `2.12 yr` | `+$4,628` |
| **`B300`** (`blended`) | `$8.46` (`$3.349`) | `$60,200` | `$55,582` | `$2,891` | `$52,691` | `1.14 yr` | `$12,630` | `+$190,954` | `+$70,777` | `1.40 yr` | `+$31,365` |
| **`B300`** (`neocloud`) | `$6.95` (`$2.751`) | `$60,200` | `$45,662` | `$2,891` | `$42,771` | `1.41 yr` | `$12,630` | `+$143,670` | `+$45,541` | `1.82 yr` | `+$13,550` |
| **`MI300X`** (`blended`) | `$3.14` (`$2.376`) | `$17,500` | `$20,630` | `$2,464` | `$18,166` | `0.96 yr` | `$3,671` | `+$69,089` | `+$26,100` | `1.11 yr` | `+$12,514` |
| **`MI300X`** (`neocloud`) | `$2.12` (`$1.605`) | `$17,500` | `$13,928` | `$2,464` | `$11,464` | `1.53 yr` | `$3,671` | `+$37,144` | `+$9,050` | `2.08 yr` | `+$478` |

The micro table explains the **WACC-and-decay bifurcation**: at a `7%` IG hyperscaler cost of capital with flat prices, every generation clears positive NPV over `6 yr`. At **`12%` neocloud DDTL WACC with `-20%/yr` spot decay** (far milder than AWS's June 2025 `-44%` `p5` H100, `-25%` `p5en`, `-33%` `p4d` cuts or `CoreWeave`'s OD→Spot discounts of **`-67.5%` `A100`, `-65.6%` `H100`, `-63.6%` `H200`, `-65.2%` `B200`, `-71.3%` `B300`**), both **`A100` (`-$3,293`) and `H100` (`-$1,478`) neocloud tiers fail to pay back within 5 years** — even as `AMZN` already reversed AI/ML server lives from `6 → 5 yr` (`+$1.4B/yr` D&A) while `META` sits at `5.5 yr` (`-$2.92B/yr`) and `MSFT`/`GOOGL`/`ORCL`/`CRWV` remain at `6 yr`. Note that `1.40×` die-level CapEx understates liquid-cooled GB200/GB300 rack multipliers.

### 3.2 Macro System-Wide Depreciation Breakeven Envelope (`SPEC.md` §6.5, `E5`)

Unlike `30–50 yr` railroads or dark fiber, hyperscaler CapEx blends short-lived silicon (`50% / 60% / 70%` weight at `6.0 / 4.5 / 3.0 yr`) with longer-lived shells, land, and substations (`50% / 40% / 30%` at `30 / 25 / 20 yr`). Two distinct metrics matter and are never conflated: **1-year vintage incremental D&A** (the annual expense added by *one* year of CapEx) vs. **steady-state replacement D&A** (where equilibrium annual D&A converges to sustained annual CapEx itself):

| Capital Base (`$B`) | Envelope (`Si% / Si-yr / Sh-yr`) | 1-Yr Vintage Incremental D&A | Steady-State Annual D&A | Req. AI Rev (`50%` GM) | Req. AI Rev (`60%` GM) | Req. AI Rev (`70%` GM) | Multiple vs. TTM D&A (`$188.47B`) |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| **`P4.04` Chip-Only Cum. Stock (`2026-Q2`)** `$492.517B` | `low` (`100% / 6.0 / —`) | `$82.09B` | `$82.09B` | `$164.18B` | `$136.82B` | `$117.27B` | `0.44×` |
| **`P4.04` Chip-Only Cum. Stock (`2026-Q2`)** `$492.517B` | `mid` (`100% / 4.5 / —`) | `$109.45B` | `$109.45B` | `$218.90B` | `$182.42B` | `$156.36B` | `0.58×` |
| **`P4.04` Chip-Only Cum. Stock (`2026-Q2`)** `$492.517B` | `high` (`100% / 3.0 / —`) | `$164.17B` | `$164.17B` | `$328.34B` | `$273.62B` | `$234.53B` | `0.87×` |
| **`P4.04` Chip-Only Ann. Flow (`4 × Q2`)** `$324.762B` | `low / mid / high` (`100%`) | `$54.13B / $72.17B / $108.25B` | **`$324.76B`** | `$649.52B` | `$541.27B` | `$463.94B` | `1.72×` |
| **5-Hyperscaler True TTM CapEx** `$709.807B` | `low / mid / high` (`50/60/70%`) | `$70.98B / $106.00B / $176.27B` | **`$709.81B`** | `$1,419.62B` | `$1,183.02B` | `$1,014.01B` | **`3.77×`** |
| **5-Hyperscaler Latest-Q Ann. CapEx** `$930.992B` | `low / mid / high` (`50/60/70%`) | `$93.10B / $139.03B / $231.20B` | **`$930.99B`** | `$1,861.98B` | `$1,551.65B` | `$1,329.99B` | **`4.94×`** (`4.36×` vs Q-ann D&A) |

Every single year of `$709.81B–$930.99B` hyperscaler CapEx adds **`$71B–$231B/yr` of incremental GAAP depreciation**, driving total D&A steeply upward toward steady-state parity (`3.77×–4.94×` today's `$188.466B` True-TTM D&A) — requiring **`$1.01T–$1.86T/yr`** of *incremental net end-user AI revenue* at `50%–70%` gross margins if current spending persists.

---

## 4. Organic vs. Vendor-Cycled AI Revenue (`E1` Pools vs. `E5` Sensitivity)

Exact organic end-user AI revenue shares are **not disclosed in GAAP filings**. We enforce strict `E1` vs. `E5` separation rather than inventing a single headline percentage:

- **Audited `E1` Disclosed Related-Party & Ecosystem Pools** (`structured_financing_deals`):
  - `MSFT ↔ OpenAI`: `$13.0B` facility (`$12.0B` on-BS, `$1.0B` undrawn NPA), **`$10.0B` Q1 FY27 `ASC 850` related-party revenue**, `$7.2B` AR.
  - `AMZN ↔ OpenAI`: `$188.0B` combined (`$50.0B` Series C equity + `$138.0B` multi-year AWS commitment).
  - `AMZN ↔ Anthropic`: `$133.0B` combined (`$18.0B` funded + `$15.0B` undrawn NPA + `>$100B` AWS backlog).
  - `GOOGL ↔ Anthropic`: `$131.3B` (`$121.3B` non-cancelable GCP + `$10.0B` Class N; `$10.0B` residual NPA embedded in Alphabet's `$20.0B` milestone derivative) + `GOOGL ↔ Crux AI` (`$16.8B` backlog).
  - `NVIDIA` ecosystem guarantees: **`$178.0B`** non-overlapping backstops (`$105.0B` SB Energy 4.25 GW Ohio `ASC 815` + `$60.0B` cloud/neocloud backstops + `$13.0B` power guarantees) + **`$2.0B` `CoreWeave` equity** (alongside CoreWeave's `$1.9B` cancellable deferred revenue).
- **`E5_STRUCTURAL_ESTIMATE` Vendor-Cycled Sensitivity** (applied to `NVIDIA` `9M FY27` ann. DC `$362.505B` and `Q3 FY27` ann. DC `$430.440B`, anchored next to `$1,934.41B` 5-hyperscaler TTM rev):
  - **`10%` cycled**: `$36.25B` cycled / **`$326.25B` organic** (`9M` ann.) · `$43.04B` / `$387.40B` (`Q3` ann.).
  - **`20%` cycled**: `$72.50B` cycled / **`$290.00B` organic** (`9M` ann.) · `$86.09B` / `$344.35B` (`Q3` ann.).
  - **`35%` cycled**: `$126.88B` cycled / **`$235.63B` organic** (`9M` ann.) · `$150.65B` / `$279.79B` (`Q3` ann.).
- **Historical `2000` Fraud Controls**: Unlike `Lucent` (`$1.148B`, `SEC AAER 2004-67 / LR-18715`) and `Nortel` (`$1.400B`, `SEC LR-20333`) — which hid vendor-financing side letters and improper bill-and-hold reserves off the books — 2026 AI structures are lawfully **GAAP-disclosed in SEC footnotes**. Their risk is **correlated demand reflexivity** (not accounting concealment).

---

## 5. Private-Credit Contagion & Shadow-Banking Stress (`2001` Core vs. `2008` Tail)

Synthesizing `P4.16` (`12` active credit-channel rows in `v_private_credit_contagion`) with `2026-12` market spreads (`HY OAS 355 bps`, `IG OAS 96 bps`, `BAA10Y 158 bps`, `DFII10 2.86%`) confirms a **Bifurcated Hybrid Regime**:

- **Key Systemic Anchors**: `BIS Bulletin 143` maps `$1.174T` (end-2025) → **`~$1.5T` (mid-2026)** listed AI debt (`30%` banks/private credit, `18%` insurers, `16%` funds, **`17.5%` untraced non-US bonds**), plus a **`93.75×` (`~94×`) regulatory capital-charge wedge** on senior `A`-rated DC ABS (`$0.8` per `$100` US NAIC vs. `$75` EU Solvency II). `Fed May 2026 FSR` flags **`$2.6T` bank–NBFI commitments** and **`$531B` life-insurer nontraditional liabilities**. Meanwhile, `OBDC` PIK reached **`9.9%`**, contrasted against structural run-stoppers (`Blue Owl ~85%` permanent capital, `Athene 87%` surrender-charged / `36%` non-surrenderable reserves, post-Basel III banks vs. `FEDS 2009-36`'s `-$350B` 5-month 2008 ABCP panic).

| Contagion Scenario | Trigger Condition | Primary Transmission Path | Est. `HY OAS` Band | Bank Solvency Risk |
| :--- | :--- | :--- | :---: | :---: |
| **1. Contained `2001`-Style Equity Digestion** | CapEx slows `10%–20%`, no IG downgrades, `CRWV` refis `2027` wall `≤9%` | Top-10 S&P 500 multiple compression (`$15.740T` 6-firm cap) absorbed by equity & `$728.1B` OCF | `350–500 bps` | Low |
| **2. Localized Neocloud & PC Stress** *(Hybrid Tail)* | `H100` spot `<$1.50/hr` + `CRWV $10.974B` refi crunch + BDC non-accruals `>4%` FV | DDTL restructuring, perpetual-life BDC tender gating, PLR downgrades, `~2% → >7%` US life-insurer RBC hit | `550–750 bps` | Moderate (localized) |
| **3. `2008`-Analog Correlated Shadow-Credit Tail** | Correlated hyperscaler downgrade + `≥2` top-10 insurers `<300%` RBC + recession | `$2.6T` NBFI warehouse pullback, FHLB/FABN rollover strain, fire-sale DC ABS repricing | `>800 bps` | Elevated tail |

---

## 6. `NVIDIA` `ASC 280` Customer Concentration, Custom-ASIC `3.32×` Compression & Reverse-Reflexivity

In `P4.04`'s complete 6-vendor **`2026-Q2` panel** (`31.6538M H100e`, `$492.5168B` cum. priced spend), **`NVIDIA`** commands `66.26%` of `H100e` (`81.13%` spend = **`$19,051/H100e`**), whereas **`Alphabet TPU + AWS Trainium`** already supply **`24.55%` of `H100e`** for only **`9.07%` of priced spend (`$5,745/H100e`)** — a **`3.32×` spend-per-`H100e` compression ratio**. Audited `ASC 280` filings record `NVIDIA` direct concentration jumping from `FY24` `1=13%` → `FY25` `3=34%` → `FY26` `2=36%` → `Q1 FY27` `3=54%` → `Q3 FY27` `3=36%` (`9M FY27` `4=48%`; noting ODM/OEM intermediary billing), alongside `ASML FY25` `4=61.2%` and `TSMC FY25` `2=36%`.

*(Baseline: `NVIDIA` True-TTM Revenue **`$361.807B`**, `9M FY27` ann. DC **`$362.505B`**, `Q3 FY27` ann. DC **`$430.440B`** [`92.89%` share], TTM EBITDA **`$243.280B` [`67.24%` margin]**. `Q1–Q3 FY26` `ai_attributed_revenue_usd_b` rows are `null` and never subtracted.)*

| Mega-Buyer Base (`%`) | Top-5 Pullback | ASIC Shift (`+pp`) | Margin Hit | Stressed TTM Rev (`Δ%`) | Stressed `9M` DC Ann. | Stressed Margin | Stressed EBITDA (`Δ%`) |
| :---: | :---: | :---: | :---: | ---: | ---: | ---: | ---: |
| `48%` (`9M` top-4) | `0%` | `+0 pp` | `0 bps` | `$361.81B` (`0.0%`) | `$362.51B` | `67.24%` | `$243.28B` (`0.0%`) |
| `48%` (`9M` top-4) | `0%` | `+10 pp` | `-600 bps` | `$325.63B` (`-10.0%`) | `$326.25B` | `61.24%` | `$199.42B` (`-18.0%`) |
| `48%` (`9M` top-4) | `-15%` | `+5 pp` | `-300 bps` | `$318.97B` (`-11.8%`) | `$319.58B` | `64.24%` | `$204.91B` (`-15.8%`) |
| `48%` (`9M` top-4) | `-30%` | `+10 pp` | `-600 bps` | `$278.74B` (`-23.0%`) | `$279.27B` | `61.24%` | `$170.70B` (`-29.8%`) |
| `48%` (`9M` top-4) | `-50%` | `+20 pp` | `-1,000 bps` | `$219.98B` (`-39.2%`) | `$220.40B` | `57.24%` | `$125.92B` (`-48.2%`) |
| `60%` (upper sensitivity) | `-30%` | `+10 pp` | `-600 bps` | `$267.01B` (`-26.2%`) | `$267.53B` | `61.24%` | `$163.52B` (`-32.8%`) |
| `60%` (upper sensitivity) | `-50%` | `+20 pp` | `-1,000 bps` | `$202.61B` (`-44.0%`) | `$203.00B` | `57.24%` | `$115.97B` (`-52.3%`) |

**Asymmetric Reverse-Reflexivity Loop**: The six anchor firms represent **`$15.740T`** in market cap, and issuer-merged S&P 500 top-10 concentration stands at **`40.56%` (`VOO` `2026-09`) / `38.28%` (`SPY` `2026-12`)**. A **`-25%` CapEx pullback** creates an immediate macro paradox: it restores **`+$177.45B/yr` True-TTM (`+$232.75B/yr` Q-ann.) in hyperscaler FCF** — strengthening buyer balance sheets — while simultaneously wiping **`20%–48%`** off upstream merchant-GPU EBITDA and pressuring passive equity indices.

---

## 7. Quarterly Shareholder Earnings Reactions ("Investor Patience Thermometer")

Exact zero-RNG combinatoric permutation and Mann-Whitney U tests across all **`n=22`** HTML-verified SEC `8-K`/`6-K` CapEx-guidance events in `v_investor_patience_thermometer` (`19` raised, `3` maintained, `0` cut):

| Cohort | `n` | Mean `1d` | Median `1d` | `% Neg 1d` | Mean `5d` | Median `5d` | `% Neg 5d` |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **`2024 raised`** | `4` | `+2.62%` | `+0.37%` | `50.0%` | `+1.92%` | `-0.18%` | `50.0%` |
| **`2025 raised`** | `8` | `+0.73%` | `+2.04%` | `25.0%` | `+1.73%` | `+3.88%` | `25.0%` |
| **`2026 raised`** | `7` | **`-2.10%`** | **`-5.55%`** | **`71.4%`** | **`-5.28%`** | **`-6.63%`** | **`57.1%`** |
| **`2026 maintained`** | `3` | **`+5.88%`** | **`+9.18%`** | `33.3%` | **`+10.99%`** | **`+6.74%`** | `0.0%` |
| **All raised (`2024–2026`)** | `19` | `+0.08%` | `+1.02%` | `47.4%` | `-0.81%` | `+0.08%` | `42.1%` |
| **Non-`META` raised (`2024–2026`)** | `7` | `-0.22%` | `+1.02%` | `42.9%` | `-1.66%` | `+0.08%` | `42.9%` |

| Exact Zero-RNG Two-Sample Test | Metric | `Diff (A - B)` | Combinations | Perm `p` (2-sided) | Perm `p` (1-sided) | Mann-Whitney `U` | MWU `p` (2-sided) |
| :--- | :---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **`2026 maintained (3)` vs. `2026 raised (7)`** | `1d` | `+7.98 pp` | `120` | `0.1583` | `0.0833` | `16` | `0.2667` |
| **`2026 maintained (3)` vs. `2026 raised (7)`** | `5d` | **`+16.27 pp`** | `120` | **`0.0083`** | **`0.0083`** | **`21`** | **`0.0167`** |
| **`2026 raised (7)` vs. `2024–2025 raised (12)`** | `1d` | `-3.46 pp` | `50,388` | `0.4016` | `0.2014` | `33` | `0.4824` |
| **`2026 raised (7)` vs. `2024–2025 raised (12)`** | `5d` | `-7.07 pp` | `50,388` | `0.1062` | `0.0516` | `21` | `0.0831` |

**Verdict — "Early Equity-Market Patience Fatigue Without Public Credit-Market Stress"**: Every single `2026 maintained` 5-day return (`ORCL +3.54%`, `AMZN +6.74%`, `ORCL +22.70%`) outpaced *every* `2026 raised` 5-day return (`max +0.54%`), achieving exact `U = 21` (`p_perm = 0.0083`). However, three confounders prohibit over-claiming a full market regime flip: (1) small sample (`n=22`; `maintained n=3`), (2) **`META` accounts for `12/19` (`63.16%`)** of all CapEx raises (though non-`META` raises still average `-0.22%` 1d / `-1.66%` 5d), and (3) `1d`/`5d` event windows conflate concurrent revenue/EPS surprises with guidance.

---

## 8. Asymmetric Regime `A`–`E` Transmission, Steelmanned Bull Counter-Evidence & Handoffs

### 8.1 Steelmanned Bull Counter-Evidence
1. **Enduring Core Cash Power**: Five hyperscalers generate `$728.10B/yr` True-TTM OCF (`$712.13B` EBITDA) from entrenched search, cloud, commerce, ad, and OS franchises — unlike debt-reliant 1999–2000 CLECs.
2. **Real `6.5`-Year Silicon Tail**: `A100` hardware still yields `$1.29–$1.72/hr` (`$11.85k–$13.35k` resale) at `71–79 mo`, disproving immediate Year-4 obsolescence cliffs under low `7%` IG WACC.
3. **Long-Lived Non-Silicon Assets**: Roughly `30%–50%` of gross CapEx funds `20–30 yr` land, shells, substations, and fiber that retain residual value across GPU generations.
4. **Jevons Agentic Volume & Efficiency**: Collapsing token prices (`682×–866×` at `ECI ≥ 120`) can expand multi-turn reasoning/agentic token volumes faster than unit margins compress.
5. **Calm Public Credit & Structural Run-Stoppers**: `HY OAS 355 bps`, `IG OAS 96 bps`, `OWL ~85%` permanent capital, `Athene 87%` surrender / `36%` non-surrenderable reserves, and post-Basel III capital buffer against 2008-style overnight runs.

### 8.2 Regime `A`–`E` Transmission & Next-Step Handoffs
- **`Regime A` (Fast RSI)**: Opposed unless autonomous AI profits break above `$1T+/yr` before investor patience exhausts.
- **`Regime B` (Jagged Tool-AI)**: Compatible if hyperscalers pivot from blitz CapEx to harvest, amortizing right-sized coding/cyber/verifiable-domain fleets.
- **`Regime C` (Multi-Wave S-Curves)**: Mixed — architectural pauses strand short-lived prior GPU vintages while rewarding custom ASICs (`3.32×` spend compression) and algorithmic efficiency.
- **`Regime D` (Physical/Institutional Saturation)**: Favored — grid queues (`2.90×` GPU cycle) and enterprise friction stretch CapEx payback past neocloud DDTL maturities.
- **`Regime E` (Bubble Reset & Digestion)**: Strongly favored if `HY OAS > 600 bps`, CapEx cuts `>20% YoY`, or `CRWV` defaults — cushioned by `$728B` OCF core & Sovereign Defense Floor.
- **Explicit Step Boundaries**: `data/registries/historical-bubbles.yaml` (`1840–2025` cliometrics) is deferred to **`P4.22`**; three-equilibria labor-displacement / aggregate-demand modeling is deferred to **`P4.23`**; Brier-scored probability forecasts (`data/audits/forecasts.jsonl = 0`) are deferred to **`P4.32`**.
