# Implementation Plan — `P4.13` (Ingest Equity Valuation Cycles, Shiller CAPE (1881–Present), FRED Credit Spreads & Quarterly Shareholder Earnings Reactions)

## Goal Description
Ingest Robert Shiller's 1881–Present monthly S&P 500 CAPE / TR CAPE / Excess CAPE Yield cycles, St. Louis FRED real 10Y Treasury yields (`DFII10`) and credit spreads (`BAMLH0A0HYM2`, `BAMLC0A0CM`, `BAA10Y`), SEC `NPORT-P` (`VOO`) & live SSGA `SPY` S&P 500 top-10 concentration series, and quarterly earnings multiples + post-earnings reactions ("Investor Patience Thermometer") across all **9 AI bellwethers** (**`NVDA`, `MSFT`, `GOOGL`, `META`, `AMZN`, `ORCL`, `TSM`, `ASML`, `AVGO`**) via zero-auth Adapter **#38** (`packages/pipeline/src/adapters/equity-cycles.ts`, `providerId: 'shiller-cape'`) into canonical `data/macro/equity-valuations.jsonl`. Expose SQLite views **#30 `v_equity_valuation_cycles`** and **#31 `v_investor_patience_thermometer`** (**`32` JSON exports** including `summary.json`), enforce 7 cross-field scale/scope/ADR/guidance invariants mechanically via `validator.ts` **Pass `4x`**, author the SQLite-anchored Ring 2 dossier **`content/macro/equity-valuation-cycles-and-investor-patience-2026.md`**, and append Paper VIII Finding **#48** (`find-equity-valuation-cycles-cape-concentration-credit-divergence-and-investor-patience-2026`, `E1_DISCLOSED_EXACT`).

**`ROADMAP.md` Completion Gate**: Pull Robert Shiller's 1881–Present S&P 500 CAPE/real-earnings cycles, FRED real 10Y yields (`DFII10`) & HY credit spreads (`BAMLH0A0HYM2`), S&P 500 top-10 concentration, AI bellwether multiples (`NVDA`, `MSFT`, `GOOGL`, `META`, `AMZN`, `ORCL`, `TSM`, `ASML`, `AVGO`), and quarterly 10-Q/8-K shareholder CapEx-guidance direction vs. post-earnings stock reaction ("Investor Patience Thermometer").

---

