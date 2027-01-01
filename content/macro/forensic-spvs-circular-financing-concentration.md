# Forensic Accounting Audit: Off-Balance-Sheet SPVs, Circular Money-Cycling, Depreciation Schedules & `ASC 280` Reverse-Reflexivity (`P4.14`)

> **Academic Research & Non-Investment-Advice Notice**: This dossier is strictly empirical, reproducible economic and accounting research anchored in audited public filings (`SEC EDGAR`), central-bank publications (`BIS`), and historical SEC enforcement records. Nothing herein constitutes investment advice, credit ratings commentary, or allegations of wrongdoing against lawful GAAP-compliant disclosures. Section 3 explicitly separates transparent, audited 2026 footnote structures (`ASC 810`/`842`/`815`/`850`/`606`) from SEC-adjudicated `1999–2000` telecom accounting fraud (`Lucent`, `Nortel`).

- **Step / Ring / Paper**: `P4.14` (`[EVIDENCE]`) · Ring 2 · Paper III (*Physical Infrastructure, Hardware SPOFs & Capital Markets*)
- **Canonical Table**: `data/macro/structured-financing-deals.jsonl` (`23` rows, `append_only`, validated by Pass `4y`)
- **SQLite View**: `#32` `v_structured_financing_audit` (`33` JSON exports in `dist/views/`)
- **Synthesis Ledger**: Finding #49 (`find-forensic-spvs-rvgs-circular-credit-loops-and-asc280-reverse-reflexivity-2026`)
- **Audit Cutoff**: `2026-12-26` (reusing `12` `P4.12` SEC `10-K`/`10-Q` HTMLs + `9` newly cached primary filings/reports)

---

## 1. Executive Summary

Re-consolidating AI infrastructure commitments from primary 2025–2026 SEC footnotes and Bank for International Settlements (`BIS`) Bulletins No. 120, 137, and 140 demonstrates that headline on-balance-sheet corporate debt dramatically understates effective ecosystem obligations — **even after mechanically stripping out double-counting, revenue backlog, on-BS neocloud debt, income-statement depreciation shifts, and `1999–2000` historical benchmarks**:

| Exposure Layer (Non-Overlapping SQLite Totals) | Amount (`$B`) | Source / Guard |
| :--- | ---: | :--- |
| **5-Hyperscaler On-BS Financial Debt** (`GOOGL`/`AMZN`/`META`/`MSFT`/`ORCL`) | **`$560.45B`** | `corporate_financials` (latest `10-Q`) |
| **5-Hyperscaler Uncommenced `ASC 842` Leases** *(excl. NVIDIA `$74.00B`)* | **`$1,278.75B`** | `corporate_financials` (latest `10-Q`) |
| **NVIDIA Uncommenced `ASC 842` Leases** *(separate from pool below)* | **`$74.00B`** | `nvidia` `Q3-FY2027` `10-Q` Note 10 |
| **P4.14 Net Non-Overlapping Contingent Off-BS Pool** (`include_in_net_off_bs_sum = 1`) | **`$271.096B`** | `v_structured_financing_audit` (`SUM`) |
| ↳ *NVIDIA* `ASC 815` credit derivatives (`$105.0B` SB Energy + `$13.0B` neocloud/power) | `$118.000B` | Deals #3, #4 (`0001045810-26-000101`) |
| ↳ *NVIDIA* cloud (`$28.0B`) + 6-yr neocloud (`$32.0B`) capacity backstops | `$60.000B` | Deal #12 (`0001045810-26-000101`) |
| ↳ *Meta* Note 5 VIE funding + max RVG (`Beignet` `$31.815B` + `Sopaipilla` `$13.381B`) | `$45.196B` | Deals #1, #2 (`meta` `P4.12` exact match) |
| ↳ *Alphabet* Note 5 VIE support (`$20.0B` milestone deriv. + `$10.0B` Crux AI + `$1.9B` other) | `$31.900B` | Deal #5 (`alphabet` `P4.12` exact match) |
| ↳ *Amazon* undrawn Anthropic `2026 NPA` milestone facility | `$15.000B` | Deal #8 (`0001018724-26-000040`) |
| ↳ *Microsoft* undrawn OpenAI Global equity commitment | `$1.000B` | Deal #7 (`0001193125-26-436133`) |
| **CoreWeave On-BS GPU-Collateralized Debt** *(recourse `$41.600B` + non-recourse `$5.273B`)* | **`$46.873B`** | Deals #14, #15 (`include_in_net_off_bs_sum = 0`) |
| **1999–2000 SEC Enforcement Benchmarks** (`Lucent` `$1.148B`, `Nortel` `$1.400B`) | **`$2.548B`** | Deals #22, #23 (`historical_benchmark`) |

