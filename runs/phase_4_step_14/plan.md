# Implementation Plan — `P4.14` (Forensic Accounting Audit: Off-Balance-Sheet SPVs (`Beignet Investor LLC`), Circular Money-Cycling & Customer-Concentration Risk (`ASC 810`/`842`/`606`/`280`))

## Goal Description
Audit GAAP-compliant balance-sheet, credit-support, revenue-cycling, depreciation, and buyer-concentration structures from primary 2025–2026 SEC EDGAR filings, BIS reports, S&P Global/Moody's rating commentary, and the `1999–2000` Lucent/Nortel SEC enforcement benchmark. Extend `StructuredFinancingDealSchema` additively (keeping the **`55`-table `DATASET_MANIFEST`**), backfill `coreweave` & `nebius` CIKs and append `7` counterparty/creditor/benchmark orgs (`160 → 167` in `data/registries/orgs.yaml`), reuse all verified `P4.12` SEC `source_id`s alongside `6–9` new `metadata_only` `PrimarySource` rows, populate **`23` primary-sourced rows** in `data/macro/structured-financing-deals.jsonl` (`append_only`), enforce `7` cross-field anti-double-counting/temporal/provenance invariants via `validator.ts` **Pass `4y`**, add SQLite view **#32 `v_structured_financing_audit`** (**`33` JSON exports** = `32` views + `summary.json`), author the SQLite-anchored Ring 2 dossier **`content/macro/forensic-spvs-circular-financing-concentration.md`**, and append Paper VIII **Finding #49** (`find-forensic-spvs-rvgs-circular-credit-loops-and-asc280-reverse-reflexivity-2026`, `E1_DISCLOSED_EXACT`).

**`ROADMAP.md` Completion Gate**: Audit GAAP-compliant balance-sheet & revenue-cycling structures from primary SEC footnotes, S&P/Moody's rating memos, and BIS reports: (1) off-balance-sheet SPVs/VIEs & Residual Value Guarantees (e.g., Meta–Blue Owl Richland Parish LA *Project Beignet* / `Beignet Investor LLC` 20/80 JV, USD 27.3B debt, 4-yr renewable operating leases), (2) circular equity-for-compute & vendor-backstop loops (`NVIDIA` ↔ `CoreWeave`/`OpenAI`, `MSFT` ↔ `OpenAI`, `AMZN`/`GOOGL` ↔ `Anthropic`), (3) server/GPU depreciation life extensions, and (4) extreme buyer concentration & reverse-reflexivity risk (`NVIDIA` deriving ~45–60%+ revenue from ~4–5 hyperscalers who are simultaneously building in-house ASICs and constitute ~35% of the S&P 500).

---