## Locked Decisions From `grill.md`
- **`P4.13-Q1` (Multi-Horizon Panel Scope, Additive Schema & Zero-Dependency Binary Parsing)**: Keep `55`-table `DATASET_MANIFEST`; add FTS5 `searchFields` on `equity_valuations`; extend `EquityMarketSnapshotSchema` additively with `19` nullable/defaulted fields (`as_of_date`, `fiscal_period`, `sec_accession_number`, `shiller_tr_cape`, `shiller_excess_cape_yield_pct`, `shiller_real_price`, `shiller_real_earnings`, `shiller_gs10_pct`, `index_top10_securities_pct`, `ig_credit_spread_bps`, `baa_10y_spread_bps`, `trailing_pe`, `enterprise_value_usd_b`, `ttm_revenue_usd_b`, `ttm_ebitda_usd_b`, `ttm_net_income_usd_b`, `earnings_release_date`, `post_earnings_5d_reaction_pct`, `capex_guidance_notes`); ingest ALL `1,752` monthly `SP500` rows (`1881-01`..`2026-12`) joined with monthly FRED `DFII10`/`BAMLH0A0HYM2`/`BAMLC0A0CM`/`BAA10Y` & quarterly `VOO NPORT-P` (`2019-Q3..2026-Q3`) + live `2026-12` SSGA `SPY` top-10 concentration (issuer-merged top-10 in `index_top10_concentration_pct`, unmerged securities in `index_top10_securities_pct`), PLUS quarterly public-company snapshots across all `9` bellwethers (`NVDA`, `MSFT`, `GOOGL`, `META`, `AMZN`, `ORCL`, `TSM`, `ASML`, `AVGO`) covering `2024-Q1`..latest `2026-Q3`/`2026-Q4` earnings plus `2021-Q4`, `2022-Q4`, `2023-Q4` annual cycle anchors (~`135` public-company rows, ~`1,887` total rows); parse Shiller `ie_data.xls` with a pure-TS OLE2/CFB+BIFF8 reader and SSGA `SPY` `.xlsx` with native `node:zlib` `inflateRawSync` XML reader (zero new npm packages).
- **`P4.13-Q2` (Valuation Multiples, Honest `forward_pe: null`, Split/ADR/Multi-Class Normalization, Non-Overlapping Cash EV & Private-Lab Boundary)**: Keep `forward_pe` strictly `null` (never mislabeling audited trailing P/E as proprietary sell-side consensus forward P/E or scraping crumb-gated Yahoo `v10/v7`); compute `market_cap_or_valuation_usd_b`, `enterprise_value_usd_b`, `trailing_pe`, `ev_to_ebitda`, and `price_to_sales_or_arr` deterministically from audited SEC EDGAR XBRL TTM fundamentals (reusing cached `P4.12` `companyfacts` for 8 issuers + fetching `broadcom` `CIK 0001730168` + `P4.12` TSMC FY2025/ASML EUR FX conventions) paired with Yahoo `v8/finance/chart` daily close on the exact post-earnings trading day (or year-end close for `2021–2023` baselines); normalize splits via `events.splits` + diluted share counts (`WeightedAverageNumberOfDilutedSharesOutstanding`, handling `GOOGL`/`META` multi-class shares); apply explicit `adrRatio: 5` for `TSM` (`1 ADR = 5 ordinary shares`, preventing `$9T` `5×` error); compute `CashAndSTInvestments` with strict non-overlapping tag precedence (`CashCashEquivalentsAndShortTermInvestments` alone OR `CashAndCashEquivalentsAtCarryingValue + MarketableSecuritiesCurrent`, never double-counting); and defer `entity_scope: 'private_lab'` rows to `P4.14`/`P4.17` primary-source audits.
- **`P4.13-Q3` (Timestamp-Aware Reaction Window & HTML-Verified `capex_guidance_direction`)**: Compute exact 1-trading-day (`post_earnings_reaction_pct`) and 5-trading-day (`post_earnings_5d_reaction_pct`) reactions mechanically from SEC `acceptanceDateTime` UTC hour: releases at `>= 19:00 UTC` (all 7 US issuers' after-close `8-K` Item `2.02` filings) measure `close(T+1) / close(T) - 1`; pre-market `< 13:30 UTC` (`TSM`/`ASML` `6-K`s) and mid-session `13:30–19:00 UTC` (`ASML 2024-10-15@15:34Z` leak) measure `close(T) / close(T-1) - 1` (documenting intraday timestamp in `notes`); cache `Public-Domain` SEC `8-K` Exhibit `99.1` / `10-Q` / `6-K` HTML releases and apply an HTML-anchor-verified `AUDITED_CAPEX_GUIDANCE_OVERLAY` strictly for CapEx Spenders (`MSFT`, `GOOGL`, `META`, `AMZN`, `ORCL`, `TSM`) where primary SEC filings state a formal CapEx guidance raise (`raised`), reaffirmation (`maintained`), or cut (`cut`) — keeping `not_applicable` for CapEx Recipients/Suppliers (`NVDA`, `AVGO`, `ASML`) and periods without formal SEC CapEx guidance revisions, while documenting exact quarterly CapEx YoY% & guidance quotes in `capex_guidance_notes`.
- **`P4.13-Q4` (Adapter #38 `equity-cycles`, SQLite Views #30–#31, Ring 2 Dossier & Finding #48)**: Implement zero-auth Adapter #38 (`packages/pipeline/src/adapters/equity-cycles.ts`, `id: 'equity-cycles'`, `providerId: 'shiller-cape'`, `requiredEnvVars: []`, `optionalEnvVars: ['SEC_EDGAR_USER_AGENT']`, reusing `DEFAULT_SEC_EDGAR_USER_AGENT` `'ai-research/0.4 (nikdelvin.dev@gmail.com)'` so `http-cache.ts` & `harness.test.ts` stay untouched; add pacing entries for `shiller-cape`, `fred-bls`, `yahoo-finance`, `ssga-spy` in `rate-limiter.ts`; update `shiller-cape` & `fred-bls` caveats in `providers.yaml` preserving YAML comments; reuse existing `source_id`s like `src-broadcom-10k-fy2026` via `preserveCanonicalSourceEnrichments()`); add SQLite view **#30 `v_equity_valuation_cycles`** (1881–2026 monthly CAPE, historical percentile rank, TR CAPE, ECY, real 10Y yield, HY/IG/Baa spreads, S&P 500 top-10 concentration) and view **#31 `v_investor_patience_thermometer`** (quarterly bellwether multiples + `1d`/`5d` reactions joined with `corporate_financials` CapEx/OCF/FCF, updating `dist/views/` to `32` JSON exports); author SQLite-anchored Ring 2 dossier `content/macro/equity-valuation-cycles-and-investor-patience-2026.md` (strictly academic non-investment-advice) with steelmanned counter-evidence (CAPE accounting/buyback/tech-margin critiques & `TR CAPE`, `MSFT +15.51%` / `AMZN +15.32%` July 2026 rallies, tight `HY OAS 355 bps` & `BAA10Y 158 bps` vs. `DFII10 2.86%`/`ECY 0.75–0.96%`, and 1-day revenue/macro confounds); and append Paper VIII Finding **#48** (`find-equity-valuation-cycles-cape-concentration-credit-divergence-and-investor-patience-2026`, `evidence_tier: 'E1_DISCLOSED_EXACT'`).
- **`P4.13-Q5` (Mechanical CI Gate `Pass 4x` & Pure-TS Parser / Offline Replay Test Suite)**: Add `validator.ts` **Pass `4x`** enforcing `7` mechanical invariants on `parsed.equity_valuations` (unique key, scope/period consistency, Shiller cycle bounds, credit-spread bps scale guard, top-10 concentration coherence, public-company valuation/ADR/reaction sanity, and CapEx-guidance citation guard); add negative unit tests for Pass `4x` + update `viewsWritten.length` `30 -> 32` in `packages/cli/test/pipeline.test.ts`; and add `packages/pipeline/test/equity-cycles.test.ts` testing BIFF8 Shiller parsing (incl. `.10` October date & `ECY` decimal→`%`), OOXML `SPY` `.xlsx` dual-class merge (`r >= 6`), `VOO NPORT-P` XML parser, FRED monthly aggregation & `% → bps`, Yahoo split + `TSM 5:1` ADR + `acceptanceDateTime` pre-market/mid-session/after-close reaction math, non-overlapping cash EV, and `0`-diff / `0`-conflict `append_only` offline replay.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Non-Investment-Advice & Academic Neutrality**: Strictly empirical economic research anchored in audited public filings, Yale academic data, and Federal Reserve series. No price targets, trading signals, or editorialized bubble calls.
  - **Append-Only Temporal Immutability & Table Policy**: `equity_valuations` uses **`append_only`** (`staging.ts:62`). Deterministic `snapshot_id = sanitizeSlug('eq-' + entityScopePrefix + '-' + tickerOrIndex.toLowerCase() + '-' + period.toLowerCase(), 96)` guarantees `0`-diff / `0`-conflict offline replay. `sources` uses `upsert` protected by `preserveCanonicalSourceEnrichments()`; `prisma_logs` and `synthesis_findings` are `append_only`.
  - **License & Provenance**: `shiller-cape` (`Academic-Open`), `fred-bls` & SEC filings/NPORT-P (`Public-Domain`), `yahoo-finance` / `ssga-spy` (`All-Rights-Reserved` / `metadata_only`). Never mirror full commercial binaries or proprietary HTML in Git; cache strictly inside gitignored `.cache/raw/<provider>/<YYYY-MM-DD>/` with real SHA-256 hashes.
  - **Zero `.env` / Zero Anti-Bot or Crumb Bypass**: All used endpoints are zero-auth (`shillerdata.com`, `fred.stlouisfed.org/graph/fredgraph.csv`, `data.sec.gov` / `www.sec.gov`, `ssga.com` SPY `.xlsx`, Yahoo `v8/finance/chart`). Never bypass Stooq JS browser checks or Yahoo `v10/v7` `HTTP 401 Invalid Crumb`.
- **All 9 Verified Live Upstream Quirks (`AGENTS.md` §6)**:
  1. **Shiller GoDaddy Dynamic UUID URL & BIFF8 Quirks**: Bare `.../downloads/ie_data.xls` stops at `2024.09` (`Last-Modified: Wed, 04 Sep 2024`), whereas `https://shillerdata.com/` HTML links to a versioned UUID path (`ie_data.xls?ver=1796408277969`, `Last-Modified: Fri, 04 Dec 2026`, `1,872` rows `1871.01..2026.12`, `1,752` CAPE rows `1881.01..2026.12`). Parse dates safely with `y = Math.floor(d)` and `m = Math.round((d - y) * 100)` so `.10` (October) never truncates to `1`; read col `16` (`Excess CAPE Yield`, decimal × `100` → `%`), NOT col `18` (`Real Total Bond Returns`); handle `E` lag in `2026.10..12` honestly as `null`.
  2. **FRED Rolling 3-Year Cap on ICE BofA OAS**: `BAMLH0A0HYM2` and `BAMLC0A0CM` return only `2023-12-26..2026-12-23` (`786`/`785` obs) even when requesting `cosd=1996-12-31`, whereas `DFII10` (`2003-01-02..2026-12-22`, `5,997` obs) and Moody's `BAA10Y` (`1986-01-02..2026-12-23`, `10,244` obs) return full history. Multiply spread series (`%`) by `100` to store `bps`; skip blank holiday observations.
  3. **S&P 500 Top-10 Concentration Dual-Class & `r >= 6` OOXML Row Offset**: Vanguard 500 `VOO` (`CIK 0000036405`, Series `S000002839`) exposes `29` quarterly `NPORT-P` XML filings (`2019-Q3..2026-Q3`) via `browse-edgar` Atom feed (`2026-09-30`: `40.5624%` issuer-merged vs. `39.0481%` securities); SSGA `SPY` `.xlsx` (`2026-12-23`, `504` equities) omits empty row 4 so data begins strictly at XML row attribute `r >= 6` (NOT `.slice(5)`!), yielding `38.2776%` issuer-merged (`GOOGL 2.681% + GOOG 2.155% = 4.836%`, adding `LLY 1.672%`) vs. `36.6055%` securities.
  4. **Blocked / Crumb-Gated Price Feeds**: Stooq returns a JS browser verification HTML gate (`noindex,nofollow`) and Yahoo `v10/quoteSummary` + `v7/quote` return `HTTP 401 Invalid Crumb` — never bypass; use zero-auth Yahoo `v8/finance/chart/{SYM}?period1=...&period2=...&interval=1d&events=splits`.
  5. **Split-Adjusted Closes vs. Historical SEC Shares**: Yahoo `v8/chart` closes are retroactively split-adjusted (`NVDA` 4:1 `2021-07-20` & 10:1 `2024-06-10`; `AVGO` 10:1 `2024-07-15`; `AMZN` 20:1 `2022-06-06`; `GOOGL` 20:1 `2022-07-18`). Adjust historical pre-split diluted shares forward by the cumulative post-date split factor before multiplying by split-adjusted close.
  6. **`TSM` `5:1` ADR Ratio & Multi-Class Diluted Shares**: `TSM` NYSE price represents `5` Taiwan ordinary shares (`adrRatio: 5`) — dividing ordinary diluted shares (`25.928B`) by `5` (`5.186B` ADRs) prevents a `5×` (`~$9T`) market-cap error. Use `WeightedAverageNumberOfDilutedSharesOutstanding` across all US issuers so `GOOGL`/`META` dual-class share totals are exact.
  7. **Non-Overlapping Cash Tag Precedence for EV**: Prefer `CashCashEquivalentsAndShortTermInvestments` alone; only if absent/stale for that period end, sum `CashAndCashEquivalentsAtCarryingValue + MarketableSecuritiesCurrent` (or `ShortTermInvestments` / `AvailableForSaleSecuritiesDebtSecuritiesCurrent`) so cash is never double-counted.
  8. **SEC `acceptanceDateTime` Reaction Windows & Archived Submissions**: US `8-K` Item `2.02` releases file `>= 19:00 UTC` (after close → `close(T+1)/close(T) - 1`); `TSM`/`ASML` `6-K`s file pre-market `< 13:30 UTC` or mid-session (`ASML 2024-10-15@15:34Z` leak) (`close(T)/close(T-1) - 1` + intraday note). Paginate `meta-ai` archived `submissions-001.json` to reach early-2024 `8-K` `2.02` filings, and pass explicit `'User-Agent': resolveSecUserAgent(ctx.env)` (`'ai-research/0.4 (nikdelvin.dev@gmail.com)'`) leaving `http-cache.ts` & `harness.test.ts` untouched.
  9. **CapEx Spender vs. Supplier Discipline**: Only formally announced CapEx-guidance revisions verified verbatim in cached `8-K` Exhibit `99.1`/`10-Q`/`6-K` HTML receive `'raised' | 'maintained' | 'cut'` across the 6 spenders (`MSFT`, `GOOGL`, `META`, `AMZN`, `ORCL`, `TSM`). Suppliers (`NVDA`, `AVGO`, `ASML`) and non-revision quarters stay `'not_applicable'`.
- **YAML / Canonical Preservation**: Preserve all comments in `data/registries/providers.yaml` and protect prior `sources.jsonl` metadata (`src-broadcom-10k-fy2026`, `P4.12` SEC sources) via `preserveCanonicalSourceEnrichments()`.

---

## Proposed Changes

### Component 1 — Schemas, Registries & Pipeline (`packages/schema`, `packages/pipeline`)

#### [MODIFY] `packages/schema/src/macro.ts`
- Append `19` nullable/defaulted fields to `EquityMarketSnapshotSchema` (keeping all `18` existing fields & semantics untouched):
  - `as_of_date: IsoDateSchema.nullable().default(null)`
  - `fiscal_period: z.string().min(4).nullable().default(null)`
  - `sec_accession_number: z.string().regex(/^\d{10}-\d{2}-\d{6}$/).nullable().default(null)`
  - `shiller_tr_cape: z.number().positive().nullable().default(null)`
  - `shiller_excess_cape_yield_pct: z.number().nullable().default(null)`
  - `shiller_real_price: z.number().positive().nullable().default(null)`
  - `shiller_real_earnings: z.number().nullable().default(null)`
  - `shiller_gs10_pct: z.number().nullable().default(null)`
  - `index_top10_securities_pct: z.number().min(0).max(100).nullable().default(null)`
  - `ig_credit_spread_bps: z.number().nonnegative().nullable().default(null)`
  - `baa_10y_spread_bps: z.number().nonnegative().nullable().default(null)`
  - `trailing_pe: z.number().positive().nullable().default(null)`
  - `enterprise_value_usd_b: z.number().positive().nullable().default(null)`
  - `ttm_revenue_usd_b: z.number().nonnegative().nullable().default(null)`
  - `ttm_ebitda_usd_b: z.number().nullable().default(null)`
  - `ttm_net_income_usd_b: z.number().nullable().default(null)`
  - `earnings_release_date: IsoDateSchema.nullable().default(null)`
  - `post_earnings_5d_reaction_pct: z.number().nullable().default(null)`
  - `capex_guidance_notes: z.string().min(1).nullable().default(null)`

#### [MODIFY] `packages/schema/src/manifest.ts`
- Add FTS5 `searchFields` on the `equity_valuations` entry (keep `DATASET_MANIFEST.length === 55`):
  ```ts
  searchFields: {
    title: 'ticker_or_index',
    body: ['period', 'fiscal_period', 'org_id', 'capex_guidance_direction', 'capex_guidance_notes', 'notes']
  }
  ```

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add positive & negative tests for extended `EquityMarketSnapshotSchema` (`shiller_tr_cape`, `baa_10y_spread_bps`, `enterprise_value_usd_b`, `earnings_release_date`, malformed `sec_accession_number`, negative `ig_credit_spread_bps`, `index_top10_securities_pct > 100`, `DATASET_MANIFEST.length === 55`).

#### [NEW] `packages/pipeline/src/adapters/equity-cycles.ts`
- Zero-auth Adapter **#38** (`equityCyclesAdapter: SyncAdapter`, `id: 'equity-cycles'`, `providerId: 'shiller-cape'`, `ring: '2'`, `paperId: 'paper_3'`, `requiredEnvVars: []`, `optionalEnvVars: ['SEC_EDGAR_USER_AGENT']`).
- Reuse `DEFAULT_SEC_EDGAR_USER_AGENT`, `resolveSecUserAgent`, `parseFredExuseuAnnualRates`, and `P4.12` cached SEC `companyfacts`/`submissions` files when available (with zero-auth live fetch fallback for `broadcom` `CIK 0001730168` and any uncached artifacts).
- Export pure, unit-testable functions:
  - `extractShillerXlsUrl(html)` → resolves latest GoDaddy UUID `ie_data.xls?ver=...` URL from `shillerdata.com`.
  - `parseShillerBiff8Xls(bytes)` → pure-TS OLE2/CFB + BIFF8 reader extracting `Data` sheet rows `>= 1881.01` (`period`, `realPrice`, `realEarnings`, `gs10Pct`, `cape`, `trCape`, `excessCapeYieldPct` from col `16 * 100`), handling `.10` October date rounding and trailing `E` nulls.
  - `parseFredCsvMonthly(csvText, scaleToBps)` → aggregates daily `fredgraph.csv` to month-end/monthly-mean observations (`YYYY-MM`), skipping `.`/blank cells and multiplying `%` → `bps` when `scaleToBps` is true.
  - `parseVooNportAtomFeed(atomXml)` → extracts `(accessionNumber, filingDate)` entries for `S000002839`.
  - `parseNportHoldingsTop10(xmlText)` → computes issuer-merged (`GOOGL+GOOG` normalized) and unmerged security-level top-10 equity (`assetCat === 'EC'`) weights + `reportDate`.
  - `parseSsgaSpyXlsxTop10(bytes)` → native `node:zlib` `inflateRawSync` OOXML ZIP reader extracting `asOfDate` (`B3`) and equity holdings from XML row attribute `r >= 6` (excluding `CASH_USD` / `-`), returning issuer-merged and unmerged top-10 weights.
  - `computePostEarningsReaction(bars, releaseDate, acceptanceUtc)` → applies `>= 19:00Z` → `close(T+1)/close(T) - 1` vs. `< 19:00Z` → `close(T)/close(T-1) - 1` plus `5d` trading-day return (`T+5` or `T+4` relative to base), noting mid-session releases.
  - `extractTtmFundamentalsAndEv(companyFacts, cfg, asOfDate, fxRates)` → derives TTM revenue/EBITDA (`OperatingIncome + D&A`)/net income, split-normalized diluted shares (`adrRatio: 5` for `TSM`), total financial debt, non-overlapping cash & ST investments, and EV (`marketCap + debt - cash`).
  - `computeBellwetherMultiples(marketCap, ev, ttm)` → computes `trailing_pe`, `ev_to_ebitda`, `price_to_sales_or_arr` (honestly `null` if denominator `<= 0` or missing; `forward_pe` strictly `null`).
  - `verifyGuidanceAnchorsAgainstHtml(htmlText, requiredSubstrings)` → strips HTML tags/entities and throws if verbatim guidance anchors are absent from cached SEC `8-K` Ex `99.1` / `10-Q` / `6-K` HTML.
  - `buildEquitySnapshotId(scope, tickerOrIndex, period)` → `sanitizeSlug('eq-' + scopePrefix + '-' + tickerOrIndex.toLowerCase() + '-' + period.toLowerCase(), 96)`.
  - Declarative `AUDITED_CAPEX_GUIDANCE_OVERLAY` keyed by `(ticker, sec_accession_number)` covering verified `raised`/`maintained`/`cut` guidance revisions for the 6 CapEx spenders (`MSFT`, `GOOGL`, `META`, `AMZN`, `ORCL`, `TSM`).

#### [MODIFY] `packages/pipeline/src/index.ts`
- Register and export `equityCyclesAdapter` as Adapter **#38** in `ADAPTER_REGISTRY`.

#### [MODIFY] `packages/pipeline/src/rate-limiter.ts`
- Add pacing limits in `DEFAULT_PROVIDER_LIMITS`:
  - `'shiller-cape': { minIntervalMs: 300, maxConcurrent: 1 }`
  - `'fred-bls': { minIntervalMs: 250, maxConcurrent: 2 }`
  - `'yahoo-finance': { minIntervalMs: 300, maxConcurrent: 2 }`
  - `'ssga-spy': { minIntervalMs: 300, maxConcurrent: 1 }`

#### [NEW] `packages/pipeline/test/equity-cycles.test.ts`
- Deterministic fixture unit tests covering:
  1. `extractShillerXlsUrl` + `parseShillerBiff8Xls` (incl. `.10` October date rounding, col 16 `ECY` decimal→`%` vs. col 18 bond returns, and trailing `E` null handling).
  2. `parseFredCsvMonthly` (`% → bps` scaling, blank holiday filtering, monthly ordering).
  3. `parseVooNportAtomFeed` + `parseNportHoldingsTop10` (dual-class `Alphabet Inc` merge) and `parseSsgaSpyXlsxTop10` (`r >= 6`, `CASH_USD` filter, `GOOGL+GOOG` merge).
  4. `computePostEarningsReaction` across after-close (`>=19:00Z`), pre-market (`<13:30Z`), and mid-session (`ASML 2024-10-15@15:34Z`) timestamps (`1d` & `5d` returns).
  5. `extractTtmFundamentalsAndEv` & `computeBellwetherMultiples` (split adjustments for `NVDA`/`AVGO`, `TSM 5:1` ADR normalization, non-overlapping cash tag precedence, `forward_pe === null`).
  6. `verifyGuidanceAnchorsAgainstHtml` positive/negative test.
  7. `0`-diff / `0`-conflict `append_only` offline replay executing `runAdapter` twice against cached fixtures.

---

### Component 2 — Validation, SQLite Views & CLI (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Add **Pass `4x`** right after Pass `4w` enforcing `7` mechanical invariants on `parsed.equity_valuations`:
  1. Unique `(entity_scope, ticker_or_index, period)` tuple.
  2. Scope/period consistency: `public_company` ⇒ non-null `org_id` & `/^\d{4}-Q[1-4]$/`; `market_index` ⇒ `org_id === null` & `/^\d{4}-(0[1-9]|1[0-2])$/` & non-null `shiller_cape` when `ticker_or_index === 'SP500' && period >= '1881-01'`.
  3. Shiller cycle bounds: `shiller_cape` in `[4, 80]`; `shiller_tr_cape >= shiller_cape * 0.95` when both non-null; `shiller_excess_cape_yield_pct` in `[-10, 25]`.
  4. Credit-spread bps scale guard: `hy_credit_spread_bps` in `[100, 3000]` (catches raw `%`); `ig_credit_spread_bps` in `[20, 1500]` and `<= hy_credit_spread_bps` when both present; `baa_10y_spread_bps` in `[50, 1500]`.
  5. Top-10 concentration coherence: `index_top10_concentration_pct >= index_top10_securities_pct - 0.05` when both present.
  6. Public-company valuation sanity: `market_cap_or_valuation_usd_b` in `[1, 10000]` (catches `TSM` `5×` ADR / `10×` split bugs), `enterprise_value_usd_b > 0`, `|post_earnings_reaction_pct| <= 60`, `earnings_release_date <= '2030-12-31'`.
  7. CapEx-guidance audit guard: `capex_guidance_direction !== 'not_applicable'` requires non-null `capex_guidance_notes` AND non-null `earnings_release_date`.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Add SQLite view **#30 `v_equity_valuation_cycles`** (monthly `SP500` cycle 1881–2026 with `PERCENT_RANK()`/`shiller_cape_pct_rank` window, `shiller_tr_cape`, `shiller_excess_cape_yield_pct`, `shiller_gs10_pct`, `real_10y_yield_pct`, `hy_credit_spread_bps`, `ig_credit_spread_bps`, `baa_10y_spread_bps`, `index_top10_concentration_pct`, `index_top10_securities_pct`).
- Add SQLite view **#31 `v_investor_patience_thermometer`** (quarterly `public_company` rows joined with `orgs` and left-joined onto `corporate_financials` on `(org_id, fiscal_period)` exposing `market_cap_or_valuation_usd_b`, `enterprise_value_usd_b`, `trailing_pe`, `ev_to_ebitda`, `price_to_sales_or_arr`, `capex_guidance_direction`, `post_earnings_reaction_pct`, `post_earnings_5d_reaction_pct`, `capex_usd_b`, `operating_cash_flow_usd_b`, `free_cash_flow_usd_b`, `share_buybacks_usd_b`). Total JSON exports in `dist/views/` becomes **`32`** (`31` views + `summary.json`).

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(30)` → `32`.
- Add negative unit tests covering all `7` **Pass `4x`** invariants (duplicate key, `public_company` missing `org_id` / bad period, `shiller_tr_cape < shiller_cape * 0.95` col swap, raw `%` `hy_credit_spread_bps: 3.55`, `index_top10_securities_pct > index_top10_concentration_pct`, `TSM` `5×` ADR `market_cap_or_valuation_usd_b: 12000`, `capex_guidance_direction: 'raised'` missing `capex_guidance_notes` / `earnings_release_date`).

---

### Component 3 — Canonical Data, Dossiers & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/providers.yaml`
- Update `shiller-cape` and `fred-bls` caveats (preserving all YAML comments) documenting the GoDaddy dynamic UUID URL, BIFF8 `.10` / col 16 `ECY` quirks, FRED 3-year rolling cap on `BAMLH0A0HYM2`/`BAMLC0A0CM` vs. full-history `DFII10`/`BAA10Y`, and `metadata_only` `SEC NPORT-P` / `SSGA SPY` / Yahoo `v8/chart` usage.

#### [MODIFY] `data/macro/equity-valuations.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Populate via `bun run sync equity-cycles && bun run merge <run-id> --apply` (~`1,887` rows: `1,752` monthly `SP500` + ~`135` public-company rows across `9` bellwethers, reusing existing SEC `source_id`s such as `src-broadcom-10k-fy2026` protected by `preserveCanonicalSourceEnrichments()`, appending new real-SHA-256 `PrimarySource` records, plus `1` `PrismaScreeningLog`).

#### [NEW] `content/macro/equity-valuation-cycles-and-investor-patience-2026.md`
- SQLite-anchored Ring 2 empirical dossier (strictly academic non-investment-advice) citing live queries across `equity_valuations`, `v_equity_valuation_cycles`, `v_investor_patience_thermometer`, and `v_corporate_financials_panel`:
  1. **145-Year Shiller CAPE, TR CAPE & ECY Regimes (1881–2026)** (`1929.09=32.56`, `1999.12=44.20`, `2021.11=38.58`, `2026.08=41.09` #2 all-time, `2026.12=38.33` / `TR_CAPE=40.78` / `ECY=0.96%`).
  2. **Real-Yield vs. Credit-Spread Divergence** (`DFII10=2.86%` vs. benign `HY OAS=355 bps`, `IG OAS=96 bps`, `BAA10Y=158 bps` compared against 1999–2000, 2008, 2020, 2022 peaks).
  3. **S&P 500 Top-10 Concentration Trajectory (2019–2026)** (`VOO NPORT-P` Q3 2026 `40.56%` issuer-merged / `39.05%` securities → Dec 2026 `SPY` `38.28%` / `36.61%`, AI-weighted mega-cap share).
  4. **9-Bellwether Valuation Multiples & Buyback Trend** (`NVDA`, `MSFT`, `GOOGL`, `META`, `AMZN`, `ORCL`, `TSM`, `ASML`, `AVGO`; `forward_pe: null` transparency; `TSM 5:1` ADR & `GOOGL`/`META` multi-class notes).
  5. **Investor Patience Thermometer (`2024–2026`)** (timestamp-aligned `1d`/`5d` post-earnings reactions vs. verbatim `8-K` Ex `99.1`/`6-K` CapEx guidance revisions joined with `P4.12` CapEx/OCF/FCF).
  6. **Steelmanned Counter-Evidence, Methodology Limits & Non-Investment-Advice Notice** (CAPE GAAP/buyback/tech-margin critiques & `TR CAPE`, July 2026 `MSFT +15.51%` / `AMZN +15.32%` rallies, tight credit spreads signaling zero systemic stress yet, 1-day revenue/macro confounds, truncated ICE BofA 3-year window).

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Finding #48** (`find-equity-valuation-cycles-cape-concentration-credit-divergence-and-investor-patience-2026`, `finding_kind: 'empirical_law'`, `rings: ['2', '3', '4']`, `paper_ids: ['paper_3', 'paper_4', 'paper_5', 'paper_8']`, `evidence_tier: 'E1_DISCLOSED_EXACT'`, linked to `blk/capex-depreciation-patience`, `mech-deflation-capex-margin-squeeze`, and `regime-e-bubble-reset-digestion` / competing regimes).
- Update `ATTRIBUTION.md` (Shiller Yale Stock Market Data, St. Louis FRED `DFII10`/`BAMLH0A0HYM2`/`BAMLC0A0CM`/`BAA10Y`, SEC `NPORT-P` Vanguard 500, SSGA `SPY` holdings, Yahoo Finance `v8/chart`).
- Update `AGENTS.md` §5/§6 (`31` views / `32` JSON exports, Pass `4x`, Adapter #38 `equity-cycles`, 9 verified quirks).
- Mark `P4.13` as `[x]` in `ROADMAP.md` with `2026-12-26` date and concise verified empirical summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (after `bun run merge <run-id> --apply && bun run build:db`):
   - `bun run query "SELECT entity_scope, ticker_or_index, COUNT(*) AS rows, MIN(period) AS min_p, MAX(period) AS max_p FROM equity_valuations GROUP BY 1,2 ORDER BY 1,2;"`
   - `bun run query "SELECT COUNT(*) AS missing_cape FROM equity_valuations WHERE entity_scope='market_index' AND ticker_or_index='SP500' AND period >= '1881-01' AND shiller_cape IS NULL;"` *(MUST equal `0`!)*
   - `bun run query "SELECT COUNT(*) AS bad_bps FROM equity_valuations WHERE (hy_credit_spread_bps IS NOT NULL AND hy_credit_spread_bps < 100) OR (ig_credit_spread_bps IS NOT NULL AND ig_credit_spread_bps < 20) OR (baa_10y_spread_bps IS NOT NULL AND baa_10y_spread_bps < 50);"` *(MUST equal `0`!)*
   - `bun run query "SELECT COUNT(*) AS bad_conc FROM equity_valuations WHERE index_top10_concentration_pct IS NOT NULL AND index_top10_securities_pct IS NOT NULL AND index_top10_securities_pct > index_top10_concentration_pct + 0.05;"` *(MUST equal `0`!)*
   - `bun run query "SELECT period, ROUND(shiller_cape,2) AS cape, ROUND(shiller_tr_cape,2) AS tr_cape, ROUND(shiller_excess_cape_yield_pct,2) AS ecy_pct, ROUND(shiller_gs10_pct,2) AS gs10, ROUND(real_10y_yield_pct,2) AS dfii10, ROUND(hy_credit_spread_bps,0) AS hy_bps, ROUND(baa_10y_spread_bps,0) AS baa_bps, ROUND(index_top10_concentration_pct,2) AS top10_iss FROM v_equity_valuation_cycles WHERE period IN ('1929-09','1999-12','2009-03','2021-11','2022-10','2024-12','2025-12','2026-08','2026-09','2026-12') ORDER BY period;"`
   - `bun run query "SELECT ticker_or_index, period, ROUND(market_cap_or_valuation_usd_b,1) AS mcap_b, ROUND(trailing_pe,1) AS pe, ROUND(ev_to_ebitda,1) AS ev_ebitda, capex_guidance_direction, ROUND(post_earnings_reaction_pct,2) AS r1d, ROUND(post_earnings_5d_reaction_pct,2) AS r5d, ROUND(capex_usd_b,2) AS capex_b FROM v_investor_patience_thermometer WHERE period >= '2025-Q1' ORDER BY ticker_or_index, period;"`
   - `bun run search "shiller"` *(verify FTS5 indexing on `equity_valuations`)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check `share_buybacks_usd_b`, TTM revenues, and financial debt against `P4.12` `corporate_financials` (`0` numerical drift).
   - Cross-check `NVDA`/`AVGO` market-cap/revenue leadership against `P4.04` `v_chip_supply_quarterly` compute shares (`NVDA 66.26%`, `AVGO-TPU 19.72%`).
   - Verify `VOO NPORT-P` Q3 2026 (`40.56%`) vs. `SPY` Dec 2026 (`38.28%`) top-10 constituent parity and dual-class Alphabet merging.
   - Document steelmanned counter-evidence: buyback-adjusted `TR CAPE` vs. naive CAPE, accounting changes (SFAS 142/GAAP goodwill), secular high-margin software composition, tight credit OAS spreads (`HY 355 bps`, `BAA10Y 158 bps`), July 2026 hyperscaler post-earnings rallies (`MSFT +15.51%`, `AMZN +15.32%`), and revenue/macro confounds on 1-day event returns.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**:
   - `bun test packages/pipeline/test/equity-cycles.test.ts packages/schema/test/schema.test.ts packages/cli/test/pipeline.test.ts packages/pipeline/test/harness.test.ts`
   - `bun run sync equity-cycles --offline --dry-run` → verify `0` added / `0` updated / `0` conflicts / `0` staged file drift.
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.13): ingest Shiller CAPE, FRED credit spreads, S&P top-10 concentration, and earnings reactions" --branch auto/phases-4-8 --mode implement --unit phase_4_step_13 --step P4.13 --json`
4. **Threaded Phase 4 Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 4 --step P4.13 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver via Gmail reply helper onto thread `1a2b099619d04fad`.