**Key Macro-Financial Tension**: Latest-quarter annualized operating cash flow across the five hyperscalers totals **`$727.62B`**, yet annualized CapEx surged to **`$930.99B`**, pushing aggregate annualized free cash flow negative (**`-$203.38B`**; four of five hyperscalers — `Alphabet`, `Amazon`, `Meta`, and `Oracle` — posted negative latest-quarter FCF). BIS Bulletin No. 120 (*Jan 7, 2026*) and No. 140 (*Oct 27, 2026*) document exactly this structural transition from self-funded cash flows to long-term debt and credit-enhanced off-balance-sheet vehicles.

---

## 2. GAAP Footnote Reconsolidation — Off-Balance-Sheet SPVs/VIEs, RVGs & `ASC 815` Credit Derivatives

Every off-balance-sheet row in `v_structured_financing_audit` uses `reconsolidation_overlap_group` and `include_in_net_off_bs_sum` (enforced mechanically by `validator.ts` Pass `4y`) to eliminate cross-footnote double-counting.

| Deal ID | Sponsor | Vehicle / Structure | Announced / As-Of | Headline `$B` | On-BS `$B` | Net Off-BS `$B` | Primary GAAP Mechanism |
| :--- | :--- | :--- | :--- | ---: | ---: | ---: | :--- |
| `deal-meta-blue-owl-beignet-la-2025` | `meta-ai` | `Beignet Investor LLC` (Louisiana Venture / Hyperion `2.064 GW`) | `2025-10-01` / `2025-12-31` | `27.294` | `1.826` | `31.815` | `ASC 810` VIE, `ASC 842` 4-yr lease, RVG |
| `deal-meta-texas-venture-sopaipilla-2026` | `meta-ai` | Texas Venture (*Project Sopaipilla*, incremental Note 5 delta) | `2026-07-01` / `2026-09-30` | `14.000` | `2.906` | `13.381` | `ASC 810` VIE, `ASC 842` 4-yr lease, RVG |
| `deal-nvidia-sb-energy-ports-pike-2026` | `nvidia` | SB Energy Corp. PORTS-Pike Ohio (`4.25 GW`, OpenAI affiliate) | `2026-08-01` / `2026-10-25` | `105.000` | `0.000` | `105.000` | `ASC 810` VIE, `ASC 815` credit derivative |
| `deal-nvidia-neocloud-power-guarantees-2026` | `nvidia` | Neocloud land/power/shell (`$3.5B` w/ `$712M` escrow) + power/systems (`$9.5B`) | `2026-01-25` / `2026-10-25` | `13.000` | `0.000` | `13.000` | `ASC 815` credit derivative |
| `deal-alphabet-unconsolidated-vies-2026` | `alphabet` | Unconsolidated VIEs (`$20B` milestone deriv. + `$10B` Crux AI + `$1.9B` other) | `2026-05-01` / `2026-09-30` | `31.900` | `0.000` | `31.900` | `ASC 810` VIE, `ASC 815` credit derivative |
| `deal-oracle-lessor-debt-guarantee-2026` | `oracle` | Third-party DC lessor borrowing guarantee (matured Sep 2026) | `2026-05-31` / `2026-05-31` | `3.300` | `0.000` | `0.000`* | `ASC 842` uncommenced lease, RVG |

