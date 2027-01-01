# Implementation Plan — `P4.12` (Ingest SEC EDGAR XBRL Audited Corporate Financials & `ASC 280` Customer Concentration)

## Goal Description
Ingest audited quarterly and annual SEC EDGAR filings via zero-auth Adapter #37 (`packages/pipeline/src/adapters/sec-edgar.ts`, `providerId: 'sec-edgar-xbrl'`) into canonical `data/macro/corporate-financials.jsonl` for all **8 Ring 2 anchor issuers**: **`microsoft` (`0000789019`), `alphabet` (`0001652044`), `meta-ai` (`0001326801`), `amazon` (`0001018724`), `nvidia` (`0001045810`), `oracle` (`0001341439`), `tsmc` (`0001046179`), and `asml` (`0000937966`)**. Combine Layer 1 structured XBRL facts (`data.sec.gov/api/xbrl/companyfacts/CIK{10}.json` + `data.sec.gov/submissions/CIK{10}.json`) with Layer 2 cached `Public-Domain` SEC Archives HTML filings (`www.sec.gov/Archives/edgar/data/...`) for disclosures stripped from `companyfacts` (`ASC 280` >=10% major-customer concentration, hyperscaler server useful-life changes, uncommenced data-center leases & unconsolidated VIE/RVG commitments, NVIDIA Data Center segment revenue, and TSMC FY2025 `20-F` audited financials). Expose SQLite view #29 **`v_corporate_financials_panel`** (**`30` JSON exports** including `summary.json`), enforce 7 cross-field accounting/duration/FX/`ASC 280` invariants mechanically via `validator.ts` **Pass `4w`**, author the SQLite-anchored Ring 2 dossier **`content/macro/sec-edgar-ai-capex-debt-concentration-2026.md`** cross-reconciling `P4.03`–`P4.06`, and append Paper VIII Finding **#47** (`find-sec-edgar-capex-fcf-inversion-uncommenced-leases-and-asc280-concentration-2026`, `E1_DISCLOSED_EXACT`).