## Locked Decisions From `grill.md`
- **`P4.14-Q1` (Additive `StructuredFinancingDealSchema`, Overlap Flags & Array FKs)**: Keep `55`-table `DATASET_MANIFEST`; extend `StructuredFinancingDealSchema` (`packages/schema/src/macro.ts`) strictly additively with: (a) `4` new enum values in `gaap_accounting_mechanism`: `'ASC_815_credit_derivative_guarantee'`, `'ASC_850_related_party_revenue'`, `'ASC_842_uncommenced_lease_commitment'`, and `'useful_life_shortening_reversal'`; (b) `10` additive nullable/defaulted fields: `counterparty_org_ids`, `as_of_date`, `sec_accession_number`, `evidence_tier`, `deal_status`, `circular_flow_direction`, `annual_earnings_or_da_impact_usd_b`, `reconsolidation_overlap_group`, `include_in_net_off_bs_sum`, and `secondary_source_ids`; wire `counterparty_org_ids -> orgs` and `secondary_source_ids -> sources` as array FKs in `packages/schema/src/manifest.ts` and expand `searchFields.body` with `gaap_accounting_mechanism`, `circular_flow_direction`, `reconsolidation_overlap_group`, and `deal_status`.
- **`P4.14-Q2` (Deal Ledger Corpus `23` Deals & `P4.14` vs. `P4.15`–`P4.17` Scope)**: Populate `data/macro/structured-financing-deals.jsonl` (`append_only`) with **`23` primary-sourced deals** spanning all `5` `deal_type`s: Off-Balance-Sheet SPVs/VIEs & Credit-Support Guarantees (`6`), Circular Equity-for-Compute & Vendor-Backstop Loops (`7`), GPU-Collateralized Neocloud Debt Baseline (`2`), Server/GPU Depreciation Useful-Life Changes (`6`), and 1999–2000 Historical Benchmark (`2`, `deal_status: 'historical_benchmark'`, `include_in_net_off_bs_sum: false`). Strictly defer deep private-credit/insurer/pension counterparty chains (`Blue Owl`/`Apollo`/`Blackstone`/`PIMCO`/`Magnetar` `2001 vs 2008` test) to `P4.16`, GPU spot-price salvage-value decay to `P4.15`, and reverse-acquihires/SBC/Form 4 insiders to `P4.17`.
- **`P4.14-Q3` (Org Registry Hygiene `160 → 167`, CIK Backfills & SEC Provenance)**: Reuse all existing `P4.12` `Public-Domain` SEC `source_id`s with zero duplication; append `6–9` new `metadata_only` `PrimarySource` rows cached under `.cache/raw/forensic-financing/2026-12-26/` (`src-coreweave-10q-q3-2026`, `src-coreweave-10k-fy2025`, `src-blue-owl-10q-q3-2026` if referenced, live-verified `bis.org` March 2026 QR / Bulletins 120 & 140, SEC `LR-18715` Lucent & Nortel enforcement releases, and WAF-403 `spglobal.com` / paywalled Moody's memos with honest `content_sha256: null` — never bypassing WAFs or committing `404` URLs); update `data/registries/orgs.yaml` (preserving YAML comments) to backfill `coreweave` (`0001769628`) & `nebius` (`0001513845`) `sec_cik` and append `7` orgs (`sb-energy`, `crux-ai`, `pimco`, `blackrock` `0002012383`, `magnetar`, `lucent-technologies`, `nortel-networks`, `160 → 167`); verify verbatim footnote anchors against cached SEC HTMLs and record `1` `PrismaScreeningLog`.
- **`P4.14-Q4` (SQLite View #32, Ring 2 Forensic Dossier & Finding #49)**: Add SQLite view **#32 `v_structured_financing_audit`** (`dist/views/`: `32 → 33` JSON exports) joining `structured_financing_deals` with `orgs`, `sources`, and latest `corporate_financials` and exposing `net_off_bs_contribution_usd_b`; author SQLite-anchored 7-section Ring 2 dossier `content/macro/forensic-spvs-circular-financing-concentration.md` integrating GAAP reconsolidation, circular loops vs. `1999–2000` Lucent/Nortel, depreciation extensions vs. Amazon's `6 → 5 yr` reversal, `ASC 280` × `P4.04` custom ASICs × `P4.13` S&P top-10 reverse-reflexivity, CoreWeave debt/cancellable deferred revenue baseline, and steelmanned counter-evidence; append Paper VIII **Finding #49** (`find-forensic-spvs-rvgs-circular-credit-loops-and-asc280-reverse-reflexivity-2026`, `E1_DISCLOSED_EXACT`).
- **`P4.14-Q5` (Mechanical CI Gate `Pass 4y` & Negative Tests)**: Add `validator.ts` **Pass `4y`** enforcing `7` invariants on `structured_financing_deals` (deduplicated arrays, temporal `as_of_date >= announced_date`, historical exclusion from `include_in_net_off_bs_sum`, SPV vehicle/GAAP mechanism guard, depreciation-as-non-debt guard, circular flow direction + counterparty FK guard, and `E1` accession/date guard); add `7` negative tests + update `viewsWritten.length` `32 → 33` in `packages/cli/test/pipeline.test.ts` and schema tests in `packages/schema/test/schema.test.ts`.

---

## Guardrails & Upstream Quirks Verified
- **Epistemic / Legal / Security Guardrails (`AGENTS.md` §4)**:
  - **Non-Investment-Advice & Academic Neutrality**: Strictly empirical forensic accounting research anchored in audited public SEC filings, BIS publications, and SEC enforcement records. Zero fraud accusations against lawful GAAP structures; explicitly distinguish lawful `ASC 810`/`842`/`815`/`850`/`606` disclosures from `1999–2000` SEC-adjudicated Lucent accounting fraud (`LR-18715`).
  - **SPDX Snapshot Allowlist & Zero WAF/Paywall Bypass**: Use `storage_mode: 'metadata_only'` on all new `PrimarySource` rows. Do NOT store `full_markdown_snapshot` for proprietary memos or non-allowlisted docs. NEVER bypass `spglobal.com` WAF `403` or paywalled Moody's reports — record honest `content_sha256: null` when blocked.
  - **Append-Only Temporal Immutability**: `structured_financing_deals` uses **`append_only`** (`staging.ts:63`), as do `prisma_logs` and `synthesis_findings`. Use deterministic `deal_id` slugs.
  - **Anti-Double-Counting Discipline**: `include_in_net_off_bs_sum` mechanically separates gross headline deal values from non-overlapping re-consolidated off-BS obligations:
    - Meta Louisiana + Texas Note 5: record **`$45.196B`** non-overlapping (`$3.703B` future funding + `$41.493B` max RVG), explicitly flagging the `$18.476B` initial lease commitments as overlapping Note 10 `$355.73B` (`reconsolidation_overlap_group: 'meta-note5-note10-leases'`).
    - NVIDIA CoreWeave `$2.0B` equity + MSA backstop: set `include_in_net_off_bs_sum: false` because any active backstop overlaps NVIDIA's `$32B` Note 10 neocloud pool (`reconsolidation_overlap_group: 'nvda-neocloud-backstops'`).
    - CoreWeave recourse (`$41.60B`) and non-recourse (`$5.27B`) debt: on-BS debt (`on_balance_sheet_recognized_usd_b` populated; `off_balance_sheet_contingent_usd_b: 0` or `null`, `include_in_net_off_bs_sum: false` so neocloud debt is not double-counted as hyperscaler off-BS debt).
    - Depreciation life shifts (`6` deals): `include_in_net_off_bs_sum: false` (income-statement timing shifts, not off-BS liabilities).
    - `1999–2000` Lucent/Nortel (`2` deals): `deal_status: 'historical_benchmark'`, `include_in_net_off_bs_sum: false`.
- **Verified Upstream Quirks (`AGENTS.md` §6 + Tick 1 Probes)**:
  1. **SEC EDGAR `User-Agent`**: Always send `User-Agent: ai-research/0.4 (nikdelvin.dev@gmail.com)` (`(+https://...)` URLs trigger Akamai WAF `HTTP 403`).
  2. **BIS URL Migration**: `https://www.bis.org/publ/bisbull140.htm` & `.pdf` returned `HTTP 404` while `https://www.bis.org/publ/qtrpdf/r_qt2603.htm` redirected `HTTP 200` to `https://www.bis.org/publications/qr-202603`. In Tick 2, resolve and live-verify the current `/publications/...` URLs for BIS Bulletin No. 120 (Jan 2026) and Bulletin No. 140 (Oct 2026) before committing `sources.jsonl` — never commit `404` URLs.
  3. **S&P Global Ratings WAF**: `spglobal.com` returned `HTTP 403` — keep honest `content_sha256: null` and note WAF restriction in `sources.jsonl`.
  4. **CoreWeave Live CIK & Q3 2026 `10-Q`**: `CRWV` (`CIK 0001769628`), `crwv-20260930.htm` (`0001769628-26-000465`, filed `2026-11-12`) returns `HTTP 200`. Confirm exact GPU useful life from `CRWV` `FY2025 10-K` Note 1 in Tick 2 before populating the `CRWV` depreciation row (never assume `6 yr` without checking verbatim HTML!).
  5. **YAML / Canonical Preservation**: Preserve all comments in `data/registries/orgs.yaml` and protect existing `P4.12`/`P4.13` `sources.jsonl` records.

---

## Proposed Changes

### Component 1 — Schema, Manifest FKs & Schema Tests (`packages/schema`)

#### [MODIFY] `packages/schema/src/macro.ts`
- Extend `StructuredFinancingDealSchema` strictly additively (keeping all existing `14` fields intact):
  - Append `4` enum values to `gaap_accounting_mechanism`:
    - `'ASC_815_credit_derivative_guarantee'`
    - `'ASC_850_related_party_revenue'`
    - `'ASC_842_uncommenced_lease_commitment'`
    - `'useful_life_shortening_reversal'`
  - Append `10` nullable/defaulted fields:
    - `counterparty_org_ids: z.array(SlugIdSchema).default([])`
    - `as_of_date: IsoDateSchema.nullable().default(null)`
    - `sec_accession_number: z.string().regex(/^\d{10}-\d{2}-\d{6}$/).nullable().default(null)`
    - `evidence_tier: EvidenceTierSchema.default('E1_DISCLOSED_EXACT')`
    - `deal_status: z.enum(['active', 'announced_uncommenced', 'partially_drawn', 'amended_expanded', 'historical_benchmark']).default('active')`
    - `circular_flow_direction: z.enum(['equity_to_cloud_commit', 'credit_guarantee_to_hardware_demand', 'vendor_backstop_to_neocloud_gpu_purchase', 'jv_support_to_related_party_backlog', 'debt_collateralized_by_gpus', 'not_applicable']).default('not_applicable')`
    - `annual_earnings_or_da_impact_usd_b: z.number().nullable().default(null)`
    - `reconsolidation_overlap_group: z.string().min(1).nullable().default(null)`
    - `include_in_net_off_bs_sum: z.boolean().default(true)`
    - `secondary_source_ids: z.array(SlugIdSchema).default([])`
  - Ensure `EvidenceTierSchema` is imported from `./common.ts`.

#### [MODIFY] `packages/schema/src/manifest.ts`
- Keep `DATASET_MANIFEST.length === 55`. Update the `structured_financing_deals` entry:
  - Add array FKs: `{ field: 'counterparty_org_ids', targetTable: 'orgs', isArray: true }` and `{ field: 'secondary_source_ids', targetTable: 'sources', isArray: true }` alongside existing `sponsor_org_id -> orgs` and `source_id -> sources`.
  - Expand `searchFields.body` to `['deal_type', 'deal_status', 'spv_or_vehicle_name', 'counterparty_orgs', 'gaap_accounting_mechanism', 'circular_flow_direction', 'reconsolidation_overlap_group', 'economic_risk_holder_notes']`.

#### [MODIFY] `packages/schema/test/schema.test.ts`
- Add positive tests validating extended `StructuredFinancingDealSchema` (new GAAP enum values, `counterparty_org_ids`, `sec_accession_number`, `annual_earnings_or_da_impact_usd_b` accepting negative `-$2.92B` and positive `+$1.4B`, `include_in_net_off_bs_sum`, `DATASET_MANIFEST.length === 55`).
- Add negative tests rejecting malformed `sec_accession_number`, invalid `deal_status`, invalid `circular_flow_direction`, and invalid `gaap_accounting_mechanism` value.

---

### Component 2 — Validation (`Pass 4y`), SQLite View #32 & Tests (`packages/cli`)

#### [MODIFY] `packages/cli/src/validator.ts`
- Add **Pass `4y`** right after Pass `4x` checking all `parsed.structured_financing_deals` rows against `7` mechanical invariants (plus checking `source_id` filing type via `sourcesById` lookup):
  1. **Array Deduplication**: `gaap_accounting_mechanism`, `counterparty_org_ids`, and `secondary_source_ids` have zero duplicate entries.
  2. **Temporal Ordering**: `as_of_date === null || as_of_date >= announced_date`.
  3. **Historical Isolation**: `deal_status === 'historical_benchmark'` MUST have `include_in_net_off_bs_sum === false`.
  4. **SPV Structural Guard**: `deal_type === 'off_balance_sheet_spv'` requires non-null non-empty `spv_or_vehicle_name` AND at least one of `'ASC_810_VIE_non_consolidation'`, `'ASC_842_short_operating_lease'`, `'ASC_815_credit_derivative_guarantee'`, or `'residual_value_guarantee'` in `gaap_accounting_mechanism`.
  5. **Depreciation Non-Debt Guard**: `deal_type === 'depreciation_life_extension'` requires `'useful_life_extension'` or `'useful_life_shortening_reversal'` in `gaap_accounting_mechanism` AND `include_in_net_off_bs_sum === false`.
  6. **Circular-Flow / Backstop Completeness**: `deal_type === 'circular_equity_compute_loop'` or `'vendor_lease_backstop'` requires `circular_flow_direction !== 'not_applicable'` AND `counterparty_org_ids.length >= 1`.
  7. **`E1` Filing Provenance Guard**: `evidence_tier === 'E1_DISCLOSED_EXACT'` AND `deal_status !== 'historical_benchmark'` requires non-null `as_of_date`, AND whenever the linked `PrimarySource.canonical_url` contains `sec.gov/Archives/edgar/data/`, requires non-null `sec_accession_number`.

#### [MODIFY] `packages/cli/src/db-builder.ts`
- Add SQLite view **#32 `v_structured_financing_audit`** (updating `dist/views/` to **`33` JSON exports** = `32` views + `summary.json`):
  - CTE `latest_fin` selects each `org_id`'s latest `corporate_financials` row (`ROW_NUMBER() OVER (PARTITION BY org_id ORDER BY period_end_date DESC, filing_type ASC) = 1`).
  - Select columns from `structured_financing_deals d` joined with `orgs o` (`sponsor_org_id`), `sources ps` (`source_id`), and `LEFT JOIN latest_fin lf`:
    - All core deal identifiers, `deal_type`, `deal_status`, `sponsor_org_id`, `o.name AS sponsor_name`, `spv_or_vehicle_name`, `counterparty_org_ids`, `counterparty_orgs`, `announced_date`, `as_of_date`, `sec_accession_number`, `evidence_tier`, `circular_flow_direction`, `gaap_accounting_mechanism`, `principal_or_commitment_usd_b`, `sponsor_equity_share_pct`, `on_balance_sheet_recognized_usd_b`, `off_balance_sheet_contingent_usd_b`, `annual_earnings_or_da_impact_usd_b`, `reconsolidation_overlap_group`, `include_in_net_off_bs_sum`,
    - Derived `net_off_bs_contribution_usd_b`: `CASE WHEN d.include_in_net_off_bs_sum = 1 AND d.deal_status != 'historical_benchmark' THEN COALESCE(d.off_balance_sheet_contingent_usd_b, 0) ELSE 0 END`,
    - Sponsor balance-sheet context from `latest_fin`: `lf.fiscal_period AS sponsor_latest_fiscal_period`, `lf.total_debt_usd_b AS sponsor_on_bs_debt_usd_b`, `lf.off_balance_sheet_leases_spv_usd_b AS sponsor_reported_off_bs_usd_b`, `lf.capex_usd_b AS sponsor_latest_capex_usd_b`, `lf.free_cash_flow_usd_b AS sponsor_latest_fcf_usd_b`,
    - `economic_risk_holder_notes`, `d.source_id`, `ps.title AS source_title`, `ps.canonical_url AS source_url`.
  - Order by `CASE WHEN d.deal_status = 'historical_benchmark' THEN 1 ELSE 0 END, d.deal_type, d.principal_or_commitment_usd_b DESC, d.deal_id ASC`.

#### [MODIFY] `packages/cli/test/pipeline.test.ts`
- Update `expect(dbResult.viewsWritten.length).toBe(32)` → `33`.
- Add `7` negative unit tests exercising every **Pass `4y`** invariant (duplicate `gaap_accounting_mechanism` / `counterparty_org_ids`, `as_of_date < announced_date`, `historical_benchmark` with `include_in_net_off_bs_sum: true`, `off_balance_sheet_spv` missing `spv_or_vehicle_name`, `depreciation_life_extension` with `include_in_net_off_bs_sum: true`, `circular_equity_compute_loop` with `circular_flow_direction: 'not_applicable'`, and `E1_DISCLOSED_EXACT` SEC filing missing `sec_accession_number`).

---

### Component 3 — Canonical Data, Dossier, Synthesis Ledger & Docs (`data/`, `content/`, Root Docs)

#### [MODIFY] `data/registries/orgs.yaml` (Preserve All YAML Comments)
- Backfill verified `sec_cik`:
  - `coreweave`: `sec_cik: "0001769628"`
  - `nebius`: `sec_cik: "0001513845"`
- Append `7` orgs (`160 → 167`):
  - `sb-energy` (`industrial_supplier`, `US`, `sec_cik: null`, SoftBank-backed AI energy/data-center developer — verify founding/URL in Tick 2)
  - `crux-ai` (`frontier_lab`, `US`, `sec_cik: null`, unconsolidated Alphabet equity-method JV disclosed Q3 2026)
  - `pimco` (`capital_investor`, `US`, `sec_cik: null`, Pacific Investment Management Company LLC)
  - `blackrock` (`capital_investor`, `US`, `sec_cik: "0002012383"`, BlackRock, Inc.)
  - `magnetar` (`capital_investor`, `US`, `sec_cik: null`, Magnetar Capital)
  - `lucent-technologies` (`industrial_supplier`, `US`, `sec_cik: null`, historical 1996–2006 telecom equipment vendor)
  - `nortel-networks` (`industrial_supplier`, `CA`, `sec_cik: null`, historical telecom equipment vendor)

#### [MODIFY] `data/observations/sources.jsonl` & `.cache/raw/forensic-financing/2026-12-26/`
- **Reuse existing `P4.12` SEC `source_id`s** (zero duplicates):
  `src-meta-ai-10k-fy2025`, `src-meta-ai-10q-q3-fy2026`, `src-nvidia-10k-fy2026`, `src-nvidia-10q-q3-fy2027`, `src-microsoft-10k-fy2026`, `src-microsoft-10q-q1-fy2027`, `src-amazon-10k-fy2025`, `src-amazon-10q-q3-fy2026`, `src-alphabet-10k-fy2025`, `src-alphabet-10q-q3-fy2026`, `src-oracle-10k-fy2026`, `src-oracle-10q-q2-fy2027`.
- **Fetch, cache under `.cache/raw/forensic-financing/2026-12-26/`, compute real SHA-256, and append `6–9` `metadata_only` `PrimarySource` rows**:
  1. `src-coreweave-10q-q3-2026` — CoreWeave Q3 2026 `10-Q` (`0001769628-26-000465`, `crwv-20260930.htm`, `Public-Domain`, `HTTP 200`).
  2. `src-coreweave-10k-fy2025` — CoreWeave FY2025 `10-K` (look up accession in `CIK0001769628.json` submissions, `Public-Domain`, `HTTP 200`; verifies GPU useful life + NVIDIA MSA terms).
  3. `src-bis-qr-2026-03` — BIS Quarterly Review March 2026 (`https://www.bis.org/publications/qr-202603`, `HTTP 200`; verify exact article URL inside page).
  4. `src-bis-bulletin-120-2026` & `src-bis-bulletin-140-2026` — resolve and live-verify exact `bis.org/publications/...` URLs (NEVER commit `404` `/publ/bisbull140.htm`).
  5. `src-sec-lucent-lr-18715-2004` — SEC Litigation Release `LR-18715` (May 2004, Lucent `$1.14B` FY2000 accounting fraud settlement, `sec.gov`, `Public-Domain`).
  6. `src-sec-nortel-enforcement` — SEC press/litigation release for Nortel Networks FY2000–2003 accounting restatements & enforcement (`sec.gov`, `Public-Domain`).
  7. `src-sp-beignet-investor-rating-2025` — S&P Global Ratings `Beignet Investor LLC` `A+` rating memo (`All-Rights-Reserved`, WAF `403` → honest `content_sha256: null`).
  8. `src-moodys-ai-off-bs-leases-2026` — Moody's Ratings AI hyperscaler off-balance-sheet lease & credit memo (`All-Rights-Reserved`, verify live URL; honest `content_sha256: null` if paywalled/403).
- Verify verbatim footnote substring anchors against cached SEC HTMLs (`crwv-20260930.htm`, `crwv` FY25 `10-K`, plus cached `P4.12` HTMLs) using a quick inline check script in Tick 2 Stage 2.

#### [MODIFY] `data/macro/structured-financing-deals.jsonl` (`23` Target Rows — `append_only`)
| # | `deal_id` | `deal_type` | Sponsor → Counterparty IDs | Headline `$B` | `on_bs` / `off_bs` `$B` | `include_in_net_off_bs_sum` | Primary `source_id` |
| :-: | :--- | :--- | :--- | ---: | :---: | :---: | :--- |
| 1 | `deal-meta-blue-owl-beignet-la-2025` | `off_balance_sheet_spv` | `meta-ai` → `blue-owl`, `pimco`, `blackrock` | `27.294` | `1.826` / `31.815` *(FY25 Note 5 RVG+funding)* | `true` *(update note w/ Q3 combined overlap)* | `src-meta-ai-10k-fy2025` |
| 2 | `deal-meta-texas-venture-sopaipilla-2026` | `off_balance_sheet_spv` | `meta-ai` → `blue-owl` | `14.000` | `2.906` / `13.381` *(Q3 delta vs. FY25 Note 5 so #1+#2 = `$45.196B` exact!)* | `true` | `src-meta-ai-10q-q3-fy2026` |
| 3 | `deal-nvidia-sb-energy-ports-pike-2026` | `off_balance_sheet_spv` | `nvidia` → `sb-energy`, `openai` | `105.000` | `0.000` / `105.000` | `true` | `src-nvidia-10q-q3-fy2027` |
| 4 | `deal-nvidia-neocloud-power-guarantees-2026` | `off_balance_sheet_spv` | `nvidia` → `coreweave` *(note: check verbatim text in `nvda-10q-q3-fy2027`)* | `13.000` | `0.000` / `13.000` *(`$3.5B + $9.5B`)* | `true` | `src-nvidia-10q-q3-fy2027` |
| 5 | `deal-alphabet-unconsolidated-vies-2026` | `off_balance_sheet_spv` | `alphabet` → `crux-ai` | `31.900` | `0.000` / `31.900` *(`$20B` milestone + `$10B` Crux + `$1.9B` other)* | `true` | `src-alphabet-10q-q3-fy2026` |
| 6 | `deal-oracle-lessor-debt-guarantee-2026` | `vendor_lease_backstop` | `oracle` → *(verify lessor/DC counterparty in FY26 10-K)* | `3.300` | `0.000` / `3.300` | `false` *(already inside Note `$260B` uncommenced leases!)* | `src-oracle-10k-fy2026` |
| 7 | `deal-msft-openai-equity-revshare-2026` | `circular_equity_compute_loop` | `microsoft` → `openai` | `13.000` | `12.000` / `1.000` *(undrawn funding; note `$10.0B` Q1 FY27 rev & `$7.2B` AR)* | `true` | `src-microsoft-10q-q1-fy2027` |
| 8 | `deal-amzn-anthropic-notes-facility-2026` | `circular_equity_compute_loop` | `amazon` → `anthropic` | `133.000` | `18.000` / `15.000` *(undrawn milestone facility; `>$100B` AWS comm. noted)* | `true` | `src-amazon-10q-q3-fy2026` |
| 9 | `deal-amzn-openai-series-c-aws-2026` | `circular_equity_compute_loop` | `amazon` → `openai` | `188.000` | `50.000` / `0.000` *(`$138B` AWS 8-yr backlog noted separately from debt)* | `false` *(backlog, not debt)* | `src-amazon-10q-q3-fy2026` |
| 10 | `deal-googl-crux-ai-jv-backlog-2026` | `circular_equity_compute_loop` | `alphabet` → `crux-ai` | `16.800` | `0.000` / `0.000` | `false` *(`$10B` backstop already counted in deal #5)* | `src-alphabet-10q-q3-fy2026` |
| 11 | `deal-googl-anthropic-equity-cloud-2026` | `circular_equity_compute_loop` | `alphabet` → `anthropic` | *(verify exact figure in GOOGL 10-K/10-Q or secondary source)* | `0.000` | `false` | `src-alphabet-10q-q3-fy2026` |
| 12 | `deal-nvda-neocloud-cloud-backstops-2026` | `vendor_lease_backstop` | `nvidia` → `coreweave`, `nebius` | `60.000` | `0.000` / `60.000` *(`$28B` cloud + `$32B` neocloud)* | `true` | `src-nvidia-10q-q3-fy2027` |
| 13 | `deal-nvda-coreweave-equity-msa-2026` | `circular_equity_compute_loop` | `nvidia` → `coreweave` | `2.000` | `2.000` / `0.000` | `false` *(backstop subset inside deal #12)* | `src-coreweave-10q-q3-2026` |
| 14 | `deal-crwv-recourse-ddtl-oem-debt-2026` | `gpu_collateralized_debt` | `coreweave` → `magnetar` *(verify lenders in Q3 10-Q)* | `41.600` | `41.600` / `0.000` | `false` *(on-BS neocloud debt)* | `src-coreweave-10q-q3-2026` |
| 15 | `deal-crwv-nonrecourse-ddtl4-oem-2026` | `gpu_collateralized_debt` | `coreweave` → `nvidia` *(verify SPV subs in Q3 10-Q)* | `5.273` | `5.273` / `0.000` | `false` *(on-BS non-recourse sub debt)* | `src-coreweave-10q-q3-2026` |
| 16 | `deal-msft-server-life-4to6yr-2023` | `depreciation_life_extension` | `microsoft` → `microsoft` | `0.000` | `null` / `0.000` | `false` | `src-microsoft-10k-fy2026` |
| 17 | `deal-googl-server-life-4to6yr-2023` | `depreciation_life_extension` | `alphabet` → `alphabet` | `0.000` | `null` / `0.000` | `false` | `src-alphabet-10k-fy2025` |
| 18 | `deal-orcl-server-life-4to6yr-2025` | `depreciation_life_extension` | `oracle` → `oracle` | `0.000` | `null` / `0.000` | `false` | `src-oracle-10k-fy2026` |
| 19 | `deal-meta-server-life-5p5yr-2025` | `depreciation_life_extension` | `meta-ai` → `meta-ai` | `0.000` | `null` / `0.000` *(`annual_earnings_or_da_impact_usd_b: -2.92`)* | `false` | `src-meta-ai-10k-fy2025` |
| 20 | `deal-amzn-server-life-6to5yr-reversal-2025` | `depreciation_life_extension` | `amazon` → `amazon` | `0.000` | `null` / `0.000` *(`annual_earnings_or_da_impact_usd_b: 1.4`)* | `false` | `src-amazon-10k-fy2025` |
| 21 | `deal-crwv-gpu-fleet-useful-life-2025` | `depreciation_life_extension` | `coreweave` → `coreweave` | `0.000` | `null` / `0.000` *(verify exact yr in FY25 10-K!)* | `false` | `src-coreweave-10k-fy2025` |
| 22 | `deal-hist-lucent-vendor-financing-2000` | `circular_equity_compute_loop` | `lucent-technologies` → `lucent-technologies` | `8.100` | `null` / `8.100` | `false` *(`historical_benchmark`)* | `src-sec-lucent-lr-18715-2004` |
| 23 | `deal-hist-nortel-vendor-financing-2000` | `circular_equity_compute_loop` | `nortel-networks` → `nortel-networks` | *(verify exact SEC figure in Tick 2)* | `null` | `false` *(`historical_benchmark`)* | `src-sec-nortel-enforcement` |

*(Note: verify Meta FY25 Note 5 + Q3 2026 Note 5 delta arithmetic in Tick 2 so `deal #1 + deal #2` sums cleanly to `$45.196B` exact non-overlapping off-BS RVG+funding, and never leave any placeholder dollar amounts unverified against primary HTML!)*

#### [MODIFY] `data/audits/prisma-logs.jsonl`
- Append `1` `PrismaScreeningLog` documenting the `P4.14` forensic filing & BIS/rating-memo screening sweep.

#### [NEW] `content/macro/forensic-spvs-circular-financing-concentration.md`
- 7-section SQLite-anchored Ring 2 empirical dossier (with explicit Non-Investment-Advice academic notice):
  1. **Executive Summary** (headline reconsolidated totals vs. gross commitments, zero-fraud-conflation standard).
  2. **GAAP Footnote Reconsolidation — Off-Balance-Sheet SPVs/VIEs, RVGs & `ASC 815` Credit Derivatives** (Meta *Beignet* `$27.294B` + *Sopaipilla* `$14B` → `$45.196B` non-overlapping Note 5 vs. `$18.476B` Note 10 overlap; NVIDIA–SB Energy `$105B` + `$13B` `ASC 815` credit derivatives; Alphabet `$31.9B` VIEs; Oracle `$3.3B` lessor guarantee).
  3. **Circular Equity-for-Compute & Vendor-Backstop Loops vs. 1999–2000 Lucent/Nortel** (`MSFT↔OpenAI` `$10.0B` Q1 FY27 rev / `$7.2B` AR, `AMZN↔Anthropic/OpenAI`, `GOOGL↔Crux AI` `$10B↔$16.8B`, `NVDA↔Neoclouds/CoreWeave` `$60B` pool + `$2.0B` equity, benchmarked against SEC `LR-18715` Lucent `$8.1B` / `$1.14B` fraud).
  4. **Server & GPU Depreciation Schedules vs. `D&A / CapEx` Lag** (`MSFT`/`GOOGL`/`ORCL` `4→6 yr`, `META` `5.5 yr` `-$2.92B`, `AMZN` `6→5 yr` AI/ML reversal `+$1.4B`, `CRWV` verified life, and `P4.12` `D&A/CapEx = 14.2%–30.7%`).
  5. **`ASC 280` Buyer Concentration & Reverse-Reflexivity Matrix** (live SQLite cross-join across `corporate_financials` [`ASML 61.2%`, `TSMC 36%`, `NVDA 36%–54%`, `CRWV 54%–59%`], `chip_supply` `2026-Q2` [`Google TPU 25.4% + AWS Trainium 4.6% = 30.0%` vs. `NVDA 62.6%`], and `equity_valuations` [`VOO 40.56%` / `SPY 38.28%`]).
  6. **CoreWeave GPU-Debt & Cancellable-Deferred-Revenue Baseline (`P4.16` Setup)** (`$41.60B` recourse `9%–15%` + `$5.27B` non-recourse `7%–9%`, `$1.9B` Q3 2026 deferred revenue reclassified to customer liabilities).
  7. **Steelmanned Counter-Evidence, Bidirectional Falsification & Methodology Limits** (lawful GAAP transparency, commencement/conditionality gates on SB Energy/neocloud backstops, `$727B+` annualized hyperscaler OCF vs. 2000 CLECs, ODM billing-hub nuance, building-shell vs. silicon life mix, Amazon's active shortening, WAF-403 S&P/Moody's limitations, and explicit `P4.15`–`P4.17` deferral boundaries).

#### [MODIFY] `data/synthesis/findings.jsonl`, `ATTRIBUTION.md`, `AGENTS.md`, `ROADMAP.md`
- Append Paper VIII **Finding #49** (`find-forensic-spvs-rvgs-circular-credit-loops-and-asc280-reverse-reflexivity-2026`, `finding_kind: 'empirical_law'`, `rings: ['2', '3', '4']`, `paper_ids: ['paper_3', 'paper_4', 'paper_5', 'paper_8']`, `evidence_tier: 'E1_DISCLOSED_EXACT'`, linked to `blk/capex-depreciation-patience` & `mech-deflation-capex-margin-squeeze`).
- Update `ATTRIBUTION.md` (CoreWeave SEC EDGAR filings, BIS Quarterly Review/Bulletins, SEC Litigation Releases, S&P Global Ratings/Moody's metadata references).
- Update `AGENTS.md` §5/§6 (`32` SQL views / `33` JSON exports, Pass `4y`, `P4.14` verified quirks: Meta *Beignet*/*Sopaipilla* Note 5/10 overlap, NVIDIA `ASC 815` SB Energy `$105B`, BIS URL migration, CoreWeave `CIK 0001769628` & `$1.9B` cancellable deferred revenue).
- Mark **`P4.14`** as `[x]` in `ROADMAP.md` with `2026-12-26` date and concise verified empirical summary.

---

## Live Data Inspection & Counter-Evidence Plan (Tick 2 Stages 3–4)
1. **Live SQLite Verification Queries** (after `bun run build:db`):
   - `bun run query "SELECT deal_type, deal_status, COUNT(*) AS deals, ROUND(SUM(principal_or_commitment_usd_b),2) AS gross_b, ROUND(SUM(net_off_bs_contribution_usd_b),2) AS net_off_bs_b FROM v_structured_financing_audit GROUP BY 1,2 ORDER BY 1,2;"`
   - `bun run query "SELECT COUNT(*) AS bad_hist FROM structured_financing_deals WHERE deal_status='historical_benchmark' AND include_in_net_off_bs_sum=1;"` *(MUST equal `0`)*
   - `bun run query "SELECT COUNT(*) AS bad_depr FROM structured_financing_deals WHERE deal_type='depreciation_life_extension' AND include_in_net_off_bs_sum=1;"` *(MUST equal `0`)*
   - `bun run query "SELECT sponsor_org_id, COUNT(*) AS deals, ROUND(SUM(net_off_bs_contribution_usd_b),3) AS net_off_bs_b, MAX(sponsor_on_bs_debt_usd_b) AS on_bs_debt_b, MAX(sponsor_reported_off_bs_usd_b) AS p412_off_bs_b FROM v_structured_financing_audit WHERE deal_status!='historical_benchmark' GROUP BY sponsor_org_id ORDER BY net_off_bs_b DESC;"`
   - `bun run query "SELECT vendor_org_id, ROUND(SUM(quarterly_h100_eq_millions),2) AS q_h100e_m FROM chip_supply WHERE period_quarter='2026-Q2' GROUP BY vendor_org_id ORDER BY q_h100e_m DESC;"`
   - `bun run search "Beignet"` *(verify FTS5 indexing on `structured_financing_deals`)*
2. **Independent Triangulation & Steelmanned Counter-Evidence**:
   - Reconcile Meta Note 5 net sum (`deal #1 + #2 = $45.196B`) 1:1 against `P4.12` `corporate_financials` `unconsolidated_vie_rvg_exposure_usd_b`.
   - Reconcile Alphabet Note 5 (`$31.9B`) 1:1 against `P4.12` `unconsolidated_vie_rvg_exposure_usd_b`.
   - Verify CoreWeave `FY2025 10-K` GPU useful life, Alphabet Anthropic investment disclosure, Oracle `$3.3B` lessor entity, and exact BIS Bulletin URLs verbatim before writing canonical JSONL rows.
   - Cross-check NVIDIA `ASC 280` (`36%–54%` direct) + `chip_supply` (`30.0%` Google/AWS custom ASIC share) + `equity_valuations` (`VOO 40.56%` / `SPY 38.28%`).
   - Steelman counter-evidence: lawful GAAP disclosures vs. `LR-18715` fraud, conditionality/ready-for-service triggers on `SB Energy`/`neocloud` guarantees, `$727B+` annualized hyperscaler OCF, `ODM` billing-hub nuance, building-shell vs. silicon useful lives, and Amazon's `6 → 5 yr` reversal.

---

## Verification Plan (Tick 2 Stage 6)
1. **Unit & Regression Tests**:
   - `bun test packages/schema/test/schema.test.ts packages/cli/test/pipeline.test.ts`
2. **Clean Staging & Full CI**:
   - `bun run runner:clean-staging --json && bun run format && bun run ci` (must exit `0` with `0` validation errors).
3. **Commit Gate**:
   - `bun run runner:commit --message "auto(P4.14): forensic SPVs, circular financing loops, depreciation schedules, and ASC 280 concentration audit" --branch auto/phases-4-8 --mode implement --unit phase_4_step_14 --step P4.14 --json`
4. **Threaded Phase 4 Gmail Update**:
   - `bun run runner:render-email --kind step_update --phase 4 --step P4.14 --sha <COMMIT_SHA> --note "<1-2 sentence empirical highlight>" --json` and deliver via Gmail reply helper onto thread `1a2b099619d04fad`.