*\*Excluded from net off-BS sum (`$3.3B` embedded inside Oracle's FY2026 `$260B` uncommenced leases, and no longer present in Q2 FY2027 `$263B` uncommenced leases).*

### Reconciling Meta's Two 20/80 Data-Center Ventures (`Beignet` + `Sopaipilla`)
- **Louisiana Venture (*Project Beignet* / `Beignet Investor LLC`, Oct 2025)**: `~$27B` pro rata development cost (`$4.30B` held-for-sale assets contributed, `$2.55B` one-time cash distribution received, `20%` Meta / `80%` Blue Owl equity, `$27.294B` Rule 144A `6.581%` notes due May 2049, S&P `A+` backed by Meta's counterparty credit — institutional buyers reported incl. PIMCO & BlackRock). Initial `4`-year operating lease commences `2029` (renewable up to `20` yrs).
- **Texas Venture (*Project Sopaipilla*, Jul 2026)**: `~$14B` pro rata development cost (`$2.26B` held-for-sale assets contributed, `$1.04B` distribution received, `20%` Meta interest). Initial `4`-year operating lease commences `2028` (renewable up to `20` yrs).
- **Zero-Overlap Reconciliation (`meta-note5-note10-leases`)**: Q3 FY2026 Note 5 reports **`$68.404B`** total maximum exposure (`$4.732B` equity carrying value + `$18.476B` initial lease commitments + `$3.703B` future funding + **`$41.493B`** max residual value guarantees, vs. `$28.091B` FY2025). Subtracting on-BS equity (`$4.732B`) and Note 10-overlapping leases (`$18.476B`) yields exactly **`$45.196B`** (`$31.815B` + `$13.381B`), matching `P4.12` `corporate_financials.unconsolidated_vie_rvg_exposure_usd_b` (`$45.20B` rounded). Meta recognizes `$0` RVG liability because payment is deemed "not probable."

### NVIDIA's `$118.0B` `ASC 815` Credit-Derivative Stack
- **SB Energy PORTS-Pike Ohio (`$105.0B`)**: Entered in Q3 FY2027, guaranteeing land, power, and shell obligations of unconsolidated SB Energy VIEs for **`~4.25 GW`** of IT load in Pike County, Ohio leased to an affiliate of OpenAI over `5–20` year terms. Classified as an `ASC 815` credit derivative (initial fair value tied to the commercial arrangement; subsequent mark-to-market in *Other income, net*).
- **Neocloud & Power Guarantees (`$13.0B`)**: `$3.5B` land/power/shell lease-default guarantees for select neocloud partners (partially offset by `$712M` partner escrow, not netted in the gross cap) plus `$9.5B` power/systems guarantees.

### Alphabet's `29×` Unconsolidated VIE Expansion
- Alphabet Q3 FY2026 Notes 3 & 5 show unconsolidated VIE future funding & financial support rising from **`$1.1B`** (Dec 2025) to **`$31.9B`** (Sep 2026): `$20.0B` private-company milestone equity derivative (through `2030`), `$10.0B` energy/data-center backstop for the **Crux AI** joint venture (co-funded up to `$5.0B` by Blackstone), and `$1.9B` other VIE commitments.

---

## 3. Circular Equity-for-Compute & Vendor-Backstop Loops vs. `1999–2000` Lucent / Nortel

BIS Bulletin No. 137 (*Oct 1, 2026*, *"Circular relationships among AI firms"*) quantifies the structural density of these ties: between `2021` and `2025`, **`28.7%`** of AI firms' investment deals by value targeted another AI firm, **`55.2%`** of incoming investments came from other AI firms, and **`46.4%`** (by deal value; `16.1%` by count) involved **commercial supply-chain relationships** between investor and target.

| Deal ID | Loop Direction | Counterparties | Gross `$B` | On-BS Equity `$B` | Net Off-BS `$B` | Key Verified Terms (`E1`) |
| :--- | :--- | :--- | ---: | ---: | ---: | :--- |
| `deal-msft-openai-equity-revshare-2026` | Equity → Cloud Rev | `microsoft` ↔ `openai` | `13.0` | `12.0` | `1.0` | `~24%` stake (HLBV); **`$10.0B` Q1 FY27 `ASC 850` rev** (`~$40B` ann.); `$7.2B` AR; `$683B` total RPO |
| `deal-amzn-anthropic-notes-facility-2026` | Equity/NPA → AWS | `amazon` ↔ `anthropic` | `133.0` | `18.0` | `15.0` | `$8B` notes (`$6.2B` unconv. pre-IPO) + `$5B` Ser. G + `$5B` Ser. H + **`$15B` undrawn** (`$20B` NPA) + `>$100B` 10-yr AWS |
| `deal-amzn-openai-series-c-aws-2026` | Equity → AWS | `amazon` ↔ `openai` | `188.0` | `50.0` | `0.0` | `$50.0B` Series C funded (`Q1 $15B + Q2 $13.7B + Q3 $21.3B`) + `$138B` 8-yr AWS (`$38B + $100B`) |
| `deal-googl-crux-ai-jv-backlog-2026` | JV Support → Backlog | `alphabet` ↔ `crux-ai` | `16.8` | `0.0` | `0.0` | `$16.8B` Note 2 related-party Cloud backlog paired w/ `$10B` backstop counted in Deal #5 |
| `deal-googl-anthropic-equity-cloud-2026` | Equity/NPA → GCP | `alphabet` ↔ `anthropic` | `131.3` | `10.0` | `0.0`* | `$121.3B` non-cancelable GCP (Apr 2026–Jul 2033, cash true-up) + `$10B` IPO Class N (`13.4%` post-IPO) |
| `deal-nvda-neocloud-cloud-backstops-2026` | Backstop → GPU Sales | `nvidia` ↔ neoclouds | `60.0` | `0.0` | `60.0` | `$28.0B` cloud agreements + `$32.0B` 6-yr neocloud capacity backstops (`build/RFS` contingent) |
| `deal-nvda-coreweave-equity-msa-2026` | Equity → GPU Sales | `nvidia` ↔ `coreweave` | `2.0` | `2.0` | `0.0` | Jan 2026 `~23M` Class A @ `$87.20/sh` (`100%` NVIDIA GPU fleet); backstop inside Deal #12 |

*\*Anthropic Form `424B4` (`0001628280-26-074944`, Nov 19, 2026) reports `$77.0B` total undrawn partner NPAs (`Google 2026 NPA` `$20B → $10B` post-IPO, `Amazon 2026 NPA` `$15B`, `Broadcom Infrastructure Partner 2026 NPA` `$42B`) plus a `$26.0B` concurrent Class N strategic placement @ `$83.00/sh` (`Google $10B`, `NVIDIA $10B`, `AMD $2.5B`, `Broadcom $1B`, `Micron $1B`, `Microsoft $1B`, `TSMC Partners $0.5B`). Google's residual `$10B` NPA is set `include_in_net_off_bs_sum = false` because it sits inside Alphabet's `$20B` milestone equity derivative (Deal #5).*

### Empirical Distinction vs. `1999–2000` Lucent & Nortel SEC Fraud Benchmarks
- **Lucent (`SEC Press Release 2004-67` / `LR-18715`, May 17, 2004)**: `$1.148B` improperly recognized FY2000 revenue (`$470M` inflated pre-tax income) via **undisclosed extra-contractual side agreements, credits, and vendor incentives** (`$25M` penalty).
- **Nortel (`SEC LR-20333` / `AAER No. 2740`, Oct 15, 2007)**: `~$1.4B` inflated Q4/FY2000 revenue via improper non-GAAP policy shifts plus **`>$400M` excess reserves** (`$35M` penalty).
- **Critical Forensic Boundary**: **2026 AI equity-for-compute structures are NOT accounting fraud** — they are audited, disclosed in public `10-K`/`10-Q`/`424B4` footnotes under GAAP (`ASC 810`/`842`/`815`/`850`/`606`). The structural risk is **economic demand reflexivity and correlated valuation/credit exposure**, not secret side-letters.

---

## 4. Server & GPU Depreciation Schedules vs. `D&A / CapEx` Lag

Five of six tracked operators extended computing-equipment useful lives to `5.5–6.0` years; **Amazon is the decisive empirical counter-case**, reversing a subset of servers back down from `6 → 5` years effective January 1, 2025 explicitly citing AI/ML technological obsolescence.

| Operator | Latest Period | Accounting Life (`yr`) | Verified Earnings / D&A Effect | Quarterly D&A (`$B`) | Quarterly CapEx (`$B`) | `D&A / CapEx` (`%`) |
| :--- | :--- | :---: | :--- | ---: | ---: | ---: |
| `oracle` | `Q2-FY2027` | `6.0` | FY26 PP&E D&A `$3.9B → $7.6B` | `4.38` | `30.82` | **`14.21%`** |
| `alphabet` | `Q3-FY2026` | `6.0` | Extended `4 → 6 yr` (Jan 2023) | `8.74` | `51.35` | **`17.03%`** |
| `meta-ai` | `Q3-FY2026` | `5.5` | **`-$2.92B` FY25 D&A** (`+$2.59B` NI, `+$1.00/sh`) | `7.15` | `33.94` | **`21.08%`** |
| `amazon` | `Q3-FY2026` | **`5.0`** | **`+$1.40B` FY25 D&A** (`-$1.00B` NI, `-$0.10/sh` — `6→5 yr`) | `20.95` | `77.26` | **`27.12%`** |
| `microsoft` | `Q1-FY2027` | `6.0` | `2–6 yr` servers/network (extended FY2023) | `12.10` | `39.37` | **`30.74%`** |
| `coreweave` | `Q3-2026` | `6.0` | `-$20M` FY23 expense (`+$0.10/sh`, `5→6 yr`) | *see `P4.15`* | *`$24.7B` 9M 2026* | *defer `P4.15`* |
| *Contrast: `tsmc` / `asml`* | `FY2025` | *fab/WFE* | Industrial baselines (`20-F`) | `21.93` / `1.16` | `40.56` / `1.78` | **`54.08%` / `65.19%`** |

Because CapEx is capitalized up front and amortized straight-line over `5–6` years, **hyperscaler `D&A / CapEx` ratios (`14.21%–30.74%`) sit far below mature semiconductor peers (`54.08%–65.19%`)**, creating a mechanical `2–5` year wave of rising non-cash depreciation charges even if nominal CapEx stabilizes (stress-tested against spot GPU salvage decay in `P4.15`).

---

## 5. `ASC 280` Buyer Concentration & Reverse-Reflexivity Matrix

Cross-joining `corporate_financials` (`P4.12`), `chip_supply` (`P4.04`), and `equity_valuations` (`P4.13`) in live SQLite reveals an unusually tight triangular concentration loop spanning suppliers, buyers, custom-ASIC substitution, and passive equity indices:

| Layer / Table | Entity / Period | Live SQLite Metric | Structural Implication |
| :--- | :--- | :--- | :--- |
| **Upstream WFE (`ASC 280`)** | `asml` (`FY2025`) | Top `4` customers = **`61.2%`** of revenue | Concentrated capex transmission to EUV monopoly |
| **Foundry (`ASC 280`)** | `tsmc` (`FY2025`) | Top `2` customers = **`36.0%`** of revenue | CoWoS/N3/N2 demand tied to Apple + NVIDIA |
| **AI Silicon (`ASC 280`)** | `nvidia` (`Q3-FY2027` / `9M-FY2027`) | `3` direct = **`36.0%`** (`14/11/11%`); `9M`: `4` direct = **`48.0%`** (`13/12/12/11%`); `2` direct = `35%` AR (`56%` Jan 2026) | Plus filing note: *"one AI research and deployment company contributed a meaningful amount"* indirectly via cloud |
| **Neocloud (`ASC 280`)** | `coreweave` (`Q3-2026` / `9M-2026`) | `2` customers = **`54.0%`** (`24/30%`); `9M`: **`59.0%`** (`33/26%`; `70%` 9M 2025); `4` customers = **`77.0%`** net AR | Extreme single-customer revenue & AR exposure |
| **Custom-ASIC Substitution** | `chip_supply` (`2026-Q2` quarterly `H100e`) | **`nvidia` `3.955M` (`62.49%`)** vs. **`alphabet` `1.607M` (`25.40%`) + `amazon` `0.288M` (`4.55%`) = `1.895M` (`29.95%`)** | Nearly one-third of frontier quarterly `H100e` compute is already supplied by NVIDIA's largest customers (`amd 4.12%`, `huawei 3.23%`, `cambricon 0.20%`) |
| **Passive Equity Index** | `equity_valuations` (`SP500`) | Top-10 issuer-merged = **`40.56%`** (`VOO`, `2026-09`) / **`38.28%`** (`SPY`, `2026-12`); Shiller CAPE **`38.33`**, HY OAS **`355 bps`** | AI CapEx sponsors dominate index wealth-effects while public bond spreads show benign pricing |

**Reverse-Reflexivity Mechanism**: NVIDIA's largest direct and indirect buyers simultaneously control ~`30%` of quarterly `H100e` supply via proprietary ASICs (`TPU`, `Trainium`) and represent ~`38%–41%` of the S&P 500 equity market cap. A slowdown in frontier-lab revenue growth or CapEx patience simultaneously pressures neocloud utilization, vendor-guaranteed SPVs, supplier `ASC 280` revenues, and passive index benchmarks.

---

## 6. CoreWeave GPU-Debt & Cancellable-Deferred-Revenue Baseline (`P4.16` Setup)

CoreWeave's Q3 2026 Form `10-Q` (`0001769628-26-000465`, filed `2026-11-12`) establishes the empirical neocloud credit baseline ahead of `P4.16`'s private-credit contagion test:
- **Debt Reclassification & Cost of Capital**: Total net debt doubled from `$21.373B` (`Dec 31, 2025`) to **`$46.873B`** (`Sep 30, 2026`), split into **`$41.600B` recourse parent debt** (`DDTL 1.0–5.5` at `9%–15%`, Senior Notes at `9%–10%` incl. `€2.0B`, Convertibles at `2%–3%`, OEM financing `$6.891B` at `10%`, Magnetar Loan `$195M` at `12%`) and **`$5.273B` non-recourse subsidiary debt** (`DDTL 4.0` `$4.583B` at `7%` effective / `SOFR+2.25%` due `Mar 2032` + `$770M` non-recourse OEM at `9%`).
- **Interest Coverage & Losses**: Net interest expense rose `2.73×` YoY in Q3 2026 (`$310M → $846M`; `$2.022B` 9M 2026 vs. `$841M` 9M 2025), driving net losses of **`-$709M`** (Q3) / **`-$2.075B`** (9M 2026).
- **Contract Cancellability Signal**: In Q3 2026, **`$1.9 billion` of opening deferred revenue was reclassified to customer liabilities** (inside *Other current liabilities*) *"as contracts became cancellable during the quarter."* Total current liabilities jumped to `$24.389B` (incl. `$10.572B` current recourse + non-recourse debt).

---

## 7. Steelmanned Counter-Evidence, Bidirectional Falsification & Methodology Limits

1. **Lawful Transparency vs. Concealment**: Unlike Lucent's secret side-letters, all `2026` VIEs, RVGs, `ASC 815` credit derivatives, and `ASC 850` related-party revenues are audited, disclosed in quarterly SEC footnotes, and priced by public bond investors and rating agencies (`S&P A+` on *Beignet*).
2. **Conditionality & Commencement Gates**: Both NVIDIA's `$32B` neocloud backstops and `$105B` SB Energy guarantees contain build-completion, ready-for-service, and lessee-amortization triggers; actual realized cash outflows may remain near zero if AI compute utilization holds.
3. **Balance-Sheet Strength vs. 2000 CLECs**: Five hyperscalers still generate **`$727.62B`** annualized operating cash flow (`Microsoft` Q1 FY27 FCF `+$18.63B`, `NVIDIA` Q3 FY27 FCF `+$43.83B`) — fundamentally stronger credit quality than unprofitable 1999–2000 telecom CLECs (`Winstar`, `WorldCom`).
4. **ODM/OEM Billing-Hub Nuance**: NVIDIA's `ASC 280` disclosures aggregate direct sales to contract ODMs/OEMs serving *multiple* end-clouds alongside single hyperscalers, partially overstating single-decision-maker concentration.
5. **Asset-Life Mix & Amazon's Reversal**: Data-center shells (`20–40 yr`), networking/power gear, and general-purpose CPU servers genuinely last longer than cutting-edge training GPUs; Amazon's proactive `6 → 5 yr` shortening (`+$1.4B` D&A) proves accounting policy is not uniformly skewed upward.
6. **External Source & Scope Limits**: `S&P Global Ratings` (`403` WAF) and paywalled `Moody's` research notes could not be hashed directly (`metadata_only`, zero WAF bypass). Deep private-credit/insurer/pension contagion chains (`Blue Owl`, `Apollo`, `Blackstone`, `BlackRock`, `PIMCO`, `Magnetar` — `2001` vs. `2008` test) are deferred to **`P4.16`**, live GPU spot salvage-value decay to **`P4.15`**, and reverse-acquihires / SBC dilution / Form 4 insider sales to **`P4.17`**.

### Bidirectional Falsification Thresholds
- **Bear Confirmation**: `>= 1` major hyperscaler or neocloud triggers RVG / `ASC 815` credit-derivative payouts (`> $5B`), CoreWeave-tier `HY`/DDTL spreads widen `> 600 bps`, and `>= 2` additional hyperscalers shorten GPU useful lives (`<= 4 yr`) alongside rising `D&A / CapEx > 50%`.
- **Bull / Benign Digestion Falsification**: Annualized 5-hyperscaler FCF recovers positive (`> +$100B/yr`) without CapEx collapse, `ASC 850` related-party revenue diversifies as enterprise organic spend sustains `> 30%` cloud growth, `Beignet`/`Sopaipilla`/SB Energy leases commence on schedule without RVG draws, and neocloud cancellable liabilities decline `< $0.5B`.