**`ROADMAP.md` Completion Gate**: Pull quarterly/annual `10-K`/`10-Q` (plus FPI `20-F`/`6-K`) XBRL facts (CapEx, total debt, lease/SPV footnotes, D&A, GPU useful life, FCF, revenue, and `ASC 280` >=10% major-customer concentration disclosures such as NVIDIA's ~4–5 mega-customers) for MSFT, GOOGL, META, AMZN, NVDA, ORCL, TSMC, and ASML.

---

## Locked Decisions From `grill.md`
- **`P4.12-Q1` (Multi-Taxonomy XBRL Panel Scope, FPI `20-F`/`6-K` & Additive Schema)**: Keep `55`-table `DATASET_MANIFEST`; expand `filing_type` enum additively to `['10-K', '10-Q', '20-F', '6-K', 'private_disclosed']`; add `16` nullable/defaulted fields (`period_kind`, `period_start_date`, `period_end_date`, `filing_date`, `sec_accession_number`, `reporting_currency`, `fx_rate_to_usd`, `operating_cash_flow_usd_b`, `operating_lease_liability_usd_b`, `finance_lease_liability_usd_b`, `uncommenced_lease_commitments_usd_b`, `unconsolidated_vie_rvg_exposure_usd_b`, `stock_based_compensation_usd_b`, `share_repurchases_usd_b`, `ai_revenue_scope_note`, `footnote_audit_notes`) + FTS5 `searchFields` on `corporate_financials`; ingest all `8` target companies across FY2021–latest 2026 audited annuals (`10-K`/`20-F`) PLUS standalone `10-Q` quarterly rows from FY2023 Q1 through latest late-2026 `10-Q` (strictly de-cumulating 6M/9M YTD cash flows into standalone ~90-day quarters, filtering out Amazon 364d TTM-in-10-Q and Oracle `2199-12-31` sentinels, and NEVER fabricating synthetic Q4 `10-Q` rows).
- **`P4.12-Q2` (Two-Layer Provenance, Zero-Auth User-Agent & FX Translation)**: Implement Adapter #37 (`packages/pipeline/src/adapters/sec-edgar.ts`, `id: 'sec-edgar'`, `providerId: 'sec-edgar-xbrl'`, `requiredEnvVars: []`, `optionalEnvVars: ['SEC_EDGAR_USER_AGENT']`) passing an explicit SEC-compliant `'User-Agent'` header (`ctx.env.SEC_EDGAR_USER_AGENT?.trim() || DEFAULT_SEC_EDGAR_USER_AGENT`, preserving `http-cache.ts` & `harness.test.ts` unchanged): (1) fetch & cache `companyfacts/CIK{10}.json` + `submissions/CIK{10}.json` for all 8 CIKs (`16` JSON payloads under `.cache/raw/sec-edgar-xbrl/<YYYY-MM-DD>/`, `>= 120ms` pacing, `<= 2` concurrent); (2) fetch & cache primary SEC Archives HTML filings (`www.sec.gov/Archives/edgar/data/...`, `Public-Domain`, real SHA-256, reusing existing `source_id`s like `src-nvidia-10k-fy2026`, `src-nvidia-10q-q3-fy2027`, `src-tsmc-20f-fy2024`, `src-tsmc-20f-fy2025`, `src-asml-20f-fy2025` protected by `preserveCanonicalSourceEnrichments()`) and apply a declarative, accession-keyed, HTML-verified `AUDITED_SEC_FOOTNOTE_OVERLAY` for `ASC 280` customer concentration, hyperscaler server useful lives, uncommenced lease/VIE footnotes, NVIDIA Data Center segment revenue, and TSMC FY2025 `20-F` audited financials; (3) translate `TSMC` `2021–2024` via TSMC's own SEC `ifrs-full:USD` convenience facts, `TSMC` `2025` via `20-F` Fed H.10 `NT$31.37 = US$1.00`, and `ASML` `2021–2025` via official annual EUR/USD rates documented in ASML's `20-F` / Federal Reserve H.10 (`fx_rate_to_usd` explicitly stored on every row).
- **`P4.12-Q3` (Accounting Boundaries — Debt, Leases, SPVs, CapEx, AI Revenue & Useful Life)**: Enforce strict non-overlapping accounting taxonomy: (a) `total_debt_usd_b` = financial debt only (ST + LT notes/bonds/borrowings/CP), excluding operating (`operating_lease_liability_usd_b`) and finance (`finance_lease_liability_usd_b`) leases; (b) `off_balance_sheet_leases_spv_usd_b` = `uncommenced_lease_commitments_usd_b + unconsolidated_vie_rvg_exposure_usd_b` (auditing Meta's Note 5 text in Tick 2 to exclude any VIE lease commitment already inside the uncommenced lease total so `$0` is double-counted); (c) `capex_usd_b` = gross GAAP cash PP&E CapEx (`PaymentsToAcquirePropertyPlantAndEquipment` / `PaymentsToAcquireProductiveAssets`), preserving exact `free_cash_flow_usd_b = operating_cash_flow_usd_b - capex_usd_b` (`±$0.05B`) while tracking non-cash finance leases separately; (d) populate `ai_attributed_revenue_usd_b` ONLY for GAAP-audited AI-dominated segments (**NVIDIA Data Center segment**), leaving hyperscaler/foundry rows honestly `null` (`vendor_financing_exposure_usd_b` & `custom_asic_substitution_share_pct` honestly `null`, deferred to `P4.14`/`P4.21`); (e) populate `gpu_useful_life_years_accounting` strictly for the `5` hyperscaler server fleets (`MSFT`, `GOOGL`, `META`, `AMZN`, `ORCL`), leaving `NVDA`/`TSMC`/`ASML` `null`.
- **`P4.12-Q4` (SQLite Panel View, Cross-Reconciliation, Counter-Evidence & Finding #47)**: Add SQLite view #29 `v_corporate_financials_panel` (`30` JSON exports in `dist/views/`) joining `corporate_financials` + `orgs` and computing `capex_to_revenue_pct`, `capex_to_ocf_pct`, `fcf_margin_pct`, `da_to_capex_pct`, `sbc_to_ocf_pct`, `on_bs_debt_plus_leases_usd_b`, and `all_in_commitments_usd_b`; author SQLite-anchored Ring 2 dossier `content/macro/sec-edgar-ai-capex-debt-concentration-2026.md` reconciling 2021→2026 cash-flow inflection, `$1.28T+` uncommenced leases, `ASC 280` concentration cascade, server useful-life changes vs. Amazon's Jan 2025 `6->5 yr` AI/ML reversal, and `P4.03`–`P4.06` cross-ties alongside steelmanned counter-evidence (strictly non-investment-advice); and append Paper VIII Finding #47 (`find-sec-edgar-capex-fcf-inversion-uncommenced-leases-and-asc280-concentration-2026`, `evidence_tier: 'E1_DISCLOSED_EXACT'`).
- **`P4.12-Q5` (Mechanical Validator Gate `Pass 4w` & Offline Replay Tests)**: Add `validator.ts` Pass `4w` enforcing 7 mechanical invariants on `parsed.corporate_financials` (unique key, exact `sec_cik` parity vs. `orgs.yaml`, `period_kind`/duration guard & `<= '2030-12-31'`, FCF cash-flow identity `±0.05B`, FX completeness, off-BS decomposition `±0.05B`, and `ASC 280` + `ai_attributed_revenue_usd_b` bounds); add negative tests for Pass `4w` + update `viewsWritten.length` `29 -> 30` in `packages/cli/test/pipeline.test.ts`; and add `packages/pipeline/test/sec-edgar.test.ts` testing YTD de-cumulation, Amazon TTM & Oracle `2199-12-31`/`LongTermNotesAndLoans` quirks, FPI `20-F` (`ASML` EUR, `TSMC` IFRS + FY2025 supplement), explicit User-Agent resolution without `.env`, and `0`-diff / `0`-conflict `append_only` offline replay.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **License & Provenance**: All SEC filings & XBRL JSON APIs are U.S. government `Public-Domain` records. Store `storage_mode: 'metadata_only'` for `companyfacts`/`submissions` API snapshots and `storage_mode: 'structured_digest_only'` for SEC Archives HTML filings (never mirror full SEC HTML into Git; cache raw payloads solely in gitignored `.cache/raw/sec-edgar-xbrl/<YYYY-MM-DD>/` with real SHA-256 hashes).
  - **Zero `.env` / Zero Anti-Bot Bypass**: `data.sec.gov` and `www.sec.gov/Archives/edgar/` are zero-auth open APIs requiring only a descriptive `User-Agent` header and `<= 10 req/s` pacing (`rate-limiter.ts` already enforces `minIntervalMs: 120`, `maxConcurrent: 2`). Never create `.env` (`V11`).
  - **Append-Only Temporal Immutability & Table Policy**: `corporate_financials` uses **`append_only`** (`staging.ts:61`). Deterministic `snapshot_id = sanitizeSlug('cf-sec-' + orgId + '-' + fiscalPeriod.toLowerCase() + '-' + filingType.toLowerCase(), 96)` guarantees `0`-diff / `0`-conflict offline replay. `sources` uses `upsert` protected by `preserveCanonicalSourceEnrichments()`; `prisma_logs` and `synthesis_findings` are `append_only`.
  - **Non-Investment-Advice & Anti-Fabrication**: Strictly academic corporate-finance & industrial-economics research anchored in audited public filings. Zero synthetic Q4 `10-Q` rows; zero fabricated `ai_attributed_revenue_usd_b` / `gpu_useful_life_years_accounting` / `vendor_financing_exposure_usd_b` values.
- **All 8 Verified Live SEC EDGAR Quirks (`AGENTS.md` §6)**:
  1. **Meta Canonical Org Slug**: `meta-ai` (CIK `0001326801`), NOT `meta`. All 8 target org CIKs are already populated in `data/registries/orgs.yaml`.
  2. **`http-cache.ts:478` + `harness.test.ts:215` User-Agent Guard**: Calling `ctx.http.fetch({ providerId: 'sec-edgar-xbrl', ... })` without `SEC_EDGAR_USER_AGENT` throws UNLESS an explicit `User-Agent` header is passed in `options.headers`. Always pass `headers: { 'User-Agent': resolveSecUserAgent(ctx.env), 'Accept-Encoding': 'gzip' }` inside `sec-edgar.ts` — do NOT modify `http-cache.ts` or `harness.test.ts`.
  3. **FPI `20-F`/`6-K` Taxonomies & TSMC FY2025 Gap**: `asml` reports `us-gaap` in `EUR` (`20-F` only in `companyfacts`); `tsmc` reports `ifrs-full` in `TWD` + `USD` convenience (`20-F` `2021–2024` in `companyfacts`), while FY2025 `20-F` (`0001628280-26-025362`, filed `2026-04-16`) emitted only `1` `dei:EntityCommonStockSharesOutstanding` fact into `companyfacts` — requiring audited extraction directly from cached `tsm-20251231.htm` (`NT$3,809,054M / $121,423M` rev, `NT$1,272,411M` CapEx, `NT$2,274,975.6M / $72,520.7M` OCF, Fed H.10 `NT$31.37 = US$1.00`).
  4. **Amazon 364-Day TTM Cash Flows Inside `10-Q`s**: Amazon's `10-Q`s include trailing-12-month (`364d–365d`) cash-flow facts (`2025-10-01..2026-09-30` `$215.19B` CapEx vs. `$168.30B` OCF) tagged `form: '10-Q'`. Filter cash-flow candidates strictly by actual period duration (`340–380d` for annual; `75–105d` for standalone quarter; `165–195d` for 6M YTD; `255–285d` for 9M YTD) — never trust `form` alone!
  5. **Oracle Debt-Tag Switch & `2199-12-31` Sentinel**: Oracle's `companyfacts` lacks `LongTermDebtNoncurrent` and switched from `LongTermNotesPayable` + `DebtCurrent` (`10-K` FY26 `$122.34B + $7.20B = $129.54B`) to `LongTermNotesAndLoans` + `NotesPayableCurrent` (`10-Q` Q2 FY27 `$124.93B + $9.92B = $134.85B`); also emits `end: '2199-12-31'` maturity-bucket facts which must be filtered out.
  6. **US GAAP `10-Q` YTD Cash-Flow De-Cumulation**: `CapEx`, `OCF`, `D&A`, and `SBC` are reported YTD (`3M` in Q1, `6M` in Q2, `9M` in Q3) inside `10-Q` cash-flow statements. Compute standalone Q2 = `6M_YTD - Q1_3M` and standalone Q3 = `9M_YTD - 6M_YTD` (matched on identical `fy` / fiscal year `start` date).
  7. **`companyfacts` Strips Dimensional & Footnote Disclosures**: `ASC 280` >=10% major-customer concentration, GAAP segment revenue (NVIDIA Data Center), server useful-life changes, uncommenced lease commitments, and unconsolidated VIE/RVG exposures are completely absent from `companyfacts`. Extract and mechanically anchor-verify them directly against cached `www.sec.gov/Archives/edgar/data/` HTML filings (`verifyFootnoteAnchorsAgainstHtml`).
  8. **Meta Q3 2026 VIE/RVG Overlap Check (`$68.40B` vs. `$355.73B`)**: Meta's `10-Q` (`0001628280-26-066773`, Note 5) lists `$68.40B` total VIE exposure (`$4.73B` equity + `$18.48B` lease commitments + `$3.70B` future funding + `$41.49B` max RVGs) alongside `$355.73B` uncommenced leases (Note 4). Tick 2 MUST inspect the exact surrounding HTML text of Notes 4 & 5 so `$0` of VIE lease commitments is double-counted inside `off_balance_sheet_leases_spv_usd_b`.
- **YAML / Canonical Preservation**: Preserve all comments in `data/registries/providers.yaml` and preserve all prior `sources.jsonl` metadata (`src-asml-20f-fy2025`, `src-tsmc-20f-fy2024`, `src-tsmc-20f-fy2025`, `src-tsmc-q3-2026-6k`, `src-nvidia-10k-fy2026`, `src-nvidia-10q-q3-fy2027`) via `preserveCanonicalSourceEnrichments()`.

---

## Proposed Changes

### Component 1 — Schemas, Registries & Pipeline (`packages/schema`, `packages/pipeline`)

#### [MODIFY] `packages/schema/src/macro.ts`
- Expand `CorporateFinancialSnapshotSchema.filing_type` additively:
  `z.enum(['10-K', '10-Q', '20-F', '6-K', 'private_disclosed'])`
- Append `16` nullable/defaulted fields to `CorporateFinancialSnapshotSchema` (keeping all existing 17 fields & semantics intact):
  - `period_kind: z.enum(['annual', 'quarterly']).nullable().default(null)`
  - `period_start_date: IsoDateSchema.nullable().default(null)`
  - `period_end_date: IsoDateSchema.nullable().default(null)`
  - `filing_date: IsoDateSchema.nullable().default(null)`
  - `sec_accession_number: z.string().regex(/^\d{10}-\d{2}-\d{6}$/).nullable().default(null)`
  - `reporting_currency: z.enum(['USD', 'EUR', 'TWD']).default('USD')`
  - `fx_rate_to_usd: z.number().positive().nullable().default(null)` *(units of `reporting_currency` per `1 USD`; `null` or `1` for USD, e.g., `31.37` for TWD, `~0.85–0.95` for EUR)*
  - `operating_cash_flow_usd_b: z.number().nullable().default(null)`
  - `operating_lease_liability_usd_b: z.number().nonnegative().nullable().default(null)`
  - `finance_lease_liability_usd_b: z.number().nonnegative().nullable().default(null)`
  - `uncommenced_lease_commitments_usd_b: z.number().nonnegative().nullable().default(null)`
  - `unconsolidated_vie_rvg_exposure_usd_b: z.number().nonnegative().nullable().default(null)`
  - `stock_based_compensation_usd_b: z.number().nonnegative().nullable().default(null)`
  - `share_repurchases_usd_b: z.number().nonnegative().nullable().default(null)`
  - `ai_revenue_scope_note: z.string().min(1).nullable().default(null)`
  - `footnote_audit_notes: z.string().min(1).nullable().default(null)`

#### [MODIFY] `packages/schema/src/manifest.ts`
- Add FTS5 `searchFields` on the `corporate_financials` entry (keep `DATASET_MANIFEST.length === 55`):
  ```ts
  searchFields: {
    title: 'fiscal_period',
    body: ['org_id', 'filing_type', 'ai_revenue_scope_note', 'footnote_audit_notes']
  }
  ```

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add positive/negative unit tests for extended `CorporateFinancialSnapshotSchema` (`20-F`/`6-K` valid, negative `operating_lease_liability_usd_b` rejected, malformed `sec_accession_number` rejected, `fx_rate_to_usd: 0` rejected, `DATASET_MANIFEST.length === 55`).

#### [NEW] `packages/pipeline/src/adapters/sec-edgar.ts`
- Export constants & pure helpers for unit testing:
  - `DEFAULT_SEC_EDGAR_USER_AGENT = 'ai-research/0.4 (+https://github.com/nikdelvin/ai-research; contact: nikdelvin.dev@gmail.com)'`
  - `SEC_EDGAR_COMPANIES` (exact `org_id`, `ticker`, `cik`, `fyeMonth`, `primaryTaxonomy`: `'us-gaap' | 'ifrs-full'`, `primaryCurrency`: `'USD' | 'EUR' | 'TWD'`) for all 8 issuers (`microsoft`, `alphabet`, `meta-ai`, `amazon`, `nvidia`, `oracle`, `tsmc`, `asml`).
  - `resolveSecUserAgent(env)` → returns `env.SEC_EDGAR_USER_AGENT?.trim() || DEFAULT_SEC_EDGAR_USER_AGENT`.
  - `durationDays(start, end)` & `classifyDuration(days)` → `'quarterly'` (`75..105`), `'ytd_6m'` (`165..195`), `'ytd_9m'` (`255..285`), `'annual'` (`340..380`), else `null` (filters Amazon 364d TTM inside `10-Q` and Oracle `2199-12-31` maturity rows).
  - `decumulateYtdFlow(targetPeriodEnd, fiscalYearStart, candidates)` → extracts exact standalone ~90-day flow (`3M` direct, or `6M - 3M`, or `9M - 6M` matched on same `start` date, preferring latest `filed` date on restatements).
  - `extractTotalDebt(facts, taxonomy, unit, periodEnd)` → sums financial debt only (ST + LT notes/bonds/borrowings/CP, explicitly covering Oracle `LongTermNotesAndLoans + NotesPayableCurrent`, `DebtLongtermAndShorttermCombinedAmount`, `LongTermNotesPayable + DebtCurrent`, avoiding double-counting combined vs. split tags, excluding lease liabilities).
  - `extractLeaseLiabilities(facts, taxonomy, unit, periodEnd)` → extracts `operating_lease_liability_usd_b` (`OperatingLeaseLiability` or `Noncurrent + Current`) and `finance_lease_liability_usd_b` (`FinanceLeaseLiability` or `Noncurrent + Current`) cleanly without overlap.
  - `buildCorporateFinancialSnapshotId(orgId, fiscalPeriod, filingType)` → `sanitizeSlug('cf-sec-' + orgId + '-' + fiscalPeriod.toLowerCase() + '-' + filingType.toLowerCase(), 96)`.
  - `verifyFootnoteAnchorsAgainstHtml(htmlText, requiredSubstrings)` → strips HTML tags/entities and throws if any expected verbatim disclosure phrase/figure is absent from the cached SEC Archives filing HTML.
  - Declarative `AUDITED_SEC_FOOTNOTE_OVERLAY` keyed by `(org_id, sec_accession_number)` holding HTML-verified:
    - `ASC 280` `top_customers_count_disclosed` & `top_customers_revenue_share_pct` (NVDA FY2024–FY2026 & Q3 FY2027 `10-Q`, TSMC FY2023–FY2025 `20-F`, ASML FY2023–FY2025 `20-F`; plus `0`/null checks for broad-base hyperscalers when verified).
    - Hyperscaler `gpu_useful_life_years_accounting` timelines (`MSFT`, `GOOGL`, `META`, `AMZN` incl. Jan 2025 `6 -> 5` subset reversal, `ORCL`).
    - `uncommenced_lease_commitments_usd_b` & non-overlapping `unconsolidated_vie_rvg_exposure_usd_b` (verifying Meta Note 4 vs. Note 5 overlap directly in cached HTML before computing `off_balance_sheet_leases_spv_usd_b`).
    - `ai_attributed_revenue_usd_b` for **NVIDIA Data Center segment** (`FY24`–`FY26` + `FY27` quarters) with `ai_revenue_scope_note`.
    - `TSMC FY2025 20-F` audited financials extracted from cached `tsm-20251231.htm` (`NT$3,809.05B` rev, `NT$1,272.41B` CapEx, `NT$2,274.98B` OCF, depreciation, bonds/debt, Fed H.10 `NT$31.37 = US$1.00`) plus `ASML` annual official EUR/USD FX lookup table verified against `20-F` / Fed H.10.
- Adapter metadata & runtime (`secEdgarAdapter: SyncAdapter`):
  - `id: 'sec-edgar'`, `providerId: 'sec-edgar-xbrl'`, `ring: '2'`, `paperId: 'paper_3'`, `requiredEnvVars: []`, `optionalEnvVars: ['SEC_EDGAR_USER_AGENT']`.
  - Fetches & caches `companyfacts` + `submissions` (`16` JSONs) + targeted primary SEC Archives HTML filings (`Public-Domain`, real SHA-256) under `.cache/raw/sec-edgar-xbrl/<YYYY-MM-DD>/` via `ctx.http.fetch(...)` with explicit `headers: { 'User-Agent': resolveSecUserAgent(ctx.env), 'Accept-Encoding': 'gzip' }`.
  - Reuses existing `source_id`s already present in `data/observations/sources.jsonl` (`src-asml-20f-fy2025`, `src-tsmc-20f-fy2024`, `src-tsmc-20f-fy2025`, `src-nvidia-10k-fy2026`, `src-nvidia-10q-q3-fy2027`, etc.) and mints clean deterministic `src-<org>-<form>-<period>` IDs for newly fetched filings (`preserveCanonicalSourceEnrichments()` protects prior metadata).
  - Emits exact PRISMA counts (`identified`, `screened`, `included`, `excluded` covering filtered TTM/`2199-12-31`/pre-window facts) and sorted `corporate_financials` + `sources`.

#### [MODIFY] `packages/pipeline/src/index.ts`
- Register and export `secEdgarAdapter` as Adapter **#37** in `ADAPTER_REGISTRY`.

#### [NEW] `packages/pipeline/test/sec-edgar.test.ts`
- Deterministic fixture unit tests covering:
  1. US GAAP annual extraction + `10-Q` standalone YTD de-cumulation (`Q2 = 6M - 3M`, `Q3 = 9M - 6M`).
  2. Amazon `364d` TTM-inside-`10-Q` rejection (zero TTM leak into quarterly rows).
  3. Oracle `2199-12-31` maturity sentinel rejection + `LongTermNotesAndLoans + NotesPayableCurrent` debt-tag switch parity.
  4. FPI `20-F` handling (`ASML` `EUR` → `USD` with `fx_rate_to_usd`; `TSMC` `ifrs-full:USD` + FY2025 HTML-verified supplement).
  5. `resolveSecUserAgent` zero-auth fallback without `.env` and `verifyFootnoteAnchorsAgainstHtml` positive/negative failure test.
  6. Meta Note 4/5 non-double-counting assertion on `off_balance_sheet_leases_spv_usd_b`.
  7. `0`-diff / `0`-conflict `append_only` offline replay executing `runAdapter` twice against cached fixtures.

---

### Component 2 — Validation, SQLite Views & CLI (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Add **Pass `4w`** right after Pass `4v` validating `parsed.corporate_financials`:
  1. Unique `(org_id, fiscal_period, filing_type)` tuple.
  2. Exact `sec_cik` parity with `orgs.yaml` (`org.sec_cik === row.sec_cik` when `row.sec_cik !== null`).
  3. Strict `period_kind` & date-duration bounds: `10-K`/`20-F` ⇒ `period_kind === 'annual'` (`340–380d`); `10-Q`/`6-K` ⇒ `period_kind === 'quarterly'` (`75–105d`); `period_end_date <= filing_date` (when both present) and `period_end_date <= '2030-12-31'`.
  4. Cash-flow identity: when `free_cash_flow_usd_b`, `operating_cash_flow_usd_b`, and `capex_usd_b` are non-null, `|FCF - (OCF - CapEx)| <= 0.05`.
  5. FX completeness: `reporting_currency === 'USD'` ⇒ `fx_rate_to_usd === null || Math.abs(fx_rate_to_usd - 1) <= 1e-6`; `reporting_currency === 'EUR' | 'TWD'` ⇒ `fx_rate_to_usd !== null && fx_rate_to_usd > 0`.
  6. Off-BS decomposition: when `off_balance_sheet_leases_spv_usd_b`, `uncommenced_lease_commitments_usd_b`, and `unconsolidated_vie_rvg_exposure_usd_b` are non-null, `|off_bs - (uncommenced + vie_rvg)| <= 0.05`.
  7. `ASC 280` & AI-revenue sanity: if `top_customers_count_disclosed !== null && top_customers_count_disclosed > 0`, require `top_customers_revenue_share_pct !== null && top_customers_revenue_share_pct >= top_customers_count_disclosed * 10 - 0.5 && top_customers_revenue_share_pct <= 100`; if `0`, require `share_pct === null || share_pct === 0`; and if `ai_attributed_revenue_usd_b !== null && total_revenue_usd_b !== null`, require `ai_attributed_revenue_usd_b <= total_revenue_usd_b * 1.001`.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Add SQLite view **#29 `v_corporate_financials_panel`** (**`30` JSON exports** in `dist/views/` including `summary.json`), joining `corporate_financials cf JOIN orgs o ON o.id = cf.org_id`, ordered by `cf.org_id, cf.period_end_date, cf.filing_type`, exposing all core columns plus:
  - `capex_to_revenue_pct` (`ROUND(cf.capex_usd_b * 100.0 / NULLIF(cf.total_revenue_usd_b, 0), 2)`)
  - `capex_to_ocf_pct` (`ROUND(cf.capex_usd_b * 100.0 / NULLIF(cf.operating_cash_flow_usd_b, 0), 2)`)
  - `fcf_margin_pct` (`ROUND(cf.free_cash_flow_usd_b * 100.0 / NULLIF(cf.total_revenue_usd_b, 0), 2)`)
  - `da_to_capex_pct` (`ROUND(cf.depreciation_amortization_usd_b * 100.0 / NULLIF(cf.capex_usd_b, 0), 2)`)
  - `sbc_to_ocf_pct` (`ROUND(cf.stock_based_compensation_usd_b * 100.0 / NULLIF(cf.operating_cash_flow_usd_b, 0), 2)`)
  - `on_bs_debt_plus_leases_usd_b` (`ROUND(COALESCE(cf.total_debt_usd_b, 0) + COALESCE(cf.operating_lease_liability_usd_b, 0) + COALESCE(cf.finance_lease_liability_usd_b, 0), 3)`)
  - `all_in_commitments_usd_b` (`ROUND(COALESCE(cf.total_debt_usd_b, 0) + COALESCE(cf.operating_lease_liability_usd_b, 0) + COALESCE(cf.finance_lease_liability_usd_b, 0) + COALESCE(cf.off_balance_sheet_leases_spv_usd_b, 0), 3)`)

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(29)` → `30`.
- Add negative unit tests for **Pass `4w`**: (a) duplicate `(org_id, fiscal_period, filing_type)`, (b) `sec_cik` mismatch vs. `orgs.yaml`, (c) `10-Q` with 364-day duration (TTM leak), (d) `FCF !== OCF - CapEx` drift `> $0.05B`, (e) `EUR` row missing `fx_rate_to_usd`, (f) broken off-BS lease/VIE sum, (g) impossible `ASC 280` `top_customers_count_disclosed: 4` with `share_pct: 25`.

---

### Component 3 — Canonical Data, Dossiers & Synthesis Ledger (`data/`, `content/`, Docs)

#### [MODIFY] `data/registries/providers.yaml`
- Update `sec-edgar-xbrl` entry (preserving all YAML comments): `canonical_targets: ["corporate_financials", "sources"]` and concise verified caveats covering two-layer provenance, `User-Agent` header requirement, FPI `20-F` / TSMC FY2025 gap, Amazon TTM-in-`10-Q`, Oracle `LongTermNotesAndLoans` / `2199-12-31`, and YTD de-cumulation.

#### [MODIFY] `data/macro/corporate-financials.jsonl`, `data/observations/sources.jsonl`, `data/audits/prisma-logs.jsonl`
- Populate via `bun run sync sec-edgar && bun run merge <run-id> --apply` (~`115–140` audited annual + standalone quarterly rows across all 8 issuers, reusing existing SEC `source_id`s where present and appending newly fetched SEC filings/API snapshots with real SHA-256 hashes + `1` `PrismaScreeningLog`).

#### [NEW] `content/macro/sec-edgar-ai-capex-debt-concentration-2026.md`
- Concise, SQLite-anchored Ring 2 empirical dossier (strictly academic non-investment-advice) citing exact SQL queries from `corporate_financials`, `v_corporate_financials_panel`, `v_datacenter_pipeline`, and `v_chip_supply_quarterly`:
  1. **Executive Summary & 2021–2026 CapEx-to-OCF / FCF Inflection** (annual `10-K`/`20-F` + late-2026 standalone `10-Q` snapshot showing CapEx surges, Alphabet/Oracle/Amazon FCF inversions, D&A-to-CapEx lag).
  2. **Balance-Sheet Debt, On-BS Leases & Off-BS Uncommenced Lease / VIE Surge** (strict non-overlapping decomposition of financial debt, operating/finance leases, `$1.28T+` uncommenced leases, and Meta's Note 5 RVG exposure — setting up `P4.14`/`P4.16`).
  3. **`ASC 280` Customer Concentration Cascade** (`NVDA` direct/indirect concentration → `TSMC` top-2 `36%` → `ASML` top-4 `61.2%`; ODM billing-hub caveat).
  4. **Server / GPU Accounting Useful-Life Extensions vs. Reversal** (`MSFT`, `GOOGL`, `META`, `ORCL` vs. `AMZN` Jan 2025 `6 -> 5 yr` AI/ML subset shortening, setting up `P4.15`).
  5. **SBC Dilution & Buybacks Preview** (setting up `P4.17`).
  6. **Cross-Reconciliation With `P4.03`–`P4.06`** (hyperscaler CapEx vs. Epoch `$624.62B -> $1,574.24B` campuses, NVDA audited Data Center revenue vs. Epoch `P4.04` chip-sales prices, ASML `€32.67B` & TSMC FY2025 `NT$3,809.05B` parity).
  7. **Steelmanned Counter-Evidence, Methodology & Non-Investment-Advice Notice** (undiscounted 15–26 yr lease PV discount & renewal break clauses, `$600B+/yr` OCF cushion, ODM pass-through nuance, 15–40 yr building shell longevity, unfiled Q4 `10-Q` exclusion, FX translation sensitivity).

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append **Finding #47** (`find-sec-edgar-capex-fcf-inversion-uncommenced-leases-and-asc280-concentration-2026`, `finding_kind: 'empirical_law'`, `rings: ['2', '3', '4']`, `paper_ids: ['paper_3', 'paper_4', 'paper_5', 'paper_8']`, `evidence_tier: 'E1_DISCLOSED_EXACT'`, linked to `blk/capex-depreciation-patience`, `mech-deflation-capex-margin-squeeze`, and `regime-e-bubble-reset-digestion` / competing regimes).
- Update `ATTRIBUTION.md` with `SEC EDGAR XBRL Company Facts & Archives (Public-Domain)`.
- Update `AGENTS.md` §5/§6 (view count `29` / `30` JSON exports, Pass `4w`, Adapter #37 `sec-edgar`, 8 verified SEC EDGAR quirks).
- Mark `P4.12` as `[x]` in `ROADMAP.md` with `2026-12-26` date and concise verified empirical summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (after `bun run merge <run-id> --apply && bun run build:db`):
   - `bun run query "SELECT org_id, filing_type, period_kind, COUNT(*) AS rows, MIN(period_end_date) AS min_end, MAX(period_end_date) AS max_end FROM corporate_financials GROUP BY 1,2,3 ORDER BY 1,2,3;"`
   - `bun run query "SELECT COUNT(*) AS fcf_mismatches FROM corporate_financials WHERE free_cash_flow_usd_b IS NOT NULL AND operating_cash_flow_usd_b IS NOT NULL AND capex_usd_b IS NOT NULL AND ABS(free_cash_flow_usd_b - (operating_cash_flow_usd_b - capex_usd_b)) > 0.05;"` *(MUST equal `0`!)*
   - `bun run query "SELECT COUNT(*) AS bad_durations FROM corporate_financials WHERE period_start_date IS NOT NULL AND period_end_date IS NOT NULL AND ((period_kind='annual' AND (julianday(period_end_date)-julianday(period_start_date)) NOT BETWEEN 340 AND 380) OR (period_kind='quarterly' AND (julianday(period_end_date)-julianday(period_start_date)) NOT BETWEEN 75 AND 105));"` *(MUST equal `0`!)*
   - `bun run query "SELECT org_id, fiscal_period, filing_type, ROUND(total_revenue_usd_b,2) AS rev, ROUND(capex_usd_b,2) AS capex, ROUND(operating_cash_flow_usd_b,2) AS ocf, ROUND(free_cash_flow_usd_b,2) AS fcf, ROUND(total_debt_usd_b,2) AS debt, ROUND(off_balance_sheet_leases_spv_usd_b,2) AS off_bs, gpu_useful_life_years_accounting AS life_y, top_customers_count_disclosed AS asc280_n, top_customers_revenue_share_pct AS asc280_pct FROM v_corporate_financials_panel WHERE period_end_date >= '2025-01-01' ORDER BY org_id, period_end_date;"`
   - `bun run query "SELECT org_id, fiscal_period, total_revenue_usd_b, ai_attributed_revenue_usd_b, ai_revenue_scope_note FROM corporate_financials WHERE ai_attributed_revenue_usd_b IS NOT NULL ORDER BY period_end_date;"`
   - `bun run search "uncommenced"` *(verify FTS5 indexing on `corporate_financials`)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Cross-check NVIDIA FY2024–FY2026 & Q1–Q3 FY2027 audited Data Center revenue against `P4.04` Epoch AI modeled NVIDIA chip sales (`v_chip_supply_quarterly`).
   - Cross-check 5-hyperscaler trailing CapEx + uncommenced leases against `P4.03` Epoch AI frontier campus CapEx (`$624.62B` active / `$1,574.24B` planned).
   - Cross-check ASML FY2025 `EUR 32.67B` & TSMC FY2025 `NT$3,809.05B` directly against `P4.05` & `P4.06` canonical dossiers (`0` numerical drift).
   - Inspect Meta Q3 2026 `10-Q` Notes 4 & 5 verbatim HTML text to confirm zero overlap between `$355.73B` uncommenced leases and `$18.48B` VIE lease commitments.
   - Document steelmanned counter-evidence: undiscounted 15–26 yr lease obligations vs. PV liability, `$600B+/yr` aggregate OCF capacity, ODM billing-hub vs. end-user concentration, and building-shell vs. silicon useful lives.

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Offline-Replay Tests**:
   - `bun test packages/pipeline/test/sec-edgar.test.ts packages/schema/test/schema.test.ts packages/cli/test/pipeline.test.ts packages/pipeline/test/harness.test.ts`
   - `bun run sync sec-edgar --offline --dry-run` → verify `0` added / `0` updated / `0` conflicts / `0` staged file drift.
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0`).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.12): ingest SEC EDGAR XBRL corporate financials and ASC 280 concentration" --branch auto/phases-4-8 --mode implement --unit phase_4_step_12 --step P4.12 --json`
4. **Threaded Phase 4 Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 4 --step P4.12 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver via Gmail reply helper onto thread `1a2b099619d04fad`.
