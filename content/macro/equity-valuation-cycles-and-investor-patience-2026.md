# Equity Valuation Cycles (1881–2026), Credit-Spread Divergence & the Investor Patience Thermometer

> **Academic Non-Investment-Advice Notice**: This Ring 2 dossier is strictly reproducible empirical economic research anchored in Yale academic data (`shillerdata.com`), Federal Reserve series (`FRED`), U.S. SEC EDGAR public filings (`NPORT-P`, `10-K`, `10-Q`, `20-F`, `8-K`, `6-K`), State Street `SPY` holdings metadata, and split-adjusted daily closing prices. It contains **no** investment advice, price targets, or trading recommendations.

- **Roadmap Step**: `P4.13` (`[DATA]`) · **Completed**: `2026-12-26`
- **Adapter & Canonical Table**: Adapter **#38** `equity-cycles` → `data/macro/equity-valuations.jsonl` (`1,887` rows: `1,752` monthly `SP500` `1881-01..2026-12` + `135` public-company rows across `9` AI bellwethers `2021-Q4..2026-Q4`)
- **SQL Views**: `v_equity_valuation_cycles` (View **#30**) · `v_investor_patience_thermometer` (View **#31**)
- **Validator Gate**: `validator.ts` Pass **`4x`** (7 invariants; `0` errors) · **Offline Replay**: `0` added / `0` updated / `0` conflicts

---

## 1. 145-Year Shiller CAPE, Total Return CAPE & Excess CAPE Yield Regimes (1881–2026)

Extracted via pure-TS OLE2/BIFF8 parsing of the dynamically versioned `ie_data.xls` linked from `shillerdata.com` (`src-shiller-ie-data-2026`, `1,752` monthly observations from `1881-01` through `2026-12`, `0` missing `shiller_cape` rows):

| Period | Regime / Event | `CAPE` | Percentile | `TR CAPE` | `ECY (%)` | `GS10 (%)` | `DFII10 (%)` | `HY OAS (bps)` | `IG OAS (bps)` | `BAA10Y (bps)` | Top-10 Issuers (%) | Top-10 Securities (%) |
| :---: | :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `1929-09` | Pre-Crash Peak | `32.56` | `94.35` | `39.50` | `-0.61` | `3.39` | — | — | — | — | — | — |
| `1999-12` | Dot-Com Peak (#1 All-Time) | `44.20` | `100.00` | `47.54` | `-1.54` | `6.28` | — | — | — | — | — | — |
| `2009-03` | GFC Trough | `13.32` | `31.89` | `14.52` | `5.71` | `2.82` | `1.59` | — | — | `558` | — | — |
| `2021-11` | Zero-Rate Cycle Peak | `38.58` | `98.06` | `42.26` | `2.38` | `1.56` | `-1.08` | — | — | `172` | — | — |
| `2022-10` | Rate-Shock Trough | `27.08` | `88.29` | `29.35` | `2.28` | `3.98` | `1.58` | — | — | `228` | — | — |
| `2024-12` | AI Buildout Year 2 | `37.71` | `97.49` | `40.54` | `1.26` | `4.39` | `2.24` | `292` | `82` | `142` | `38.65` | `37.29` |
| `2025-12` | CapEx Inflection | `39.59` | `98.40` | `42.36` | `1.58` | `4.14` | `1.93` | `281` | `79` | `172` | `40.66` | `39.20` |
| `2026-08` | **AI Peak (#2 All-Time)** | **`41.09`** | **`98.97`** | **`43.83`** | `1.11` | `4.68` | `2.44` | `263` | `80` | `159` | — | — |
| `2026-09` | Q3 2026 `VOO NPORT-P` | `40.34` | `98.69` | `43.01` | `0.88` | `4.99` | `2.93` | `312` | `84` | `147` | **`40.56`** | **`39.05`** |
| `2026-10` | Tightest 2026 `ECY` | `40.27` | `98.63` | `42.88` | **`0.75`** | `5.13` | `2.60` | `344` | `94` | `153` | — | — |
| `2026-12` | Latest Snapshot | `38.33` | `97.83` | `40.78` | `0.96` | `5.07` | `2.86` | `355` | `96` | `158` | `38.28` | `36.61` |

*Key Regime Observation*: `2026-08` (`CAPE = 41.09`, `98.97th` percentile of 145 years) stands as the **second-highest monthly CAPE since 1881**, trailing only `1999-12` (`44.20`). Crucially, unlike `2021-11` when negative real 10Y yields (`DFII10 = -1.08%`) supported a `2.38%` Excess CAPE Yield (`ECY`), late-2026 valuations coexist with positive real 10Y yields (`2.44%–2.93%`), compressing `ECY` to `0.75%–0.96%` — the thinnest equity risk-premium cushion since the `1999–2000` cycle (`-1.54%`).

---

## 2. Real-Yield vs. Credit-Spread Divergence (`FRED` Public Series)

Public `fredgraph.csv` enforces an upstream rolling **3-year window** on ICE BofA OAS series (`BAMLH0A0HYM2` and `BAMLC0A0CM` start `2023-12-26` even when requesting `cosd=1996-12-31`). Pairing them with Moody's 41-year **`BAA10Y`** (`1986-01-02..2026-12-23`) bridges all major credit shocks:

- **High Real Rates, Tight Credit Spreads**: By `2026-12`, real 10Y Treasury yields sit at **`2.86%`** (`+128 bps` above Oct 2022 and `+394 bps` above Nov 2021), yet corporate credit spreads remain historically calm: **`HY OAS = 355 bps`**, **`IG OAS = 96 bps`**, and **`BAA10Y = 158 bps`** (versus `228 bps` in Oct 2022 and `558 bps` at the March 2009 trough).
- **Interpretation for Ring 2 (`P4.14`–`P4.16`)**: Equity multiples and `ECY` compression reflect late-cycle pricing sensitivity to real discount rates and AI ROI timelines, while public bond markets currently price **minimal systemic default contagion** — consistent with hyperscaler investment-grade balance sheets absorbing early CapEx phases, though off-balance-sheet SPVs/private credit (`$1.36T` non-overlapping off-BS commitments from `P4.12`) sit outside public OAS indices.

---

## 3. S&P 500 Top-10 Concentration Trajectory (2019–2026)

Combining `29` quarterly SEC EDGAR **`NPORT-P`** XML filings for Vanguard 500 Index Fund (`S000002839`, `2019-Q3..2026-Q3`) with live SSGA **`SPY`** daily `.xlsx` (`2026-12-23`, `504` equity rows, parsed strictly from XML row `r >= 6`) separates **issuer-merged** (`GOOGL` + `GOOG` merged) from **unmerged security-level** concentration:

- `2024-12` (`VOO NPORT-P`): `38.65%` issuer-merged vs. `37.29%` unmerged securities.
- `2025-12` (`VOO NPORT-P`): `40.66%` issuer-merged vs. `39.20%` unmerged securities.
- `2026-09` (`VOO NPORT-P`, `2026-09-30`): **`40.56%`** issuer-merged vs. **`39.05%`** unmerged securities (`NVDA = 8.38%`, `AAPL = 7.37%`, `MSFT = 5.78%`, `AMZN = 3.71%`, `GOOGL+GOOG = 5.52%`).
- `2026-12` (`SSGA SPY`, `2026-12-23`): **`38.28%`** issuer-merged vs. **`36.61%`** unmerged securities (`NVDA = 5.34%` after late-2026 pullback, `GOOGL+GOOG = 4.84%`).

Dual-class share merging consistently shifts S&P 500 top-10 concentration by **`+1.36` to `+1.67 pp`**.

---

## 4. Nine AI Bellwether Multiples & Capital-Cycle Valuation (`2021-Q4..2026-Q4`)

All multiples derive deterministically from audited SEC EDGAR XBRL TTM fundamentals (`Prior FY + YTD − Prior YTD` identity for complete Q1–Q3 coverage, non-overlapping cash precedence for EV, `events.splits`-normalized diluted shares, and **`TSM` `5:1` ADR ratio** preventing `5×` inflation) paired with split-adjusted Yahoo `v8/finance/chart` closes. **`forward_pe` is strictly `null`** across all `135` rows (no Yahoo `v10/v7` crumb bypass and zero trailing-as-forward mislabeling):

| Ticker | `2022-Q4` MCap ($B) | `2022-Q4` P/E | `2026-Q3` MCap ($B) | `2026-Q3` P/E | `2026-Q4` MCap ($B) | `2026-Q4` P/E | `2026-Q4` EV/EBITDA | `2026-Q4` P/S |
| :---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `NVDA` | `370.5` | `38.0×` | `5,536.5` | `28.7×` | `3,651.1` | `16.1×` | `15.0×` | `10.1×` |
| `MSFT` | `1,808.2` | `24.9×` | `3,362.1` | `25.1×` | `3,947.4` | `27.7×` | `19.4×` | `11.4×` |
| `GOOGL` | `1,161.0` | `19.4×` | `3,910.4` | `16.0×` | `3,510.3` | `14.9×` | `18.2×` | `7.5×` |
| `META` | `325.2` | `14.0×` | `1,383.2` | `20.3×` | `1,669.5` | `22.2×` | `16.0×` | `6.9×` |
| `AMZN` | `855.9` | `—` | `2,961.0` | `21.9×` | `2,626.8` | `19.5×` | `14.7×` | `3.3×` |
| `ORCL` | `227.7` | `33.9×` | `450.8` | `24.0×` | `334.9` | `19.0×` | `11.6×` | `4.3×` |
| `TSM` | `386.3` | `12.0×` | `2,124.8` | `39.3×` | `2,189.6` | `40.5×` | `25.4×` | `18.0×` |
| `ASML` | `217.5` | `36.7×` | `—` | `—` | `—` | `—` | `—` | `—` |
| `AVGO` | `236.6` | `20.6×` | `1,745.4` | `45.6×` | `1,575.5` | `34.6×` | `28.9×` | `14.8×` |

*Notes*: `GOOGL 2021-Q4` is `null` (pre-split diluted share tag absent from `companyfacts` prior to `2022`). `TSM 2026-Q2..Q4` ratios anchor to audited FY2025 Form `20-F` HTML fundamentals (`$121.42B` rev, `$54.12B` parent NI, `$97.82B` cash + financial assets, `$32.93B` debt at Fed H.10 `NT$31.37/USD`) because SEC `companyfacts` omitted FY2025 IFRS facts. `NVDA` TTM Q3 FY2027 (`$361.81B` rev, `$226.26B` NI) compressed trailing P/E sharply to `16.1×` during its Q4 2026 market-cap pullback (`$5.54T → $3.65T`), whereas `NVDA` Q1–Q3 FY2027 standalone Data Center revenue in `P4.12` (`$271.88B`) and `P4.04` chip-only spend (`$200.79B`) corroborate the earnings surge. `GOOGL` Q2–Q3 2026 net income (`$112.19B` Q2 vs. `$26.47B` Q3; operating income steady at `$40.77B`/`$40.58B`) reflects large non-operating investment gains lifting `P/E` denominators relative to `EV/EBITDA` (`18.2×`).

---

## 5. The Investor Patience Thermometer (`2024–2026` Post-Earnings Reactions)

Using exact SEC `acceptanceDateTime` UTC hours eliminates 1-day look-ahead/lag errors (`>= 19:00 UTC` US after-close `8-K` Item `2.02` → `close(T+1)/close(T) − 1`; `< 19:00 UTC` pre-market `TSM`/`ASML` `6-K` and mid-session leak `ASML 2024-10-15T15:34:59Z` → `close(T)/close(T-1) − 1`). CapEx guidance directions (`raised`, `maintained`, `cut`) are assigned **strictly** when cached `Public-Domain` SEC `8-K` Exhibit `99.1` / `6-K` HTML verifies a formal CapEx guidance revision (`22` verified filings across `META`, `GOOGL`, `AMZN`, `ORCL`, `TSM`; suppliers `NVDA`, `AVGO`, `ASML` remain `not_applicable`):

| Guidance Bucket | `n` Releases | Mean 1d Reaction | Mean 5d Reaction | Min 1d | Max 1d |
| :--- | ---: | ---: | ---: | ---: | ---: |
| **`raised`** (verified SEC HTML) | `19` | **`+0.08%`** | **`-0.81%`** | `-11.33%` | `+20.32%` |
| **`maintained`** (verified SEC HTML) | `3` | **`+5.88%`** | **`+10.99%`** | `-1.41%` | `+9.86%` |
| `not_applicable` (suppliers & non-revision Qs) | `86` | `+0.62%` | `+1.16%` | `-16.26%` | `+35.95%` |

*Notable Patience Inflections (2025–2026)*:
- **Meta Platforms (`META`)**: Raised or narrowed upward every single quarter across `2024–2026` (`$30–37B` FY24 → `$60–65B` FY25 → `$115–135B` → `$135–145B` FY26). Initial FY2025–2026 raises rallied (`+11.25%` Q2 2025, `+10.40%` Q4 2025), but all **three** consecutive 2026 raises triggered sharp sell-offs: **`-8.55%`** (Q1 2026), **`-7.95%`** (Q2 2026), and **`-6.98%` / `-12.19%` 5d** (Q3 2026).
- **Alphabet (`GOOGL`) & Amazon (`AMZN`)**: `GOOGL` Q3 2026 dropped **`-12.64%` (`-11.07%` 5d)**; `AMZN`'s `$200B` FY2026 CapEx guide (Feb 2026) dropped **`-5.55%` (`-10.37%` 5d)**, whereas `AMZN` Q2 2026 rallied **`+15.32%`**.
- **Oracle (`ORCL`)**: Cloud-backlog surge drove **`+35.95%`** in Q1 FY2026 (`2025-Q3`), followed by **`-10.83%`** (Q2 FY2026) as CapEx surged (`$12.03B`), then **`+9.86%` / `+22.70%` 5d** in Q2 FY2027 (`2026-Q4`) when management *reaffirmed* FY2027 CapEx (`$90–95B`) rather than raising it.
- **Microsoft (`MSFT`)**: Reversed from `-9.99%` (Q2 FY2026) to **`+15.51%` (`+24.82%` 5d)** on FY2026 Q4 earnings (`2026-Q3`), then `-0.16%` in Q1 FY2027.

---

## 6. Steelmanned Counter-Evidence, Methodology Limits & Falsification

1. **CAPE Accounting, Buyback & Margin-Structure Critiques**: Secular shifts toward asset-light software margins, SFAS 142 goodwill accounting, and share-repurchase payout substitutions inflate headline `CAPE` relative to pre-1980 dividend regimes. Even on total-return-adjusted **`TR CAPE`**, however, `2026-08` (`43.83`) still ranks near the `1999-12` extreme (`47.54`), and `ECY` (`0.75%–0.96%`) directly incorporates real/nominal bond rates.
2. **Event-Study Revenue & Macro Confounds**: Short `1d`/`5d` post-earnings reactions conflate CapEx guidance with cloud revenue beats, advertising growth, EPS surprises, and FOMC/macro moves (e.g., `MSFT +15.51%` and `AMZN +15.32%` in July 2026; `ORCL +35.95%` in Sept 2025). The `maintained` bucket contains only **`n = 3`** verified SEC releases — descriptive evidence of shifting investor tolerance, **not** a statistically powered causal estimator.
3. **Calm Public Credit Spreads**: `HY OAS 355 bps`, `IG OAS 96 bps`, and `BAA10Y 158 bps` refute claims of *imminent* public bond-market panic as of December 2026; systemic stress could instead accumulate outside public OAS indices in private-credit/SPV structures (audited in `P4.14` and `P4.16`).
4. **Upstream Data Constraints**: ICE BofA public `fredgraph.csv` truncates prior to `2023-12-26`; Shiller real earnings lag Q4 2026; `ASML` does not report US GAAP `10-Q`s inside `companyfacts` (`2025-Q2..Q4` / `2026-Q2..Q4` TTM left honestly `null`); `forward_pe` remains `null` rather than substituting trailing P/E or bypassing Yahoo auth crumbs.

- **Bidirectional Falsification**: **Bear confirmation** requires `HY OAS > 600 bps` / `BAA10Y > 300 bps` alongside persistent negative reactions to hyperscaler CapEx raises and falling S&P 500 top-10 weights (`< 30%`). **Bull/digestion falsification** requires hyperscaler CapEx/cloud revenues sustaining earnings growth such that `ECY` widens back above `2.0%` via earnings expansion (`CAPE` normalizing `< 30` without `> 20%` index drawdown) while `HY OAS` stays `< 450 bps`.
